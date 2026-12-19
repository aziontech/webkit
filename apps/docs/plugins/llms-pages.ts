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

const INLINE_PAGE = /^(blocks\/.+|components\/[a-z0-9-]+(?:\/examples)?)\.md$/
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

function inlineBlockFiles(lines: string[]): string[] {
  const at = lines.indexOf('## Files')
  if (at < 0) return lines
  const { items, end } = listAfter(lines, at + 3)
  const [primary, ...files] = items.map((item) => BLOCK_ITEM.exec(item) ?? [])
  const source = primary?.[1] ?? ''
  const dir = source.slice(0, source.lastIndexOf('/') + 1)
  const sections = [
    `## Code (\`${primary?.[2] ?? ''}\`)`,
    '',
    code(read(source)),
    '',
    ...files.flatMap(([, path = '']) => [
      `## \`${path.slice(dir.length)}\``,
      '',
      code(read(path), 'ts'),
      ''
    ])
  ]
  const rest = lines.slice(end)
  return [...lines.slice(0, at), ...sections, ...(rest[0] === '' ? rest.slice(1) : rest)]
}

const PRIMARY_NOTE = /^(- `[^`]+` — primary \()the files below\)$/

function inlineLlmsPage(page: string, text: string): string {
  const lines = text.split('\n')
  const inlined = page.startsWith('blocks/')
    ? inlineBlockFiles(lines.map((line) => line.replace(PRIMARY_NOTE, '$1the code below)')))
    : inlineExamples(lines)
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
  return [
    ...llmsPaths(),
    ...(existsSync(CATALOG) ? ['catalog.json'] : []),
    ...CONTENT_GROUPS.flatMap((group) => contentPages(group).map((name) => `${group}/${name}`))
  ]
}

export function siteMarkdown(path: string): string | null {
  const clean = path.replace(/^\/+/, '')
  if (!clean || clean.split('/').includes('..')) return null
  if (clean === 'catalog.json') return existsSync(CATALOG) ? readFileSync(CATALOG, 'utf8') : null
  const [group = '', name = '', ...rest] = clean.split('/')
  if (CONTENT_GROUPS.includes(group) && !rest.length && CONTENT_PAGE.test(name)) {
    const file = join(DOCS_CONTENT, group, name)
    return existsSync(file) ? readFileSync(file, 'utf8') : null
  }
  if (!SITE_FILE.test(clean)) return null
  const inline = inlineLlmsPages()[clean]
  if (inline !== undefined) return inline
  const file = join(LLMS, clean)
  if (!existsSync(file) || !statSync(file).isFile()) return null
  const text = readFileSync(file, 'utf8')
  return clean === 'llms.txt' ? `${text.trimEnd()}\n\n${brandContentLlms()}` : text
}
