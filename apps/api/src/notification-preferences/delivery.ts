import { createHmac } from "node:crypto";
import { sendNotificationEmail } from "@kaneo/email";
import { and, eq } from "drizzle-orm";
import db from "../database";
import {
  notificationTable,
  projectTable,
  taskTable,
  userNotificationPreferenceTable,
  userNotificationWorkspaceRuleTable,
  userTable,
  workspaceTable,
} from "../database/schema";
import { canReceiveResourceNotification } from "../notification/resource-access";
import {
  safeOutboundError,
  sendOutboundRequest,
} from "../utils/outbound-request";
import { getLocalizedDeliveryContent } from "./delivery-copy";
import { resolveEmailTask } from "./resolve-email-task";
import { decryptSecret } from "./secrets";

type ResolvedNotificationContext = {
  workspaceId: string;
  workspaceName: string;
  projectId: string | null;
  projectName: string | null;
  taskId: string | null;
  taskTitle: string | null;
  taskUrl: string | null;
};

type DeliveryContent = {
  title: string;
  body: string;
};

function getClientUrl() {
  return process.env.KANEO_CLIENT_URL || "http://localhost:5173";
}

function buildTaskUrl(workspaceId: string, projectId: string, taskId: string) {
  return `${getClientUrl()}/dashboard/workspace/${workspaceId}/project/${projectId}/task/${taskId}`;
}

function getStringValue(
  data: Record<string, unknown> | null | undefined,
  key: string,
) {
  const value = data?.[key];
  return typeof value === "string" ? value : null;
}

function getNumberValue(
  data: Record<string, unknown> | null | undefined,
  key: string,
) {
  const value = data?.[key];
  return typeof value === "number" ? value : null;
}

function formatLeadTime(minutes: number | null, english: boolean) {
  if (!minutes) return english ? "soon" : "pronto";
  if (minutes % 1440 === 0) {
    const days = minutes / 1440;
    return english
      ? `in ${days} ${days === 1 ? "day" : "days"}`
      : `en ${days} ${days === 1 ? "día" : "días"}`;
  }
  if (minutes % 60 === 0) {
    const hours = minutes / 60;
    return english
      ? `in ${hours} ${hours === 1 ? "hour" : "hours"}`
      : `en ${hours} ${hours === 1 ? "hora" : "horas"}`;
  }
  return english ? `in ${minutes} minutes` : `en ${minutes} minutos`;
}

