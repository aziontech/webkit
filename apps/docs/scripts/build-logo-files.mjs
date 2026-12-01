import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { logoFiles } from './lib/logo-files.mjs'

const DOCS = fileURLToPath(new URL('..', import.meta.url))
const SVG_ROOT = join(DOCS, '../../packages/ui/src/svg/azion')
const OUT = join(DOCS, 'content/brand/logo-files')

mkdirSync(OUT, { recursive: true })
for (const name of readdirSync(OUT)) if (name.endsWith('.svg')) rmSync(join(OUT, name))
const files = logoFiles(SVG_ROOT)
for (const [name, body] of Object.entries(files)) writeFileSync(join(OUT, name), body)
process.stdout.write(`✓ ${Object.keys(files).length} logo files in content/brand/logo-files\n`)
