import type { MetricKey } from "../types/lighthouse"

const dateTimeFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
})

const shortDateFormatter = new Intl.DateTimeFormat(undefined, {
  day: "numeric",
  month: "short",
})

export const formatDateTime = (isoDate: string): string => dateTimeFormatter.format(new Date(isoDate))

export const formatShortDate = (isoDate: string): string => shortDateFormatter.format(new Date(isoDate))

export const shortenSha = (sha: string): string => sha.slice(0, 7)

export const formatMetric = (key: MetricKey, value: number): string => {
  if (key === "cls") return value.toFixed(3)
  if (value < 1000) return `${Math.round(value)} ms`
  return `${(value / 1000).toFixed(1)} s`
}
