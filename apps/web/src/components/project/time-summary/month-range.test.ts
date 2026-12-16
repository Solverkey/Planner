import { describe, expect, it } from "vite-plus/test";
import {
  isSameMonth,
  monthRange,
  shiftMonth,
  startOfMonth,
} from "./month-range";

describe("month-range", () => {
  it("starts the month at local midnight on day one", () => {
    const start = startOfMonth(new Date(2026, 11, 16, 15, 30));

    expect(start.getFullYear()).toBe(2026);
    expect(start.getMonth()).toBe(11);
    expect(start.getDate()).toBe(1);
    expect(start.getHours()).toBe(0);
  });

  it("shifts across year boundaries", () => {
    expect(shiftMonth(new Date(2026, 11, 1), 1)).toEqual(new Date(2027, 0, 1));
    expect(shiftMonth(new Date(2026, 0, 1), -1)).toEqual(new Date(2025, 11, 1));
  });

  it("compares months, not days", () => {
    expect(isSameMonth(new Date(2026, 11, 1), new Date(2026, 11, 31))).toBe(
      true,
    );
    expect(isSameMonth(new Date(2026, 11, 1), new Date(2025, 11, 1))).toBe(
      false,
    );
  });

  it("ends the range at the start of the next month", () => {
    expect(monthRange(new Date(2026, 10, 20))).toEqual({
      from: new Date(2026, 10, 1).toISOString(),
      to: new Date(2026, 11, 1).toISOString(),
    });
  });
});
