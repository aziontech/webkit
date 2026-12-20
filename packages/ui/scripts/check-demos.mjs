#!/usr/bin/env node

import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import { EXCEPTIONS_FILE, runDemosGate } from './lib/demos-gate.mjs'

const PKG = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const REPO = resolve(PKG, '../..')

const RULES = {
  copy: 'Block copies match their checksum and the canonical block',
  boundary: 'Only pages, route tables, block copies, entries, demo chrome and listed glue',
  import: 'Pages, routes and glue import only the kit, block copies and listed glue',
  glue: 'Glue draws no UI',
  css: 'Block copies use no demos-only CSS variable or file',
  catalog: 'catalog/demos.json and apps/demos/flows.json are in sync',
  flow: 'Every flow installs only pages, block copies and listed glue',
  guide: 'Every content file (apps/demos/flows/<flow>.md) describes the routes of its flow',
  link: 'Every link opens a real page with seeded data',
  exceptions: `No exception list (${EXCEPTIONS_FILE} must not exist)`
}

export function formatFindings(findings) {
  const out = []
  for (const [rule, label] of Object.entries(RULES)) {
    const group = findings.filter((f) => f.rule === rule)
    if (!group.length) continue
    out.push(`✖ ${label} (${group.length})`)
    for (const f of group) out.push(`  ${f.file}${f.line ? `:${f.line}` : ''} — ${f.message}`)
    out.push('')
  }
  return out.join('\n')
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const args = process.argv.slice(2)
  const findings = await runDemosGate({
    repo: REPO,
    pkg: PKG,
    links: !args.includes('--no-links')
  })
  if (args.includes('--json')) {
    process.stdout.write(`${JSON.stringify(findings, null, 2)}\n`)
  } else if (findings.length) {
    process.stderr.write(`${formatFindings(findings)}\n`)
    process.stderr.write(
      `check:demos: ${findings.length} finding(s). Nothing enters apps/demos unless it comes from a block copy or an Azion UI component; see apps/demos/README.md "The demos gate".\n`
    )
  } else {
    process.stdout.write(
      'check:demos: the demos are built only from block copies, Azion UI and listed glue; every link opens a seeded page.\n'
    )
  }
  process.exit(findings.length ? 1 : 0)
}
