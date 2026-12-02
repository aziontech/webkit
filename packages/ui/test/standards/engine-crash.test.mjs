import assert from 'node:assert/strict'
import test from 'node:test'

import { engineCrash } from '../../scripts/lib/engine-crash.mjs'

const lostPage = [
  '\x1b[32m✓\x1b[39m firefox src/test/axe.test.ts (13 tests) 18ms',
  '\x1b[31mError\x1b[39m: Failed to run the test src/test/heading-alignment.test.ts.',
  'Caused by: Error: [vitest] Browser connection was closed while running tests. Was the page closed unexpectedly?',
  ' Test Files  59 passed (66)',
  '      Tests  1672 passed (3127)',
  '     Errors  1 error'
].join('\n')

const stalled = [
  ' ✓  firefox  src/utils/cn.test.ts (42 tests) 20ms',
  'Stalled: no test started or finished for 5 minutes. Running:',
  '  src/components/feedback/list-state/list-state.test.ts'
].join('\n')

test('a lost browser page or a stalled run with no failed test is an engine crash', () => {
  assert.equal(engineCrash(lostPage), 'Browser connection was closed while running tests')
  assert.equal(engineCrash(stalled), 'Stalled: no test started or finished')
})

test('a run with a failed test is never an engine crash, even when the page was lost too', () => {
  assert.equal(
    engineCrash(`${lostPage}\n \x1b[41m FAIL \x1b[49m firefox src/test/rtl.test.ts > rtl`),
    null
  )
  assert.equal(
    engineCrash(lostPage.replace('Tests  1672 passed', 'Tests  1 failed | 1671 passed')),
    null
  )
})

test('an ordinary failure is not an engine crash', () => {
  assert.equal(
    engineCrash(
      ' FAIL  firefox  src/test/marketing-layout.test.ts > clips\nAssertionError: expected'
    ),
    null
  )
  assert.equal(engineCrash(' Test Files  63 passed (63)'), null)
})
