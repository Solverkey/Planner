import {
  apiRouter,
  createRoute,
  errorResponse,
  jsonResponse,
} from "../openapi";
import { requireWorkspacePermission } from "../utils/require-workspace-permission";
import {
  workspaceAccess,
  workspaceAccessMiddleware,
} from "../utils/workspace-access-middleware";
import createTimeEntry from "./controllers/create-time-entry";
import deleteTimeEntry from "./controllers/delete-time-entry";
import getActiveTimeEntry from "./controllers/get-active-time-entry";
import getProjectTimeSummary from "./controllers/get-project-time-summary";
import getTimeEntriesByTaskId from "./controllers/get-time-entries";
import getTimeEntry from "./controllers/get-time-entry";
import startTimeEntry from "./controllers/start-time-entry";
import stopTimeEntry from "./controllers/stop-time-entry";
import updateTimeEntry from "./controllers/update-time-entry";
import {
  activeTimeEntrySchema,
  projectTimeSummarySchema,
  timeEntryListSchema,
  timeEntrySchema,
} from "./response";
import {
  createTimeEntryBody,
  projectIdParam,
  projectTimeSummaryQuery,
  startTimeEntryBody,
  stopTimeEntryBody,
  taskIdParam,
  timeEntryParam,
  updateTimeEntryBody,
} from "./schema";

const getActiveTimeEntryRoute = createRoute({
  method: "get",
  operationId: "getActiveTimeEntry",
  path: "/active",
  tags: ["Time Entries"],
  summary: "Get my running timer",
  description:
    "Get the currently running time entry of the signed-in user, or null.",
  responses: {
    200: jsonResponse("Active time entry or null", activeTimeEntrySchema),
  },
});

const startTimeEntryRoute = createRoute({
  method: "post",
  operationId: "startTimeEntry",
  path: "/start",
  tags: ["Time Entries"],
  summary: "Start timer",
  description:
    "Start a timer on a task. Any other running timer of the user is stopped first.",
  middleware: [
    workspaceAccess.fromTaskId(),
    requireWorkspacePermission({ task: ["read"] }),
  ] as const,
  request: {
    body: {
      required: true,
      content: { "application/json": { schema: startTimeEntryBody } },
    },
  },
  responses: {
    200: jsonResponse("The started time entry", timeEntrySchema),
    403: errorResponse("No access to the task"),
    404: errorResponse("Task not found"),
  },
});

const stopTimeEntryRoute = createRoute({
  method: "post",
  operationId: "stopTimeEntry",
  path: "/stop",
  tags: ["Time Entries"],
  summary: "Stop timer",
  description:
    "Stop the running timer of the signed-in user. Pass id to stop a specific entry.",
  request: {
    body: {
      required: false,
      content: { "application/json": { schema: stopTimeEntryBody } },
    },
  },
  responses: {
    200: jsonResponse("The stopped time entry", timeEntrySchema),
    404: errorResponse("No running time entry"),
  },
});

const getProjectTimeSummaryRoute = createRoute({
  method: "get",
  operationId: "getProjectTimeSummary",
  path: "/project/{projectId}/summary",
  tags: ["Time Entries"],
  summary: "Project hours summary",
  description:
    "Hours logged on a project by everyone: total, per user, per task and per task/user. Optional date range (filters on entry start time; a date-only `to` is inclusive) and user filter. Running timers count up to now.",
  middleware: [
    workspaceAccessMiddleware({
      sources: [{ type: "lookup", resource: "project", idKey: "projectId" }],
    }),
    requireWorkspacePermission({ task: ["read"] }),
  ] as const,
  request: { params: projectIdParam, query: projectTimeSummaryQuery },
  responses: {
    200: jsonResponse("Project time summary", projectTimeSummarySchema),
    400: errorResponse("Invalid date"),
    403: errorResponse("No access to the project"),
    404: errorResponse("Project not found"),
  },
});

const deleteTimeEntryRoute = createRoute({
  method: "delete",
  operationId: "deleteTimeEntry",
  path: "/{id}",
  tags: ["Time Entries"],
  summary: "Delete time entry",
  description: "Delete a time entry by ID.",
  middleware: [
    workspaceAccess.fromTimeEntry(),
    requireWorkspacePermission({ task: ["update"] }),
  ] as const,
  request: { params: timeEntryParam },
  responses: {
    200: jsonResponse("The deleted time entry", timeEntrySchema),
    403: errorResponse("No access to the project"),
    404: errorResponse("Time entry not found"),
  },
});

const getTaskTimeEntriesRoute = createRoute({
  method: "get",
  operationId: "getTaskTimeEntries",
  path: "/task/{taskId}",
  tags: ["Time Entries"],
  summary: "Get task time entries",
  description: "Get every time entry logged against a task.",
  middleware: [
    workspaceAccess.fromTaskId(),
    requireWorkspacePermission({ task: ["read"] }),
  ] as const,
  request: { params: taskIdParam },
  responses: {
    200: jsonResponse("List of time entries for the task", timeEntryListSchema),
    403: errorResponse("No access to the project, or missing read permission"),
    404: errorResponse("Task not found"),
  },
});

