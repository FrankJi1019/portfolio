import type { FC } from "react"
import { FORM_FACTORS, type FormFactor, type LighthouseRun } from "../types/lighthouse"
import { getCommitUrl } from "../config"
import { formatDateTime, shortenSha } from "../utils/format"
import { getPipelineStatus, RUN_STATUS_LABEL, STATUS_DOT_CLASS, STATUS_PILL_CLASS } from "../utils/score"

interface TopBarProps {
  latestRun: LighthouseRun | undefined
  formFactor: FormFactor
  onFormFactorChange: (formFactor: FormFactor) => void
}

const focusClass = "focus-visible:outline-2 focus-visible:outline-accent"

const TopBar: FC<TopBarProps> = ({ latestRun, formFactor, onFormFactorChange }) => {
  const status = latestRun ? getPipelineStatus(latestRun) : null
  const latestReportUrl = latestRun?.results[formFactor]?.reportUrl

  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3 sm:px-6">
        <div className="mr-auto">
          <h1 className="text-sm font-semibold text-ink">Lighthouse dashboard</h1>
          <p className="text-xs text-ink-muted">www.frankji.com, runs on every push to master</p>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink-muted">
          {latestRun && status && (
            <>
              <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 font-medium ${STATUS_PILL_CLASS[status]}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT_CLASS[status]}`} aria-hidden="true" />
                {RUN_STATUS_LABEL[status]}
              </span>
              <span>
                Last run <time dateTime={latestRun.createdAt} className="text-ink">{formatDateTime(latestRun.createdAt)}</time>
              </span>
              <a href={getCommitUrl(latestRun.commitSha)} target="_blank" rel="noopener noreferrer" className={`font-mono text-accent hover:underline ${focusClass}`}>
                {shortenSha(latestRun.commitSha)}
              </a>
            </>
          )}

          <div role="group" aria-label="Device" className="inline-flex rounded-md border border-line p-0.5">
            {FORM_FACTORS.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                aria-pressed={formFactor === key}
                onClick={() => onFormFactorChange(key)}
                className={`rounded px-2.5 py-1 font-medium ${focusClass} ${formFactor === key ? "bg-ink text-surface" : "text-ink-muted hover:text-ink"}`}
              >
                {label}
              </button>
            ))}
          </div>

          {latestReportUrl && (
            <a
              href={latestReportUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`rounded-md border border-line px-2.5 py-1 font-medium text-ink hover:bg-canvas ${focusClass}`}
            >
              Open latest report
            </a>
          )}
        </div>
      </div>
    </header>
  )
}

export default TopBar
