import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { BLOCK_THUMBNAIL, blockThumbnailFile } from '../src/lib/block-thumbnails.ts'
import { webpSize } from './lib/webp.ts'

const HERE = dirname(fileURLToPath(import.meta.url))
const PUBLIC = resolve(HERE, '../public')
const CATALOG = resolve(HERE, '../../../packages/ui/catalog.json')
const BASELINES = resolve(HERE, '../../visual/baselines/blocks')
const MAX_BYTES = 24 * 1024

const ids = Object.keys(JSON.parse(readFileSync(CATALOG, 'utf8')).blocks)

test('every block in the catalog has a small static thumbnail in both themes', () => {
  const problems: string[] = []
  for (const id of ids) {
    for (const theme of ['light', 'dark'] as const) {
      const file = join(PUBLIC, blockThumbnailFile(id, theme))
      if (!existsSync(file)) {
        problems.push(
          existsSync(join(BASELINES, id))
            ? `${id} (${theme}): missing; run node apps/docs/scripts/generate-block-thumbnails.mjs`
            : `${id} (${theme}): missing, and the block has no visual baseline yet: run the Visual baselines workflow on the branch (/baselines-regenerate), then node apps/docs/scripts/generate-block-thumbnails.mjs`
        )
        continue
      }
      if (statSync(file).size > MAX_BYTES)
        problems.push(`${id} (${theme}): over ${MAX_BYTES} bytes`)
      const { width, height } = webpSize(file)
      if (width !== BLOCK_THUMBNAIL.width || height !== BLOCK_THUMBNAIL.height) {
        problems.push(`${id} (${theme}): ${width}x${height}`)
      }
    }
  }
  assert.deepEqual(problems, [])
})
