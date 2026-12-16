export type FormFactor = "mobile" | "desktop"

export type CategoryKey = "performance" | "accessibility" | "best-practices" | "seo"

export type CategoryScores = Record<CategoryKey, number>

export type MetricKey = "fcp" | "lcp" | "tbt" | "cls" | "si"

// Timings in milliseconds; CLS is unitless.
export type MetricValues = Record<MetricKey, number>

// The representative (median) report for one device in one pipeline run.
export interface FormFactorResult {
  scores: CategoryScores
  metrics: MetricValues
  reportUrl: string
}

export interface LighthouseRun {
  id: string
  createdAt: string
  commitSha: string
  // Runs from before desktop testing was added only have mobile results.
  results: Partial<Record<FormFactor, FormFactorResult>>
}

export const FORM_FACTORS: ReadonlyArray<{ key: FormFactor; label: string }> = [
  { key: "mobile", label: "Mobile" },
  { key: "desktop", label: "Desktop" },
]

export interface CategoryDefinition {
  key: CategoryKey
  label: string
  shortLabel: string
  description: string
}

export const CATEGORIES: ReadonlyArray<CategoryDefinition> = [
  { key: "performance", label: "Performance", shortLabel: "Perf", description: "How fast the page loads and responds" },
  { key: "accessibility", label: "Accessibility", shortLabel: "A11y", description: "How usable the page is with assistive tech" },
  { key: "best-practices", label: "Best Practices", shortLabel: "BP", description: "Security and modern web standards" },
  { key: "seo", label: "SEO", shortLabel: "SEO", description: "How well search engines can read the page" },
]

export interface MetricLimits {
  good: number
  poor: number
}

export interface MetricDefinition {
  key: MetricKey
  label: string
  name: string
  description: string
  // Lighthouse's own scoring limits (p10 and median): at or below `good` is good, above `poor` is poor.
  limits: Record<FormFactor, MetricLimits>
}

export const METRICS: ReadonlyArray<MetricDefinition> = [
  {
    key: "fcp",
    label: "FCP",
    name: "First Contentful Paint",
    description: "Time until the first text or image appears",
    limits: { mobile: { good: 1800, poor: 3000 }, desktop: { good: 934, poor: 1600 } },
  },
  {
    key: "lcp",
    label: "LCP",
    name: "Largest Contentful Paint",
    description: "Time until the largest text or image appears",
    limits: { mobile: { good: 2500, poor: 4000 }, desktop: { good: 1200, poor: 2400 } },
  },
  {
    key: "tbt",
    label: "TBT",
    name: "Total Blocking Time",
    description: "Time the page is too busy to respond to input",
    limits: { mobile: { good: 200, poor: 600 }, desktop: { good: 150, poor: 350 } },
  },
  {
    key: "cls",
    label: "CLS",
    name: "Cumulative Layout Shift",
    description: "How much the layout moves while loading",
    limits: { mobile: { good: 0.1, poor: 0.25 }, desktop: { good: 0.1, poor: 0.25 } },
  },
  {
    key: "si",
    label: "SI",
    name: "Speed Index",
    description: "How quickly the visible content fills in",
    limits: { mobile: { good: 3387, poor: 5800 }, desktop: { good: 1311, poor: 2300 } },
  },
]
