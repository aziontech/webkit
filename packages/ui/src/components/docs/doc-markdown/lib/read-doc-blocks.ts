import { readMath } from '../../../ai/lib/parse-markdown'
import { slugify } from '../../doc-changelog-entry/slugify'
import type { DocMarkdownAlign, DocMarkdownListItem, DocMarkdownNode } from '../parse-doc-markdown'
import { parseAttributes } from './parse-doc-attributes'

const FENCE = /^\s*(```|~~~)(.*)$/
const HEADING = /^(#{1,4})\s+(.+?)\s*#*\s*$/
const LIST_ITEM = /^(\s*)(?:([-*+])|(\d+)[.)])\s+(.*)$/
const BLOCKQUOTE = /^>\s?(.*)$/
const DIVIDER = /^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/
const TABLE_DELIM = /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/
const OPEN_TAG = /^\s*<([A-Z][A-Za-z0-9]*)\b/

export type DocMarkdownReader = {
  blockTags: ReadonlySet<string>
}

type Reader = DocMarkdownReader
type Block = { node?: DocMarkdownNode; next: number }

const lineAt = (lines: string[], index: number): string => lines[index] ?? ''

const indentOf = (line: string): number => line.length - line.trimStart().length

const dedent = (lines: string[]): string[] => {
  const widths = lines.filter((line) => line.trim() !== '').map(indentOf)
  const indent = widths.length ? Math.min(...widths) : 0
  return lines.map((line) => line.slice(indent))
}

const isBlockTagLine = (reader: Reader, line: string): boolean => {
  const name = line.match(OPEN_TAG)?.[1]
  return Boolean(name) && reader.blockTags.has(name as string)
}

const readTable = (lines: string[], start: number): Block | null => {
  if (!lines[start]?.trim().startsWith('|')) return null
  if (!TABLE_DELIM.test(lines[start + 1] ?? '')) return null
  const cells = (line: string) =>
    line
      .trim()
      .replace(/^\||(?<!\\)\|$/g, '')
      .split(/(?<!\\)\|/)
      .map((cell) => cell.trim().replaceAll('\\|', '|'))
  const head = cells(lineAt(lines, start))
  const align = cells(lineAt(lines, start + 1)).map((rule): DocMarkdownAlign => {
    const left = rule.startsWith(':')
    const right = rule.endsWith(':')
    if (left && right) return 'center'
    return right ? 'end' : 'start'
  })
  const rows: string[][] = []
  let index = start + 2
  while (index < lines.length && lineAt(lines, index).trim().startsWith('|')) {
    rows.push(cells(lineAt(lines, index)))
    index += 1
  }
  return { node: { type: 'table', head, align, rows }, next: index }
}

const listItemOf = (line: string) => {
  const match = line.match(LIST_ITEM)
  if (!match) return null
  return {
    indent: indentOf(line),
    ordered: Boolean(match[3]),
    number: Number(match[3] ?? 1),
    text: match[4] ?? ''
  }
}

const nextFilled = (lines: string[], from: number): number => {
  let index = from
  while (index < lines.length && lineAt(lines, index).trim() === '') index += 1
  return index
}

type ListDraft = { text: string; body: string[] }

const readItemLine = (lines: string[], start: number, text: string) => {
  if (!FENCE.test(text)) return { draft: { text, body: [] }, next: start + 1 }
  const rest = lines.slice(start + 1)
  const opener = ' '.repeat(lineAt(lines, start).length - text.length) + text
  const end = readFence([opener, ...rest], 0)?.next ?? 1
  return { draft: { text: '', body: [opener, ...rest.slice(0, end - 1)] }, next: start + end }
}

const readItemContent = (
  reader: Reader,
  lines: string[],
  start: number,
  draft: ListDraft
): number => {
  const line = lineAt(lines, start)
  if (!draft.body.length && !endsParagraph(reader, line.trim()) && !readTable(lines, start)) {
    draft.text = `${draft.text} ${line.trim()}`
    return start + 1
  }
  const next =
    readFenced(lines, start)?.next ?? readTagExtent(reader, lines, start)?.next ?? start + 1
  draft.body.push(...lines.slice(start, next))
  return next
}

const readList = (reader: Reader, lines: string[], start: number): Block => {
  const first = listItemOf(lineAt(lines, start))
  if (!first) return { next: start + 1 }
  const drafts: ListDraft[] = []
  let index = start
  while (index < lines.length) {
    const filled = nextFilled(lines, index)
    const line = lineAt(lines, filled)
    const marker = listItemOf(line)
    const draft = drafts[drafts.length - 1]
    if (marker && marker.indent === first.indent && marker.ordered === first.ordered) {
      const item = readItemLine(lines, filled, marker.text)
      drafts.push(item.draft)
      index = item.next
      continue
    }
    if (!draft || indentOf(line) <= first.indent) break
    if (filled > index) draft.body.push('')
    index = readItemContent(reader, lines, filled, draft)
  }
  const items: DocMarkdownListItem[] = drafts.map(({ text, body }) => ({
    text,
    children: parseBlocks(reader, dedent(body))
  }))
  const node: DocMarkdownNode = { type: 'list', ordered: first.ordered, items }
  if (first.ordered && first.number !== 1) node.start = first.number
  return { node, next: index }
}

const readTagHeader = (name: string, lines: string[], start: number) => {
  const tagPattern = new RegExp(`^\\s*<${name}\\b((?:"[^"]*"|'[^']*'|[^>"'])*?)(\\/?)>`)
  let header = lineAt(lines, start)
  let index = start
  while (!tagPattern.test(header) && index + 1 < lines.length) {
    index += 1
    header = `${header} ${lineAt(lines, index).trim()}`
  }
  const tag = header.match(tagPattern)
  return tag ? { tag, trailing: header.slice(tag[0].length), index } : null
}

const readTagBody = (name: string, lines: string[], from: number, trailing: string) => {
  const open = new RegExp(`<${name}\\b`, 'g')
  const close = new RegExp(`</${name}>`, 'g')
  const selfClose = new RegExp(`<${name}\\b(?:"[^"]*"|'[^']*'|[^>"'])*?/>`, 'g')
  let depth = 1
  const inner = trailing.trim() === '' ? [] : [trailing]
  let cursor = from
  while (cursor < lines.length) {
    const line = lineAt(lines, cursor)
    const opens = (line.match(open) ?? []).length - (line.match(selfClose) ?? []).length
    depth += opens - (line.match(close) ?? []).length
    cursor += 1
    if (depth <= 0) {
      const before = line.slice(0, line.lastIndexOf(`</${name}>`))
      if (before.trim() !== '') inner.push(before)
      break
    }
    inner.push(line)
  }
  return { inner, cursor }
}

const readTagExtent = (reader: Reader, lines: string[], start: number) => {
  const name = lineAt(lines, start).match(OPEN_TAG)?.[1]
  if (!name || !reader.blockTags.has(name)) return null
  const header = readTagHeader(name, lines, start)
  if (!header) return null
  const { tag, trailing, index } = header
  const props = parseAttributes(tag[1] ?? '')
  if (tag[2] === '/') return { name, props, inner: [], next: index + 1 }
  const sameLineClose = trailing.lastIndexOf(`</${name}>`)
  if (sameLineClose !== -1)
    return { name, props, inner: [trailing.slice(0, sameLineClose)], next: index + 1 }
  const { inner, cursor } = readTagBody(name, lines, index + 1, trailing)
  return { name, props, inner, next: cursor }
}

const readComponent = (reader: Reader, lines: string[], start: number): Block | null => {
  const extent = readTagExtent(reader, lines, start)
  if (!extent) return null
  const { name, props, inner, next } = extent
  const children = parseBlocks(reader, dedent(inner))
  return { node: { type: 'component', name, props, children }, next }
}

const readFence = (lines: string[], start: number): Block | null => {
  const fence = lineAt(lines, start).match(FENCE)
  if (!fence) return null
  const marker = fence[1] as string
  const info = (fence[2] ?? '').trim()
  const lang = info.split(/\s+/)[0] ?? ''
  const indent = indentOf(lineAt(lines, start))
  const code: string[] = []
  let index = start + 1
  while (index < lines.length && !lineAt(lines, index).trim().startsWith(marker)) {
    const line = lineAt(lines, index)
    code.push(line.slice(Math.min(indent, indentOf(line))))
    index += 1
  }
  const meta = parseAttributes(info.slice(lang.length))
  return { node: { type: 'code', lang, meta, code: code.join('\n') }, next: index + 1 }
}

const readMathBlock = (lines: string[], start: number): Block | null => {
  const math = readMath(lines, start)
  return math ? { node: { type: 'math', tex: math.value }, next: math.end } : null
}

const readFenced = (lines: string[], start: number): Block | null =>
  readFence(lines, start) ?? readMathBlock(lines, start)

const readHeading = (line: string, start: number): Block | null => {
  const heading = line.match(HEADING)
  if (!heading) return null
  const text = heading[2] as string
  const depth = (heading[1] as string).length as 1 | 2 | 3 | 4
  return { node: { type: 'heading', depth, text, id: slugify(text) }, next: start + 1 }
}

const readBlockquote = (reader: Reader, lines: string[], start: number): Block => {
  const quoted: string[] = []
  let index = start
  while (index < lines.length && BLOCKQUOTE.test(lineAt(lines, index))) {
    quoted.push((lineAt(lines, index).match(BLOCKQUOTE) as RegExpMatchArray)[1] ?? '')
    index += 1
  }
  return { node: { type: 'blockquote', children: parseBlocks(reader, quoted) }, next: index }
}

const endsParagraph = (reader: Reader, line: string): boolean =>
  line.trim() === '' ||
  HEADING.test(line) ||
  FENCE.test(line) ||
  DIVIDER.test(line) ||
  LIST_ITEM.test(line) ||
  BLOCKQUOTE.test(line) ||
  readMath([line], 0) !== null ||
  isBlockTagLine(reader, line)

const readParagraph = (reader: Reader, lines: string[], start: number): Block => {
  const paragraph = [lineAt(lines, start).trim()]
  let index = start + 1
  while (index < lines.length && !endsParagraph(reader, lineAt(lines, index))) {
    paragraph.push(lineAt(lines, index).trim())
    index += 1
  }
  return { node: { type: 'paragraph', text: paragraph.join(' ') }, next: index }
}

const readBlock = (reader: Reader, lines: string[], index: number): Block => {
  const line = lineAt(lines, index)
  return (
    readFenced(lines, index) ??
    (isBlockTagLine(reader, line) ? readComponent(reader, lines, index) : null) ??
    readHeading(line, index) ??
    (DIVIDER.test(line) ? { node: { type: 'divider' }, next: index + 1 } : null) ??
    readTable(lines, index) ??
    (LIST_ITEM.test(line) ? readList(reader, lines, index) : null) ??
    (BLOCKQUOTE.test(line) ? readBlockquote(reader, lines, index) : null) ??
    readParagraph(reader, lines, index)
  )
}

export const parseBlocks = (reader: Reader, lines: string[]): DocMarkdownNode[] => {
  const nodes: DocMarkdownNode[] = []
  let index = 0
  while (index < lines.length) {
    if (lineAt(lines, index).trim() === '') {
      index += 1
      continue
    }
    const block = readBlock(reader, lines, index)
    if (block.node) nodes.push(block.node)
    index = block.next
  }
  return nodes
}
