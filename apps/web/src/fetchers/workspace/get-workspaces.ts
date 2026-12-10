import { authClient } from "@/lib/auth-client";

const getWorkspaces = async () => {
  const { data, error } = await authClient.organization.list();

  if (error) {
    throw new Error(
      error.message || "Error al obtener los espacios de trabajo",
    );
  }

  return data || [];
};

export default getWorkspaces;
