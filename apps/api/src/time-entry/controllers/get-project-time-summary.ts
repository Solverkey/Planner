import { and, eq, gte, lt, type SQL } from "drizzle-orm";
import { HTTPException } from "hono/http-exception";
import db from "../../database";
import {
  projectTable,
  taskTable,
  timeEntryTable,
  userTable,
} from "../../database/schema";

type GetProjectTimeSummaryParams = {
  projectId: string;
  from?: string;
  to?: string;
  userId?: string;
  includeEntries?: boolean;
};

type UserTotal = {
  userId: string | null;
  userName: string | null;
  seconds: number;
  hours: number;
};

type TaskTotal = {
  taskId: string;
  taskNumber: number | null;
  taskTitle: string;
  status: string;
  seconds: number;
  hours: number;
  byUser: UserTotal[];
};

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

function parseBoundary(value: string | undefined, isEnd: boolean) {
  if (!value) return undefined;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new HTTPException(400, {
      message: `Invalid date: ${value}. Use YYYY-MM-DD or an ISO 8601 datetime.`,
    });
  }
  // A plain date as upper bound means "up to the end of that day".
  if (isEnd && DATE_ONLY.test(value)) {
    date.setUTCDate(date.getUTCDate() + 1);
  }
  return date;
}

function toHours(seconds: number) {
  return Math.round((seconds / 3600) * 100) / 100;
}

function entrySeconds(
  entry: { endTime: Date | null; duration: number | null; startTime: Date },
  now: number,
) {
  if (entry.endTime) return entry.duration ?? 0;
  return Math.max(0, Math.floor((now - entry.startTime.getTime()) / 1000));
}

async function getProjectTimeSummary({
  projectId,
  from,
  to,
  userId,
  includeEntries = false,
}: GetProjectTimeSummaryParams) {
  const [project] = await db
    .select({ id: projectTable.id, name: projectTable.name })
    .from(projectTable)
    .where(eq(projectTable.id, projectId))
    .limit(1);

  if (!project) {
    throw new HTTPException(404, { message: "Project not found" });
  }

  const fromDate = parseBoundary(from, false);
  const toDate = parseBoundary(to, true);

  const conditions: SQL[] = [eq(taskTable.projectId, projectId)];
  if (fromDate) conditions.push(gte(timeEntryTable.startTime, fromDate));
  if (toDate) conditions.push(lt(timeEntryTable.startTime, toDate));
  if (userId) conditions.push(eq(timeEntryTable.userId, userId));

  const rows = await db
    .select({
      id: timeEntryTable.id,
      taskId: taskTable.id,
      taskNumber: taskTable.number,
      taskTitle: taskTable.title,
      status: taskTable.status,
      userId: timeEntryTable.userId,
      userName: userTable.name,
      description: timeEntryTable.description,
      startTime: timeEntryTable.startTime,
      endTime: timeEntryTable.endTime,
      duration: timeEntryTable.duration,
    })
    .from(timeEntryTable)
    .innerJoin(taskTable, eq(timeEntryTable.taskId, taskTable.id))
    .leftJoin(userTable, eq(timeEntryTable.userId, userTable.id))
    .where(and(...conditions))
    .orderBy(timeEntryTable.startTime);

  const now = Date.now();
  let totalSeconds = 0;
  const users = new Map<string, UserTotal>();
  const tasks = new Map<
    string,
    TaskTotal & { users: Map<string, UserTotal> }
  >();

  const addTo = (
    map: Map<string, UserTotal>,
    row: (typeof rows)[number],
    seconds: number,
  ) => {
    const key = row.userId ?? "";
    const current = map.get(key) ?? {
      userId: row.userId,
      userName: row.userName,
      seconds: 0,
      hours: 0,
    };
    current.seconds += seconds;
    map.set(key, current);
  };

  const entries = rows.map((row) => {
    const seconds = entrySeconds(row, now);
    totalSeconds += seconds;
    addTo(users, row, seconds);

    const task = tasks.get(row.taskId) ?? {
      taskId: row.taskId,
      taskNumber: row.taskNumber,
      taskTitle: row.taskTitle,
      status: row.status,
      seconds: 0,
      hours: 0,
      byUser: [],
      users: new Map<string, UserTotal>(),
    };
    task.seconds += seconds;
    addTo(task.users, row, seconds);
    tasks.set(row.taskId, task);

    return {
      id: row.id,
      taskId: row.taskId,
      taskNumber: row.taskNumber,
      taskTitle: row.taskTitle,
      userId: row.userId,
      userName: row.userName,
      description: row.description,
      startTime: row.startTime,
      endTime: row.endTime,
      running: !row.endTime,
      seconds,
      hours: toHours(seconds),
    };
  });

  const finalizeUsers = (map: Map<string, UserTotal>) =>
    [...map.values()]
      .map((u) => ({ ...u, hours: toHours(u.seconds) }))
      .sort((a, b) => b.seconds - a.seconds);

  const byTask: TaskTotal[] = [...tasks.values()]
    .map(({ users: taskUsers, ...task }) => ({
      ...task,
      hours: toHours(task.seconds),
      byUser: finalizeUsers(taskUsers),
    }))
    .sort((a, b) => b.seconds - a.seconds);

  return {
    projectId: project.id,
    projectName: project.name,
    from: fromDate?.toISOString() ?? null,
    to: toDate?.toISOString() ?? null,
    totalSeconds,
    totalHours: toHours(totalSeconds),
    entryCount: rows.length,
    byUser: finalizeUsers(users),
    byTask,
    ...(includeEntries ? { entries } : {}),
  };
}

export default getProjectTimeSummary;
