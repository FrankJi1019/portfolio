import { useState, type FC } from "react"
import { useLighthouseRuns } from "./api/runs"
import RunsTable from "./components/RunsTable"
import { EmptyState, ErrorState, LoadingState } from "./components/StatusMessages"
import SummaryPanels from "./components/SummaryPanels"
import TopBar from "./components/TopBar"
import TrendChart from "./components/TrendChart"
import type { FormFactor } from "./types/lighthouse"

const App: FC = () => {
  const [formFactor, setFormFactor] = useState<FormFactor>("mobile")
  const { data: runs, isPending, isError, error, refetch } = useLighthouseRuns()

  const renderContent = () => {
    if (isPending) return <LoadingState />
    if (isError) return <ErrorState message={error.message} onRetry={() => void refetch()} />
    if (runs.length === 0) return <EmptyState />

    const latestResult = runs[0].results[formFactor]
    return (
      <>
        {latestResult ? (
          <SummaryPanels result={latestResult} formFactor={formFactor} />
        ) : (
          <p className="rounded-md border border-dashed border-line bg-surface px-4 py-6 text-center text-sm text-ink-muted">
            The latest run wasn't tested on {formFactor}. Switch device to see its results.
          </p>
        )}
        <TrendChart runs={runs} formFactor={formFactor} />
        <RunsTable runs={runs} formFactor={formFactor} />
      </>
    )
  }

  return (
    <div className="min-h-screen bg-canvas font-sans text-ink">
      <TopBar latestRun={runs?.[0]} formFactor={formFactor} onFormFactorChange={setFormFactor} />
      <main className="mx-auto max-w-7xl space-y-4 px-4 py-4 sm:px-6">{renderContent()}</main>
    </div>
  )
}

export default App
