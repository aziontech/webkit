import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

import {
  HEAP_BUDGET_MB,
  heapBudgetMb,
  heapVerdict,
  liveAfterFullGc,
  peakTracker
} from '../scripts/lib/heap-budget.mjs'

test('a peak under the budget passes and one over it fails', () => {
  assert.equal(heapVerdict(2_000_000_000, 3000).ok, true)
  const over = heapVerdict(3_200_000_000, 3000)
  assert.equal(over.ok, false)
  assert.equal(over.peakMb, 3200)
  assert.match(over.message, /over the 3000 MB budget/)
})

test('the budget leaves room under the heap limit of the build', () => {
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as {
    scripts: Record<string, string>
  }
  const limit = Number(pkg.scripts.build.match(/--max-old-space-size=(\d+)/)?.[1])
  assert.ok(HEAP_BUDGET_MB <= limit * 0.75, `budget ${HEAP_BUDGET_MB} MB, heap limit ${limit} MB`)
  assert.equal(heapBudgetMb({}), HEAP_BUDGET_MB)
  assert.equal(heapBudgetMb({ DOCS_HEAP_BUDGET_MB: '3000' }), 3000)
  assert.equal(heapBudgetMb({ DOCS_HEAP_BUDGET_MB: 'none' }), HEAP_BUDGET_MB)
})

test('the tracker keeps the highest sample', () => {
  const live = peakTracker()
  for (const bytes of [10, 40, 20]) live.record(bytes)
  assert.equal(live.peak, 40)
})

test('reads the live heap after full collections only, from the GC profiler report', () => {
  const entry = (gcType: string, usedHeapSize: number) => ({
    gcType,
    beforeGC: { heapStatistics: { usedHeapSize: usedHeapSize * 2 } },
    afterGC: { heapStatistics: { usedHeapSize } }
  })
  const report = {
    statistics: [
      entry('Scavenge', 900),
      entry('MarkSweepCompact', 300),
      entry('MarkSweepCompact', 500)
    ]
  }
  assert.deepEqual(liveAfterFullGc(report), [300, 500])
  assert.deepEqual(liveAfterFullGc(undefined), [])
})

test('the build runs under the heap budget and renders CSS one sheet at a time', () => {
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as {
    scripts: Record<string, string>
  }
  assert.match(pkg.scripts.build, /--import \.\/scripts\/heap-budget\.mjs/)
  const config = readFileSync(new URL('../vite.config.ts', import.meta.url), 'utf8')
  assert.match(config, /tailwindPerSheet\(\)/)
  assert.doesNotMatch(config, /from '@tailwindcss\/vite'/)
})
