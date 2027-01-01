import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { listComponents, loadCatalogFrom } from '../../src/catalog/index.js'
import { formatView, runView } from '../../src/cli/query.js'
import { cleanup, cli, cliJson, makeProject } from './lib/cli-project.mjs'

test('search returns blocks, components and examples', () => {
  const dir = makeProject()
  try {
    const r = cliJson(dir, 'search', 'delete', 'confirmation')
    assert.equal(r.code, 0)
    assert.equal(r.json.query, 'delete confirmation')
    assert.equal(r.json.blocks[0].id, 'edit/edit-delete-dialog')
    assert.ok(r.json.components.some((c) => c.name === 'confirm-dialog'))
    const text = cli(dir, 'search', 'button')
    assert.match(text.stdout, /Components \(\d+\)\n {2}button /)
    assert.match(text.stdout, /Examples \([1-9]\d*\)\n {2}button › /)
  } finally {
    cleanup(dir)
  }
})

test('view shows a component API with an example, and a block with guidelines and SFC', () => {
  const dir = makeProject()
  try {
    const comp = cliJson(dir, 'view', 'button')
    assert.equal(comp.json.kind, 'component')
    assert.equal(comp.json.treeShakeableImport, '@aziontech/ui/button')
    assert.ok(comp.json.example.sfc.includes('<template>'))
    const text = cli(dir, 'view', 'button')
    assert.match(text.stdout, /import Button from '@aziontech\/ui\/button'/)
    assert.doesNotMatch(text.stdout, /Root only/)

    const compound = cli(dir, 'view', 'select')
    assert.match(compound.stdout, /^import Select from '@aziontech\/ui\/select'$/m)
    assert.match(
      compound.stdout,
      /Root only, no dot-notation parts: import SelectRoot from '@aziontech\/ui\/select-root'/
    )
    assert.doesNotMatch(compound.stdout, /import Select from '@aziontech\/ui\/select-root'/)

    const block = cli(dir, 'view', 'create/create-hub', '--variant', 'Connected')
    assert.equal(block.code, 0, block.stderr)
    assert.match(block.stdout, /npx @aziontech\/ui add create\/create-hub --variant Connected/)
    assert.match(block.stdout, /--- guidelines ---/)
    assert.match(block.stdout, /--- Connected\.vue ---\n<script setup/)

    const missing = cli(dir, 'view', 'no-such-thing')
    assert.equal(missing.code, 1)
    assert.match(missing.stderr, /No component or block "no-such-thing"/)
  } finally {
    cleanup(dir)
  }
})

test('view never prints more than an agent shows whole, and names the file it leaves out', () => {
  const catalog = loadCatalogFrom(fileURLToPath(new URL('../../catalog.json', import.meta.url)))
  const ids = [
    ...Object.keys(catalog.blocks),
    ...listComponents(catalog).components.map((c) => c.name)
  ]
  for (const id of ids) {
    const view = runView(catalog, id)
    assert.ok(JSON.stringify(view).length <= 48_000, `${id} --json: ${JSON.stringify(view).length}`)
    assert.ok(formatView(view).length <= 48_000, `${id}: ${formatView(view).length}`)
    if (view.kind === 'block' && !view.sfc)
      assert.ok(
        existsSync(new URL(`../../${view.sfcPath.split('@aziontech/ui/')[1]}`, import.meta.url))
      )
  }
  assert.ok(!runView(catalog, 'edit/edit-resource').sfc)
  assert.match(
    formatView(runView(catalog, 'edit/edit-resource')),
    /read node_modules\/@aziontech\/ui\/blocks/
  )
})
