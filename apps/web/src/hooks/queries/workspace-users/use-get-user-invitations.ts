import { useQuery } from "@tanstack/react-query";
import { authClient } from "@/lib/auth-client";

function useGetUserInvitations() {
  return useQuery({
    queryKey: ["user-invitations"],
    queryFn: async () => {
      const { data, error } =
        await authClient.organization.listUserInvitations();

      if (error) {
        throw new Error(
          error.message || "Error al obtener las invitaciones del usuario",
        );
      }

      return data;
    },
  });
}

export default useGetUserInvitations;
