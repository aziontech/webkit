import { type MarkdownInline, parseInline } from './parse-inline'
import { buildList, BULLET, ORDERED } from './parse-list'
import { FENCE, readFence } from './read-fence'

export type { MarkdownInline } from './parse-inline'
export { parseInline, plainText } from './parse-inline'

export interface MarkdownListItem {
  children: MarkdownInline[]
  list?: MarkdownList
  blocks?: MarkdownBlock[]
}

export interface MarkdownList {
  type: 'list'
  ordered: boolean
  start: number
  items: MarkdownListItem[]
}

export type MarkdownBlock =
  | { type: 'paragraph'; children: MarkdownInline[] }
  | { type: 'heading'; level: 3 | 4 | 5 | 6; children: MarkdownInline[] }
  | MarkdownList
  | { type: 'code'; language: string; value: string; closed: boolean }
  | { type: 'math'; value: string; closed: boolean }
  | { type: 'quote'; children: MarkdownInline[] }
  | { type: 'table'; header: MarkdownInline[][]; rows: MarkdownInline[][][] }
  | { type: 'rule' }

const HEADING = /^ {0,3}(#{1,6})\s+(.*?)\s*#*\s*$/
const QUOTE = /^ {0,3}>\s?(.*)$/
const MATH = /^ {0,3}(\$\$|\\\[)(.*)$/
const RULE = /^ {0,3}([-*_])(\s*\1){2,}\s*$/
const TABLE_DIVIDER = /^\s*\|?\s*:?-{1,}:?\s*(\|\s*:?-{1,}:?\s*)*\|?\s*$/

function splitRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim())
}

export interface MarkdownParse {
  source: string
  blocks: MarkdownBlock[]
  starts: number[]
}

const normalizeNewlines = (source: string): string =>
  source.includes('\r') ? source.replace(/\r\n?/g, '\n') : source

export function parseMarkdown(source: string): MarkdownBlock[] {
  return parseBlocks(normalizeNewlines(source).split('\n')).blocks
}

const sameBlock = (a: MarkdownBlock, b: MarkdownBlock): boolean =>
  a.type === b.type && JSON.stringify(a) === JSON.stringify(b)

export function parseMarkdownIncremental(source: string, previous?: MarkdownParse): MarkdownParse {
  const text = normalizeNewlines(source)
  if (previous && previous.source === text) return previous
  const appended = Boolean(previous && text.startsWith(previous.source))
  const keep = previous && appended ? Math.max(0, previous.blocks.length - 2) : 0
  const from = previous && keep > 0 ? (previous.starts[keep] as number) : 0
  const tail = parseBlocks(text.slice(from).split('\n'))
  const blocks = previous ? previous.blocks.slice(0, keep) : []
  const starts = previous ? previous.starts.slice(0, keep) : []
  tail.blocks.forEach((block, j) => {
    const index = keep + j
    const old = previous?.blocks[index]
    blocks.push(old && sameBlock(old, block) ? old : block)
    starts.push(from + (tail.starts[j] as number))
  })
  return { source: text, blocks, starts }
}

let lines: string[] = []
let row = 0
let blocks: MarkdownBlock[] = []

function parseFence(): boolean {
  const fence = readFence(lines, row)
  if (!fence) return false
  blocks.push(fence.block)
  row = fence.end
  return true
}

export function readMath(
  source: string[],
  from: number
): { value: string; closed: boolean; end: number } | null {
  const open = MATH.exec(source[from] ?? '')
  if (!open) return null
  const close = open[1] === '$$' ? '$$' : '\\]'
  const first = (open[2] ?? '').trimEnd()
  const inner = first.indexOf(close)
  if (inner !== -1 && inner !== first.length - close.length) return null
  if (first.endsWith(close) && first.length >= close.length)
    return { value: first.slice(0, -close.length).trim(), closed: true, end: from + 1 }
  const body = [first]
  let at = from + 1
  while (at < source.length) {
    const current = (source[at] ?? '').trimEnd()
    at += 1
    if (current.endsWith(close)) {
      body.push(current.slice(0, -close.length))
      return { value: body.join('\n').trim(), closed: true, end: at }
    }
    body.push(current)
  }
  return { value: body.join('\n').trim(), closed: false, end: at }
}

function parseMath(): boolean {
  const math = readMath(lines, row)
  if (!math) return false
  blocks.push({ type: 'math', value: math.value, closed: math.closed })
  row = math.end
  return true
}

function parseHeading(line: string): boolean {
  const heading = HEADING.exec(line)
  if (heading) {
    const level = Math.min(6, (heading[1] as string).length + 2) as 3 | 4 | 5 | 6
    blocks.push({ type: 'heading', level, children: parseInline(heading[2] as string) })
  } else if (RULE.test(line)) blocks.push({ type: 'rule' })
  else return false
  row += 1
  return true
}

function parseTable(line: string): boolean {
  if (!line.includes('|') || !TABLE_DIVIDER.test(lines[row + 1] ?? '')) return false
  const header = splitRow(line).map(parseInline)
  const rows: MarkdownInline[][][] = []
  row += 2
  while (
    row < lines.length &&
    (lines[row] as string).includes('|') &&
    (lines[row] as string).trim()
  ) {
    rows.push(splitRow(lines[row] as string).map(parseInline))
    row += 1
  }
  blocks.push({ type: 'table', header, rows })
  return true
}

function parseQuote(line: string): boolean {
  if (!QUOTE.test(line)) return false
  const body: string[] = []
  while (row < lines.length && QUOTE.test(lines[row] as string)) {
    body.push((QUOTE.exec(lines[row] as string) as RegExpExecArray)[1] as string)
    row += 1
  }
  blocks.push({ type: 'quote', children: parseInline(body.join('\n')) })
  return true
}

function parseList(line: string): boolean {
  if (!BULLET.test(line) && !ORDERED.test(line)) return false
  const { list, end } = buildList(lines, row)
  blocks.push(list)
  row = end
  return true
}

const PARAGRAPH_BREAKS = [FENCE, HEADING, QUOTE, BULLET, ORDERED]

function parseParagraph(): void {
  const paragraph: string[] = []
  while (row < lines.length) {
    const current = lines[row] as string
    if (
      !current.trim() ||
      PARAGRAPH_BREAKS.some((pattern) => pattern.test(current)) ||
      (paragraph.length > 0 && readMath(lines, row) !== null) ||
      (paragraph.length > 0 && RULE.test(current))
    )
      break
    paragraph.push(current)
    row += 1
  }
  blocks.push({ type: 'paragraph', children: parseInline(paragraph.join('\n')) })
}

function parseBlocks(source: string[]): { blocks: MarkdownBlock[]; starts: number[] } {
  const starts: number[] = []
  const offsets: number[] = []
  let offset = 0
  for (const line of source) {
    offsets.push(offset)
    offset += line.length + 1
  }
  lines = source
  row = 0
  blocks = []
  while (row < lines.length) {
    const line = lines[row] as string
    if (!line.trim()) row += 1
    else {
      starts[blocks.length] = offsets[row] as number
      if (!(
        parseFence() ||
        parseMath() ||
        parseHeading(line) ||
        parseTable(line) ||
        parseQuote(line) ||
        parseList(line)
      ))
        parseParagraph()
    }
  }
  const result = { blocks, starts }
  lines = []
  blocks = []
  return result
}
