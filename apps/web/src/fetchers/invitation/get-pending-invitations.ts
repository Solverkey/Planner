import { client } from "@kaneo/libs";
import type { WorkspaceUserInvitation } from "@/types/workspace-user";

export async function getPendingInvitations(): Promise<
  WorkspaceUserInvitation[]
> {
  const response = await client.invitation.pending.$get();

  if (!response.ok) {
    throw new Error("Error al obtener las invitaciones pendientes");
  }

  return response.json();
}
