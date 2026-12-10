import { authClient } from "@/lib/auth-client";

export type DeleteWorkspaceUserRequest = {
  workspaceId: string;
  userId: string;
};

async function deleteWorkspaceUser({
  workspaceId,
  userId,
}: DeleteWorkspaceUserRequest) {
  const { data, error } = await authClient.organization.removeMember({
    organizationId: workspaceId,
    memberIdOrEmail: userId,
  });

  if (error) {
    throw new Error(
      error.message || "Error al eliminar al miembro del espacio de trabajo",
    );
  }

  return data;
}

export default deleteWorkspaceUser;
