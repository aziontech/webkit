import { existsSync, readFileSync, statSync } from 'node:fs'
import { relative } from 'node:path'

import { AZION_UI, CATALOG, LLMS, packageContent, walk } from './paths.ts'

const INLINE_PAGE = /^(blocks\/.+|components\/[a-z0-9-]+)\.md$/
const EXAMPLES_LEAD = 'Each example ships in `@aziontech/ui`: open its file for the code.'
const EXAMPLE_ITEM = /^- (.+): `(examples\/[^`]+)`$/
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
  const { items, end } = listAfter(lines, at + 1)
  const sections = items.flatMap((item) => {
    const [, name = '', file = ''] = EXAMPLE_ITEM.exec(item) ?? []
    return [`### ${name}`, '', code(read(file)), '']
  })
  const rest = lines.slice(end)
  return [...lines.slice(0, at), ...sections, ...(rest[0] === '' ? rest.slice(1) : rest)]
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

export function inlineLlmsPage(page: string, text: string): string {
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
