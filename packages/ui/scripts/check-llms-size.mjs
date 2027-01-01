#!/usr/bin/env node

import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import { PAGE_LIMITS } from './build-llms.mjs'

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url))
export const PKG = resolve(SCRIPT_DIR, '..')
export const LLMS = join(PKG, 'llms')
export const BASELINE = join(SCRIPT_DIR, 'llms-size-baseline.json')

export const LIMITS = {
  package: PAGE_LIMITS.limit,
  'package-index': PAGE_LIMITS.index,
  'package-split': PAGE_LIMITS.split,
  site: PAGE_LIMITS.site,
  'site-index': PAGE_LIMITS.index,
  'site-split': PAGE_LIMITS.split
}

export const TARGETS = {
  package: PAGE_LIMITS.target,
  'package-index': PAGE_LIMITS.indexTarget,
  'package-split': PAGE_LIMITS.split,
  site: PAGE_LIMITS.siteTarget,
  'site-index': PAGE_LIMITS.indexTarget,
  'site-split': PAGE_LIMITS.split
}

export const GROWTH = 0.02

export const EXEMPT = new Set(['llms-full.txt', 'llms-full-site.txt'])

const SPLIT_PAGE = /\/(?:(?:examples|code)(?:-\d+)?|api)\.md$/

export function kindOf(key) {
  const at = key.indexOf(':')
  const surface = key.slice(0, at)
  const path = key.slice(at + 1)
  if (path === 'llms.txt') return `${surface}-index`
  if (surface === 'package') return SPLIT_PAGE.test(path) ? 'package-split' : 'package'
  return SPLIT_PAGE.test(path) ? 'site-split' : 'site'
}

export const limitOf = (key) => LIMITS[kindOf(key)]
export const targetOf = (key) => TARGETS[kindOf(key)]

function walk(dir) {
  if (!existsSync(dir)) return []
  return readdirSync(dir).flatMap((name) => {
    const file = join(dir, name)
    return statSync(file).isDirectory() ? walk(file) : [file]
  })
}

export function packageSizes(files) {
  const sizes = {}
  for (const [path, text] of Object.entries(files)) {
    if (EXEMPT.has(path)) continue
    if (!path.endsWith('.md') && path !== 'llms.txt') continue
    sizes[`package:${path}`] = String(text).length
  }
  return sizes
}

export function packagePages(llmsDir = LLMS) {
  return packageSizes(
    Object.fromEntries(
      walk(llmsDir).map((file) => [
        relative(llmsDir, file).split('\\').join('/'),
        readFileSync(file, 'utf8')
      ])
    )
  )
}

const SITE_INLINED =
  /^(?:llms\.txt|(?:blocks\/.+|components\/[a-z0-9-]+(?:\/examples(?:-\d+)?)?)\.md)$/

export function siteSizes(files) {
  const sizes = {}
  for (const [path, text] of Object.entries(files))
    if (SITE_INLINED.test(path)) sizes[`site:${path}`] = String(text).length
  return sizes
}

async function inlineBuild() {
  const { buildLlms } = await import('./build-llms.mjs')
  return buildLlms(undefined, { inline: true })
}

export async function sitePages({ build = inlineBuild } = {}) {
  return { sizes: siteSizes(await build()), source: 'inline build' }
}

export function compareBaseline(sizes, baseline) {
  const over = []
  const grew = []
  const stale = []
  const shrank = []
  const warnings = []
  for (const [key, size] of Object.entries(sizes)) {
    const limit = limitOf(key)
    const recorded = baseline[key]
    if (size > limit) {
      if (recorded === undefined) over.push({ key, size, limit })
      else if (size > Math.floor(recorded * (1 + GROWTH))) grew.push({ key, size, recorded })
      else if (size < recorded) shrank.push({ key, size, recorded })
    } else if (size > targetOf(key)) warnings.push({ key, size, target: targetOf(key) })
  }
  for (const [key, recorded] of Object.entries(baseline)) {
    const size = sizes[key]
    if (size === undefined || size <= limitOf(key)) stale.push({ key, size, recorded })
  }
  const byKey = (a, b) => a.key.localeCompare(b.key)
  return {
    over: over.sort(byKey),
    grew: grew.sort(byKey),
    stale: stale.sort(byKey),
    shrank: shrank.sort(byKey),
    warnings: warnings.sort(byKey)
  }
}