function buildDeliveryContent(
  notification: {
    type: string;
    content: string | null;
    title: string | null;
    eventData: Record<string, unknown> | null;
  },
  locale: string | null,
): DeliveryContent {
  if (notification.title && notification.content) {
    return {
      title: notification.title,
      body: notification.content,
    };
  }

  if (notification.eventData) {
    const localized = getLocalizedDeliveryContent(
      notification.type,
      notification.eventData,
      locale,
    );
    if (localized) return localized;
  }

  // Spanish unless the recipient chose English, matching the email default.
  const english = locale?.toLowerCase().startsWith("en") ?? false;
  const pick = (es: string, en: string) => (english ? en : es);

  switch (notification.type) {
    case "task_created": {
      const taskTitle = getStringValue(notification.eventData, "taskTitle");
      return {
        title: pick("Se ha creado una nueva tarea", "New task created"),
        body: taskTitle
          ? pick(
              `Se ha creado una nueva tarea: ${taskTitle}`,
              `A new task was created: ${taskTitle}`,
            )
          : pick(
              "Se ha creado una nueva tarea en Planner Solverkey.",
              "A new task was created in Planner Solverkey.",
            ),
      };
    }
    case "workspace_created": {
      const workspaceName = getStringValue(
        notification.eventData,
        "workspaceName",
      );
      return {
        title: pick("Se ha creado un espacio de trabajo", "Workspace created"),
        body: workspaceName
          ? pick(
              `Espacio de trabajo creado: ${workspaceName}`,
              `Workspace created: ${workspaceName}`,
            )
          : pick(
              "Se ha creado un nuevo espacio de trabajo en Planner Solverkey.",
              "A new workspace was created in Planner Solverkey.",
            ),
      };
    }
    case "task_status_changed": {
      const taskTitle = getStringValue(notification.eventData, "taskTitle");
      const oldStatus = getStringValue(notification.eventData, "oldStatus");
      const newStatus = getStringValue(notification.eventData, "newStatus");
      return {
        title: pick(
          "El estado de una tarea ha cambiado",
          "Task status changed",
        ),
        body:
          taskTitle && oldStatus && newStatus
            ? pick(
                `${taskTitle} ha pasado de ${oldStatus} a ${newStatus}.`,
                `${taskTitle} moved from ${oldStatus} to ${newStatus}.`,
              )
            : pick(
                "Ha cambiado el estado de una tarea en Planner Solverkey.",
                "A task status changed in Planner Solverkey.",
              ),
      };
    }
    case "task_assignee_changed": {
      const taskTitle = getStringValue(notification.eventData, "taskTitle");
      return {
        title: pick("Se te ha asignado una tarea", "Task assigned to you"),
        body: taskTitle
          ? pick(
              `Se te ha asignado ${taskTitle}.`,
              `You were assigned to ${taskTitle}.`,
            )
          : pick(
              "Se te ha asignado una tarea en Planner Solverkey.",
              "A task was assigned to you in Planner Solverkey.",
            ),
      };
    }
    case "task_title_changed": {
      const taskTitle = getStringValue(notification.eventData, "taskTitle");
      const oldTitle = getStringValue(notification.eventData, "oldTitle");
      return {
        title: pick("Título de tarea cambiado", "Task title changed"),
        body:
          taskTitle && oldTitle
            ? pick(
                `Una tarea asignada a ti ha pasado de llamarse "${oldTitle}" a "${taskTitle}".`,
                `A task assigned to you was renamed from "${oldTitle}" to "${taskTitle}".`,
              )
            : pick(
                "Se ha actualizado una tarea asignada a ti.",
                "A task assigned to you was updated.",
              ),
      };
    }
    case "task_priority_changed": {
      const taskTitle = getStringValue(notification.eventData, "taskTitle");
      const newPriority = getStringValue(notification.eventData, "newPriority");
      return {
        title: pick("Prioridad de tarea cambiada", "Task priority changed"),
        body:
          taskTitle && newPriority
            ? pick(
                `La prioridad de "${taskTitle}" ha cambiado a ${newPriority}.`,
                `"${taskTitle}" priority was changed to ${newPriority}.`,
              )
            : pick(
                "Ha cambiado la prioridad de una tarea asignada a ti.",
                "A task assigned to you had its priority changed.",
              ),
      };
    }
    case "task_due_date_changed": {
      const taskTitle = getStringValue(notification.eventData, "taskTitle");
      const newDueDate = getStringValue(notification.eventData, "newDueDate");
      return {
        title: pick("Fecha de vencimiento cambiada", "Task due date changed"),
        body:
          taskTitle && newDueDate
            ? pick(
                `La fecha de vencimiento de "${taskTitle}" ha cambiado a ${newDueDate}.`,
                `"${taskTitle}" due date was changed to ${newDueDate}.`,
              )
            : pick(
                "Ha cambiado la fecha de vencimiento de una tarea asignada a ti.",
                "A task assigned to you had its due date changed.",
              ),
      };
    }
    case "time_entry_created": {
      const taskTitle = getStringValue(notification.eventData, "taskTitle");
      return {
        title: pick("Registro de tiempo creado", "Time entry created"),
        body: taskTitle
          ? pick(
              `Se ha creado un registro de tiempo para ${taskTitle}.`,
              `A time entry was created for ${taskTitle}.`,
            )
          : pick(
              "Se ha creado un registro de tiempo en Planner Solverkey.",
              "A time entry was created in Planner Solverkey.",
            ),
      };
    }
    case "due_date_reminder": {
      const taskTitle = getStringValue(notification.eventData, "taskTitle");
      const label = formatLeadTime(
        getNumberValue(notification.eventData, "leadTimeMinutes"),
        english,
      );
      return {
        title: pick("Tarea próxima a vencer", "Task due soon"),
        body: taskTitle
          ? pick(
              `"${taskTitle}" vence ${label}.`,
              `"${taskTitle}" is due ${label}.`,
            )
          : pick(`Una tarea vence ${label}.`, `A task is due ${label}.`),
      };
    }
    case "task_overdue": {
      const taskTitle = getStringValue(notification.eventData, "taskTitle");
      return {
        title: pick("Tarea vencida", "Task overdue"),
        body: taskTitle
          ? pick(
              `"${taskTitle}" ha superado su fecha de vencimiento.`,
              `"${taskTitle}" is past its due date.`,
            )
          : pick(
              "Una tarea ha superado su fecha de vencimiento.",
              "A task is past its due date.",
            ),
      };
    }
    case "task_mention": {
      const taskTitle = getStringValue(notification.eventData, "taskTitle");
      const mentionerName = getStringValue(
        notification.eventData,
        "mentionerName",
      );
      return {
        title: mentionerName
          ? pick(
              `${mentionerName} te ha mencionado`,
              `${mentionerName} mentioned you`,
            )
          : pick("Te han mencionado", "You were mentioned"),
        body: taskTitle
          ? pick(
              `Te han mencionado en ${taskTitle}.`,
              `You were mentioned in ${taskTitle}.`,
            )
          : pick(
              "Te han mencionado en una tarea de Planner Solverkey.",
              "You were mentioned in a Planner Solverkey task.",
            ),
      };
    }
    case "task_comment": {
      const taskTitle = getStringValue(notification.eventData, "taskTitle");
      const commenterName = getStringValue(
        notification.eventData,
        "commenterName",
      );
      return {
        title: commenterName
          ? pick(
              `${commenterName} ha comentado en tu tarea`,
              `${commenterName} commented on your task`,
            )
          : pick("Nuevo comentario en una tarea", "New task comment"),
        body: taskTitle
          ? pick(
              `Hay un nuevo comentario en ${taskTitle}.`,
              `A new comment was added to ${taskTitle}.`,
            )
          : pick(
              "Hay un nuevo comentario en una tarea de Planner Solverkey.",
              "A new comment was added to a Planner Solverkey task.",
            ),
      };
    }
    default:
      return {
        title:
          notification.title ??
          pick(
            "Nueva notificación de Planner Solverkey",
            "New Planner Solverkey notification",
          ),
        body:
          notification.content ??
          pick(
            "Tienes una nueva notificación en Planner Solverkey.",
            "You have a new notification in Planner Solverkey.",
          ),
      };
  }
}

