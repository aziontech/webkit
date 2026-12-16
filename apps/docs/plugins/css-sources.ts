import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, sep } from 'node:path'

import { APP, AZION_UI, CATALOG, packageContent } from './paths.ts'

export const CONTENT_SOURCES = join(APP, '.build/css/content.css')

const SOURCES = [packageContent(AZION_UI, 'blocks'), packageContent(AZION_UI, 'examples'), CATALOG]

export function writeContentSources(): void {
  const lines = SOURCES.map(
    (path) => `@source '${relative(dirname(CONTENT_SOURCES), path).split(sep).join('/')}';`
  )
  const css = [...lines, ''].join('\n')
  if (existsSync(CONTENT_SOURCES) && readFileSync(CONTENT_SOURCES, 'utf8') === css) return
  mkdirSync(dirname(CONTENT_SOURCES), { recursive: true })
  writeFileSync(CONTENT_SOURCES, css)
}
