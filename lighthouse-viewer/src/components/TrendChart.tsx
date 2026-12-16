import { useState, type FC } from "react"
import {
  CATEGORIES,
  FORM_FACTORS,
  METRICS,
  type CategoryKey,
  type FormFactor,
  type FormFactorResult,
  type LighthouseRun,
  type MetricDefinition,
  type MetricKey,
} from "../types/lighthouse"
import { formatDateTime, formatMetric, shortenSha } from "../utils/format"
import { FAIL_BELOW, WARN_BELOW } from "../utils/score"
import LineChart, { type ChartPoint, type ChartReferenceLine, type ChartSeries } from "./LineChart"

interface TrendChartProps {
  runs: LighthouseRun[]
  formFactor: FormFactor
}

type ChartView = "scores" | MetricKey

interface DeviceRun {
  run: LighthouseRun
  result: FormFactorResult
}

const SERIES_CLASS: Record<CategoryKey, { stroke: string; fill: string; swatch: string }> = {
  performance: { stroke: "stroke-series-performance", fill: "fill-series-performance", swatch: "bg-series-performance" },
  accessibility: { stroke: "stroke-series-accessibility", fill: "fill-series-accessibility", swatch: "bg-series-accessibility" },
  "best-practices": { stroke: "stroke-series-best-practices", fill: "fill-series-best-practices", swatch: "bg-series-best-practices" },
  seo: { stroke: "stroke-series-seo", fill: "fill-series-seo", swatch: "bg-series-seo" },
}

const VIEWS: ReadonlyArray<{ key: ChartView; label: string }> = [
  { key: "scores", label: "Scores" },
  ...METRICS.map(({ key, label }) => ({ key, label })),
]

const tabClass = (isActive: boolean) =>
  `rounded-md px-2.5 py-1 text-xs font-medium focus-visible:outline-2 focus-visible:outline-accent ${isActive ? "bg-ink text-surface" : "text-ink-muted hover:bg-canvas hover:text-ink"}`

// Rounds the tick spacing to 1, 2, 2.5 or 5 times a power of ten so axis labels stay readable.
const getNiceStep = (range: number, targetTicks: number): number => {
  const rawStep = range / targetTicks
  const magnitude = 10 ** Math.floor(Math.log10(rawStep))
  const multiplier = [1, 2, 2.5, 5, 10].find((candidate) => candidate * magnitude >= rawStep) ?? 10
  return multiplier * magnitude
}

const buildTooltip = (label: string, value: string, run: LighthouseRun) =>
  `${label} ${value}, ${formatDateTime(run.createdAt)}, ${shortenSha(run.commitSha)}`

const buildScoreChart = (deviceRuns: DeviceRun[], hiddenSeries: ReadonlySet<CategoryKey>) => {
  const lowestScore = Math.min(...deviceRuns.flatMap(({ result }) => Object.values(result.scores)))
  const yMin = Math.max(0, Math.floor((Math.min(lowestScore, FAIL_BELOW) - 5) / 10) * 10)
  const series: ChartSeries[] = CATEGORIES.filter(({ key }) => !hiddenSeries.has(key)).map(({ key, label }) => ({
    key,
    strokeClass: SERIES_CLASS[key].stroke,
    fillClass: SERIES_CLASS[key].fill,
    points: deviceRuns.map(({ run, result }) => ({
      id: run.id,
      createdAt: run.createdAt,
      value: result.scores[key],
      tooltip: buildTooltip(label, String(result.scores[key]), run),
    })),
  }))
  const referenceLines: ChartReferenceLine[] = [
    { value: WARN_BELOW, label: `warn <${WARN_BELOW}`, strokeClass: "stroke-warn" },
    { value: FAIL_BELOW, label: `fail <${FAIL_BELOW}`, strokeClass: "stroke-fail" },
  ]
  const yTicks = Array.from({ length: (100 - yMin) / 10 + 1 }, (_, index) => yMin + index * 10)
  return { series, referenceLines, yDomain: [yMin, 100] as [number, number], yTicks, formatTick: String }
}

