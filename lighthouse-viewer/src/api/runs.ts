import { useQuery } from "@tanstack/react-query"
import type { LighthouseRun } from "../types/lighthouse"

interface RunsResponse {
  runs: LighthouseRun[]
}

const API_BASE_URL: string | undefined = import.meta.env.VITE_API_BASE_URL

// Light check of the response shape so a broken API shows the error state instead of crashing the page.
const isRunsResponse = (data: unknown): data is RunsResponse =>
  typeof data === "object" &&
  data !== null &&
  Array.isArray((data as { runs?: unknown }).runs) &&
  (data as RunsResponse).runs.every((run) => typeof run.id === "string" && typeof run.createdAt === "string" && typeof run.results === "object")

const fetchRuns = async (): Promise<LighthouseRun[]> => {
  if (!API_BASE_URL) throw new Error("VITE_API_BASE_URL is not set, so the dashboard doesn't know where the API is.")

  const response = await fetch(`${API_BASE_URL.replace(/\/$/, "")}/lighthouse/runs`)
  if (!response.ok) throw new Error(`The API responded with ${response.status} ${response.statusText}.`)

  const data: unknown = await response.json()
  if (!isRunsResponse(data)) throw new Error("The API returned data in an unexpected format.")
  return data.runs
}

const sortNewestFirst = (runs: LighthouseRun[]): LighthouseRun[] =>
  [...runs].sort((a, b) => b.createdAt.localeCompare(a.createdAt))

export const useLighthouseRuns = () =>
  useQuery({
    queryKey: ["lighthouse-runs"],
    queryFn: async () => sortNewestFirst(await fetchRuns()),
    // Report links from the API expire after an hour, so refresh well before that.
    staleTime: 5 * 60 * 1000,
    refetchInterval: 30 * 60 * 1000,
  })
