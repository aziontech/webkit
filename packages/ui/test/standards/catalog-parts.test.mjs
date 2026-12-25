import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, test } from 'node:test'

import { diffSurface, surfaceFromCatalog } from '../../scripts/check-api-diff.mjs'
import { collectFindings } from '../../scripts/check-complete.mjs'
import { apiFromCatalog, diffApi, loadMigrations } from '../../scripts/check-migrations.mjs'
import { apiFromSources, extractSources } from '../../scripts/lib/catalog-parts.mjs'

const CATALOG = 'packages/ui/catalog.json'
let dir
let base
let head

const edit = (file, change) =>
  writeFileSync(join(dir, file), change(readFileSync(join(dir, file), 'utf8')))

before(() => {
  dir = mkdtempSync(join(tmpdir(), 'catalog-parts-'))
  extractSources('HEAD', dir)
  base = apiFromSources(dir)
  writeFileSync(join(dir, CATALOG), JSON.stringify(base))
  writeFileSync(join(dir, 'packages/ui/.size-limit.json'), '[]')
  edit('.specs/doc-card.md', (text) =>
    text.replace(/^(\| `icon` +\| — )/m, '| `ribbon` | — | A test slot. |\n$1')
  )
  edit('packages/ui/package.json', (text) => {
    const pkg = JSON.parse(text)
    pkg.exports['./new-card'] = pkg.exports['./doc-card']
    delete pkg.exports['./doc-steps']
    return JSON.stringify(pkg)
  })
  head = apiFromSources(dir)
})

after(() => rmSync(dir, { recursive: true, force: true }))

test('the API is read from the sources, so a stale catalog.json hides no change', () => {
  assert.equal(JSON.parse(readFileSync(join(dir, CATALOG), 'utf8')).imports['new-card'], undefined)
  const found = diffSurface(surfaceFromCatalog(base), surfaceFromCatalog(head)).map(
    (c) => `${c.subpath} ${c.area} ${c.name} ${c.kind}`
  )
  assert.ok(found.includes('doc-card slot ribbon added'), found.join('\n'))
  assert.ok(found.includes('new-card export new-card added'))
  assert.ok(found.includes('doc-steps export doc-steps removed'))
})

test('a removed export without a codemod entry is uncovered with a stale catalog.json', () => {
  const none = { ...loadMigrations(), components: {}, removed: {} }
  const { uncovered } = diffApi(apiFromCatalog(base), apiFromCatalog(head), none)
  assert.ok(
    uncovered.some((line) => line.startsWith('export doc-steps was removed')),
    uncovered.join('\n')
  )
})

test('a new export without a size budget is incomplete with a stale catalog.json', () => {
  assert.ok(collectFindings(dir, head).has('new-card::size-budget'))
  assert.equal(collectFindings(dir, base).has('new-card::size-budget'), false)
})
