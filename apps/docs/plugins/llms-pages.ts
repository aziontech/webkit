import { statSync } from 'node:fs'

import { buildLlms } from '../../../packages/ui/scripts/build-llms.mjs'
import { CATALOG } from './paths.ts'

const INLINE_PAGE = /^(blocks\/.+|components\/[a-z0-9-]+)\.md$/

let cache: { stamp: number; pages: Record<string, string> } | null = null

export function inlineLlmsPages(): Record<string, string> {
  const stamp = statSync(CATALOG).mtimeMs
  if (cache?.stamp === stamp) return cache.pages
  const files: Record<string, string> = buildLlms(undefined, { inline: true })
  const pages = Object.fromEntries(Object.entries(files).filter(([file]) => INLINE_PAGE.test(file)))
  cache = { stamp, pages }
  return pages
}