async function resolveNotificationContext(notification: {
  resourceType: string | null;
  resourceId: string | null;
}): Promise<ResolvedNotificationContext | null> {
  if (!notification.resourceType || !notification.resourceId) {
    return null;
  }

  if (notification.resourceType === "task") {
    const [task] = await db
      .select({
        taskId: taskTable.id,
        taskTitle: taskTable.title,
        projectId: projectTable.id,
        projectName: projectTable.name,
        workspaceId: workspaceTable.id,
        workspaceName: workspaceTable.name,
      })
      .from(taskTable)
      .innerJoin(projectTable, eq(taskTable.projectId, projectTable.id))
      .innerJoin(
        workspaceTable,
        eq(projectTable.workspaceId, workspaceTable.id),
      )
      .where(eq(taskTable.id, notification.resourceId))
      .limit(1);

    if (!task) {
      return null;
    }

    return {
      workspaceId: task.workspaceId,
      workspaceName: task.workspaceName,
      projectId: task.projectId,
      projectName: task.projectName,
      taskId: task.taskId,
      taskTitle: task.taskTitle,
      taskUrl: buildTaskUrl(task.workspaceId, task.projectId, task.taskId),
    };
  }

  if (notification.resourceType === "workspace") {
    const [workspace] = await db
      .select({
        workspaceId: workspaceTable.id,
        workspaceName: workspaceTable.name,
      })
      .from(workspaceTable)
      .where(eq(workspaceTable.id, notification.resourceId))
      .limit(1);

    if (!workspace) {
      return null;
    }

    return {
      workspaceId: workspace.workspaceId,
      workspaceName: workspace.workspaceName,
      projectId: null,
      projectName: null,
      taskId: null,
      taskTitle: null,
      taskUrl: null,
    };
  }

  return null;
}

