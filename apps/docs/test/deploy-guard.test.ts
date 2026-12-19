import assert from 'node:assert/strict'
import { test } from 'node:test'

import { azionCliProblem, deployProblems } from '../scripts/lib/deploy-guard.mjs'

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

test('a deploy and a rollback need Azion CLI 4.28.0 or newer', () => {
  for (const version of ['4.28.0', '4.28.3', '4.29.0', '4.100.0', '5.0.0'])
    assert.equal(azionCliProblem(`Azion CLI ${version}\n`), null, version)
  for (const version of ['4.26.2', '4.27.9', '3.99.0'])
    assert.match(
      azionCliProblem(`Azion CLI ${version}\n`) ?? '',
      new RegExp(`4\\.28\\.0 or newer, and this is ${version.replaceAll('.', '\\.')}:`)
    )
  for (const output of [undefined, null, '', 'command not found'])
    assert.match(azionCliProblem(output) ?? '', /gave no version/)
})
