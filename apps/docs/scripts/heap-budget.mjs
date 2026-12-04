import { constants, PerformanceObserver } from 'node:perf_hooks'

import { heapBudgetMb, heapVerdict, peakTracker } from './lib/heap-budget.mjs'

const live = peakTracker()

const observer = new PerformanceObserver((list) => {
  for (const entry of list.getEntries()) {
    if (entry.detail?.kind === constants.NODE_PERFORMANCE_GC_MAJOR) {
      live.record(process.memoryUsage().heapUsed)
    }
  }
})
observer.observe({ entryTypes: ['gc'] })

process.on('exit', (code) => {
  observer.disconnect()
  const verdict = heapVerdict(live.peak, heapBudgetMb())
  if (verdict.ok) {
    console.log(verdict.message)
    return
  }
  console.error(verdict.message)
  if (code === 0) process.exitCode = 1
})
