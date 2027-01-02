import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const BUDGETS_FILE = fileURLToPath(new URL('../build-budgets.json', import.meta.url))

let cached = null

export function readBudgets(file = BUDGETS_FILE) {
  if (file !== BUDGETS_FILE) return JSON.parse(readFileSync(file, 'utf8'))
  cached ??= JSON.parse(readFileSync(file, 'utf8'))
  return cached
}

export function budget(group, key, budgets = readBudgets()) {
  const entry = budgets[group]?.[key]
  if (!entry) throw new Error(`build-budgets.json has no ${group}.${key}`)
  return entry
}

function referenceRun() {
  const started = performance.now()
  const rows = Array.from({ length: 30_000 }, (_, index) => ({
    id: `row-${(index * 7919) % 30_000}`,
    label: `Label ${index}`,
    tags: [index % 3, index % 5, index % 7]
  }))
  rows.sort((a, b) => a.id.localeCompare(b.id))
  const text = JSON.stringify(rows)
  const parsed = JSON.parse(text)
  let matches = 0
  for (const match of text.matchAll(/"label":"Label (\d+)7"/g)) matches += match[1].length
  if (!parsed.length || matches < 0) throw new Error('the reference run did no work')
  return performance.now() - started
}

function referenceMs(runs = 5) {
  referenceRun()
  const times = Array.from({ length: runs }, referenceRun).sort((a, b) => a - b)
  return times[Math.floor(runs / 2)]
}

export function hostFactor({ budgets = readBudgets(), measured = referenceMs() } = {}) {
  const { hostMs, maxFactor } = budgets.calibration
  return Math.min(maxFactor, Math.max(1, measured / hostMs))
}

export function timeProblem(key, seconds, { factor = 1, budgets = readBudgets() } = {}) {
  const { limit } = budget('times', key, budgets)
  const scaled = limit * factor
  if (seconds <= scaled) return null
  const scale = factor > 1 ? ` (${limit} s scaled by ${factor.toFixed(2)} for this machine)` : ''
  return `${key} took ${seconds.toFixed(1)} s, over its ${scaled.toFixed(1)} s limit${scale}. Make it faster, or raise the limit in scripts/build-budgets.json with a Budget-raise line and a DECISIONS row.`
}

export function sizeProblem(key, value, { budgets = readBudgets() } = {}) {
  const { limit, unit } = budget('sizes', key, budgets)
  if (value <= limit) return null
  return `${key} is ${value} ${unit}, over its ${limit} ${unit} limit. Shrink it, or raise the limit in scripts/build-budgets.json with a Budget-raise line and a DECISIONS row.`
}
