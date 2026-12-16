import { Clock } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import useGetProjectTimeSummary from "@/hooks/queries/time-entry/use-get-project-time-summary";
import { formatHours } from "@/lib/format-hours";
import { monthRange } from "./time-summary/month-range";
import { TimeSummaryPeriodPicker } from "./time-summary/time-summary-period-picker";

type ProjectTimeSummaryButtonProps = {
  projectId: string;
};

export default function ProjectTimeSummaryButton({
  projectId,
}: ProjectTimeSummaryButtonProps) {
  const { t } = useTranslation();
  const [month, setMonth] = useState<Date | null>(null);
  // The button always shows the whole project; the panel follows the period.
  const { data: projectSummary } = useGetProjectTimeSummary(projectId);
  const { data: summary, isLoading } = useGetProjectTimeSummary(
    projectId,
    month ? monthRange(month) : undefined,
  );

  const unknownUser = t("tasks:timeTracking.unknownUser");

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          size="sm"
          variant="outline"
          aria-label={t("tasks:timeTracking.summary.title")}
        >
          <Clock className="size-3.5" />
          <span className="font-mono tabular-nums text-xs">
            {projectSummary ? formatHours(projectSummary.totalSeconds) : "—"}
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <div className="flex max-h-[70vh] flex-col gap-3 p-3">
          <div className="flex items-baseline justify-between gap-2">
            <p className="font-medium text-sm">
              {t("tasks:timeTracking.summary.title")}
            </p>
            {summary && (
              <span className="font-mono tabular-nums text-sm font-semibold">
                {formatHours(summary.totalSeconds)}
              </span>
            )}
          </div>

          <TimeSummaryPeriodPicker month={month} onChange={setMonth} />

          {isLoading && (
            <p className="text-xs text-muted-foreground">
              {t("tasks:timeTracking.summary.loading")}
            </p>
          )}

          {summary && summary.entryCount === 0 && (
            <p className="text-xs text-muted-foreground">
              {month
                ? t("tasks:timeTracking.summary.emptyMonth")
                : t("tasks:timeTracking.summary.empty")}
            </p>
          )}

          {summary && summary.entryCount > 0 && (
            <>
              <section className="flex flex-col gap-1">
                <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                  {t("tasks:timeTracking.summary.byUser")}
                </p>
                {summary.byUser.map((row) => (
                  <div
                    key={row.userId ?? "unknown"}
                    className="flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="truncate">
                      {row.userName ?? unknownUser}
                    </span>
                    <span className="font-mono tabular-nums shrink-0">
                      {formatHours(row.seconds)}
                    </span>
                  </div>
                ))}
              </section>

              <section className="flex min-h-0 flex-col gap-1">
                <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                  {t("tasks:timeTracking.summary.byTask")}
                </p>
                <div className="flex min-h-0 flex-col gap-2 overflow-y-auto">
                  {summary.byTask.map((task) => (
                    <div
                      key={task.taskId}
                      className="rounded-md border border-border/60 px-2 py-1.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="truncate">
                          {task.taskNumber != null && (
                            <span className="text-muted-foreground">
                              #{task.taskNumber}{" "}
                            </span>
                          )}
                          {task.taskTitle}
                        </span>
                        <span className="font-mono tabular-nums shrink-0 font-medium">
                          {formatHours(task.seconds)}
                        </span>
                      </div>
                      {task.byUser.map((row) => (
                        <div
                          key={row.userId ?? "unknown"}
                          className="flex items-center justify-between gap-2 pl-2 text-[11px] text-muted-foreground"
                        >
                          <span className="truncate">
                            {row.userName ?? unknownUser}
                          </span>
                          <span className="font-mono tabular-nums shrink-0">
                            {formatHours(row.seconds)}
                          </span>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
