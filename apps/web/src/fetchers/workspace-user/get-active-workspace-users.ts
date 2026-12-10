import { authClient } from "@/lib/auth-client";

export type GetActiveWorkspaceUsersRequest = {
  workspaceId: string;
};

async function getActiveWorkspaceUsers({
  workspaceId,
}: GetActiveWorkspaceUsersRequest) {
  const { data, error } = await authClient.organization.listMembers({
    query: {
      organizationId: workspaceId,
    },
  });

  if (error) {
    throw new Error(
      error.message || "Error al obtener los miembros del espacio de trabajo",
    );
  }

  return data || [];
}

export default getActiveWorkspaceUsers;
