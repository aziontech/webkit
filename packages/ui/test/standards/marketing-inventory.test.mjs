import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

import { build } from '../../scripts/build-catalog.mjs'
import {
  currentItems,
  findDeadTargets,
  findLost,
  findUnlisted,
  INVENTORY_PATH,
  updateInventory
} from '../../scripts/check-marketing-inventory.mjs'

const catalogWith = (imports, blocks = {}) => ({ imports, blocks })

test('an item that leaves the catalog is lost unless renamed or removed is recorded', () => {
  const inventory = {
    renamed: { 'old-band': 'new-band' },
    removed: { 'dead-band': 'unused by the site; use media-split' },
    items: [
      { id: 'old-band', surface: 'site' },
      { id: 'dead-band', surface: 'site' },
      { id: 'gone-band', surface: 'site' },
      { id: 'block:shell/shell-site', surface: 'site' }
    ]
  }
  const catalog = catalogWith(
    { 'new-band': { surface: 'site' }, button: { surface: 'app' } },
    { 'shell/shell-site': {}, 'shell/shell-console': {} }
  )
  assert.deepEqual(findLost(inventory, catalog), ['gone-band'])
})

test('update adds new marketing and docs items and never drops one', () => {
  const inventory = { renamed: {}, removed: {}, items: [{ id: 'kept', surface: 'site' }] }
  const catalog = catalogWith({ 'doc-card': { surface: 'docs' }, button: { surface: 'app' } })
  const ids = updateInventory(inventory, catalog).items.map((i) => i.id)
  assert.deepEqual(ids, ['doc-card', 'kept'])
  assert.deepEqual(
    currentItems(catalog).map((i) => i.id),
    ['doc-card']
  )
})

test('a current marketing or docs item missing from the inventory is unlisted', () => {
  const inventory = { items: [{ id: 'hero-section', surface: 'site' }] }
  const catalog = catalogWith(
    { 'hero-section': { surface: 'site' }, 'doc-hero': { surface: 'docs' }, button: {} },
    { 'shell/shell-docs': {}, 'shell/shell-console': {} }
  )
  assert.deepEqual(findUnlisted(inventory, catalog), ['block:shell/shell-docs', 'doc-hero'])
})

test('a rename resolves to a current item, directly or through another record', () => {
  const inventory = {
    renamed: {
      a: 'tabs (compact)',
      b: 'a',
      c: 'dropped',
      d: 'internal to tabs',
      e: 'gone, as composed in tabs',
      f: 'block:shell/shell-site',
      g: 'block:shell/site',
      h: 'h'
    },
    removed: { dropped: 'unused' },
    items: []
  }
  const catalog = catalogWith({ tabs: {} }, { 'shell/shell-site': {} })
  assert.deepEqual(findDeadTargets(inventory, catalog), [
    { from: 'e', to: 'gone' },
    { from: 'g', to: 'block:shell/site' },
    { from: 'h', to: 'h' }
  ])
})

test('the package still carries every marketing and docs item in the inventory', async () => {
  const inventory = JSON.parse(readFileSync(INVENTORY_PATH, 'utf8'))
  const catalog = await build()
  assert.deepEqual(findLost(inventory, catalog), [])
  assert.deepEqual(findDeadTargets(inventory, catalog), [])
})
