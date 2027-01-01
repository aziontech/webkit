import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'

import { PAGE_LIMITS } from '../../scripts/build-llms.mjs'
import {
  BASELINE,
  EXEMPT,
  GROWTH,
  LIMITS,
  TARGETS,
  compareBaseline,
  failed,
  kindOf,
  limitOf,
  overLimit,
  packagePages,
  pruned,
  packageSizes,
  sitePages,
  siteSizes,
  targetOf
} from '../../scripts/check-llms-size.mjs'

test('kinds and limits follow the page budget', () => {
  assert.equal(kindOf('package:components/button.md'), 'package')
  assert.equal(kindOf('package:llms.txt'), 'package-index')
  assert.equal(kindOf('site:blocks/auth/auth-sign-in.md'), 'site')
  assert.equal(kindOf('site:components/table/examples.md'), 'site-split')
  assert.equal(limitOf('package:foundations/tokens.md'), 40000)
  assert.equal(limitOf('package:llms.txt'), 50000)
  assert.equal(limitOf('site:components/table.md'), 48000)
  assert.equal(limitOf('site:blocks/ai/ai-chat/code.md'), 48000)
  assert.equal(kindOf('site:components/data-table/examples-2.md'), 'site-split')
  assert.equal(kindOf('site:blocks/ai/ai-chat/code-2.md'), 'site-split')
  assert.equal(kindOf('package:blocks/ai/ai-chat/api.md'), 'package-split')
  assert.equal(kindOf('package:foundations/icons/external.md'), 'package')
  assert.equal(kindOf('package:components.md'), 'package')
  assert.equal(kindOf('package:components-ai.md'), 'package')
  assert.equal(kindOf('site:llms.txt'), 'site-index')
  assert.equal(limitOf('site:llms.txt'), 50000)
  assert.equal(targetOf('site:llms.txt'), 30000)
  assert.equal(targetOf('package:llms.txt'), 30000)
  assert.ok(EXEMPT.has('llms-full.txt') && EXEMPT.has('llms-full-site.txt'))
})

test('the generator splits pages at the targets the gate warns on, under the limits it fails on', () => {
  assert.equal(PAGE_LIMITS.target, TARGETS.package)
  assert.equal(PAGE_LIMITS.siteTarget, TARGETS.site)
  assert.equal(PAGE_LIMITS.indexTarget, TARGETS['package-index'])
  assert.equal(PAGE_LIMITS.indexTarget, TARGETS['site-index'])
  assert.equal(PAGE_LIMITS.limit, LIMITS.package)
  assert.equal(PAGE_LIMITS.site, LIMITS.site)
  assert.equal(PAGE_LIMITS.index, LIMITS['package-index'])
  assert.equal(PAGE_LIMITS.split, LIMITS['site-split'])
  assert.equal(PAGE_LIMITS.split, LIMITS['package-split'])
  for (const kind of Object.keys(LIMITS)) assert.ok(TARGETS[kind] <= LIMITS[kind], kind)
})

test('no page is over its limit: the baseline is empty', () => {
  assert.deepEqual(JSON.parse(readFileSync(BASELINE, 'utf8')), {})
})

test('a new page over its limit fails; one under it passes', () => {
  const big = { 'package:components/x.md': LIMITS.package + 1 }
  assert.equal(failed(compareBaseline(big, {})), true)
  assert.deepEqual(compareBaseline(big, {}).over[0].key, 'package:components/x.md')
  const small = { 'package:components/x.md': LIMITS.package }
  assert.equal(failed(compareBaseline(small, {})), false)
})

test('a baselined page may grow by the tolerance, not more', () => {
  const recorded = 50000
  const key = 'package:components/x.md'
  const within = compareBaseline(
    { [key]: Math.floor(recorded * (1 + GROWTH)) },
    { [key]: recorded }
  )
  assert.equal(failed(within), false)
  const past = compareBaseline(
    { [key]: Math.floor(recorded * (1 + GROWTH)) + 1 },
    { [key]: recorded }
  )
  assert.equal(failed(past), true)
  assert.equal(past.grew[0].key, key)
})

