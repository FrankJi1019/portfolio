// Writes summary.json next to Lighthouse CI's filesystem output (manifest.json + reports),
// so the dashboard only has to read ~1 KB per run instead of the full ~500 KB reports.
//
// Usage: node scripts/summarize-lighthouse.mjs <reports-dir> [commit-sha]
// The commit defaults to $GITHUB_SHA, which GitHub Actions sets automatically.

import { readFile, writeFile } from "node:fs/promises"
import path from "node:path"

const SCHEMA_VERSION = 1

const CATEGORY_KEYS = ["performance", "accessibility", "best-practices", "seo"]

const METRIC_AUDITS = {
  fcp: "first-contentful-paint",
  lcp: "largest-contentful-paint",
  tbt: "total-blocking-time",
  cls: "cumulative-layout-shift",
  si: "speed-index",
}

const fail = (message) => {
  console.error(`summarize-lighthouse: ${message}`)
  process.exit(1)
}

const readJson = async (filePath) => {
  try {
    return JSON.parse(await readFile(filePath, "utf8"))
  } catch (error) {
    fail(`could not read ${filePath}: ${error.message}`)
  }
}

const summarizeReport = (report, jsonFile, htmlFile) => {
  const scores = Object.fromEntries(
    CATEGORY_KEYS.map((key) => {
      const score = report.categories[key]?.score
      if (typeof score !== "number") fail(`${jsonFile} has no "${key}" score`)
      return [key, Math.round(score * 100)]
    }),
  )

  const metrics = Object.fromEntries(
    Object.entries(METRIC_AUDITS).map(([key, auditId]) => {
      const value = report.audits[auditId]?.numericValue
      if (typeof value !== "number") fail(`${jsonFile} has no "${auditId}" value`)
      return [key, key === "cls" ? Number(value.toFixed(4)) : Math.round(value)]
    }),
  )

  return { scores, metrics, reportFile: htmlFile, jsonFile, testedUrl: report.requestedUrl }
}

const main = async () => {
  const [reportsDir, commitArg] = process.argv.slice(2)
  if (!reportsDir) fail("missing <reports-dir> argument")

  const commitSha = commitArg ?? process.env.GITHUB_SHA
  if (!commitSha) fail("missing commit: pass it as the second argument or set GITHUB_SHA")

  const manifest = await readJson(path.join(reportsDir, "manifest.json"))
  const representativeEntries = manifest.filter((entry) => entry.isRepresentativeRun)
  if (representativeEntries.length === 0) fail("manifest.json has no representative run")

  const results = {}
  const fetchTimes = []

  for (const entry of representativeEntries) {
    // The manifest holds absolute paths from the machine that ran Lighthouse, so use the file names only.
    const jsonFile = path.basename(entry.jsonPath)
    const htmlFile = path.basename(entry.htmlPath)
    const report = await readJson(path.join(reportsDir, jsonFile))
    const formFactor = report.configSettings?.formFactor

    if (formFactor !== "mobile" && formFactor !== "desktop") fail(`${jsonFile} has unknown form factor "${formFactor}"`)
    if (results[formFactor]) fail(`more than one representative ${formFactor} run in manifest.json`)

    results[formFactor] = summarizeReport(report, jsonFile, htmlFile)
    fetchTimes.push(report.fetchTime)
  }

  const summary = {
    schemaVersion: SCHEMA_VERSION,
    createdAt: fetchTimes.sort()[0],
    commitSha,
    results,
  }

  const summaryPath = path.join(reportsDir, "summary.json")
  await writeFile(summaryPath, `${JSON.stringify(summary, null, 2)}\n`)
  console.log(`summarize-lighthouse: wrote ${summaryPath} (${Object.keys(results).join(", ")})`)
}

await main()
