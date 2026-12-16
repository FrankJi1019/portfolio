import type { FC } from "react"
import { CATEGORIES, FORM_FACTORS, METRICS, type FormFactor, type FormFactorResult } from "../types/lighthouse"
import { formatMetric } from "../utils/format"
import { getMetricStatus, getScoreStatus, STATUS_DOT_CLASS, STATUS_TEXT_CLASS } from "../utils/score"
import AnimatedValue from "./AnimatedValue"

interface SummaryPanelsProps {
  result: FormFactorResult
  formFactor: FormFactor
}

const panelClass = "rounded-md border border-line bg-surface"
const panelHeaderClass = "border-b border-line px-4 py-2.5 text-sm font-semibold text-ink"
const formatScore = (value: number) => String(Math.round(value))

const SummaryPanels: FC<SummaryPanelsProps> = ({ result, formFactor }) => {
  const deviceLabel = FORM_FACTORS.find(({ key }) => key === formFactor)?.label ?? formFactor

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <section aria-labelledby="scores-heading" className={`${panelClass} flex flex-col`}>
        <h2 id="scores-heading" className={panelHeaderClass}>
          Category scores <span className="font-normal text-ink-muted">({deviceLabel}, latest run)</span>
        </h2>
        <dl className="grid flex-1 grid-cols-2 [&>div:nth-child(-n+2)]:border-b [&>div:nth-child(odd)]:border-r">
          {CATEGORIES.map(({ key, label, description }) => {
            const status = getScoreStatus(result.scores[key])
            return (
              <div key={key} className="flex flex-col border-line p-4">
                <dt className="flex items-center gap-1.5 text-xs font-medium text-ink">
                  <span className={`h-2 w-2 shrink-0 rounded-full ${STATUS_DOT_CLASS[status]}`} aria-hidden="true" />
                  {label}
                </dt>
                <dd className="mt-0.5 text-xs leading-snug text-ink-muted">{description}</dd>
                <dd className="mt-auto pt-3">
                  <AnimatedValue value={result.scores[key]} format={formatScore} className={`text-3xl font-semibold ${STATUS_TEXT_CLASS[status]}`} />
                </dd>
              </div>
            )
          })}
        </dl>
      </section>

      <section aria-labelledby="metrics-heading" className={panelClass}>
        <h2 id="metrics-heading" className={panelHeaderClass}>
          Performance metrics <span className="font-normal text-ink-muted">({deviceLabel}, latest run)</span>
        </h2>
        <dl className="divide-y divide-line">
          {METRICS.map((metric) => {
            const value = result.metrics[metric.key]
            const status = getMetricStatus(value, metric, formFactor)
            return (
              <div key={metric.key} className="flex items-center justify-between gap-4 px-4 py-2.5">
                <div className="min-w-0">
                  <dt className="flex items-center gap-1.5 text-xs font-medium text-ink">
                    <span className={`h-2 w-2 shrink-0 rounded-full ${STATUS_DOT_CLASS[status]}`} aria-hidden="true" />
                    {metric.name} ({metric.label})
                  </dt>
                  <dd className="mt-0.5 text-xs text-ink-muted">{metric.description}</dd>
                </div>
                <dd className="shrink-0">
                  <AnimatedValue
                    value={value}
                    format={(displayed) => formatMetric(metric.key, displayed)}
                    className={`text-xl font-semibold ${STATUS_TEXT_CLASS[status]}`}
                  />
                </dd>
              </div>
            )
          })}
        </dl>
      </section>
    </div>
  )
}

export default SummaryPanels
