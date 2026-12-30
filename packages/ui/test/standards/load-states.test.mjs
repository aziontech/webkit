import { test } from 'node:test'
import assert from 'node:assert/strict'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { readSpecText } from '../../../../contributing/hooks/lib/spec.mjs'

const SPECS = join(dirname(fileURLToPath(import.meta.url)), '../../../../.specs')

export const DATA_COMPONENTS = [
  'bar-list',
  'card-list',
  'chart',
  'contribution-graph',
  'conversation-history',
  'data-table',
  'donut-chart',
  'flow-diagram',
  'gauge-chart',
  'log-viewer',
  'map-chart',
  'stat-tile',
  'stat-tile-group',
  'timeline',
  'trace',
  'tracker',
  'tree'
]

export const LOAD_STATES = [
  ['loading', /\bloading\b/i],
  ['empty', /\bempty\b|\bno data\b/i],
  ['not enough data', /not enough data/i],
  ['failed to load', /\berror\b|\bfailed\b|couldn.t load/i],
  ['no match', /no match|matches nothing|no-match/i]
]

export function statesSection(markdown) {
  const start = markdown.search(/^## States\s*$/m)
  if (start < 0) return ''
  const rest = markdown.slice(start + 1)
  const next = rest.search(/^## /m)
  return next < 0 ? rest : rest.slice(0, next)
}

export function loadStateFindings(name, markdown) {
  const states = statesSection(markdown)
  if (!states) return [`${name}: no ## States section`]
  const bullet = states.split('\n').find((line) => /^- Load states\b/.test(line))
  if (!bullet) return [`${name}: ## States has no "- Load states" bullet (roadmap 1.11)`]
  return LOAD_STATES.filter(([, pattern]) => !pattern.test(bullet)).map(
    ([state]) => `${name}: the Load states bullet does not say how it handles "${state}"`
  )
}

test('every data component spec names its five load states (roadmap 1.11)', () => {
  const findings = DATA_COMPONENTS.flatMap((name) =>
    loadStateFindings(name, readSpecText(join(SPECS, `${name}.md`)))
  )
  assert.deepEqual(
    findings,
    [],
    'a data component keeps its box and handles loading, empty, not enough data, a failed load and no match; write each in one "- Load states" bullet under ## States'
  )
})

test('the check fails a spec that leaves a state out and passes one that names all five', () => {
  const partial =
    '## States\n\n- Load states: loading draws a Skeleton; empty draws a placeholder.\n'
  assert.equal(loadStateFindings('x', partial).length, 3)
  const full =
    '## States\n\n- Load states: loading, empty, not enough data, a failed load (error) and no match each keep the box.\n\n## Motion\n'
  assert.deepEqual(loadStateFindings('x', full), [])
  assert.deepEqual(loadStateFindings('x', '# X\n'), ['x: no ## States section'])
})
