import { useMutation } from "@tanstack/react-query";
import { authClient } from "@/lib/auth-client";

type DeleteWorkspaceRequest = {
  workspaceId: string;
};

function useDeleteWorkspace() {
  return useMutation({
    mutationFn: async ({ workspaceId }: DeleteWorkspaceRequest) => {
      const { data, error } = await authClient.organization.delete({
        organizationId: workspaceId,
      });

      if (error) {
        throw new Error(
          error.message || "Error al eliminar el espacio de trabajo",
        );
      }

      return data;
    },
  });
}

export default useDeleteWorkspace;