const buildMetricChart = (deviceRuns: DeviceRun[], metric: MetricDefinition, formFactor: FormFactor) => {
  const { good, poor } = metric.limits[formFactor]
  const points: ChartPoint[] = deviceRuns.map(({ run, result }) => ({
    id: run.id,
    createdAt: run.createdAt,
    value: result.metrics[metric.key],
    tooltip: buildTooltip(metric.label, formatMetric(metric.key, result.metrics[metric.key]), run),
  }))
  const yMax = Math.max(...points.map(({ value }) => value), poor) * 1.1
  const step = getNiceStep(yMax, 4)
  const yTicks = Array.from({ length: Math.floor(yMax / step) + 1 }, (_, index) => Number((index * step).toFixed(4)))
  return {
    series: [{ key: metric.key, strokeClass: "stroke-accent", fillClass: "fill-accent", points }],
    referenceLines: [
      { value: good, label: `good ≤${formatMetric(metric.key, good)}`, strokeClass: "stroke-pass" },
      { value: poor, label: `poor >${formatMetric(metric.key, poor)}`, strokeClass: "stroke-fail" },
    ],
    yDomain: [0, yMax] as [number, number],
    yTicks,
    formatTick: (value: number) => formatMetric(metric.key, value),
  }
}

const TrendChart: FC<TrendChartProps> = ({ runs, formFactor }) => {
  const [view, setView] = useState<ChartView>("scores")
  const [hiddenSeries, setHiddenSeries] = useState<ReadonlySet<CategoryKey>>(new Set())
  const deviceLabel = FORM_FACTORS.find(({ key }) => key === formFactor)?.label ?? formFactor
  const selectedMetric = METRICS.find(({ key }) => key === view)

  const deviceRuns: DeviceRun[] = [...runs]
    .reverse()
    .flatMap((run) => {
      const result = run.results[formFactor]
      return result ? [{ run, result }] : []
    })

  const toggleSeries = (key: CategoryKey) =>
    setHiddenSeries((current) => {
      const next = new Set(current)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })

  const chart = selectedMetric ? buildMetricChart(deviceRuns, selectedMetric, formFactor) : buildScoreChart(deviceRuns, hiddenSeries)

  return (
    <section aria-labelledby="trend-heading" className="rounded-md border border-line bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-2.5">
        <h2 id="trend-heading" className="text-sm font-semibold text-ink">
          Trend by run <span className="font-normal text-ink-muted">({deviceLabel})</span>
        </h2>
        <div className="flex flex-wrap gap-1" role="group" aria-label="Chart view">
          {VIEWS.map(({ key, label }) => (
            <button key={key} type="button" aria-pressed={view === key} onClick={() => setView(key)} className={tabClass(view === key)}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex min-h-9 flex-wrap items-center gap-1.5 px-4 pt-3 text-xs text-ink-muted">
        {selectedMetric ? (
          <p>
            <span className="font-medium text-ink">{selectedMetric.name}.</span> {selectedMetric.description}. Lower is better.
          </p>
        ) : (
          CATEGORIES.map(({ key, label }) => {
            const isVisible = !hiddenSeries.has(key)
            return (
              <button
                key={key}
                type="button"
                aria-pressed={isVisible}
                onClick={() => toggleSeries(key)}
                className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 focus-visible:outline-2 focus-visible:outline-accent ${isVisible ? "border-line text-ink" : "border-dashed border-line text-ink-muted"}`}
              >
                <span className={`h-2 w-2 rounded-full ${isVisible ? SERIES_CLASS[key].swatch : "bg-line"}`} aria-hidden="true" />
                {label}
              </button>
            )
          })
        )}
      </div>

      <div className="p-4 pt-2">
        {deviceRuns.length === 0 ? (
          <p className="py-10 text-center text-sm text-ink-muted">No {deviceLabel.toLowerCase()} results recorded yet.</p>
        ) : (
          <LineChart
            key={`${view}-${formFactor}`}
            ariaLabel={`${selectedMetric?.name ?? "Category scores"}, ${deviceLabel.toLowerCase()}, last ${deviceRuns.length} runs`}
            xLabels={deviceRuns.map(({ run }) => ({ id: run.id, createdAt: run.createdAt }))}
            {...chart}
          />
        )}
      </div>
    </section>
  )
}

export default TrendChart
