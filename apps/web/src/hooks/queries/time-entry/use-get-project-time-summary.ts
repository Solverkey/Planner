import { keepPreviousData, useQuery } from "@tanstack/react-query";
import getProjectTimeSummary, {
  type TimeSummaryRange,
} from "@/fetchers/time-entry/get-project-time-summary";

function useGetProjectTimeSummary(projectId: string, range?: TimeSummaryRange) {
  return useQuery({
    // Time-entry mutations invalidate the ["project-time-summary"] prefix, so
    // every range stays current.
    queryKey: ["project-time-summary", projectId, range?.from ?? "all"],
    queryFn: () => getProjectTimeSummary(projectId, range),
    enabled: !!projectId,
    refetchInterval: 60_000,
    // Stepping between months keeps the last figures on screen until the next
    // month arrives, instead of flashing the loading state.
    placeholderData: keepPreviousData,
  });
}

export default useGetProjectTimeSummary;
