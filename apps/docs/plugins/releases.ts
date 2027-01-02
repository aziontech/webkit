import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'

import {
  NOTES_DIR,
  pageBody,
  readNotes,
  withPending
} from '../../../scripts/lib/release-note-files.mjs'
import type { DocPart, ReleaseNotes } from '../src/lib/types.ts'
import { renderMarkdownFile } from './content.ts'
import { DOCS_CONTENT, repoContent } from './paths.ts'

type ReleasePage = { version: string; date: string | null; body: string }
type ReleaseNote = ReturnType<typeof readNotes>[number]

export const RELEASES_DIR = join(DOCS_CONTENT, 'releases')
export const PENDING_NOTES_DIR = repoContent(`${NOTES_DIR}/`)

const VERSION = /^(\d+)\.(\d+)\.(\d+)\.md$/

const versionParts = (version: string) => version.split('.').map(Number)

function compareVersions(a: string, b: string): number {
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

const releaseAnchor = (version: string) => `v${version.replaceAll('.', '-')}`

function scopeIds(part: DocPart, prefix: string): DocPart {
  if (!('html' in part)) return part
  return {
    html: part.html
      .replace(/\sid="([^"]+)"/g, ` id="${prefix}-$1"`)
      .replace(/\shref="#([^"]+)"/g, ` href="#${prefix}-$1"`)
  }
}

export async function buildReleases(
  dir = RELEASES_DIR,
  notes: ReleaseNote[] = readNotes(dirname(PENDING_NOTES_DIR))
): Promise<ReleaseNotes[]> {
  const written = releaseFiles(dir).map((file) => {
    const source = readFileSync(file, 'utf8')
    const meta = frontMatter(source)
    return {
      version: meta.version ?? basename(file, '.md'),
      date: meta.date ?? '',
      body: pageBody(source)
    }
  })
  return Promise.all(
    withPending(written, notes).map(async ({ version, date, body }: ReleasePage) => {
      const { parts } = await renderMarkdownFile(join(dir, `${version}.md`), body)
      const prefix = releaseAnchor(version)
      return { version, date: date ?? '', parts: parts.map((part) => scopeIds(part, prefix)) }
    })
  )
}