async function sendNtfyNotification(input: {
  serverUrl: string;
  topic: string;
  token?: string | null;
  title: string;
  body: string;
  clickUrl?: string | null;
}) {
  await sendOutboundRequest(
    `${input.serverUrl.replace(/\/+$/, "")}/${encodeURIComponent(input.topic)}`,
    {
      headers: {
        ...(input.token ? { Authorization: `Bearer ${input.token}` } : {}),
        ...(input.clickUrl ? { Click: input.clickUrl } : {}),
        // fetch rejects header values outside Latin-1, so send non-ASCII titles RFC 2047 encoded; ntfy decodes them.
        Title: /^[\x20-\x7e]*$/.test(input.title)
          ? input.title
          : `=?UTF-8?B?${Buffer.from(input.title).toString("base64")}?=`,
      },
      body: input.body,
    },
    { publicDestination: true, timeoutMs: 15_000 },
  );
}

async function sendGotifyNotification(input: {
  serverUrl: string;
  token: string;
  title: string;
  body: string;
  clickUrl?: string | null;
}) {
  // Gotify expects the app token in the query string; that can surface in logs, proxies, and browser history, so factor this into Gotify placement and log handling.
  await sendOutboundRequest(
    `${input.serverUrl.replace(/\/+$/, "")}/message?token=${encodeURIComponent(
      input.token,
    )}`,
    {
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: input.title,
        message: input.body,
        priority: 5,
        extras: input.clickUrl
          ? {
              "client::notification": {
                click: {
                  url: input.clickUrl,
                },
              },
              "client::display": {
                contentType: "text/plain",
              },
            }
          : undefined,
      }),
    },
    { publicDestination: true, timeoutMs: 15_000 },
  );
}

async function sendWebhookNotification(input: {
  webhookUrl: string;
  secret?: string | null;
  payload: Record<string, unknown>;
}) {
  const body = JSON.stringify(input.payload);
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (input.secret) {
    headers["X-Kaneo-Signature"] = createHmac("sha256", input.secret)
      .update(body)
      .digest("hex");
  }

  await sendOutboundRequest(
    input.webhookUrl,
    { headers, body },
    { publicDestination: true, timeoutMs: 15_000 },
  );
}

