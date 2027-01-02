import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

import {
  AZION_UI,
  CATALOG,
  CONTENT_GROUPS,
  DOCS_CONTENT,
  LLMS,
  packageContent,
  TEAM_CONTENT_GROUPS,
  walk
} from './paths.ts'

const INLINE_PAGE =
  /^(blocks\/.+\/code(?:-\d+)?|components\/[a-z0-9-]+(?:\/examples(?:-\d+)?)?)\.md$/
const CODE_PAGE = /\/code(?:-\d+)?\.md$/
const EXAMPLES_LEAD = 'Each example ships in `@aziontech/ui`: open its file for the code.'
const EXAMPLE_FILE = /^File: `(examples\/[^`]+)`$/
const BLOCK_ITEM = /^- `([^`]+)`(?: \(`([^`]+)`\))?$/

let cache: { stamp: number; pages: Record<string, string> } | null = null

function code(text: string, lang = 'vue'): string {
  const body = text.replace(/\s+$/, '')
  const fence = body.includes('```') ? '````' : '```'
  return `${fence}${lang}\n${body}\n${fence}`
}

const read = (path: string) => readFileSync(packageContent(AZION_UI, path), 'utf8')

function listAfter(lines: string[], start: number): { items: string[]; end: number } {
  let index = start
  while (lines[index] === '') index++
  const items: string[] = []
  while (lines[index]?.startsWith('- ')) items.push(lines[index++] as string)
  return { items, end: index }
}

function inlineExamples(lines: string[]): string[] {
  const at = lines.indexOf(EXAMPLES_LEAD)
  if (at < 0) return lines
  const rest = lines.slice(at + (lines[at + 1] === '' ? 2 : 1)).map((line) => {
    const [, file] = EXAMPLE_FILE.exec(line) ?? []
    return file ? code(read(file)) : line
  })
  return [...lines.slice(0, at), ...rest]
}

function langOf(path: string): string {
  if (path.endsWith('.vue')) return 'vue'
  if (path.endsWith('.json')) return 'json'
  return 'ts'
}

function inlineBlockFiles(page: string, lines: string[]): string[] {
  const at = lines.indexOf('## Files')
  if (at < 0) return lines
  const { items, end } = listAfter(lines, at + 3)
  const dir = page.replace(CODE_PAGE, '/')
  const sections = items.flatMap((item) => {
    const [, path = '', label] = BLOCK_ITEM.exec(item) ?? []
    return label
      ? [`## Code (\`${label}\`)`, '', code(read(path)), '']
      : [`## \`${path.slice(dir.length)}\``, '', code(read(path), langOf(path)), '']
  })
  const rest = lines.slice(end)
  const head = lines.slice(0, at)
  const tail = [...sections, ...(rest[0] === '' ? rest.slice(1) : rest)]
  if ([...head, ...tail].join('\n').length <= CONTENTS_AT || items.length < 3)
    return [...head, ...tail]
  const headings = sections.filter((line) => line.startsWith('## ')).map((line) => line.slice(3))
  return [...head, contentsLine(headings), '', ...tail]
}

const CONTENTS_AT = 20_000

export function anchorOf(heading: string): string {
  return heading
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, '')
    .replace(/ /g, '-')
}

function contentsLine(headings: string[]): string {
  return `On this page: ${headings.map((heading) => `[${heading}](#${anchorOf(heading)})`).join(' · ')}`
}

function inlineLlmsPage(page: string, text: string): string {
  const lines = text.split('\n')
  const inlined = page.startsWith('blocks/') ? inlineBlockFiles(page, lines) : inlineExamples(lines)
  return inlined.join('\n')
}

export function inlineLlmsPages(): Record<string, string> {
  const stamp = existsSync(CATALOG) ? statSync(CATALOG).mtimeMs : 0
  if (cache?.stamp === stamp) return cache.pages
  const pages = Object.fromEntries(
    walk(LLMS, (name) => name.endsWith('.md'))
      .map((file) => [relative(LLMS, file).split('\\').join('/'), file] as const)
      .filter(([page]) => INLINE_PAGE.test(page))
      .map(([page, file]) => [page, inlineLlmsPage(page, readFileSync(file, 'utf8'))])
  )
  cache = { stamp, pages }
  return pages
}

export const MOVED_MARKDOWN: Record<string, string> = { 'product-ui/releases.md': 'releases.md' }

const SITE_FILE = /\.(md|txt|json)$/
const CONTENT_PAGE = /^[a-z-]+\.md$/

const frontMatter = (text: string, key: string) =>
  (text.split(/^---$/m)[1] ?? '')
    .split('\n')
    .find((line) => line.startsWith(`${key}: `))
    ?.slice(key.length + 2)
    .trim() ?? ''

export function brandContentLlms(): string {
  const lines = [
    '## Brand and content',
    '',
    'English only, and the text changes, so these pages live on this site and not in the npm package. Read them here, at their live address.',
    ''
  ]
  for (const group of CONTENT_GROUPS.filter((name) => !TEAM_CONTENT_GROUPS.includes(name))) {
    for (const name of contentPages(group)) {
      const text = readFileSync(join(DOCS_CONTENT, group, name), 'utf8')
      lines.push(
        `- [${frontMatter(text, 'title')}](/${group}/${name}): ${frontMatter(text, 'description')}`
      )
    }
  }
  return `${lines.join('\n')}\n`
}

export function siteLlmsTxt(text: string): string {
  return `${text.replace(/\]\(\.\.\/(skills\/|catalog\.json)/g, '](/$1').trimEnd()}\n\n${brandContentLlms()}`
}

function contentPages(group: string): string[] {
  const dir = join(DOCS_CONTENT, group)
  if (!existsSync(dir)) return []
  return readdirSync(dir)
    .filter((name) => CONTENT_PAGE.test(name))
    .sort()
}

function llmsPaths(): string[] {
  return walk(LLMS, (name) => SITE_FILE.test(name)).map((file) =>
    relative(LLMS, file).split('\\').join('/')
  )
}

export function siteMarkdownPaths(): string[] {
  const pages = llmsPaths()
  return [
    ...pages,
    ...Object.keys(MOVED_MARKDOWN).filter((from) => !pages.includes(from)),
    ...(existsSync(CATALOG) ? ['catalog.json'] : []),
    ...CONTENT_GROUPS.flatMap((group) => contentPages(group).map((name) => `${group}/${name}`))
  ]
}

export function siteMarkdown(path: string): string | null {
  const asked = path.replace(/^\/+/, '')
  const clean = MOVED_MARKDOWN[asked] ?? asked
  if (!clean || clean.split('/').includes('..')) return null
  if (clean === 'catalog.json') return existsSync(CATALOG) ? readFileSync(CATALOG, 'utf8') : null
  const [group = '', name = '', ...rest] = clean.split('/')
  if (CONTENT_GROUPS.includes(group) && !rest.length && CONTENT_PAGE.test(name)) {
    const file = join(DOCS_CONTENT, group, name)
    if (existsSync(file)) return readFileSync(file, 'utf8')
  }
  if (!SITE_FILE.test(clean)) return null
  const inline = inlineLlmsPages()[clean]
  if (inline !== undefined) return inline
  const file = join(LLMS, clean)
  if (!existsSync(file) || !statSync(file).isFile()) return null
  const text = readFileSync(file, 'utf8')
  if (clean === 'releases.md') return text.replaceAll('](releases/', '](/releases/')
  return clean === 'llms.txt' ? siteLlmsTxt(text) : text
}
