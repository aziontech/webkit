#!/usr/bin/env node
// PostToolUse hook: after Write/Edit/MultiEdit on a skill (SKILL.md) or agent (.md) —
// internal (contributing/skills, contributing/agents) or consumer bundle
// (skills/ and agents/ at the repo root) — re-read the file and verify
// its frontmatter + body match contributing/rules/authoring-docs.md. Blocks (exit 2) on any
// NEW violation; pre-existing debt is grandfathered via authoring-docs-baseline.json,
// exactly like validate-spec-compliance reads authoring-baseline.json. Same engine
// (lib/authoring-docs-checks.mjs) as the CI ratchet. Every other .md file of the repository is
// measured too: over the character limit of its kind it blocks, with no baseline (lib/doc-size.mjs,
// the engine of check-doc-size). Fail-open on any error.

import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { relative, resolve, sep } from 'node:path'

import { scanDoc, docFileKind } from './lib/authoring-docs-checks.mjs'
import { sizeFindings } from './lib/doc-size.mjs'

const ROOT = process.cwd()

function baselinedKeys() {
  try {
    const entries = JSON.parse(
      readFileSync(resolve(ROOT, 'packages/ui/scripts/authoring-docs-baseline.json'), 'utf-8')
    )
    return new Set(Array.isArray(entries) ? entries : [])
  } catch {
    return new Set()
  }
}

function isIgnored(rel) {
  return spawnSync('git', ['check-ignore', '-q', '--', rel], { cwd: ROOT }).status === 0
}

function sizeViolations(rel, content) {
  if (rel.startsWith('../')) return []
  const findings = sizeFindings(rel, content)
  return findings.length && !isIgnored(rel) ? findings : []
}

function readStdin() {
  return new Promise((res) => {
    let data = ''
    process.stdin.on('data', (c) => (data += c))
    process.stdin.on('end', () => res(data))
  })
}

async function main() {
  const raw = await readStdin()
  let input
  try {
    input = JSON.parse(raw)
  } catch {
    process.exit(0)
  }

  if (!['Write', 'Edit', 'MultiEdit'].includes(input.tool_name)) process.exit(0)
  const filePath = input.tool_input?.file_path
  if (!filePath) process.exit(0)

  const abs = resolve(filePath)
  const rel = relative(ROOT, abs).split(sep).join('/')
  if (!docFileKind(rel) && !rel.endsWith('.md')) process.exit(0)

  let content
  try {
    content = readFileSync(abs, 'utf-8')
  } catch {
    process.exit(0)
  }

  const baseline = baselinedKeys()
  const violations = scanDoc(rel, content).filter((v) => !baseline.has(`${rel}::doc:${v.id}`))
  const sizes = sizeViolations(rel, content)
  if (violations.length + sizes.length === 0) process.exit(0)

  const lines = [`Azion UI authoring-docs validation blocked ${input.tool_name} on ${rel}.`, '']
  for (const v of [...violations, ...sizes]) lines.push(`  [${v.id}] ${v.message}`)
  lines.push('')
  if (violations.length)
    lines.push(
      'These are the doc standards in contributing/rules/authoring-docs.md. Fix the frontmatter ' +
        '(name==folder/filename, non-empty description, correct scope; consumer skills azion-ui-* + ' +
        'status + last_updated) or remove the file-as-example reference (find components via the ' +
        'MCP/catalog). Do not work around the hook.'
    )
  if (sizes.length)
    lines.push(
      'The limits and how to split a text: contributing/docs/SKILL_PRACTICES.md. Never raise a ' +
        'limit or add an exception to pass; CI runs the same check (check:doc-size).'
    )
  process.stderr.write(lines.join('\n') + '\n')
  process.exit(2)
}

main().catch((err) => {
  process.stderr.write(`validate-authoring-docs hook error: ${err?.message ?? err}\n`)
  process.exit(0) // fail open
})
