#!/usr/bin/env node

import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { parse } from 'vue/compiler-sfc'

import { MAX_ASSERTIONS, scan as scanAssertions } from './check-assertions.mjs'
import { findClones } from './check-duplication.mjs'
import { GATES, measureContracts, SECTIONS } from './lib/code-quality.mjs'
import { readBaseline } from './lib/code-quality-gate.mjs'
import { comparePairs, describeAll } from './lib/look-alikes.mjs'
import { LIMITS, measure } from './lib/maintainability.mjs'

const PKG_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const ROOT = resolve(PKG_DIR, '../..')
const NEAR = 0.85

const argValue = (flag, fallback) => {
  const at = process.argv.indexOf(flag)
  return at === -1 ? fallback : process.argv[at + 1]
}
const OUT = argValue('--out', 'docs/reviews/code-quality-r1')

const read = (file) => readFileSync(join(PKG_DIR, file), 'utf8')

function unitOf(file) {
  const parts = file.split('/')
  if (parts[0] === 'src' && parts[1] === 'components') return `components/${parts[2]}/${parts[3]}`
  if (parts[0] === 'blocks') return `blocks/${parts[1]}/${parts[2]}`
  if (parts[0] === 'src' && parts[1] === 'composables') return `composables/${parts[2]}`
  return null
}

const categoryOf = (unit) =>
  unit.startsWith('composables/') ? 'src/composables' : unit.split('/').slice(0, 2).join('/')

function nearLimits(files) {
  const near = []
  for (const f of files) {
    const checks = []
    if (f.kind === 'component') {
      checks.push(['component-file', f.lines], ['script-setup', f.scriptLines])
      if (f.file.startsWith('src/components/'))
        checks.push(['props', f.props], ['models', f.models])
    } else if (f.kind === 'block-page') checks.push(['block-page', f.lines])
    else if (f.kind === 'block-variant') checks.push(['block-variant', f.lines])
    else if (f.kind === 'module') checks.push(['module', f.lines])
    for (const [rule, value] of checks) {
      if (value >= LIMITS[rule] * NEAR)
        near.push({ file: f.file, rule, value, limit: LIMITS[rule] })
    }
  }
  return near.sort((a, b) => b.value / b.limit - a.value / a.limit)
}

function visit(node, fn) {
  for (const child of node.children ?? []) {
    fn(child)
    if (child.type === 9) for (const branch of child.branches) visit(branch, fn)
    else visit(child, fn)
  }
}

const LINK_TAGS = new Set(['a', 'RouterLink', 'router-link', 'NuxtLink'])

function rootWrittenTwice(files) {
  const found = []
  for (const file of files) {
    if (!file.endsWith('.vue') || !file.startsWith('src/components/')) continue
    const ast = parse(read(file), { filename: file }).descriptor.template?.ast
    if (!ast) continue
    visit(ast, (node) => {
      if (node.type !== 9) return
      const tags = node.branches.map((b) => b.children.find((c) => c.type === 1)?.tag ?? '')
      if (tags.some((t) => LINK_TAGS.has(t)) && tags.includes('button')) found.push(file)
    })
  }
  return [...new Set(found)]
}

function repeatedClassStrings(files) {
  const seen = new Map()
  for (const file of files) {
    if (!file.endsWith('.vue') || !file.startsWith('src/components/')) continue
    const text = read(file)
    const values = [
      ...[...text.matchAll(/\sclass="([^"]{80,})"/g)].map((m) => m[1]),
      ...[...text.matchAll(/'([^'\n]{80,})'/g)]
        .map((m) => m[1])
        .filter((v) => /\s/.test(v) && /[-:]/.test(v))
    ]
    for (const raw of values) {
      const value = raw.trim().replace(/\s+/g, ' ')
      if (!seen.has(value)) seen.set(value, new Set())
      seen.get(value).add(unitOf(file))
    }
  }
  return [...seen.entries()]
    .filter(([, units]) => units.size > 1)
    .map(([value, units]) => ({ value, units: [...units].sort() }))
    .sort((a, b) => b.units.length - a.units.length || b.value.length - a.value.length)
}

