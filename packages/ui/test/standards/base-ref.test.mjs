import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import {
  BASE_BRANCH,
  MAIN_BRANCH,
  RELEASE_BRANCH,
  baseBranch
} from '../../scripts/lib/base-ref.mjs'

const SCRIPT = fileURLToPath(new URL('../../scripts/lib/base-ref.mjs', import.meta.url))

test('the base branch is the release branch while it is open, main after it merges', () => {
  assert.equal(RELEASE_BRANCH, 'feat/webkit-ai-ready')
  assert.equal(MAIN_BRANCH, 'main')
  assert.equal(baseBranch({ releaseOpen: () => true }), 'feat/webkit-ai-ready')
  assert.equal(baseBranch({ releaseOpen: () => false }), 'main')
  assert.ok([RELEASE_BRANCH, MAIN_BRANCH].includes(BASE_BRANCH))
  assert.ok(!BASE_BRANCH.startsWith('origin/'))
})

test('running the module prints the base branch and nothing else', () => {
  const result = spawnSync(process.execPath, [SCRIPT], { encoding: 'utf8' })
  assert.equal(result.status, 0, result.stderr)
  assert.equal(result.stdout, `${BASE_BRANCH}\n`)
})
