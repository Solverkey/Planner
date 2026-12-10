import { client } from "@kaneo/libs";

async function getProjectTimeSummary(projectId: string) {
  const response = await client["time-entry"].project[
    ":projectId"
  ].summary.$get({
    param: { projectId },
    query: {},
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error);
  }

  return response.json();
}

export default getProjectTimeSummary;
