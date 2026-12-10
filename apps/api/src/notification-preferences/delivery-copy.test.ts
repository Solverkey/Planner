import { describe, expect, it } from "vite-plus/test";
import esES from "../../../../i18n/es-ES.json";
import { getLocalizedDeliveryContent } from "./delivery-copy";

describe("getLocalizedDeliveryContent", () => {
  it("uses the recipient's locale", () => {
    expect(
      getLocalizedDeliveryContent(
        "task_assignee_changed",
        { taskTitle: "Fix login" },
        "de-DE",
      ),
    ).toEqual({
      title: "Aufgabe wurde dir zugewiesen",
      body: 'Dir wurde die Aufgabe "Fix login" zugewiesen',
    });
  });

  it("falls back to Spanish for a missing or unknown locale", () => {
    const spanish = getLocalizedDeliveryContent(
      "task_overdue",
      { taskTitle: "A" },
      "es-ES",
    );
    expect(spanish?.title).toBe(esES.notifications.events.task_overdue.title);
    expect(
      getLocalizedDeliveryContent("task_overdue", { taskTitle: "A" }, null),
    ).toEqual(spanish);
    expect(
      getLocalizedDeliveryContent("task_overdue", { taskTitle: "A" }, "xx"),
    ).toEqual(spanish);
  });

  it("still uses English for an English recipient", () => {
    expect(
      getLocalizedDeliveryContent("task_overdue", { taskTitle: "A" }, "en"),
    ).toEqual({ title: "Task overdue", body: "A is past its due date" });
  });

  it.each([
    ["task_title_changed", { taskTitle: "Nuevo", oldTitle: "Viejo" }],
    [
      "task_priority_changed",
      { taskTitle: "Nuevo", oldPriority: "low", newPriority: "high" },
    ],
    ["task_due_date_changed", { taskTitle: "Nuevo" }],
  ] as const)("localizes %s in Spanish by default", (type, eventData) => {
    const spanish = getLocalizedDeliveryContent(type, eventData, "es-ES");
    expect(spanish?.title).toBe(esES.notifications.events[type].title);
    expect(spanish?.body).toContain("Nuevo");
    expect(getLocalizedDeliveryContent(type, eventData, null)).toEqual(spanish);
    expect(spanish).not.toEqual(
      getLocalizedDeliveryContent(type, eventData, "en-US"),
    );
  });

  it("matches a language-only locale", () => {
    expect(
      getLocalizedDeliveryContent("task_overdue", { taskTitle: "A" }, "de")
        ?.title,
    ).toBe(
      getLocalizedDeliveryContent("task_overdue", { taskTitle: "A" }, "de-DE")
        ?.title,
    );
  });

  it("localizes status labels and reminder lead time", () => {
    expect(
      getLocalizedDeliveryContent(
        "task_status_changed",
        { taskTitle: "A", oldStatus: "to-do", newStatus: "custom_col" },
        "en-US",
      )?.body,
    ).toBe('Task "A" status changed from "To Do" to "Custom Col"');
    expect(
      getLocalizedDeliveryContent(
        "due_date_reminder",
        { taskTitle: "A", leadTimeMinutes: 120 },
        "en-US",
      )?.body,
    ).toBe("A is due in 2 hours");
  });

  it("picks the time entry body by whether a task is known", () => {
    expect(
      getLocalizedDeliveryContent("time_entry_created", {}, "en-US")?.body,
    ).toBe("Time tracking started on a task");
  });

  it("uses the locale's plural forms for the reminder lead time", () => {
    const body = (minutes: number) =>
      getLocalizedDeliveryContent(
        "due_date_reminder",
        { taskTitle: "A", leadTimeMinutes: minutes },
        "ru-RU",
      )?.body;
    expect(body(60)).toMatch(/ 1 час$/);
    expect(body(120)).toMatch(/ 2 часа$/);
    expect(body(300)).toMatch(/ 5 часов$/);
  });

  it.each([null, undefined, "", "   "])(
    "localizes an unnamed mention author (%j)",
    (mentionerName) => {
      expect(
        getLocalizedDeliveryContent(
          "task_mention",
          { mentionerName, taskTitle: "A" },
          "de-DE",
        ),
      ).toEqual({
        title: "Jemand hat dich erwähnt",
        body: "Jemand hat dich in „A“ erwähnt",
      });
    },
  );

  it("preserves named authors and uses the recipient's anonymous label", () => {
    expect(
      getLocalizedDeliveryContent(
        "task_mention",
        { mentionerName: "Ada", taskTitle: "A" },
        "de-DE",
      )?.title,
    ).toBe("Ada hat dich erwähnt");
    expect(
      getLocalizedDeliveryContent("task_mention", { taskTitle: "A" }, "ja-JP")
        ?.title,
    ).toBe("ユーザー さんがあなたをメンションしました");
    expect(
      getLocalizedDeliveryContent("task_mention", { taskTitle: "A" }, "xx")
        ?.title,
    ).toBe(
      getLocalizedDeliveryContent("task_mention", { taskTitle: "A" }, "es-ES")
        ?.title,
    );
  });

  it("returns null when another required placeholder is missing", () => {
    expect(
      getLocalizedDeliveryContent(
        "task_mention",
        { mentionerName: "Ada", taskTitle: null },
        "de-DE",
      ),
    ).toBeNull();
  });

  it("returns null for types without copy", () => {
    expect(getLocalizedDeliveryContent("custom", {}, "en-US")).toBeNull();
    expect(
      getLocalizedDeliveryContent("constructor", { taskTitle: "A" }, "en-US"),
    ).toBeNull();
  });

  it("treats a column slug named like an object key as a custom column", () => {
    expect(
      getLocalizedDeliveryContent(
        "task_status_changed",
        { taskTitle: "A", oldStatus: "to-do", newStatus: "constructor" },
        "en-US",
      )?.body,
    ).toBe('Task "A" status changed from "To Do" to "Constructor"');
  });
});
