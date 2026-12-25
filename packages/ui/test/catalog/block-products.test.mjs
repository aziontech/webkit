import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { readBlocks } from '../../scripts/lib/blocks.mjs'
import { loadCatalogFrom } from '../../src/catalog/catalog.js'
import { getBlock, searchBlocks } from '../../src/catalog/queries.js'
import { resolveBlock } from '../../src/cli/blocks/resolve.js'

const PKG_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const catalog = loadCatalogFrom(join(PKG_ROOT, 'catalog.json'))
const naming = JSON.parse(readFileSync(join(PKG_ROOT, 'test/catalog/azion-products.json'), 'utf8'))
const CONSOLE_RESOURCES = [
  'Workloads',
  'Variables',
  'Network Lists',
  'Certificates',
  'Certificate Revocation Lists',
  'Deployments',
  'Environments',
  'Real-Time Purge',
  'Real-Time Metrics',
  'Marketplace',
  'Custom Pages'
]
const OFFICIAL = new Set([
  ...naming.products.map((p) => p.product),
  ...naming.deprecatedNames.map((d) => d.official),
  ...CONSOLE_RESOURCES
])
const DEPRECATED = new Set(naming.deprecatedNames.map((d) => d.deprecated))

function top(query) {
  const [first] = searchBlocks(catalog, query).matches
  return first ? `${first.id}${first.variant ? `#${first.variant}` : ''}` : null
}

test('every product a block or a variant names is an official Azion name', () => {
  const named = Object.entries(readBlocks(PKG_ROOT)).flatMap(([id, p]) => [
    ...(p.products || []).map((name) => [id, name]),
    ...p.variants.flatMap((v) => (v.products || []).map((name) => [`${id}#${v.name}`, name]))
  ])
  assert.ok(named.length > 30)
  const wrong = named.filter(([, name]) => !OFFICIAL.has(name) || DEPRECATED.has(name))
  assert.deepEqual(wrong, [])
})

test('a product name finds the block and the variant that draws it', () => {
  assert.equal(top('workload'), 'detail/detail-resource#Service')
  assert.equal(top('workload settings'), 'edit/edit-resource#DeployableSettings')
  assert.equal(top('firewall'), 'detail/detail-resource#Policy')
  assert.equal(top('connectors'), 'view/view-connectors')
  assert.equal(top('custom pages'), 'view/view-custom-pages')
  assert.equal(top('firewall rules'), 'view/view-rule-list#Firewall')
  assert.equal(top('waf'), 'view/view-waf-tuning')
  assert.equal(top('network lists'), 'view/view-network-lists')
  assert.equal(top('create network list'), 'edit/edit-variables#NetworkList')
  assert.equal(top('edit network list'), 'edit/edit-variables#NetworkList')
  assert.equal(top('real-time purge'), 'create/create-page#CreatePurge')
  assert.equal(top('certificate revocation lists'), 'view/view-revocation-lists')
  const certificate = searchBlocks(catalog, 'certificates').matches[0]
  assert.equal(certificate.variant, 'Certificate')
  assert.ok(certificate.products.includes('Certificates'))
})

test('get_block and add take a product alias for a generic variant', () => {
  const hit = getBlock(catalog, 'detail/detail-resource', { variant: 'Workload' })
  assert.equal(hit.variant, 'Service')
  const settings = getBlock(catalog, 'edit/edit-resource', { variant: 'FirewallSettings' })
  assert.equal(settings.variant, 'PolicySettings')
  assert.deepEqual(
    settings.variants.find((v) => v.name === 'PolicySettings'),
    {
      name: 'PolicySettings',
      summary: settings.variants.find((v) => v.name === 'PolicySettings').summary,
      aliases: ['FirewallSettings'],
      products: ['Firewall']
    }
  )
  const added = resolveBlock(
    { root: PKG_ROOT, version: 'test' },
    catalog,
    'detail/detail-resource',
    {
      variant: 'workload-overview'
    }
  )
  assert.equal(added.ok, true)
  assert.equal(added.variant.name, 'ServiceOverview')
})

test('an alias that repeats a variant name is rejected', () => {
  const root = mkdtempSync(join(tmpdir(), 'block-alias-'))
  process.on('exit', () => rmSync(root, { recursive: true, force: true }))
  const dir = join(root, 'blocks', 'view', 'view-sample')
  mkdirSync(join(dir, 'variants'), { recursive: true })
  writeFileSync(join(dir, 'view-sample.vue'), '<template><div /></template>\n')
  writeFileSync(join(dir, 'variants', 'one.vue'), '<template><div /></template>\n')
  writeFileSync(
    join(dir, 'block.json'),
    JSON.stringify({
      id: 'view/view-sample',
      name: 'ViewSample',
      title: 'View Sample',
      primary: { name: 'Default', file: 'view-sample.vue' },
      variants: [{ name: 'One', file: 'variants/one.vue', aliases: ['Default'] }]
    })
  )
  assert.throws(() => readBlocks(root), /alias "Default" of One is already a variant or alias/)
})
