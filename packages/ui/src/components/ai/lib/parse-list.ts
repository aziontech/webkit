import { parseInline } from './parse-inline'
import type { MarkdownBlock, MarkdownList, MarkdownListItem } from './parse-markdown'
import { FENCE, indentOf, readFence } from './read-fence'

export const BULLET = /^ {0,3}[-*+]\s+(.*)$/
export const ORDERED = /^ {0,3}(\d{1,9})[.)]\s+(.*)$/

interface ListMarker {
  ordered: boolean
  start: number
  text: string
}

interface ListDraft {
  text: string
  nested: string[]
}

const lineAt = (source: string[], at: number): string => source[at] ?? ''

function listMarker(line: string): ListMarker | null {
  const trimmed = line.trimStart()
  const bullet = BULLET.exec(trimmed)
  if (bullet) return { ordered: false, start: 1, text: bullet[1] ?? '' }
  const ordered = ORDERED.exec(trimmed)
  return ordered ? { ordered: true, start: Number(ordered[1]), text: ordered[2] ?? '' } : null
}

function readItemBlocks(source: string[]): MarkdownBlock[] {
  const blocks: MarkdownBlock[] = []
  let at = 0
  while (at < source.length) {
    const fence = readFence(source, at)
    if (fence) {
      blocks.push(fence.block)
      at = fence.end
    } else if (listMarker(lineAt(source, at))) {
      const { list, end } = buildList(source, at)
      blocks.push(list)
      at = end
    } else {
      const text: string[] = []
      do {
        text.push(lineAt(source, at).trim())
        at += 1
      } while (
        at < source.length &&
        !listMarker(lineAt(source, at)) &&
        !FENCE.test(lineAt(source, at))
      )
      blocks.push({ type: 'paragraph', children: parseInline(text.join('\n')) })
    }
  }
  return blocks
}

function toItem(draft: ListDraft): MarkdownListItem {
  const item: MarkdownListItem = { children: parseInline(draft.text) }
  const [first, ...rest] = readItemBlocks(draft.nested)
  if (first?.type === 'list') item.list = first
  else if (first) rest.unshift(first)
  if (rest.length) item.blocks = rest
  return item
}

function readFencedItem(
  source: string[],
  at: number,
  text: string
): { nested: string[]; end: number } | null {
  if (!FENCE.test(text)) return null
  const opener = ' '.repeat(lineAt(source, at).length - text.length) + text
  const body = source.slice(at + 1)
  const fence = readFence([opener, ...body], 0)
  return fence && { nested: [opener, ...body.slice(0, fence.end - 1)], end: at + fence.end }
}

function readDraft(
  source: string[],
  at: number,
  marker: ListMarker
): { draft: ListDraft; end: number } {
  const fenced = readFencedItem(source, at, marker.text)
  if (fenced) return { draft: { text: '', nested: fenced.nested }, end: fenced.end }
  return { draft: { text: marker.text, nested: [] }, end: at + 1 }
}

function extendDraft(draft: ListDraft, source: string[], at: number): number {
  const fence = readFence(source, at)
  if (fence) {
    draft.nested = draft.nested.concat(source.slice(at, fence.end))
    return fence.end
  }
  const current = lineAt(source, at)
  if (draft.nested.length || listMarker(current)) draft.nested.push(current)
  else draft.text += `\n${current.trim()}`
  return at + 1
}

export function buildList(source: string[], from: number): { list: MarkdownList; end: number } {
  const first = listMarker(lineAt(source, from)) ?? { ordered: false, start: 1, text: '' }
  const base = indentOf(lineAt(source, from))
  const drafts: ListDraft[] = []
  let at = from
  while (at < source.length) {
    const current = lineAt(source, at)
    const indent = indentOf(current)
    const marker = listMarker(current)
    const last = drafts[drafts.length - 1]
    if (marker && indent <= base + 1) {
      if (marker.ordered !== first.ordered) break
      const { draft, end } = readDraft(source, at, marker)
      drafts.push(draft)
      at = end
    } else if (last && current.trim() && indent > base) at = extendDraft(last, source, at)
    else break
  }
  const items = drafts.map(toItem)
  return { list: { type: 'list', ordered: first.ordered, start: first.start, items }, end: at }
}
