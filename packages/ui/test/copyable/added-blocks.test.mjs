import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, rmSync, symlinkSync } from 'node:fs'
import { join } from 'node:path'

import { cleanup, cli, makeProject, PKG_ROOT } from '../cli/lib/cli-project.mjs'
import { consumerTypeErrors } from './consumer-app.mjs'

const BLOCKS = ['create/create-hub', 'view/view-table', 'top-bar/top-bar-auth']

function addedApp() {
  const dir = makeProject({}, { installAzionUi: true })
  symlinkSync(join(PKG_ROOT, 'node_modules/vue'), join(dir, 'node_modules/vue'), 'dir')
  for (const block of BLOCKS) {
    const r = cli(dir, 'add', block)
    assert.equal(r.code, 0, `${block}: ${r.stderr}`)
  }
  return dir
}

const appFiles = (dir) =>
  readdirSync(join(dir, 'src/views'))
    .filter((file) => /\.(vue|ts)$/.test(file))
    .map((file) => join(dir, 'src/views', file))

test('blocks whose copy catalog add renames type-check in a strict consumer app', () => {
  const app = addedApp()
  const broken = addedApp()
  try {
    const copies = appFiles(app).filter((file) => /\.[\w-]*copy\.ts$/.test(file))
    assert.deepEqual(copies.map((file) => file.slice(app.length + 1)).sort(), [
      'src/views/create-hub.hub-copy.ts',
      'src/views/top-bar-auth.auth-copy.ts',
      'src/views/view-table.table-copy.ts'
    ])
    rmSync(join(broken, 'src/views/create-hub.hub-copy.ts'))
    const errors = consumerTypeErrors([...appFiles(app), ...appFiles(broken)], {
      noUncheckedIndexedAccess: true
    })
    const inApp = errors.filter((line) => line.includes(app))
    assert.deepEqual(inApp, [], `${inApp.length} type error(s):\n${inApp.join('\n')}`)
    const missing = errors.filter(
      (line) => line.includes(broken) && /TS2307: .*'\.\/create-hub\.hub-copy'/.test(line)
    )
    assert.ok(missing.length > 0, `a missing copy catalog must fail:\n${errors.join('\n')}`)
  } finally {
    cleanup(app)
    cleanup(broken)
  }
})
