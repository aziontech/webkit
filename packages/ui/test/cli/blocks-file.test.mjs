import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'

import { planDoctor } from '../../src/cli/doctor.js'
import { devSetupWarnings, routedPageCount } from '../../src/cli/doctor/blocks-check.js'
import azionUi from '../../src/vite-plugin.js'

function app(files) {
  const dir = mkdtempSync(join(tmpdir(), 'azion-ui-blocks-file-'))
  const all = { 'package.json': '{"name":"app","version":"1.0.0"}', ...files }
  for (const [rel, text] of Object.entries(all)) {
    mkdirSync(dirname(join(dir, rel)), { recursive: true })
    writeFileSync(join(dir, rel), text)
  }
  return dir
}

const blocksCheck = (dir) => planDoctor(dir).find((c) => c.check === 'blocks file')

const ROUTER =
  "export default [{ path: '/', component: Home }, { path: '/workloads', component: List }]\n"

test('an app with no routed page is not asked for a blocks file', () => {
  const dir = app({ 'src/App.vue': '<template><main /></template>\n' })
  try {
    assert.equal(routedPageCount(dir), 0)
    assert.equal(blocksCheck(dir), undefined)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('routed pages with no azion-ui.blocks.json fail doctor', () => {
  const dir = app({ 'src/router/index.ts': ROUTER, 'src/pages/workloads.vue': '<template />' })
  try {
    assert.equal(routedPageCount(dir), 2)
    const check = blocksCheck(dir)
    assert.equal(check.status, 'fail')
    assert.match(check.detail, /no azion-ui\.blocks\.json/)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('a blocks file that records no block fails, one that records a block passes', () => {
  const dir = app({ 'src/router/index.ts': ROUTER, 'azion-ui.blocks.json': '{"blocks":{}}' })
  try {
    assert.equal(blocksCheck(dir).status, 'fail')
    assert.match(blocksCheck(dir).detail, /records no block/)
    writeFileSync(
      join(dir, 'azion-ui.blocks.json'),
      JSON.stringify({ blocks: { 'view/view-table': { files: [] } } })
    )
    assert.equal(blocksCheck(dir).status, 'ok')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('the Vite plugin warns at dev start when the blocks file or the lint config is missing', () => {
  const dir = app({ 'src/router/index.ts': ROUTER })
  try {
    assert.equal(devSetupWarnings(dir).length, 2)
    const warned = []
    const plugin = azionUi()
    const logger = { warn: (message) => warned.push(message) }
    plugin.configResolved({ root: dir, command: 'build', logger })
    assert.deepEqual(warned, [])
    plugin.configResolved({ root: dir, command: 'serve', logger })
    assert.equal(warned.length, 2)
    assert.match(warned[0], /azion-ui\.blocks\.json/)
    assert.match(warned[1], /ESLint config/)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
