import assert from 'node:assert/strict'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import test from 'node:test'

import { compileScript, parse } from 'vue/compiler-sfc'

import { readSpecText } from '../../../../contributing/hooks/lib/spec.mjs'
import { build, sourceProps } from '../../scripts/build-catalog.mjs'
import { exportTarget } from '../../scripts/lib/exports.mjs'
import { _resetCatalogCache, loadCatalog } from '../../src/catalog/catalog.js'
import { getComponent } from '../../src/catalog/queries.js'

const PKG_ROOT = fileURLToPath(new URL('../../', import.meta.url))
const exportsMap = JSON.parse(readFileSync(`${PKG_ROOT}package.json`, 'utf-8')).exports
const full = await build()
const { imports } = full

function sfcFile(target) {
  let file = `${PKG_ROOT}${target.replace(/^\.\//, '')}`
  if (/\/index\.(ts|js)$/.test(file))
    file = file.replace(/index\.(ts|js)$/, `${file.split('/').at(-2)}.vue`)
  if (!existsSync(file) && file.endsWith('.vue')) file = file.replace(/\.vue$/, '-root.vue')
  return file.endsWith('.vue') && existsSync(file) ? file : null
}

function declaredProps(file) {
  const { descriptor } = parse(readFileSync(file, 'utf-8'), { filename: file })
  if (!descriptor.scriptSetup) return []
  const { bindings } = compileScript(descriptor, {
    id: file,
    fs: { fileExists: existsSync, readFile: (path) => readFileSync(path, 'utf-8') }
  })
  return Object.entries(bindings ?? {})
    .filter(([name, type]) => type === 'props' && !name.endsWith('Modifiers'))
    .map(([name]) => name)
}

test('every prop a component, root or sub-component declares is in the catalog', () => {
  const missing = []
  let checked = 0
  for (const [subpath, entry] of Object.entries(imports)) {
    if (!['component', 'root', 'subcomponent'].includes(entry.kind)) continue
    const file = sfcFile(entry.target)
    if (!file) continue
    const listed = new Set((entry.props ?? []).map((prop) => prop.name))
    const absent = declaredProps(file).filter((name) => !listed.has(name))
    checked++
    if (absent.length) missing.push(`${subpath}: ${absent.join(', ')}`)
  }
  assert.ok(checked > 400, `checked ${checked} components`)
  assert.deepEqual(missing, [])
})

test('a sub-component with no spec of its own carries its typed props, defaults and JSDoc', () => {
  const content = imports['select-content'].props
  assert.deepEqual(
    content.map((prop) => prop.name),
    [
      'loading',
      'error',
      'moreRows',
      'loadingMore',
      'moreCount',
      'emptyTitle',
      'emptyDescription',
      'noMatch',
      'actionLabel',
      'actionIcon',
      'actionDisabledReason'
    ]
  )
  assert.deepEqual(content[0], {
    name: 'loading',
    type: 'boolean',
    default: 'false',
    required: 'false',
    doc: 'The options are loading: a loading row stands in for them.'
  })
  const pagination = imports['data-table-pagination']
  assert.deepEqual(
    pagination.props.map((prop) => prop.name),
    ['pageSizeOptions', 'total', 'manual', 'page', 'pageSize']
  )
  assert.equal(pagination.props[0].default, '[10, 25, 50, 100]')
  assert.deepEqual(pagination.models, ['page', 'pageSize'])
  for (const name of ['tabs-trigger', 'dialog-close', 'select-item', 'table-cell'])
    assert.ok(imports[name].props?.length, `${name} lists its props`)
})

test('props declared through an imported type and a defaults constant resolve', () => {
  const side = sourceProps(exportTarget(exportsMap['./transfer-list-source']))
  const title = side.find((prop) => prop.name === 'title')
  assert.equal(title?.type, 'string')
  assert.equal(title?.default, "''")
  assert.match(title?.doc ?? '', /accessible name/)
})

test('a spec row wins over the source for the same prop', () => {
  const spec = readSpecText(`${PKG_ROOT}../../.specs/button.md`)
  const row = spec.split('\n').find((line) => /^\|\s*`variant`/.test(line)) ?? ''
  const variant = imports.button.props.find((prop) => prop.name === 'variant')
  assert.ok(row.includes(variant.type.split(' | ')[0]), row)
  assert.equal(imports.button.props.filter((prop) => prop.name === 'variant').length, 1)
})

test('get_component returns the props and the v-model names of a sub-component', () => {
  const dir = mkdtempSync(join(tmpdir(), 'azion-ui-source-props-'))
  const path = join(dir, 'catalog.json')
  writeFileSync(path, JSON.stringify(full))
  const previous = process.env.AZION_UI_CATALOG_PATH
  process.env.AZION_UI_CATALOG_PATH = path
  _resetCatalogCache()
  try {
    const catalog = loadCatalog()
    const pagination = getComponent(catalog, 'data-table-pagination')
    assert.deepEqual(pagination.models, ['page', 'pageSize'])
    assert.ok(pagination.props.some((prop) => prop.name === 'manual'))
    const content = getComponent(catalog, 'select-content')
    assert.ok(content.props.some((prop) => prop.name === 'noMatch'))
    assert.deepEqual(getComponent(catalog, 'badge').models, [])
  } finally {
    if (previous === undefined) delete process.env.AZION_UI_CATALOG_PATH
    else process.env.AZION_UI_CATALOG_PATH = previous
    _resetCatalogCache()
    rmSync(dir, { recursive: true, force: true })
  }
})
