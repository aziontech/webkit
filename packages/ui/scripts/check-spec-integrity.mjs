#!/usr/bin/env node

import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import {
  checkAllSpecs,
  refreshChecksums,
  specFiles
} from '../../../contributing/hooks/lib/spec-integrity.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..')

export function formatFailures(failures) {
  return failures
    .map(({ file, errors }) =>
      [`✖ ${file}`, ...errors.flatMap((e) => e.lines.map((l) => (l ? `    ${l}` : '')))].join('\n')
    )
    .join('\n\n')
}

function localDate(now = new Date()) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const args = process.argv.slice(2).filter((arg) => arg !== '--')
  if (args.includes('--write')) {
    const names = args.filter((arg) => !arg.startsWith('--'))
    const { written, refused } = refreshChecksums(ROOT, { names, today: localDate() })
    process.stdout.write(`checksum and last_updated written on ${written.length} spec(s)\n`)
    for (const { file, kinds } of refused)
      process.stderr.write(`✖ ${file} not written, fix first: ${kinds.join(', ')}\n`)
  }
  const failures = checkAllSpecs(ROOT)
  const total = specFiles(resolve(ROOT, '.specs')).length
  if (failures.length) {
    process.stderr.write(
      `${formatFailures(failures)}\n\n${failures.length} of ${total} spec(s) fail the integrity check (frontmatter, template, constraints, history, status, checksum).\n`
    )
    process.exit(1)
  }
  process.stdout.write(
    `✓ ${total} spec(s): valid frontmatter, approved or beyond, shipped components implemented, one constraints file, no decision history, body checksum matches\n`
  )
}
