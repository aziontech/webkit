import assert from 'node:assert/strict'
import { test } from 'node:test'

import { deployProblems } from '../scripts/lib/deploy-guard.mjs'

const head = 'a'.repeat(40)
const ready = {
  deployFilesDirty: false,
  dirty: false,
  head,
  branchHead: head,
  stamp: { commit: head, dirty: false }
}

test('a deploy starts only from the pushed branch, a clean tree and a build of HEAD', () => {
  assert.deepEqual(deployProblems(ready), [])
  assert.match(deployProblems({ ...ready, deployFilesDirty: true }).join(), /commit the deploy/)
  assert.match(deployProblems({ ...ready, dirty: true }).join(), /committed work/)
  assert.match(deployProblems({ ...ready, branchHead: 'b'.repeat(40) }).join(), /serves only/)
  assert.match(deployProblems({ ...ready, stamp: null }).join(), /no build stamp/)
  assert.match(
    deployProblems({ ...ready, stamp: { commit: 'c'.repeat(40), dirty: false } }).join(),
    /not built from HEAD/
  )
  assert.match(deployProblems({ ...ready, stamp: { commit: head, dirty: true } }).join(), /clean/)
})
