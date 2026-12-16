import { client } from "@kaneo/libs";
import { HttpError } from "@/lib/http-error";

async function unarchiveProject({ id }: { id: string }) {
  const response = await client.project[":id"].unarchive.$put({
    param: { id },
  });

  if (!response.ok) {
    throw await HttpError.fromResponse(response);
  }

  return response.json();
}

export default unarchiveProject;
