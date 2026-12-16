import type { FC } from "react"

export const LoadingState: FC = () => (
  <div className="animate-pulse space-y-4 motion-reduce:animate-none" aria-busy="true" aria-label="Loading Lighthouse runs">
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="h-80 rounded-md border border-line bg-surface" />
      <div className="h-80 rounded-md border border-line bg-surface" />
    </div>
    <div className="h-72 rounded-md border border-line bg-surface" />
    <div className="h-80 rounded-md border border-line bg-surface" />
  </div>
)

interface ErrorStateProps {
  message: string
  onRetry?: () => void
}

export const ErrorState: FC<ErrorStateProps> = ({ message, onRetry }) => (
  <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-fail/40 bg-fail-tint px-4 py-3 text-sm">
    <div>
      <p className="font-semibold text-fail">Run history didn't load</p>
      <p className="text-ink">{message} Check your connection, then reload.</p>
    </div>
    {onRetry && (
      <button
        type="button"
        onClick={onRetry}
        className="rounded-md border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink hover:bg-canvas focus-visible:outline-2 focus-visible:outline-accent"
      >
        Reload runs
      </button>
    )}
  </div>
)

export const EmptyState: FC = () => (
  <div className="rounded-md border border-dashed border-line bg-surface px-4 py-10 text-center text-sm">
    <p className="font-semibold text-ink">No runs recorded yet</p>
    <p className="mt-1 text-ink-muted">Merge a branch into master to start the first Lighthouse run.</p>
  </div>
)
