import type { MarkdownBlock } from './parse-markdown'

export const FENCE = /^(\s*)(`{3,}(?=[^`]*$)|~{3,})\s*([\w+#.-]*)/

export const indentOf = (line: string): number => line.length - line.trimStart().length

export interface FenceRead {
  block: Extract<MarkdownBlock, { type: 'code' }>
  end: number
}

const isBareMarker = (text: string, marker: string): boolean =>
  text.length >= marker.length && text === marker.charAt(0).repeat(text.length)

const endsHalfTyped = (body: string[], marker: string): boolean =>
  marker.startsWith((body[body.length - 1] ?? '').trim())

export function readFence(source: string[], from: number): FenceRead | null {
  const open = FENCE.exec(source[from] ?? '')
  if (!open) return null
  const [, margin = '', marker = '', language] = open
  const body: string[] = []
  let closed = false
  let end = from + 1
  while (end < source.length && !closed) {
    const current = source[end] ?? ''
    end += 1
    closed = isBareMarker(current.trim(), marker)
    if (!closed) body.push(current.slice(Math.min(margin.length, indentOf(current))))
  }
  if (!closed && endsHalfTyped(body, marker)) body.pop()
  return {
    block: { type: 'code', language: language || 'text', value: body.join('\n'), closed },
    end
  }
}
