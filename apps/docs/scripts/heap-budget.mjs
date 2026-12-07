import { GCProfiler } from 'node:v8'

import { heapBudgetMb, heapVerdict, liveAfterFullGc, peakTracker } from './lib/heap-budget.mjs'

// V8's GC profiler records the heap size right after each collection. Reading
// process.memoryUsage() from a PerformanceObserver instead measured whenever the event loop got
// to the callback, so on a busy CI runner it counted garbage allocated since the collection
// (3.3 GB on CI against 2.0 GB locally for the same commit). The profiler is restarted every few
// seconds so its records never pile up.
const live = peakTracker()
let profiler = new GCProfiler()
profiler.start()

const collect = () => {
  const stats = profiler.stop()
  for (const bytes of liveAfterFullGc(stats)) live.record(bytes)
}

const rotate = setInterval(() => {
  collect()
  profiler = new GCProfiler()
  profiler.start()
}, 5000)
rotate.unref()

process.on('exit', (code) => {
  clearInterval(rotate)
  collect()
  const verdict = heapVerdict(live.peak, heapBudgetMb())
  if (verdict.ok) {
    console.log(verdict.message)
    return
  }
  console.error(verdict.message)
  if (code === 0) process.exitCode = 1
})