test('the baseline only shrinks: an entry under its limit or gone fails until pruned', () => {
  const key = 'site:components/x.md'
  const under = compareBaseline({ [key]: 1000 }, { [key]: 60000 })
  assert.equal(failed(under), true)
  assert.equal(under.stale[0].key, key)
  const gone = compareBaseline({}, { [key]: 60000 })
  assert.equal(gone.stale[0].size, undefined)
  assert.deepEqual(pruned({ [key]: 60000 }, { [key]: 1000 }), {})
  assert.deepEqual(pruned({ [key]: 60000 }, { [key]: 55000 }), { [key]: 55000 })
  assert.deepEqual(pruned({ [key]: 50000 }, { [key]: 51000 }), { [key]: 50000 })
})

test('a page over its target but under its limit is a warning, not a failure', () => {
  const result = compareBaseline({ 'package:components/x.md': 25000 }, {})
  assert.equal(failed(result), false)
  assert.equal(result.warnings.length, 1)
})

test('overLimit lists only the pages over their limit, sorted', () => {
  assert.deepEqual(
    overLimit({
      'site:components/b.md': 49000,
      'package:components/a.md': 41000,
      'package:components/c.md': 100
    }),
    { 'package:components/a.md': 41000, 'site:components/b.md': 49000 }
  )
})

test('package pages skip the bulk dumps and the JSON API files', () => {
  const dir = mkdtempSync(join(tmpdir(), 'llms-size-'))
  try {
    mkdirSync(join(dir, 'components'))
    writeFileSync(join(dir, 'llms.txt'), 'a'.repeat(10))
    writeFileSync(join(dir, 'llms-full.txt'), 'a'.repeat(10))
    writeFileSync(join(dir, 'components/x.md'), 'abc')
    writeFileSync(join(dir, 'components/x.json'), '{}')
    assert.deepEqual(packagePages(dir), {
      'package:components/x.md': 3,
      'package:llms.txt': 10
    })
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('the site pages are the inlined component and block pages and llms.txt of the library build', async () => {
  const { sizes } = await sitePages({
    build: () => ({
      'components/x.md': '# X\n\n```vue\n<template />\n```',
      'components/x/examples.md': '# X examples',
      'components/x/api.md': '# X API',
      'blocks/g/g-x.md': '# G',
      'foundations/color.md': '# Color',
      'llms.txt': '# Azion UI',
      'llms-full.txt': '# Azion UI'
    })
  })
  assert.deepEqual(Object.keys(sizes).sort(), [
    'site:blocks/g/g-x.md',
    'site:components/x.md',
    'site:components/x/examples.md',
    'site:llms.txt'
  ])
  assert.equal(sizes['site:components/x.md'], '# X\n\n```vue\n<template />\n```'.length)
})

test('the baseline records only pages over their limit, with a size above it', () => {
  const baseline = JSON.parse(readFileSync(BASELINE, 'utf8'))
  for (const [key, size] of Object.entries(baseline)) {
    assert.ok(Number.isInteger(size), `${key} has no integer size`)
    assert.ok(size > limitOf(key), `${key} is recorded at ${size}, under its limit`)
  }
  assert.deepEqual(Object.keys(baseline), Object.keys(baseline).sort(), 'keys are not sorted')
})

test('package sizes come from any file map: Markdown pages and llms.txt, not the bulk dumps or JSON', () => {
  assert.deepEqual(
    packageSizes({
      'llms.txt': 'ab',
      'llms-full.txt': 'abc',
      'components-ai.md': 'abcd',
      'components/x.json': '{}'
    }),
    { 'package:llms.txt': 2, 'package:components-ai.md': 4 }
  )
  assert.deepEqual(siteSizes({ 'foundations/x.md': 'a', 'llms.txt': 'abc' }), {
    'site:llms.txt': 3
  })
})
