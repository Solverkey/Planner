import { beforeEach, describe, expect, it } from "vite-plus/test";
import db, { schema } from "../../apps/api/src/database";
import { createApp } from "../../apps/api/src/index";
import { mockAuthenticatedSession } from "./helpers/auth";
import { resetTestDatabase } from "./helpers/database";
import {
  createProjectFixture,
  createWorkspaceMember,
} from "./helpers/fixtures";

async function createTask(projectId: string, title: string, number: number) {
  const [task] = await db
    .insert(schema.taskTable)
    .values({ projectId, title, number, status: "to-do" })
    .returning();
  return task;
}

async function logTime(
  taskId: string,
  userId: string,
  start: string,
  durationSeconds: number,
) {
  const startTime = new Date(start);
  await db.insert(schema.timeEntryTable).values({
    taskId,
    userId,
    startTime,
    endTime: new Date(startTime.getTime() + durationSeconds * 1000),
    duration: durationSeconds,
  });
}

describe("API integration: project time summary", () => {
  beforeEach(async () => {
    await resetTestDatabase();
  });

  it("sums hours of everyone per project, per user and per task", async () => {
    const alice = await createWorkspaceMember({ userName: "Alice" });
    const [bob] = await db
      .insert(schema.userTable)
      .values({
        id: "user-bob",
        email: "bob@example.com",
        emailVerified: true,
        name: "Bob",
      })
      .returning();
    await db.insert(schema.workspaceUserTable).values({
      workspaceId: alice.workspace.id,
      userId: bob.id,
      role: "member",
      joinedAt: new Date(),
    });

    const { project } = await createProjectFixture({
      workspaceId: alice.workspace.id,
    });
    const taskA = await createTask(project.id, "Diseño", 1);
    const taskB = await createTask(project.id, "Desarrollo", 2);

    await logTime(taskA.id, alice.user.id, "2026-11-30T09:00:00Z", 3600);
    await logTime(taskA.id, bob.id, "2026-12-01T09:00:00Z", 1800);
    await logTime(taskB.id, alice.user.id, "2026-12-02T09:00:00Z", 7200);
    await logTime(taskB.id, alice.user.id, "2026-12-03T09:00:00Z", 900);

    mockAuthenticatedSession(alice.user);
    const { app } = createApp();

    const response = await app.request(
      `/api/time-entry/project/${project.id}/summary`,
    );
    expect(response.status).toBe(200);
    const summary = await response.json();

    expect(summary.totalSeconds).toBe(3600 + 1800 + 7200 + 900);
    expect(summary.totalHours).toBe(3.75);
    expect(summary.entryCount).toBe(4);
    expect(summary.entries).toBeUndefined();
    expect(summary.byUser).toEqual([
      expect.objectContaining({ userName: "Alice", seconds: 11700 }),
      expect.objectContaining({ userName: "Bob", seconds: 1800 }),
    ]);
    expect(summary.byTask).toEqual([
      expect.objectContaining({
        taskId: taskB.id,
        taskNumber: 2,
        seconds: 8100,
        byUser: [expect.objectContaining({ userName: "Alice", seconds: 8100 })],
      }),
      expect.objectContaining({
        taskId: taskA.id,
        seconds: 5400,
        byUser: [
          expect.objectContaining({ userName: "Alice", seconds: 3600 }),
          expect.objectContaining({ userName: "Bob", seconds: 1800 }),
        ],
      }),
    ]);

    const filtered = await app.request(
      `/api/time-entry/project/${project.id}/summary?from=2026-12-01&to=2026-12-02&includeEntries=true`,
    );
    expect(filtered.status).toBe(200);
    const filteredSummary = await filtered.json();
    expect(filteredSummary.totalSeconds).toBe(1800 + 7200);
    expect(filteredSummary.entries).toHaveLength(2);

    const byBob = await app.request(
      `/api/time-entry/project/${project.id}/summary?userId=${bob.id}`,
    );
    const byBobSummary = await byBob.json();
    expect(byBobSummary.totalSeconds).toBe(1800);
  });

  it("rejects users outside the project's workspace", async () => {
    const owner = await createWorkspaceMember();
    const outsider = await createWorkspaceMember();
    const { project } = await createProjectFixture({
      workspaceId: owner.workspace.id,
    });

    mockAuthenticatedSession(outsider.user);
    const { app } = createApp();

    const response = await app.request(
      `/api/time-entry/project/${project.id}/summary?workspaceId=${outsider.workspace.id}`,
    );
    // Inaccessible projects answer 404 so their existence is not revealed.
    expect(response.status).toBe(404);
  });
});
