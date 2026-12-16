import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { isSameMonth, shiftMonth, startOfMonth } from "./month-range";

type TimeSummaryPeriodPickerProps = {
  /** null shows the whole project. */
  month: Date | null;
  onChange: (month: Date | null) => void;
};

export function TimeSummaryPeriodPicker({
  month,
  onChange,
}: TimeSummaryPeriodPickerProps) {
  const { t, i18n } = useTranslation();
  const currentMonth = startOfMonth(new Date());

  return (
    <div className="flex flex-col gap-2">
      <ToggleGroup
        variant="outline"
        size="sm"
        aria-label={t("tasks:timeTracking.summary.period")}
        className="w-full"
        value={[month ? "month" : "all"]}
        onValueChange={(selected) => {
          // Pressing the active item again would leave nothing selected.
          if (selected[0] === "all") onChange(null);
          if (selected[0] === "month") onChange(month ?? currentMonth);
        }}
      >
        <ToggleGroupItem value="all" className="flex-1 text-xs">
          {t("tasks:timeTracking.summary.periodAll")}
        </ToggleGroupItem>
        <ToggleGroupItem value="month" className="flex-1 text-xs">
          {t("tasks:timeTracking.summary.periodByMonth")}
        </ToggleGroupItem>
      </ToggleGroup>

      {month && (
        <div className="flex items-center justify-between gap-2">
          <Button
            size="icon-sm"
            variant="ghost"
            aria-label={t("tasks:timeTracking.summary.previousMonth")}
            onClick={() => onChange(shiftMonth(month, -1))}
          >
            <ChevronLeft />
          </Button>
          <span className="text-sm font-medium first-letter:uppercase">
            {new Intl.DateTimeFormat(i18n.language, {
              month: "long",
              year: "numeric",
            }).format(month)}
          </span>
          <Button
            size="icon-sm"
            variant="ghost"
            aria-label={t("tasks:timeTracking.summary.nextMonth")}
            disabled={isSameMonth(month, currentMonth)}
            onClick={() => onChange(shiftMonth(month, 1))}
          >
            <ChevronRight />
          </Button>
        </div>
      )}
    </div>
  );
}
