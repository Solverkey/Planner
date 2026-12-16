import { client } from "@kaneo/libs";
import { HttpError } from "@/lib/http-error";

async function archiveProject({ id }: { id: string }) {
  const response = await client.project[":id"].archive.$put({ param: { id } });

  if (!response.ok) {
    throw await HttpError.fromResponse(response);
  }

  return response.json();
}

export default archiveProject;
