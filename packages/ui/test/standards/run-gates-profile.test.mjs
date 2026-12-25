import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import {
  countMatchesCeiling,
  lowerCountNote,
  verdict as assertionVerdict
} from '../../scripts/check-assertions.mjs'
import { completeVerdict } from '../../scripts/check-complete.mjs'
import { coverageVerdict } from '../../scripts/check-spec-coverage.mjs'
import {
  BRANCH_SKIPPED_GATES,
  DEFAULT_PROFILE,
  DERIVED_GATES,
  GATES,
  WARN_RESULT,
  formatTable,
  isBlocking,
  markWarning,
  parseGateArgs,
  profileEnv,
  selectGates
} from '../../scripts/run-gates.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..')
const BRANCH = { GATES_PROFILE: 'branch' }
const INTEGRATION = { GATES_PROFILE: 'integration' }

test('parseGateArgs takes --profile branch or integration, integration by default', () => {
  assert.equal(DEFAULT_PROFILE, 'integration')
  assert.equal(parseGateArgs([]).profile, 'integration')
  assert.equal(parseGateArgs(['--profile', 'branch']).profile, 'branch')
  assert.equal(parseGateArgs(['--profile=integration']).profile, 'integration')
  assert.throws(() => parseGateArgs(['--profile', 'nope']), /invalid --profile/)
  assert.throws(() => parseGateArgs(['--profile']), /invalid --profile/)
  assert.throws(() => parseGateArgs(['--profile', 'branch', '--only', 'browser']), /skips browser/)
})

test('the branch profile skips the full browser suite and keeps the touched browser tests', () => {
  assert.deepEqual(BRANCH_SKIPPED_GATES, ['browser'])
  const branch = selectGates(parseGateArgs(['--profile', 'branch'])).map((g) => g.id)
  assert.ok(!branch.includes('browser'))
  assert.ok(branch.includes('browser-touched'))
  assert.equal(branch.length, GATES.length - 1)
  const integration = selectGates(parseGateArgs([])).map((g) => g.id)
  assert.ok(integration.includes('browser'))
})

test('the derived gates are the ones the base branch settles with pnpm sync:base', () => {
  assert.deepEqual(
    [...DERIVED_GATES].sort(),
    ['catalog', 'change-scope', 'demos', 'exports', 'js-dts', 'llms', 'llms-size', 'size'].sort()
  )
  const scope = GATES.find((g) => g.id === 'change-scope')
  assert.deepEqual(scope.steps, [['node', 'scripts/check-change-scope.mjs']])
  assert.match(scope.label, /advisory/)
})

test('a derived failure only warns in the branch profile, and never counts as a pass', () => {
  const failedDerived = { id: 'catalog', derived: true, pass: false }
  const failedOther = { id: 'naming', pass: false }
  const branchWarn = markWarning(failedDerived, 'branch')
  assert.equal(branchWarn.warned, true)
  assert.equal(branchWarn.pass, false)
  assert.equal(isBlocking(branchWarn), false)
  assert.equal(isBlocking(markWarning(failedDerived, 'integration')), true)
  assert.equal(isBlocking(markWarning(failedOther, 'branch')), true)
  assert.equal(markWarning({ ...failedDerived, cancelled: true }, 'branch').warned, undefined)
  assert.equal(profileEnv({ A: '1' }, 'branch').GATES_PROFILE, 'branch')
  assert.equal(profileEnv({ GATES_PROFILE: 'branch' }).GATES_PROFILE, 'integration')
  const table = formatTable([
    { label: 'Catalog', steps: [['node', 'c.mjs']], ...branchWarn, seconds: 1 },
    { label: 'Naming', steps: [['node', 'n.mjs']], pass: true, seconds: 1 }
  ])
  assert.ok(table.includes(`| ${WARN_RESULT} |`))
  assert.match(table, /1 of 2 gates passed\. 1 derived gate\(s\) warned: .*pnpm sync:base/)
})

test('the assertion count may fall below the ceiling on a branch, never rise above it', () => {
  const result = { banned: [], counted: 5 }
  assert.equal(assertionVerdict(result, 6).ok, true)
  assert.equal(assertionVerdict({ banned: [], counted: 7 }, 6).ok, false)
  assert.equal(countMatchesCeiling(5, 6, BRANCH), true)
  assert.equal(countMatchesCeiling(5, 6, INTEGRATION), false)
  assert.equal(countMatchesCeiling(6, 6, INTEGRATION), true)
  assert.equal(countMatchesCeiling(7, 6, BRANCH), false)
  assert.match(lowerCountNote(5, 6, BRANCH), /pnpm sync:base/)
  assert.match(lowerCountNote(5, 6, INTEGRATION), /lower MAX_ASSERTIONS .* to 5/)
  assert.equal(lowerCountNote(6, 6, BRANCH), '')
})

test('spec coverage: fixed entries only note on a branch, new rows and growth still fail', () => {
  const base = { baseline: ['a::prop:x', 'b::prop:y'], exempt: { 'c::slot:z': 'why' } }
  const fixed = { ...base, open: ['a::prop:x'], keys: ['a::prop:x'] }
  assert.equal(coverageVerdict({ ...fixed, env: BRANCH }).failed, false)
  assert.deepEqual(coverageVerdict({ ...fixed, env: BRANCH }).shrunk, ['b::prop:y', 'c::slot:z'])
  assert.equal(coverageVerdict({ ...fixed, env: INTEGRATION }).failed, true)
  const fresh = { ...base, open: ['a::prop:x', 'b::prop:y', 'd::event:e'], keys: ['c::slot:z'] }
  assert.equal(coverageVerdict({ ...fresh, env: BRANCH }).failed, true)
  const steady = { ...base, open: ['a::prop:x', 'b::prop:y'], keys: ['c::slot:z'] }
  assert.equal(coverageVerdict({ ...steady, env: BRANCH }).failed, false)
  assert.equal(coverageVerdict({ ...steady, grown: ['e::prop:q'], env: BRANCH }).failed, true)
})

test('component complete: fixed gaps only note on a branch, new gaps still fail', () => {
  assert.equal(completeVerdict({ introduced: [], stale: ['x::examples'] }, BRANCH).failed, false)
  assert.equal(completeVerdict({ introduced: [], stale: ['x::examples'] }, BRANCH).staleNote, true)
  assert.equal(
    completeVerdict({ introduced: [], stale: ['x::examples'] }, INTEGRATION).failed,
    true
  )
  assert.equal(completeVerdict({ introduced: ['y::export'], stale: [] }, BRANCH).failed, true)
})

test('the pre-push hook runs the branch profile and names the full set', () => {
  const hook = readFileSync(resolve(ROOT, '.husky/pre-push'), 'utf8')
  assert.match(hook, /run gates -- --profile branch --bail --full/)
  assert.match(hook, /^echo .*run gates"?$/m)
})
