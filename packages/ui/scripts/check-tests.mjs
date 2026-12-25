#!/usr/bin/env node

import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { componentRootName, parseSpecFile } from '../../../contributing/hooks/lib/spec.mjs'
import { ARIA_PATTERNS, specAriaPatterns } from './lib/aria-patterns.mjs'

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url))
const ROOT = join(SCRIPT_DIR, '..', '..', '..')
const COMPONENTS = join(ROOT, 'packages/ui/src/components')
const WIP = join(COMPONENTS, 'wip')

let legacyNames = new Set()
try {
  const legacy = JSON.parse(
    readFileSync(join(ROOT, 'contributing/hooks/lib/legacy-components.json'), 'utf-8')
  )
  legacyNames = new Set(legacy.map((c) => c.name))
} catch {}

const relToComponents = (abs) => relative(COMPONENTS, abs).split(sep).join('/')

function walk(dir, out) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name)
    if (e.isDirectory()) {
      if (p !== WIP) walk(p, out)
    } else if (e.isFile() && e.name.endsWith('.vue')) {
      const name = componentRootName(relToComponents(p))
      if (name && !legacyNames.has(name)) out.push(p)
    }
  }
  return out
}

const roots = existsSync(COMPONENTS) ? walk(COMPONENTS, []) : []
const missing = []
const unchecked = []
let patterned = 0
for (const vue of roots) {
  const name = componentRootName(relToComponents(vue))
  const test = join(dirname(vue), `${name}.test.ts`)
  if (!existsSync(test)) {
    missing.push(relative(ROOT, vue))
    continue
  }
  const spec = join(ROOT, '.specs', `${name}.md`)
  const patterns = existsSync(spec) ? specAriaPatterns(parseSpecFile(spec).body) : []
  if (patterns.length) patterned++
  const source = readFileSync(test, 'utf-8')
  for (const id of patterns) {
    const pattern = ARIA_PATTERNS[id]
    if (!pattern) unchecked.push(`${relative(ROOT, spec)}  →  unknown WAI-ARIA pattern \`${id}\``)
    else if (!source.includes(`${pattern.check}(`))
      unchecked.push(`${relative(ROOT, test)}  →  call ${pattern.check} (the spec names \`${id}\`)`)
  }
}

if (unchecked.length) {
  console.error(
    `\n✖ ${unchecked.length} WAI-ARIA pattern(s) named in a spec but not checked by the component test (contributing/rules/testing.md):\n`
  )
  for (const u of unchecked) console.error(`  ${u}`)
}

if (!missing.length && !unchecked.length) {
  console.log(
    `✓ check-tests: ${roots.length} components, each with a co-located <name>.test.ts; ${patterned} run their WAI-ARIA pattern checks.`
  )
  process.exit(0)
}
if (!missing.length) process.exit(1)

console.error(
  `\n✖ ${missing.length} component(s) without a co-located <name>.test.ts — blocked (contributing/rules/testing.md):\n`
)
for (const m of missing) console.error(`  ${m}  →  add ${m.replace(/\.vue$/, '.test.ts')}`)
console.error(
  `\nEvery component ships a <name>.test.ts and it moves with the component. See contributing/rules/testing.md.`
)
process.exit(1)
