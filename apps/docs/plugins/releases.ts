import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import type { DocPart, ReleaseNotes } from '../src/lib/types.ts'
import { renderMarkdownFile } from './content.ts'
import { DOCS_CONTENT } from './paths.ts'

export const RELEASES_DIR = join(DOCS_CONTENT, 'releases')

const VERSION = /^(\d+)\.(\d+)\.(\d+)\.md$/

const versionParts = (version: string) => version.split('.').map(Number)

export function compareVersions(a: string, b: string): number {
  const left = versionParts(a)
  const right = versionParts(b)
  for (let index = 0; index < 3; index += 1) {
    const diff = (left[index] ?? 0) - (right[index] ?? 0)
    if (diff) return diff
  }
  return 0
}

export function releaseFiles(dir = RELEASES_DIR): string[] {
  if (!existsSync(dir)) return []
  return readdirSync(dir)
    .filter((name) => VERSION.test(name))
    .sort((a, b) => compareVersions(b.slice(0, -3), a.slice(0, -3)))
    .map((name) => join(dir, name))
}

export function frontMatter(source: string): Record<string, string> {
  const block = /^---\n([\s\S]*?)\n---\n/.exec(source)?.[1] ?? ''
  return Object.fromEntries(
    block
      .split('\n')
      .map((line) => /^([a-z]+):\s*(.+)$/.exec(line.trim()))
      .filter((match): match is RegExpExecArray => Boolean(match))
      .map((match) => [match[1], (match[2] ?? '').replace(/^['"]|['"]$/g, '')])
  )
}

export const releaseAnchor = (version: string) => `v${version.replaceAll('.', '-')}`

function scopeIds(part: DocPart, prefix: string): DocPart {
  if (!('html' in part)) return part
  return {
    html: part.html
      .replace(/\sid="([^"]+)"/g, ` id="${prefix}-$1"`)
      .replace(/\shref="#([^"]+)"/g, ` href="#${prefix}-$1"`)
  }
}

export async function buildReleases(dir = RELEASES_DIR): Promise<ReleaseNotes[]> {
  return Promise.all(
    releaseFiles(dir).map(async (file) => {
      const meta = frontMatter(readFileSync(file, 'utf8'))
      const version =
        meta.version ??
        VERSION.exec(file.split('/').at(-1) ?? '')
          ?.slice(1)
          .join('.')
      const { parts } = await renderMarkdownFile(file)
      const prefix = releaseAnchor(String(version))
      return {
        version: String(version),
        date: meta.date ?? '',
        parts: parts.map((part) => scopeIds(part, prefix))
      }
    })
  )
}
