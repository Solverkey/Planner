import { useQuery } from "@tanstack/react-query";
import { authClient } from "@/lib/auth-client";

type GetInvitationRequest = {
  invitationId: string;
};

function useGetInvitation({ invitationId }: GetInvitationRequest) {
  return useQuery({
    queryKey: ["invitation", invitationId],
    enabled: !!invitationId,
    queryFn: async () => {
      const { data, error } = await authClient.organization.getInvitation({
        query: {
          id: invitationId,
        },
      });

      if (error) {
        throw new Error(error.message || "Error al obtener la invitación");
      }

      return data;
    },
  });
}

export default useGetInvitation;
