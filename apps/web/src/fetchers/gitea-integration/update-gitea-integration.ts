import { client } from "@kaneo/libs";
import type { InferRequestType } from "hono";

export type UpdateGiteaIntegrationRequest = InferRequestType<
  (typeof client)["gitea-integration"]["project"][":projectId"]["$patch"]
>["json"];

async function updateGiteaIntegration(
  projectId: string,
  json: UpdateGiteaIntegrationRequest,
) {
  const response = await client["gitea-integration"].project[
    ":projectId"
  ].$patch({
    param: { projectId },
    json,
  });

  if (!response.ok) {
    const error = await response
      .clone()
      .json()
      .catch(async () => ({
        message: (await response.text()) || "La petición ha fallado",
      }));
    throw new Error(
      typeof error === "object" && error && "message" in error
        ? String(error.message)
        : "La petición ha fallado",
    );
  }

  return response.json();
}

export default updateGiteaIntegration;