function blockShapes() {
  const shapes = []
  for (const group of readdirSync(join(PKG_DIR, 'blocks')).sort()) {
    const groupDir = join(PKG_DIR, 'blocks', group)
    for (const name of readdirSync(groupDir).sort()) {
      const dir = join(groupDir, name)
      if (!existsSync(join(dir, 'block.json'))) continue
      const block = JSON.parse(readFileSync(join(dir, 'block.json'), 'utf8'))
      const entries = (sub) =>
        existsSync(join(dir, sub))
          ? readdirSync(join(dir, sub)).filter((f) => !f.endsWith('.test.ts'))
          : []
      const variants = (block.variants ?? []).map((v) => {
        const text = readFileSync(join(dir, v.file), 'utf8')
        const primary = block.primary.file.replace(/^\.?\//, '')
        const importsBlock =
          text.includes(`../${primary}`) || /from ['"]\.\.\/(parts|composables|lib)\//.test(text)
        return { file: v.file, importsBlock }
      })
      shapes.push({
        id: `${group}/${name}`,
        sample: existsSync(join(dir, 'sample.ts')),
        parts: entries('parts').length,
        logic:
          entries('composables').length +
          entries('lib').length +
          readdirSync(dir).filter((f) => /^use-.*\.ts$/.test(f)).length,
        variants: variants.length,
        variantsNotImportingBlock: variants.filter((v) => !v.importsBlock).map((v) => v.file)
      })
    }
  }
  return shapes
}

function score(findings, files) {
  const units = {}
  const touch = (unit) =>
    (units[unit] ||= { unit, category: categoryOf(unit), lines: 0, files: 0, findings: {} })
  for (const f of files) {
    const unit = unitOf(f.file)
    if (!unit) continue
    const u = touch(unit)
    u.lines += f.lines
    u.files += 1
  }
  for (const finding of findings) {
    const unit = unitOf(finding.file)
    if (!unit) continue
    const u = touch(unit)
    u.findings[finding.rule] = (u.findings[finding.rule] ?? 0) + 1
  }
  for (const u of Object.values(units))
    u.total = Object.values(u.findings).reduce((a, b) => a + b, 0)
  return Object.values(units).sort((a, b) => b.total - a.total || b.lines - a.lines)
}

const table = (header, rows) =>
  [
    `| ${header.join(' | ')} |`,
    `| ${header.map(() => '---').join(' | ')} |`,
    ...rows.map((r) => `| ${r.join(' | ')} |`)
  ].join('\n')

const code = (text) => `\`${text}\``

function page(data) {
  const byRule = (rule) => data.findings.filter((f) => f.rule === rule)
  const ruleRows = Object.keys(SECTIONS).map((rule) => [
    SECTIONS[rule],
    code(rule),
    byRule(rule).length,
    Object.entries(GATES).find(([, rules]) => rules.includes(rule))[0]
  ])
  const categories = {}
  for (const u of data.units) {
    const c = (categories[u.category] ||= { units: 0, lines: 0, total: 0 })
    c.units += 1
    c.lines += u.lines
    c.total += u.total
  }
  const list = (rule, render = (f) => `${code(f.key)}: ${f.detail}`) =>
    byRule(rule)
      .map((f) => `- ${render(f)}`)
      .join('\n') || '- none'
  const listStates = Object.entries(
    byRule('list-state').reduce((acc, f) => {
      const [name, missing] = f.key.split(':')
      ;(acc[name] ||= []).push(missing)
      return acc
    }, {})
  )
  return `# Code quality measurement, run R1 (phase 0)

Generated by \`node scripts/generate-code-quality-report.mjs\` on ${data.date} at ${code(data.head)}.
Spec: [\`contributing/docs/CODE_QUALITY.md\`](../../../../contributing/docs/CODE_QUALITY.md). Data:
[\`code-quality-r1.json\`](./code-quality-r1.json). The three new gates (\`check:extension\`,
\`check:slot-reading\`, \`check:contracts\`) read the same engine
(\`scripts/lib/code-quality.mjs\`) and hold today's findings in
\`scripts/code-quality-baseline.json\`, which only shrinks.

## Summary

${table(
  ['Measure', 'Value'],
  [
    ['Files measured (src, blocks, examples)', data.maintainability.files],
    ['Files over a 3.1 limit', data.maintainability.over],
    [`Files at ${Math.round(NEAR * 100)}% or more of a 3.1 limit`, data.near.length],
    ['Files exactly at a 3.1 limit', data.near.filter((n) => n.value === n.limit).length],
    ['Copy-pasted fragments (gate, 10 lines)', data.duplication.clones],
    ['Repeats between two blocks (allowed, CQ-E2)', data.duplication.betweenBlocks],
    ['Look-alike pairs at or over 35% (gate)', data.lookAlikes.copies],
    ['Look-alike pairs to check (under 35%)', data.lookAlikes.check],
    ['Link-or-button root written twice', data.rootTwice.length],
    ['Long class strings repeated in two or more components', data.classStrings.length],
    ['Type assertions in src (ceiling)', `${data.assertions.counted} (${MAX_ASSERTIONS})`],
    ['Findings of sections 3.5 to 3.10', data.findings.length]
  ]
)}

Sections 3.1 to 3.3 and 3.11 were brought to zero before this run (decisions CQ-E, CQ-E4,
CQ-E7, CQ-E8): every file is within its limit, the clone and look-alike gates are empty and no
\`as never\` remains. What is left is sections 3.5 to 3.10 and 3.12.

${table(['Section', 'Rule', 'Findings', 'Gate'], ruleRows)}

## By category

${table(
  ['Area', 'Units', 'Lines', 'Findings'],
  Object.entries(categories)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([c, v]) => [code(c), v.units, v.lines, v.total])
)}

## Worst units

The 40 components and blocks with the most findings (all rules of 3.5 to 3.10).

${table(
  ['Unit', 'Lines', 'Findings', 'Rules'],
  data.units
    .filter((u) => u.total)
    .slice(0, 40)
    .map((u) => [
      code(u.unit),
      u.lines,
      u.total,
      Object.entries(u.findings)
        .map(([r, n]) => `${r} ${n}`)
        .join(', ')
    ])
)}

## 3.1 Close to a limit

Nothing is over a limit. These files are at ${Math.round(NEAR * 100)}% or more of one, so the next
feature added to them splits them first.

${table(
  ['File', 'Rule', 'Value', 'Limit'],
  data.near.slice(0, 60).map((n) => [code(n.file), n.rule, n.value, n.limit])
)}${data.near.length > 60 ? `\n\n…and ${data.near.length - 60} more in the JSON.` : ''}

## 3.3 Written twice

Link-or-button root under \`v-if\` / \`v-else\`:

${data.rootTwice.map((f) => `- ${code(f)}`).join('\n') || '- none'}

Long class strings (80 characters or more) repeated verbatim in two or more components; each is a
candidate for a shared part or constant:

${
  data.classStrings
    .slice(0, 25)
    .map(
      (c) =>
        `- ${c.units.length} units, ${code(c.value.slice(0, 70) + (c.value.length > 70 ? '…' : ''))}: ${c.units.map(code).join(', ')}`
    )
    .join('\n') || '- none'
}

Look-alike pairs under the 35% gate, worst first (\`node scripts/check-look-alikes.mjs --report\`):

${
  data.lookAlikes.pairs
    .slice(0, 20)
    .map((p) => `- ${code(p.key)} ${Math.round(p.score * 100)}%`)
    .join('\n') || '- none'
}

## 3.5 Extension points

Exported components without \`data-slot\` on their own name: ${byRule('data-slot').length} of
${data.exported}. Compounds with a context that their \`index.ts\` does not export:

${list('context-export')}

Props types not exported:

${list('props-type')}

## 3.6 Reading the slot

${list('slot-reading', (f) => `${code(f.file)}: ${f.detail}`)}

Reading the vnode's own listeners (an undeclared contract):

${list('vnode-props', (f) => code(f.file))}

Pickers without an \`options\` or \`items\` data prop:

${list('list-options', (f) => code(f.key))}

## 3.7 List state contract

${table(
  ['Component', 'Missing'],
  listStates.map(([name, missing]) => [code(name), missing.join(', ')])
)}

## 3.8 Hand-made live regions

${list('live-region', (f) => code(f.file))}

## 3.9 Disabled with a reason

${list('disabled-reason', (f) => code(f.key))}

## 3.10 Roles standing in for native elements

${list('native-role', (f) => `${code(f.file)}: ${f.detail}`)}

## 3.12 Blocks

${data.blocks.length} blocks. ${data.blocks.filter((b) => b.sample).length} keep their data in
\`sample.ts\`, ${data.blocks.filter((b) => b.parts).length} have \`parts/\`,
${data.blocks.filter((b) => b.logic).length} have logic modules (\`lib/\`, \`composables/\`,
\`use-*.ts\`). Variants that import neither the block page nor one of its parts or modules:

${
  data.blocks
    .filter((b) => b.variantsNotImportingBlock.length)
    .map((b) => `- ${code(b.id)}: ${b.variantsNotImportingBlock.map(code).join(', ')}`)
    .join('\n') || '- none'
}

Blocks without \`sample.ts\`:

${
  data.blocks
    .filter((b) => !b.sample)
    .map((b) => code(b.id))
    .join(', ') || 'none'
}
`
}

async function main() {
  const files = await measure(PKG_DIR)
  const sources = files.map((f) => f.file)
  const findings = measureContracts(PKG_DIR)
  const clones = findClones(PKG_DIR)
  const pairs = comparePairs(describeAll(PKG_DIR, ROOT))
  const { counted } = scanAssertions(PKG_DIR)
  const { known } = readBaseline()
  const exported = JSON.parse(read('package.json')).exports
  const head = (() => {
    try {
      return readFileSync(join(ROOT, '.git', 'HEAD'), 'utf8').trim()
    } catch {
      return 'unknown'
    }
  })()
  const data = {
    date: new Date().toLocaleDateString('en-CA'),
    head: process.env.GIT_HEAD ?? head,
    limits: LIMITS,
    maintainability: {
      files: files.length,
      over: files.filter((f) => f.violations.length).length
    },
    near: nearLimits(files),
    duplication: {
      clones: clones.filter((c) => c.kind === 'clone').length,
      sharedLogic: clones.filter((c) => c.kind === 'shared-logic').length,
      betweenBlocks: clones.filter((c) => c.kind === 'between-blocks').length
    },
    lookAlikes: {
      copies: pairs.filter((p) => p.verdict === 'copy').length,
      check: pairs.filter((p) => p.verdict === 'check').length,
      pairs: pairs
        .filter((p) => p.verdict === 'check')
        .sort((a, b) => b.score - a.score)
        .map(({ key, score }) => ({ key, score: Math.round(score * 1000) / 1000 }))
    },
    rootTwice: rootWrittenTwice(sources),
    classStrings: repeatedClassStrings(sources),
    assertions: { counted, ceiling: MAX_ASSERTIONS },
    exported: Object.entries(exported).filter(
      ([key, e]) =>
        !key.endsWith('-root') &&
        `${e.default ?? e}`.startsWith('./src/components/') &&
        `${e.default ?? e}`.endsWith('.vue')
    ).length,
    baseline: Object.fromEntries(Object.entries(known).map(([rule, ids]) => [rule, ids.length])),
    findings: findings.map(({ id, rule, section, file, detail, key }) => ({
      id,
      rule,
      section,
      key,
      file,
      detail
    })),
    blocks: blockShapes(),
    units: score(findings, files)
  }
  writeFileSync(join(PKG_DIR, `${OUT}.json`), JSON.stringify(data, null, 2) + '\n')
  writeFileSync(join(PKG_DIR, `${OUT}.md`), page(data))
  console.log(`Wrote ${OUT}.md and ${OUT}.json: ${findings.length} finding(s) of 3.5 to 3.10.`)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
