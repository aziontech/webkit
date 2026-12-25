#!/usr/bin/env node

import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

import { chromium } from '@playwright/test'

import {
  AUDIT_BASELINE,
  AUDIT_PASSES,
  auditElement,
  auditKey,
  auditPage,
  freshHits,
  openAuditPage,
  readAuditBaseline
} from '../tests/audit-probe.ts'
import { DEMO_ROUTES } from '../tests/keyboard.ts'
import { blocks, exampleGroups, stem } from '../tests/lib.ts'

const { values } = parseArgs({
  options: {
    base: { type: 'string', default: 'http://localhost:4173' },
    demos: { type: 'string', default: 'http://localhost:4174' },
    passes: { type: 'string', default: Object.keys(AUDIT_PASSES).join(',') },
    only: { type: 'string', default: 'pages,examples,blocks,demos' },
    all: { type: 'boolean', default: false },
    filter: { type: 'string', default: '' },
    workers: { type: 'string', default: '6' },
    'write-baseline': { type: 'boolean', default: false },
    init: { type: 'boolean', default: false },
    arm: { type: 'boolean', default: false },
    from: { type: 'string', default: '' },
    json: { type: 'string', default: '' }
  }
})

const DIST = resolve(dirname(fileURLToPath(import.meta.url)), '../../docs/dist')

function docsPages() {
  if (!values.all) {
    const foundations = join(DIST, 'foundations')
    return [
      '/',
      '/components',
      '/blocks',
      '/foundations',
      ...(existsSync(foundations)
        ? readdirSync(foundations, { withFileTypes: true })
            .filter((entry) => entry.isDirectory())
            .map((entry) => `/foundations/${entry.name}`)
            .sort()
        : [])
    ]
  }
  const out = []
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name)
      if (statSync(path).isDirectory()) {
        if (!['frame', '_app', 'assets', 'llms'].includes(name) && !name.startsWith('.')) walk(path)
      } else if (name === 'index.html')
        out.push(`/${relative(DIST, dir)}`.replace(/\/$/, '') || '/')
    }
  }
  if (existsSync(DIST)) walk(DIST)
  return out.sort()
}

function demoPages() {
  if (!values.all) return DEMO_ROUTES.map((route) => route.path)
  const index = resolve(
    dirname(fileURLToPath(import.meta.url)),
    '../../../packages/ui/catalog/demos.json'
  )
  const every = JSON.parse(readFileSync(index, 'utf8')).routes.flatMap((route) => route.url ?? [])
  return [...new Set([...DEMO_ROUTES.map((route) => route.path), ...every])]
}

const only = new Set(values.only.split(','))
const routes = [
  ...(only.has('pages') ? docsPages().map((path) => ({ path, url: `${values.base}${path}` })) : []),
  ...(only.has('examples')
    ? exampleGroups().flatMap((group) =>
        (values.all ? group.examples : group.examples.slice(0, 1)).map((example) => {
          const path = `/frame/example/${group.dir}/${stem(example.file)}`
          return { path, url: `${values.base}${path}`, example: true }
        })
      )
    : []),
  ...(only.has('blocks')
    ? blocks().flatMap((block) =>
        (values.all ? block.states : block.states.slice(0, 1)).map((state) => {
          const path = `/frame/block/${block.id}/${state.slug}`
          return { path, url: `${values.base}${path}` }
        })
      )
    : []),
  ...(only.has('demos')
    ? demoPages().map((path) => ({
        path: `demos${path}`,
        url: `${values.demos}${path}`
      }))
    : [])
].filter((route) => new RegExp(values.filter).test(route.path))

const passes = values.passes.split(',').filter((pass) => pass in AUDIT_PASSES)
const jobs = passes.flatMap((pass) => routes.map((route) => ({ ...route, pass })))

const recorded = values.from ? JSON.parse(readFileSync(values.from, 'utf8')).results : null
const browser = recorded ? null : await chromium.launch()
const results = recorded ?? []
const baseline = readAuditBaseline()
let next = 0

async function probe(job) {
  const { page, close } = await openAuditPage(browser, job.url, job.pass, {
    example: !!job.example
  })
  try {
    return await auditPage(page, job.pass)
  } finally {
    await close()
  }
}

async function confirmed(job, key) {
  const hits = await probe(job).catch(() => probe(job))
  const added = new Set(freshHits(hits, baseline.pages[key]).map((hit) => auditElement(hit.key)))
  if (added.size === 0) return hits
  const again = new Set((await probe(job)).map((hit) => auditElement(hit.key)))
  return hits.filter((hit) => {
    const element = auditElement(hit.key)
    return !added.has(element) || again.has(element)
  })
}

async function worker() {
  while (next < jobs.length) {
    const job = jobs[next++]
    const key = auditKey(job.path, job.pass)
    try {
      results.push({ key, hits: await confirmed(job, key) })
    } catch (error) {
      results.push({ key, error: String(error).split('\n')[0].slice(0, 160) })
    }
    if (next % 100 === 0) console.error(`${next} / ${jobs.length}`)
  }
}

if (browser) {
  await Promise.all(Array.from({ length: Number(values.workers) }, worker))
  await browser.close()
}

results.sort((a, b) => a.key.localeCompare(b.key))
const rules = {}
let total = 0
let fresh = 0
let failed = 0
for (const result of results) {
  if (result.error) {
    failed++
    console.log(`${result.key}\n  error ${result.error}`)
    continue
  }
  if (result.hits.length === 0) continue
  const added = new Set(freshHits(result.hits, baseline.pages[result.key]).map((hit) => hit.key))
  console.log(result.key)
  for (const hit of result.hits) {
    total++
    rules[hit.rule] = (rules[hit.rule] ?? 0) + 1
    console.log(`  ${added.has(hit.key) ? '+' : ' '} ${hit.key} (${hit.detail})`)
  }
  fresh += added.size
}

console.log(
  `\n${
    results.length
  } page passes, ${total} hits, ${fresh} not in the baseline, ${failed} pages that did not open\n${Object.entries(
    rules
  )
    .sort(([, a], [, b]) => b - a)
    .map(([rule, count]) => `  ${rule}: ${count}`)
    .join('\n')}`
)

if (values.json)
  writeFileSync(
    values.json,
    `${JSON.stringify({ date: new Date().toISOString(), rules, results }, null, 2)}\n`
  )

if (values['write-baseline']) {
  const pages = {}
  for (const result of results) {
    if (result.error) {
      if (baseline.pages[result.key]) pages[result.key] = baseline.pages[result.key]
      continue
    }
    const found = [...new Set(result.hits.map((hit) => auditElement(hit.key)))]
    const kept = values.init
      ? found
      : (baseline.pages[result.key] ?? []).filter((known) => found.includes(auditElement(known)))
    if (kept.length > 0) pages[result.key] = kept.sort()
  }
  for (const [key, list] of Object.entries(baseline.pages))
    if (!results.some((result) => result.key === key)) pages[key] = list
  const sorted = Object.fromEntries(Object.entries(pages).sort(([a], [b]) => a.localeCompare(b)))
  const armed = baseline.armed || values.arm
  writeFileSync(AUDIT_BASELINE, `${JSON.stringify({ armed, pages: sorted }, null, 2)}\n`)
  console.log(
    `${relative(process.cwd(), AUDIT_BASELINE)} written: ${
      Object.keys(sorted).length
    } page passes, ${armed ? 'armed' : 'not armed'}${
      values.init ? '' : ' (only shrinks; pass --init to record new hits)'
    }`
  )
}

if (!values['write-baseline'] && baseline.armed && (fresh > 0 || failed > 0)) process.exitCode = 1
