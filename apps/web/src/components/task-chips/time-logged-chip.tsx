import { Clock } from "lucide-react";
import { useTranslation } from "react-i18next";
import useGetProjectTimeSummary from "@/hooks/queries/time-entry/use-get-project-time-summary";
import { cn } from "@/lib/cn";
import { formatHours } from "@/lib/format-hours";
import type Task from "@/types/task";
import { taskChipClass } from "./task-chip-class";

type TimeLoggedChipProps = {
  task: Pick<Task, "id" | "projectId">;
  className?: string;
};

export function TimeLoggedChip({ task, className }: TimeLoggedChipProps) {
  const { t } = useTranslation();
  const { data: summary } = useGetProjectTimeSummary(task.projectId);
  const seconds =
    summary?.byTask.find((entry) => entry.taskId === task.id)?.seconds ?? 0;
  if (seconds <= 0) return null;

  return (
    <span
      title={t("tasks:timeTracking.summary.taskTotal")}
      className={cn(
        taskChipClass,
        "cursor-default tabular-nums hover:border-chip-border hover:bg-transparent",
        className,
      )}
    >
      <Clock />
      {formatHours(seconds)}
    </span>
  );
}
