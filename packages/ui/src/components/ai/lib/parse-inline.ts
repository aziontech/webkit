import { safeHref } from '../../../utils/safe-href'

export type MarkdownInline =
  | { type: 'text'; value: string }
  | { type: 'strong'; children: MarkdownInline[] }
  | { type: 'em'; children: MarkdownInline[] }
  | { type: 'code'; value: string }
  | { type: 'link'; href: string; children: MarkdownInline[] }
  | { type: 'citation'; indexes: number[] }
  | { type: 'math'; value: string; display: boolean }
  | { type: 'break' }

function pushText(out: MarkdownInline[], value: string): void {
  if (!value) return
  const last = out[out.length - 1]
  if (last && last.type === 'text') last.value += value
  else out.push({ type: 'text', value })
}

function findClosing(text: string, marker: string, from: number): number {
  let index = text.indexOf(marker, from)
  while (index !== -1 && text[index - 1] === '\\') index = text.indexOf(marker, index + 1)
  return index
}

const ESCAPABLE = /[\\`*_[\]()#>|$-]/
const CITATION = /^\[(\d{1,3}(?:\s*,\s*\d{1,3})*)\](?!\()/

let text = ''
let at = 0
let plain = ''
let out: MarkdownInline[] = []

function flushPlain(): void {
  pushText(out, plain)
  plain = ''
}

function scanPlain(char: string): boolean {
  if (char === '\\' && at + 1 < text.length && ESCAPABLE.test(text[at + 1] as string)) {
    plain += text[at + 1]
    at += 2
    return true
  }
  if (char !== '\n' && char !== '`') return false
  flushPlain()
  if (char === '\n') {
    out.push({ type: 'break' })
    at += 1
    return true
  }
  const end = text.indexOf('`', at + 1)
  const stop = end === -1 ? text.length : end
  out.push({ type: 'code', value: text.slice(at + 1, stop) })
  at = stop + 1
  return true
}

function closeMath(open: string, close: string, display: boolean): boolean {
  if (!text.startsWith(open, at)) return false
  const end = text.indexOf(close, at + open.length)
  const value = end === -1 ? '' : text.slice(at + open.length, end)
  if (!value.trim()) return false
  flushPlain()
  out.push({ type: 'math', value: value.trim(), display })
  at = end + close.length
  return true
}

function dollarEnd(): number {
  if (/\s/.test(text[at + 1] ?? ' ')) return -1
  for (let index = at + 1; index < text.length; index += 1) {
    const char = text[index]
    if (char === '\n' || char === '`') return -1
    if (char === '\\') index += 1
    else if (char === '$')
      return /\s/.test(text[index - 1] ?? ' ') || /\d/.test(text[index + 1] ?? '') ? -1 : index
  }
  return -1
}

function scanMath(char: string): boolean {
  if (char === '\\') return closeMath('\\(', '\\)', false) || closeMath('\\[', '\\]', true)
  if (char !== '$') return false
  if (text[at + 1] === '$') return closeMath('$$', '$$', true)
  const end = dollarEnd()
  if (end === -1) return false
  flushPlain()
  out.push({ type: 'math', value: text.slice(at + 1, end), display: false })
  at = end + 1
  return true
}

function scanStrong(): boolean {
  const pair = text.slice(at, at + 2)
  if (pair !== '**' && pair !== '__') return false
  flushPlain()
  const end = findClosing(text, pair, at + 2)
  const stop = end === -1 ? text.length : end
  const inner = text.slice(at + 2, stop)
  if (inner) out.push({ type: 'strong', children: parseInline(inner) })
  at = stop + 2
  return true
}

function scanEmphasis(char: string): boolean {
  if ((char !== '*' && char !== '_') || text[at + 1] === ' ' || at + 1 >= text.length) return false
  const end = char === '_' && /\w/.test(text[at - 1] ?? '') ? -1 : findClosing(text, char, at + 1)
  if (end <= at + 1) return false
  flushPlain()
  out.push({ type: 'em', children: parseInline(text.slice(at + 1, end)) })
  at = end + 1
  return true
}

function destinationEnd(from: number): number {
  let depth = 0
  for (let index = from; index < text.length; index += 1) {
    const char = text[index]
    if (char === '\\') index += 1
    else if (char === '(') depth += 1
    else if (char === ')') {
      if (depth === 0) return index
      depth -= 1
    }
  }
  return text.indexOf(')', from)
}

function scanLink(close: number): boolean {
  flushPlain()
  const end = destinationEnd(close + 2)
  const label = parseInline(text.slice(at + 1, close))
  if (end === -1) {
    out.push(...label)
    at = text.length
    return true
  }
  const href = safeHref(text.slice(close + 2, end))
  if (href) out.push({ type: 'link', href, children: label })
  else out.push(...label)
  at = end + 1
  return true
}

function pushCitation(indexes: number[]): void {
  const last = out[out.length - 1]
  if (last?.type === 'citation' && !plain.trim()) {
    plain = ''
    last.indexes = [...new Set([...last.indexes, ...indexes])]
    return
  }
  flushPlain()
  out.push({ type: 'citation', indexes: [...new Set(indexes)] })
}

function scanBracket(char: string): boolean {
  if (char === '[') {
    const citation = CITATION.exec(text.slice(at))
    if (citation) {
      pushCitation((citation[1] ?? '').split(',').map((value) => Number(value.trim())))
      at += citation[0].length
      return true
    }
    const close = text.indexOf(']', at + 1)
    if (close === -1) {
      flushPlain()
      pushText(out, text.slice(at + 1))
      at = text.length
      return true
    }
    if (text[close + 1] === '(') return scanLink(close)
  }
  if (char !== '!' || text[at + 1] !== '[') return false
  const close = text.indexOf(']', at + 2)
  if (close === -1 || text[close + 1] !== '(') return false
  const end = text.indexOf(')', close + 2)
  plain += text.slice(at + 2, close)
  at = end === -1 ? text.length : end + 1
  return true
}

function scanAll(): MarkdownInline[] {
  while (at < text.length) {
    const char = text[at] as string
    if (!(
      scanMath(char) ||
      scanPlain(char) ||
      scanStrong() ||
      scanEmphasis(char) ||
      scanBracket(char)
    )) {
      plain += char
      at += 1
    }
  }
  flushPlain()
  return out
}

export function parseInline(source: string): MarkdownInline[] {
  const outer = [text, at, plain, out] as const
  text = source
  at = 0
  plain = ''
  out = []
  const result = scanAll()
  ;[text, at, plain, out] = outer
  return result
}

export function plainText(nodes: MarkdownInline[]): string {
  return nodes
    .map((node) => {
      if (node.type === 'text' || node.type === 'code' || node.type === 'math') return node.value
      if (node.type === 'break') return ' '
      if (node.type === 'citation') return `[${node.indexes.join('][')}]`
      return plainText(node.children)
    })
    .join('')
}
