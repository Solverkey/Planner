import { nullableResponseTimestamp, responseTimestamp, z } from "../openapi";

export const timeEntrySchema = z
  .object({
    id: z.string(),
    taskId: z.string(),
    userId: z.string().nullable().openapi({
      description: "Null once the user who logged the time has been removed.",
    }),
    description: z.string().nullable(),
    startTime: responseTimestamp,
    endTime: nullableResponseTimestamp.openapi({
      description: "Null while the timer is still running.",
    }),
    duration: z.number().nullable().openapi({
      description: "Elapsed seconds, filled in once the entry has an endTime.",
    }),
    createdAt: responseTimestamp,
    updatedAt: responseTimestamp,
  })
  .openapi("TimeEntry");

export const timeEntryListSchema = z.array(
  timeEntrySchema
    .extend({ userName: z.string().nullable() })
    .openapi("TimeEntryWithUser"),
);

export const activeTimeEntrySchema = timeEntrySchema
  .omit({ updatedAt: true })
  .extend({
    taskTitle: z.string().nullable(),
    userName: z.string().nullable(),
  })
  .nullable()
  .openapi("ActiveTimeEntry");

const userTotalSchema = z.object({
  userId: z.string().nullable(),
  userName: z.string().nullable(),
  seconds: z.number(),
  hours: z.number(),
});

export const projectTimeSummarySchema = z
  .object({
    projectId: z.string(),
    projectName: z.string(),
    from: z.string().nullable(),
    to: z.string().nullable(),
    totalSeconds: z.number(),
    totalHours: z.number(),
    entryCount: z.number(),
    byUser: z.array(userTotalSchema),
    byTask: z.array(
      z.object({
        taskId: z.string(),
        taskNumber: z.number().nullable(),
        taskTitle: z.string(),
        status: z.string(),
        seconds: z.number(),
        hours: z.number(),
        byUser: z.array(userTotalSchema),
      }),
    ),
    entries: z
      .array(
        z.object({
          id: z.string(),
          taskId: z.string(),
          taskNumber: z.number().nullable(),
          taskTitle: z.string(),
          userId: z.string().nullable(),
          userName: z.string().nullable(),
          description: z.string().nullable(),
          startTime: responseTimestamp,
          endTime: nullableResponseTimestamp,
          running: z.boolean(),
          seconds: z.number(),
          hours: z.number(),
        }),
      )
      .optional(),
  })
  .openapi("ProjectTimeSummary");
