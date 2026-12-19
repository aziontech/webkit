#!/usr/bin/env node

import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

import { componentRootName, parseSpecFile } from '../../../contributing/hooks/lib/spec.mjs'
import { baselineGrowth } from './lib/baseline-growth.mjs'
import { uncoveredRows } from './lib/spec-coverage.mjs'

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url))
const ROOT = join(SCRIPT_DIR, '..', '..', '..')
const COMPONENTS = join(ROOT, 'packages/ui/src/components')
const WIP = join(COMPONENTS, 'wip')
const BASELINE = join(SCRIPT_DIR, 'spec-coverage-baseline.json')
const EXEMPT = join(SCRIPT_DIR, 'spec-coverage-exempt.json')
const RULE = 'contributing/rules/testing.md, Enforcement'

const relToComponents = (abs) => relative(COMPONENTS, abs).split(sep).join('/')
const readJson = (file, fallback) =>
  existsSync(file) ? JSON.parse(readFileSync(file, 'utf-8')) : fallback

function walk(dir, visit) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory() && path !== WIP) walk(path, visit)
    else if (entry.isFile()) visit(path)
  }
}

const EXAMPLE_IMPORT = /from\s+'([^']*\/examples\/[^']+\.vue)'/g

function testSource(folder) {
  const parts = []
  walk(folder, (path) => {
    if (!path.endsWith('.test.ts')) return
    const source = readFileSync(path, 'utf-8')
    parts.push(source)
    for (const [, spec] of source.matchAll(EXAMPLE_IMPORT)) {
      const example = join(dirname(path), spec)
      if (existsSync(example)) parts.push(readFileSync(example, 'utf-8'))
    }
  })
  return parts.join('\n')
}

function collectUncovered() {
  const out = []
  let specs = 0
  walk(COMPONENTS, (vue) => {
    const name = vue.endsWith('.vue') ? componentRootName(relToComponents(vue)) : null
    const spec = name && join(ROOT, '.specs', `${name}.md`)
    if (!spec || !existsSync(spec)) return
    specs++
    out.push(...uncoveredRows(name, parseSpecFile(spec).body, testSource(dirname(vue))))
  })
  return { specs, keys: [...new Set(out)].sort() }
}

export const SETTLED_ON_BASE =
  'pnpm sync:base settles it on the base branch after merge; leave the list as it is on this branch'

export function coverageVerdict({ open, baseline, exempt, keys, grown = [], env = process.env }) {
  const known = new Set(baseline)
  const fresh = open.filter((key) => !known.has(key))
  const fixed = [...known].filter((key) => !open.includes(key))
  const staleExempt = Object.keys(exempt).filter((key) => !keys.includes(key))
  const shrunk = [...fixed, ...staleExempt]
  const branch = env.GATES_PROFILE === 'branch'
  return {
    fresh,
    shrunk,
    grown,
    shrinkFails: shrunk.length > 0 && !branch,
    failed: fresh.length > 0 || grown.length > 0 || (shrunk.length > 0 && !branch)
  }
}

function main() {
  const { specs, keys } = collectUncovered()
  const exempt = readJson(EXEMPT, {})
  const open = keys.filter((key) => !(key in exempt))
  if (process.argv.includes('--update')) {
    writeFileSync(BASELINE, `${JSON.stringify(open, null, 2)}\n`)
    console.log(`spec-coverage-baseline.json written: ${open.length} uncovered row(s).`)
    return 0
  }
  const baseline = readJson(BASELINE, [])
  const growth = baselineGrowth('packages/ui/scripts/spec-coverage-baseline.json', baseline)
  const verdict = coverageVerdict({ open, baseline, exempt, keys, grown: growth.grown })
  if (verdict.fresh.length) {
    console.error(
      `\n✖ ${verdict.fresh.length} spec row(s) with no matching test (${RULE}). Test each one in the component's tests, or list it with a reason in spec-coverage-exempt.json:\n`
    )
    for (const key of verdict.fresh) console.error(`  ${key}`)
  }
  if (verdict.shrunk.length) {
    const say = verdict.shrinkFails ? console.error : console.log
    say(
      verdict.shrinkFails
        ? `\n✖ ${verdict.shrunk.length} entry(ies) now covered or gone; remove them so the lists only shrink:\n`
        : `\nNote: ${verdict.shrunk.length} entry(ies) now covered or gone; ${SETTLED_ON_BASE}:\n`
    )
    for (const key of verdict.shrunk) say(`  - ${key}`)
  }
  if (verdict.grown.length) {
    console.error(
      `\n✖ spec-coverage-baseline.json gained ${verdict.grown.length} key(s) against ${growth.base.ref}; the baseline only shrinks:\n`
    )
    for (const key of verdict.grown) console.error(`  + ${key}`)
  }
  if (verdict.failed) return 1
  console.log(
    `✓ spec coverage: ${specs} specs; every Props, v-model, Events, Slots, States and keyboard row has a matching test, except ${baseline.length} baselined and ${Object.keys(exempt).length} exempt row(s).`
  )
  return 0
}

if (process.argv[1] === fileURLToPath(import.meta.url)) process.exit(main())
