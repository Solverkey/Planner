import { client } from "@kaneo/libs";

export type TimeSummaryRange = { from: string; to: string };

async function getProjectTimeSummary(
  projectId: string,
  range?: TimeSummaryRange,
) {
  const response = await client["time-entry"].project[
    ":projectId"
  ].summary.$get({
    param: { projectId },
    query: range ? { from: range.from, to: range.to } : {},
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error);
  }

  return response.json();
}

export default getProjectTimeSummary;
