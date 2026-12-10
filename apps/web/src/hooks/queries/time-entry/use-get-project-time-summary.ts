import { useQuery } from "@tanstack/react-query";
import getProjectTimeSummary from "@/fetchers/time-entry/get-project-time-summary";

function useGetProjectTimeSummary(projectId: string) {
  return useQuery({
    queryKey: ["project-time-summary", projectId],
    queryFn: () => getProjectTimeSummary(projectId),
    enabled: !!projectId,
    refetchInterval: 60_000,
  });
}

export default useGetProjectTimeSummary;