export const failed = ({ over, grew, stale }) => over.length + grew.length + stale.length > 0

export function overLimit(sizes) {
  return Object.fromEntries(
    Object.entries(sizes)
      .filter(([key, size]) => size > limitOf(key))
      .sort(([a], [b]) => a.localeCompare(b))
  )
}

export function pruned(baseline, sizes) {
  return Object.fromEntries(
    Object.entries(baseline)
      .filter(([key]) => sizes[key] !== undefined && sizes[key] > limitOf(key))
      .map(([key, recorded]) => [key, Math.min(recorded, sizes[key])])
      .sort(([a], [b]) => a.localeCompare(b))
  )
}

const kb = (n) => `${(n / 1000).toFixed(1)}k`

function readBaseline() {
  return existsSync(BASELINE) ? JSON.parse(readFileSync(BASELINE, 'utf8')) : null
}

function writeBaseline(data) {
  writeFileSync(BASELINE, JSON.stringify(data, null, 2) + '\n')
}

export async function main(argv = []) {
  const { sizes: site, source } = await sitePages()
  const sizes = { ...packagePages(), ...site }
  if (argv.includes('--update')) {
    const next = overLimit(sizes)
    writeBaseline(next)
    console.log(
      `llms-size-baseline.json updated: ${Object.keys(next).length} page(s) over their limit.`
    )
    return 0
  }
  const baseline = readBaseline()
  if (!baseline) {
    console.error(
      'No llms-size-baseline.json: run `node scripts/check-llms-size.mjs --update` once.'
    )
    return 1
  }
  if (argv.includes('--prune')) {
    const next = pruned(baseline, sizes)
    writeBaseline(next)
    console.log(
      `llms-size-baseline.json pruned: ${Object.keys(baseline).length - Object.keys(next).length} entr(ies) removed, sizes lowered to today, nothing added.`
    )
    return 0
  }
  const result = compareBaseline(sizes, baseline)
  if (argv.includes('--json')) {
    console.log(JSON.stringify({ source, ...result }, null, 2))
    return failed(result) ? 1 : 0
  }
  const pages = Object.keys(sizes).length
  const known = Object.keys(baseline).length
  if (result.warnings.length) {
    console.log(
      `⚠ ${result.warnings.length} page(s) over their target (package ${kb(TARGETS.package)}, site ${kb(TARGETS.site)}, llms.txt ${kb(TARGETS['package-index'])}), under the limit: the generator splits a page at its target, so regenerate llms/ or move more reference${argv.includes('--targets') ? ':' : ' (--targets lists them).'}`
    )
    if (argv.includes('--targets'))
      for (const w of result.warnings) console.log(`  ${w.key}  ${kb(w.size)} > ${kb(w.target)}`)
  }
  if (result.shrank.length)
    console.log(
      `Note: ${result.shrank.length} baselined page(s) shrank; \`node scripts/check-llms-size.mjs --prune\` records the lower size.`
    )
  if (!failed(result)) {
    console.log(
      `✓ llms-size: ${pages} pages measured (site pages from the ${source}), ${known} known over the limit, none new, none grown.`
    )
    return 0
  }
  for (const o of result.over)
    console.error(`✖ ${o.key}: ${kb(o.size)} over the ${kb(o.limit)} limit.`)
  for (const g of result.grew)
    console.error(
      `✖ ${g.key}: grew to ${kb(g.size)} from the recorded ${kb(g.recorded)} (more than ${GROWTH * 100}%).`
    )
  for (const s of result.stale)
    console.error(
      `✖ ${s.key}: ${s.size === undefined ? 'no longer exists' : `now ${kb(s.size)}, under its limit`}; remove it with \`node scripts/check-llms-size.mjs --prune\`.`
    )
  console.error(
    '\nSplit the code, not the guidance (contributing/rules/bundle-budget.md § Markdown page budget). The baseline only shrinks.'
  )
  return 1
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  process.exit(await main(process.argv.slice(2)))
}
