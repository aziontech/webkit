export const HEAP_BUDGET_MB = 3000

const MB = 1_000_000

export function heapBudgetMb(env = process.env) {
  const value = Number(env.DOCS_HEAP_BUDGET_MB)
  return Number.isFinite(value) && value > 0 ? value : HEAP_BUDGET_MB
}

export function heapVerdict(peakBytes, budgetMb = HEAP_BUDGET_MB) {
  const peakMb = Math.round(peakBytes / MB)
  const ok = peakMb <= budgetMb
  const message = ok
    ? `[docs] Live heap peaked at ${peakMb} MB (budget ${budgetMb} MB).`
    : `[docs] Live heap peaked at ${peakMb} MB, over the ${budgetMb} MB budget. Something keeps memory alive across files or routes; see apps/docs/README.md, "Build memory".`
  return { ok, peakMb, message }
}

export function peakTracker() {
  let peak = 0
  return {
    record(bytes) {
      peak = Math.max(peak, bytes)
    },
    get peak() {
      return peak
    }
  }
}

/** The used heap right after each full collection in a `v8.GCProfiler` report. */
export function liveAfterFullGc(report) {
  return (report?.statistics ?? [])
    .filter((entry) => entry.gcType === 'MarkSweepCompact')
    .map((entry) => entry.afterGC?.heapStatistics?.usedHeapSize)
    .filter((bytes) => typeof bytes === 'number')
}
