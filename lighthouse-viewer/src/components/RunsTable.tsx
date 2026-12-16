import type { FC } from "react"
import { CATEGORIES, FORM_FACTORS, METRICS, type FormFactor, type LighthouseRun } from "../types/lighthouse"
import { getCommitUrl } from "../config"
import { formatDateTime, formatMetric, shortenSha } from "../utils/format"
import {
  getMetricStatus,
  getPipelineStatus,
  getScoreStatus,
  RUN_STATUS_LABEL,
  STATUS_DOT_CLASS,
  STATUS_TEXT_CLASS,
} from "../utils/score"

interface RunsTableProps {
  runs: LighthouseRun[]
  formFactor: FormFactor
}

const headerCellClass = "whitespace-nowrap px-3 py-2 font-medium"
const linkClass = "text-accent hover:underline focus-visible:outline-2 focus-visible:outline-accent"
const valueColumnCount = CATEGORIES.length + METRICS.length + 1

const RunsTable: FC<RunsTableProps> = ({ runs, formFactor }) => {
  const deviceLabel = FORM_FACTORS.find(({ key }) => key === formFactor)?.label ?? formFactor

  return (
    <section aria-labelledby="runs-heading" className="rounded-md border border-line bg-surface">
      <div className="flex items-baseline justify-between border-b border-line px-4 py-2.5">
        <h2 id="runs-heading" className="text-sm font-semibold text-ink">
          Runs <span className="font-normal text-ink-muted">({deviceLabel})</span>
        </h2>
        <span className="text-xs text-ink-muted">{runs.length} runs, newest first. Result covers every device tested.</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-[13px]">
          <thead className="bg-canvas/60 text-xs text-ink-muted">
            <tr className="border-b border-line">
              <th scope="col" className={headerCellClass}>Pipeline result</th>
              <th scope="col" className={headerCellClass}>Run time</th>
              <th scope="col" className={headerCellClass}>Commit</th>
              {CATEGORIES.map(({ key, label, shortLabel }) => (
                <th key={key} scope="col" className={`${headerCellClass} text-right`}>
                  <abbr title={label} className="no-underline">{shortLabel}</abbr>
                </th>
              ))}
              {METRICS.map(({ key, label, name }) => (
                <th key={key} scope="col" className={`${headerCellClass} text-right`}>
                  <abbr title={name} className="no-underline">{label}</abbr>
                </th>
              ))}
              <th scope="col" className={headerCellClass}>
                <span className="sr-only">Report</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {runs.map((run) => {
              const pipelineStatus = getPipelineStatus(run)
              const result = run.results[formFactor]
              return (
                <tr key={run.id} className="hover:bg-canvas/70">
                  <td className="whitespace-nowrap px-3 py-2">
                    <span className="inline-flex items-center gap-1.5 text-ink">
                      <span className={`h-2 w-2 rounded-full ${STATUS_DOT_CLASS[pipelineStatus]}`} aria-hidden="true" />
                      {RUN_STATUS_LABEL[pipelineStatus]}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-ink">
                    <time dateTime={run.createdAt}>{formatDateTime(run.createdAt)}</time>
                  </td>
                  <td className="px-3 py-2">
                    <a href={getCommitUrl(run.commitSha)} target="_blank" rel="noopener noreferrer" className={`font-mono ${linkClass}`}>
                      {shortenSha(run.commitSha)}
                    </a>
                  </td>
                  {result ? (
                    <>
                      {CATEGORIES.map(({ key }) => (
                        <td key={key} className={`px-3 py-2 text-right font-semibold ${STATUS_TEXT_CLASS[getScoreStatus(result.scores[key])]}`}>
                          {result.scores[key]}
                        </td>
                      ))}
                      {METRICS.map((metric) => (
                        <td
                          key={metric.key}
                          className={`whitespace-nowrap px-3 py-2 text-right ${STATUS_TEXT_CLASS[getMetricStatus(result.metrics[metric.key], metric, formFactor)]}`}
                        >
                          {formatMetric(metric.key, result.metrics[metric.key])}
                        </td>
                      ))}
                      <td className="whitespace-nowrap px-3 py-2 text-right">
                        <a href={result.reportUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>
                          Report
                        </a>
                      </td>
                    </>
                  ) : (
                    <td colSpan={valueColumnCount} className="px-3 py-2 text-ink-muted">
                      Not tested on {deviceLabel.toLowerCase()} in this run
                    </td>
                  )}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default RunsTable