const getTimeEntryRoute = createRoute({
  method: "get",
  operationId: "getTimeEntry",
  path: "/{id}",
  tags: ["Time Entries"],
  summary: "Get time entry",
  description: "Get a single time entry by ID.",
  middleware: [
    workspaceAccess.fromTimeEntry(),
    requireWorkspacePermission({ task: ["read"] }),
  ] as const,
  request: { params: timeEntryParam },
  responses: {
    200: jsonResponse("Time entry details", timeEntrySchema),
    403: errorResponse("No access to the project, or missing read permission"),
    404: errorResponse("Time entry not found"),
  },
});

const createTimeEntryRoute = createRoute({
  method: "post",
  operationId: "createTimeEntry",
  path: "/",
  tags: ["Time Entries"],
  summary: "Create time entry",
  description:
    "Log time against a task. Omit endTime to start a running entry that can be closed later with an update.",
  middleware: [
    workspaceAccess.fromTaskId(),
    requireWorkspacePermission({ task: ["update"] }),
  ] as const,
  request: {
    body: {
      required: true,
      content: { "application/json": { schema: createTimeEntryBody } },
    },
  },
  responses: {
    200: jsonResponse("The created time entry", timeEntrySchema),
    400: errorResponse("Invalid body or timestamps"),
    403: errorResponse(
      "No access to the project, or missing task:update permission",
    ),
    404: errorResponse("Task not found"),
  },
});

const updateTimeEntryRoute = createRoute({
  method: "put",
  operationId: "updateTimeEntry",
  path: "/{id}",
  tags: ["Time Entries"],
  summary: "Update time entry",
  description:
    "Replace a time entry's start, end, and description. Setting endTime closes a running entry and fills in its duration.",
  middleware: [
    workspaceAccess.fromTimeEntry(),
    requireWorkspacePermission({ task: ["update"] }),
  ] as const,
  request: {
    params: timeEntryParam,
    body: {
      required: true,
      content: { "application/json": { schema: updateTimeEntryBody } },
    },
  },
  responses: {
    200: jsonResponse("The updated time entry", timeEntrySchema),
    400: errorResponse("Invalid timestamps"),
    403: errorResponse(
      "No access to the project, or missing task:update permission",
    ),
    404: errorResponse("Time entry not found"),
  },
});

const timeEntry = apiRouter()
  // Fixed paths are registered ahead of `/{id}`, which would otherwise claim them.
  .openapi(getActiveTimeEntryRoute, async (c) =>
    c.json(await getActiveTimeEntry(c.get("userId")), 200),
  )
  .openapi(startTimeEntryRoute, async (c) => {
    const { taskId, description } = c.req.valid("json");
    return c.json(
      await startTimeEntry({ taskId, userId: c.get("userId"), description }),
      200,
    );
  })
  .openapi(stopTimeEntryRoute, async (c) => {
    const body = c.req.valid("json");
    return c.json(
      await stopTimeEntry({ userId: c.get("userId"), timeEntryId: body?.id }),
      200,
    );
  })
  .openapi(getProjectTimeSummaryRoute, async (c) => {
    const { projectId } = c.req.valid("param");
    const { from, to, userId, includeEntries } = c.req.valid("query");
    return c.json(
      await getProjectTimeSummary({
        projectId,
        from,
        to,
        userId,
        includeEntries: includeEntries === "true",
      }),
      200,
    );
  })
  .openapi(getTaskTimeEntriesRoute, async (c) =>
    c.json(await getTimeEntriesByTaskId(c.req.valid("param").taskId), 200),
  )
  .openapi(getTimeEntryRoute, async (c) =>
    c.json(await getTimeEntry(c.req.valid("param").id), 200),
  )
  .openapi(createTimeEntryRoute, async (c) => {
    const { taskId, startTime, endTime, description } = c.req.valid("json");
    return c.json(
      await createTimeEntry({
        taskId,
        userId: c.get("userId"),
        startTime: new Date(startTime),
        endTime: endTime ? new Date(endTime) : undefined,
        description,
      }),
      200,
    );
  })
  .openapi(updateTimeEntryRoute, async (c) => {
    const { id } = c.req.valid("param");
    const { startTime, endTime, description } = c.req.valid("json");
    return c.json(
      await updateTimeEntry({
        timeEntryId: id,
        startTime: new Date(startTime),
        endTime: endTime ? new Date(endTime) : undefined,
        description,
      }),
      200,
    );
  })
  .openapi(deleteTimeEntryRoute, async (c) =>
    c.json(await deleteTimeEntry(c.req.valid("param").id), 200),
  );

export default timeEntry;
