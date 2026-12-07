import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { GATES, measureContracts, SECTIONS } from './code-quality.mjs'

const PKG_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const BASELINE = join(PKG_DIR, 'scripts/code-quality-baseline.json')

export function readBaseline(path = BASELINE) {
  if (!existsSync(path)) return { known: {}, accepted: {} }
  const data = JSON.parse(readFileSync(path, 'utf8'))
  return { known: data.known ?? {}, accepted: data.accepted ?? {} }
}

function writeBaseline(baseline, path = BASELINE) {
  const known = Object.fromEntries(
    Object.entries(baseline.known)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([rule, ids]) => [rule, [...new Set(ids)].sort()])
  )
  const accepted = Object.fromEntries(
    Object.entries(baseline.accepted).sort(([a], [b]) => a.localeCompare(b))
  )
  writeFileSync(path, JSON.stringify({ known, accepted }, null, 2) + '\n')
}

export function ratchet(findings, baseline, rules) {
  const ids = new Set(findings.map((f) => f.id))
  const known = new Set(rules.flatMap((rule) => baseline.known[rule] ?? []))
  const accepted = Object.keys(baseline.accepted).filter((id) => rules.includes(id.split(':')[0]))
  const allowed = new Set([...known, ...accepted])
  const introduced = findings.filter((f) => !allowed.has(f.id))
  const fixed = [...allowed].filter((id) => !ids.has(id)).sort()
  return { introduced, fixed, known: known.size, accepted: accepted.length }
}

const HINTS = {
  'data-slot':
    'Put data-slot="<own-name>" on the root element of every exported component (CODE_QUALITY.md 3.5).',
  'props-type': 'Export the props interface as <Component>Props (props.md).',
  'context-export':
    'Export use<Component>Context and the <Component>Context type from the compound index.ts (CODE_QUALITY.md 3.5).',
  'slot-reading':
    'Take the list as an options or items prop, or register parts with useItemRegistry, instead of walking slot vnodes (3.6).',
  'vnode-props':
    'Declare the event and take a prop for the behaviour instead of reading the vnode listeners (3.6).',
  'dom-order':
    'Register the parts with useItemRegistry, which owns the document order, instead of sorting with compareDocumentPosition (3.6).',
  'list-options': 'Take the list as an optional options or items prop (3.6).',
  'list-state':
    'Add the shared list state contract: loading, error + retry, moreRows + loadingMore + load-more, emptyTitle, emptyDescription, noMatch (3.7).',
  'live-region': 'Announce through useAnnouncer instead of a hand-made aria-live node (3.8).',
  'disabled-reason': 'Add disabledReason to the action control (3.9).',
  'native-role': 'Render the native element instead of a role that stands in for it (3.10).'
}

export function runGate(gate, argv = process.argv.slice(2)) {
  const rules = GATES[gate]
  const started = Date.now()
  const findings = measureContracts(PKG_DIR, rules)
  const baseline = readBaseline()

  if (argv.includes('--json')) {
    console.log(JSON.stringify(findings, null, 2))
    return 0
  }
  if (argv.includes('--report')) {
    for (const f of findings) console.log(`${f.id}\n  ${SECTIONS[f.rule]} ${f.detail}`)
    return 0
  }
  if (argv.includes('--update')) {
    for (const rule of rules) {
      baseline.known[rule] = findings
        .filter((f) => f.rule === rule && !(f.id in baseline.accepted))
        .map((f) => f.id)
    }
    writeBaseline(baseline)
    console.log(`code-quality-baseline.json: ${gate} set to ${findings.length} finding(s).`)
    return 0
  }

  const result = ratchet(findings, baseline, rules)
  if (argv.includes('--prune') && result.fixed.length) {
    const gone = new Set(result.fixed)
    for (const rule of rules)
      baseline.known[rule] = (baseline.known[rule] ?? []).filter((id) => !gone.has(id))
    for (const id of Object.keys(baseline.accepted)) if (gone.has(id)) delete baseline.accepted[id]
    writeBaseline(baseline)
    console.log(`code-quality-baseline.json: ${result.fixed.length} fixed entr(ies) removed.`)
    return 0
  }

  const seconds = ((Date.now() - started) / 1000).toFixed(1)
  if (!result.introduced.length && !result.fixed.length) {
    console.log(
      `✓ ${gate}: ${findings.length} known finding(s) (${result.known} in the baseline, ` +
        `${result.accepted} accepted), 0 new (${seconds}s). The baseline only shrinks.`
    )
    return 0
  }
  if (result.introduced.length) {
    console.error(`✖ ${gate}: ${result.introduced.length} new finding(s):\n`)
    for (const f of result.introduced) console.error(`  ${f.id}\n    ${f.detail}`)
    const hints = [...new Set(result.introduced.map((f) => f.rule))].map((r) => HINTS[r])
    console.error(`\n${hints.join('\n')}`)
    console.error(
      'An exception needs a CQ decision: add the id to "accepted" in scripts/code-quality-baseline.json with the reason.'
    )
  }
  if (result.fixed.length) {
    console.error(
      `\n✖ ${gate}: ${result.fixed.length} baseline entr(ies) are fixed. Remove them with ` +
        `\`node scripts/check-${gate}.mjs --prune\`:\n`
    )
    for (const id of result.fixed) console.error(`  ${id}`)
  }
  return 1
}
