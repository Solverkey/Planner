import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { startOfMonth } from "./month-range";
import { TimeSummaryPeriodPicker } from "./time-summary-period-picker";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: "en-US" },
  }),
}));

describe("TimeSummaryPeriodPicker", () => {
  afterEach(cleanup);

  it("switches from the whole project to the current month", () => {
    const onChange = vi.fn();
    render(<TimeSummaryPeriodPicker month={null} onChange={onChange} />);

    expect(
      screen.queryByRole("button", {
        name: "tasks:timeTracking.summary.previousMonth",
      }),
    ).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", {
        name: "tasks:timeTracking.summary.periodByMonth",
      }),
    );

    expect(onChange).toHaveBeenCalledWith(startOfMonth(new Date()));
  });

  it("steps back a month and cannot go past the current one", () => {
    const onChange = vi.fn();
    const current = startOfMonth(new Date());
    render(<TimeSummaryPeriodPicker month={current} onChange={onChange} />);

    expect(
      screen.getByRole("button", {
        name: "tasks:timeTracking.summary.nextMonth",
      }),
    ).toBeDisabled();

    fireEvent.click(
      screen.getByRole("button", {
        name: "tasks:timeTracking.summary.previousMonth",
      }),
    );

    expect(onChange).toHaveBeenCalledWith(
      new Date(current.getFullYear(), current.getMonth() - 1, 1),
    );
  });

  it("goes back to the whole project", () => {
    const onChange = vi.fn();
    render(
      <TimeSummaryPeriodPicker
        month={new Date(2026, 5, 1)}
        onChange={onChange}
      />,
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: "tasks:timeTracking.summary.periodAll",
      }),
    );

    expect(onChange).toHaveBeenCalledWith(null);
  });
});
