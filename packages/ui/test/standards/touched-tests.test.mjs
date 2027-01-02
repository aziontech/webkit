import assert from 'node:assert/strict'
import { dirname, resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { componentDirs, testsForChanges } from '../../scripts/lib/touched-tests.mjs'
import { BROWSER_HINT } from '../../scripts/test-touched.mjs'

const PKG = resolve(dirname(fileURLToPath(import.meta.url)), '../..')

const TESTS = new Set([
  'src/components/overlay/dialog/dialog.test.ts',
  'src/components/overlay/dialog/dialog-motion.test.ts',
  'src/components/action/button/button.test.ts',
  'src/test/blocks/view/view-card.test.ts',
  'src/test/blocks/view.test.ts',
  'src/test/blocks/state.test.ts'
])

const options = {
  components: new Map([
    ['dialog', 'src/components/overlay/dialog'],
    ['button', 'src/components/action/button'],
    ['chip', 'src/components/input/chip']
  ]),
  exists: (path) => TESTS.has(path)
}

const map = (...changed) => testsForChanges(changed, options)

test('a change in a root component runs its test', () => {
  assert.deepEqual(map('packages/ui/src/components/overlay/dialog/dialog.vue'), [
    'src/components/overlay/dialog/dialog.test.ts'
  ])
})

test('a change in a sub-component runs the test of its root', () => {
  assert.deepEqual(
    map(
      'packages/ui/src/components/overlay/dialog/dialog-header/dialog-header.vue',
      'packages/ui/src/components/overlay/dialog/composables/use-dialog-motion-state.ts'
    ),
    ['src/components/overlay/dialog/dialog.test.ts']
  )
})

test('a change in an example runs the test of its component', () => {
  assert.deepEqual(map('packages/ui/examples/button/variants.vue'), [
    'src/components/action/button/button.test.ts'
  ])
})

test('a changed test file runs itself', () => {
  assert.deepEqual(map('packages/ui/src/components/overlay/dialog/dialog-motion.test.ts'), [
    'src/components/overlay/dialog/dialog-motion.test.ts',
    'src/components/overlay/dialog/dialog.test.ts'
  ])
})

test('a change in a block runs its own test and its group test', () => {
  assert.deepEqual(map('packages/ui/blocks/view/view-card/variants/loading.vue'), [
    'src/test/blocks/view.test.ts',
    'src/test/blocks/view/view-card.test.ts'
  ])
  assert.deepEqual(map('packages/ui/blocks/state/state-async-submit/state-async-submit.vue'), [
    'src/test/blocks/state.test.ts'
  ])
})

test('a test that does not exist is never run', () => {
  assert.deepEqual(map('packages/ui/src/components/input/chip/chip.vue'), [])
  assert.deepEqual(map('packages/ui/examples/unknown/default.vue'), [])
  assert.deepEqual(map('packages/ui/blocks/auth/auth-sign-in/auth-sign-in.vue'), [])
})

test('files outside components, examples and blocks run nothing', () => {
  assert.deepEqual(
    map(
      'packages/ui/scripts/run-gates.mjs',
      'packages/ui/src/utils/cn.ts',
      'packages/ui/src/components/overlay/README.md',
      'packages/theme/src/tokens/index.js',
      'ROADMAP.md'
    ),
    []
  )
})

test('every test is listed once, sorted', () => {
  assert.deepEqual(
    map(
      'packages/ui/examples/dialog/default.vue',
      'packages/ui/src/components/overlay/dialog/dialog.vue',
      'packages/ui/src/components/action/button/button.vue'
    ),
    ['src/components/action/button/button.test.ts', 'src/components/overlay/dialog/dialog.test.ts']
  )
})

test('componentDirs finds every component folder by its name', () => {
  const dirs = componentDirs(PKG)
  assert.equal(dirs.get('button'), 'src/components/action/button')
  assert.equal(dirs.get('dialog'), 'src/components/overlay/dialog')
})

test('a missing browser fails with one line that names the fix', () => {
  assert.equal(BROWSER_HINT.split('\n').length, 1)
  assert.match(BROWSER_HINT, /playwright install chromium/)
})