export async function deliverNotification(
  notificationId: string,
): Promise<void> {
  const notification = await db.query.notificationTable.findFirst({
    where: eq(notificationTable.id, notificationId),
  });

  if (
    !notification ||
    !(await canReceiveResourceNotification(
      notification.userId,
      notification.resourceId,
      notification.resourceType,
    ))
  ) {
    return;
  }

  const context = await resolveNotificationContext(notification);
  if (!context) {
    console.info("Notification delivery skipped: unresolved context", {
      notificationId,
      notificationTableId: notification.id,
      resourceType: notification.resourceType,
      resourceId: notification.resourceId,
      reason:
        "resolveNotificationContext returned null (missing resource, deleted task, or unsupported resource type)",
    });
    return;
  }

  const [user] = await db
    .select({
      email: userTable.email,
      name: userTable.name,
      locale: userTable.locale,
    })
    .from(userTable)
    .where(eq(userTable.id, notification.userId))
    .limit(1);

  if (!user) {
    return;
  }

  const preference = await db.query.userNotificationPreferenceTable.findFirst({
    where: eq(userNotificationPreferenceTable.userId, notification.userId),
  });

  if (!preference) {
    return;
  }

  const decryptedPreference = {
    ...preference,
    ntfyToken: decryptSecret(preference.ntfyToken),
    gotifyToken: decryptSecret(preference.gotifyToken),
    webhookSecret: decryptSecret(preference.webhookSecret),
  };

  const rule = await db.query.userNotificationWorkspaceRuleTable.findFirst({
    where: and(
      eq(userNotificationWorkspaceRuleTable.userId, notification.userId),
      eq(userNotificationWorkspaceRuleTable.workspaceId, context.workspaceId),
    ),
    with: {
      selectedProjects: true,
    },
  });

  if (!rule?.isActive) {
    return;
  }

  if (
    rule.projectMode === "selected" &&
    (!context.projectId ||
      !rule.selectedProjects.some(
        (project) => project.projectId === context.projectId,
      ))
  ) {
    return;
  }

  const content = buildDeliveryContent(
    {
      type: notification.type,
      title: notification.title ?? null,
      content: notification.content ?? null,
      eventData:
        notification.eventData && typeof notification.eventData === "object"
          ? (notification.eventData as Record<string, unknown>)
          : null,
    },
    user.locale ?? null,
  );

  const webhookPayload = {
    notification: {
      id: notification.id,
      type: notification.type,
      title: content.title,
      content: content.body,
      createdAt: notification.createdAt,
      eventData: notification.eventData,
      resourceId: notification.resourceId,
      resourceType: notification.resourceType,
    },
    workspace: {
      id: context.workspaceId,
      name: context.workspaceName,
    },
    project: context.projectId
      ? {
          id: context.projectId,
          name: context.projectName,
        }
      : null,
    task: context.taskId
      ? {
          id: context.taskId,
          title: context.taskTitle,
          url: context.taskUrl,
        }
      : null,
    user: {
      id: notification.userId,
      email: user.email,
      name: user.name,
    },
  };

  const deliveries: Array<Promise<void>> = [];

  if (decryptedPreference.emailEnabled && rule.emailEnabled && user.email) {
    const recipient = user.email;
    deliveries.push(
      (async () => {
        const task = context.taskId
          ? await resolveEmailTask(context.taskId)
          : undefined;
        await sendNotificationEmail(recipient, content.title, {
          title: content.title,
          message: content.body,
          actionUrl: context.taskUrl,
          locale: user.locale ?? null,
          breadcrumb: context.projectName
            ? `${context.workspaceName} / ${context.projectName}`
            : context.workspaceName,
          task,
          settingsUrl: `${getClientUrl()}/dashboard/settings/account/notifications`,
        });
      })(),
    );
  }

  if (
    decryptedPreference.ntfyEnabled &&
    decryptedPreference.ntfyServerUrl &&
    decryptedPreference.ntfyTopic &&
    rule.ntfyEnabled
  ) {
    deliveries.push(
      sendNtfyNotification({
        serverUrl: decryptedPreference.ntfyServerUrl,
        topic: decryptedPreference.ntfyTopic,
        token: decryptedPreference.ntfyToken,
        title: content.title,
        body: content.body,
        clickUrl: context.taskUrl,
      }),
    );
  }

  if (
    decryptedPreference.gotifyEnabled &&
    decryptedPreference.gotifyServerUrl &&
    decryptedPreference.gotifyToken &&
    rule.gotifyEnabled
  ) {
    deliveries.push(
      sendGotifyNotification({
        serverUrl: decryptedPreference.gotifyServerUrl,
        token: decryptedPreference.gotifyToken,
        title: content.title,
        body: content.body,
        clickUrl: context.taskUrl,
      }),
    );
  }

  if (
    decryptedPreference.webhookEnabled &&
    decryptedPreference.webhookUrl &&
    rule.webhookEnabled
  ) {
    deliveries.push(
      sendWebhookNotification({
        webhookUrl: decryptedPreference.webhookUrl,
        secret: decryptedPreference.webhookSecret,
        payload: webhookPayload,
      }),
    );
  }

  const results = await Promise.allSettled(deliveries);
  for (const result of results) {
    if (result.status === "rejected") {
      console.error("Notification delivery failed", {
        notificationId,
        error: safeOutboundError(result.reason),
      });
    }
  }
}
