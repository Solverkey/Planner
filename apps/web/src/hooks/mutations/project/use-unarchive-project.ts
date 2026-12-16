import { useMutation, useQueryClient } from "@tanstack/react-query";
import unarchiveProject from "@/fetchers/project/unarchive-project";

function useUnarchiveProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: unarchiveProject,
    // Covers both the active list and the one including archived projects.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["projects"] }),
  });
}

export default useUnarchiveProject;
