import { useMutation } from "@tanstack/react-query";
import { authClient } from "@/lib/auth-client";

type UpdateUserProfileRequest = {
  name?: string;
  locale?: string;
  image?: string;
};

function useUpdateUserProfile() {
  return useMutation({
    mutationFn: async ({ name, locale, image }: UpdateUserProfileRequest) => {
      const { data, error } = await authClient.updateUser({
        name,
        locale,
        ...(image !== undefined ? { image } : {}),
      });

      if (error) {
        throw new Error(
          error.message || "Error al actualizar el perfil de usuario",
        );
      }

      return data;
    },
  });
}

export default useUpdateUserProfile;
