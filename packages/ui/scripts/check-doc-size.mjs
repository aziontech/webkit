#!/usr/bin/env node

import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import {
  checkDocs,
  GENERATED,
  kindOf,
  REGISTERS,
  repoDocs
} from '../../../contributing/hooks/lib/doc-size.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..')
const files = repoDocs(ROOT)

if (process.argv.includes('--exempt')) {
  for (const [file, reason] of Object.entries(REGISTERS)) console.log(`${file}: ${reason}`)
  for (const [path, check] of Object.entries(GENERATED))
    console.log(`${path}: generated, held by ${check}`)
  process.exit(0)
}

const findings = checkDocs(ROOT, files)
if (findings.length) {
  console.error(`✖ ${findings.length} document(s) over their size limit or with no kind:\n`)
  for (const { file, id, message } of findings) console.error(`  ${file}\n    [${id}] ${message}`)
  console.error(
    '\nSplit the text, never raise the limit (contributing/docs/SKILL_PRACTICES.md, "The limits").'
  )
  process.exit(1)
}

const measured = files.filter((file) => kindOf(file).limit !== null).length
console.log(
  `✓ doc-size: ${measured} documents under their limit, ${files.length - measured} registers and generated pages not measured here (--exempt lists them).`
)
