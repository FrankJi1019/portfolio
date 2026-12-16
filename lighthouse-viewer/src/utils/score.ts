import {
  CATEGORIES,
  type CategoryScores,
  type FormFactor,
  type LighthouseRun,
  type MetricDefinition,
} from "../types/lighthouse"

// Same limits as the assertions in portfolio/lighthouserc.json: warn below 90, fail below 80.
export const WARN_BELOW = 90
export const FAIL_BELOW = 80

export type Status = "pass" | "warn" | "fail"

const STATUS_ORDER: Status[] = ["pass", "warn", "fail"]

const getWorstStatus = (statuses: Status[]): Status =>
  statuses.reduce<Status>((worst, status) => (STATUS_ORDER.indexOf(status) > STATUS_ORDER.indexOf(worst) ? status : worst), "pass")

export const getScoreStatus = (score: number): Status => {
  if (score < FAIL_BELOW) return "fail"
  if (score < WARN_BELOW) return "warn"
  return "pass"
}

export const getScoresStatus = (scores: CategoryScores): Status =>
  getWorstStatus(CATEGORIES.map(({ key }) => getScoreStatus(scores[key])))

// The pipeline checks every device, so its result is the worst category across all of them.
export const getPipelineStatus = (run: LighthouseRun): Status =>
  getWorstStatus(Object.values(run.results).map((result) => getScoresStatus(result.scores)))

export const getMetricStatus = (value: number, metric: MetricDefinition, formFactor: FormFactor): Status => {
  const { good, poor } = metric.limits[formFactor]
  if (value > poor) return "fail"
  if (value > good) return "warn"
  return "pass"
}

export const STATUS_TEXT_CLASS: Record<Status, string> = {
  pass: "text-pass",
  warn: "text-warn",
  fail: "text-fail",
}

export const STATUS_PILL_CLASS: Record<Status, string> = {
  pass: "bg-pass-tint text-pass",
  warn: "bg-warn-tint text-warn",
  fail: "bg-fail-tint text-fail",
}

export const STATUS_DOT_CLASS: Record<Status, string> = {
  pass: "bg-pass",
  warn: "bg-warn",
  fail: "bg-fail",
}

export const RUN_STATUS_LABEL: Record<Status, string> = {
  pass: "Passed",
  warn: "Passed with warnings",
  fail: "Failed",
}
