import { useMutation, useQueryClient } from "@tanstack/react-query";
import archiveProject from "@/fetchers/project/archive-project";

function useArchiveProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: archiveProject,
    // Covers both the active list and the one including archived projects.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["projects"] }),
  });
}

export default useArchiveProject;
