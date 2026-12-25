export type HtmlAlign = 'start' | 'center' | 'end'

export type HtmlTable = {
  kind: 'table'
  head: string[]
  rows: string[][]
  align: HtmlAlign[]
  caption: string
}

export type HtmlPart = { kind: 'html'; html: string } | HtmlTable

const TABLE = /<table\b[^>]*>([\s\S]*?)<\/table>/gi
const ROW = /<tr\b[^>]*>([\s\S]*?)<\/tr>/gi
const CELL = /<t[hd]\b([^>]*)>([\s\S]*?)<\/t[hd]>/gi

const MEDIA = /<(?:img|svg|video|hr)\b/i
const HEADING = /<h[2-6]\b[^>]*>([\s\S]*?)<\/h[2-6]>/gi
const ALIGN: Record<string, HtmlAlign> = { left: 'start', center: 'center', right: 'end' }

const cells = (row: string) => [...row.matchAll(CELL)].map((match) => match[2].trim())

const alignments = (row: string) =>
  [...row.matchAll(CELL)].map((match) => {
    const value = /text-align:\s*(left|center|right)/i.exec(match[1])?.[1]?.toLowerCase()
    return value ? ALIGN[value] : 'start'
  })

const lastHeading = (html: string) => {
  const headings = [...html.matchAll(HEADING)]
  return headings.length ? plainText(headings[headings.length - 1][1]) : ''
}

function parseTable(inner: string, caption: string): HtmlTable {
  const rows = [...inner.matchAll(ROW)].map((match) => match[1])
  const hasHead = /<thead\b/i.test(inner)
  const head = hasHead && rows.length ? cells(rows[0]) : []
  return {
    kind: 'table',
    head,
    rows: (hasHead ? rows.slice(1) : rows).map(cells),
    align: rows.length ? alignments(rows[0]) : [],
    caption
  }
}

const openLists = (html: string): string[] => {
  const open: string[] = []
  for (const [, closing, tag] of html.matchAll(/<(\/?)(ul|ol|li)\b[^>]*>/gi)) {
    if (closing) open.pop()
    else open.push(tag.toLowerCase())
  }
  return open
}

const closed = (html: string): string =>
  html +
  openLists(html)
    .reverse()
    .map((tag) => `</${tag}>`)
    .join('')

function resumed(before: string, after: string): string {
  const open = openLists(before)
  if (!open.length) return after
  const item = /^\s*<\/li>/i
  const ends = item.test(after)
  const tags = open.map((tag, at) =>
    tag !== 'li' ? `<${tag}>` : ends && at === open.length - 1 ? '' : '<li class="list-none">'
  )
  const html = tags.join('') + (ends ? after.replace(item, '') : after)
  return html.replace(/^(?:\s*<(ul|ol)>\s*<\/\1>)+/i, '')
}

export function splitTables(html: string): HtmlPart[] {
  const parts: HtmlPart[] = []
  let last = 0
  for (const match of html.matchAll(TABLE)) {
    const before = resumed(html.slice(0, last), html.slice(last, match.index))
    if (plainText(before) || MEDIA.test(before)) parts.push({ kind: 'html', html: closed(before) })
    parts.push(parseTable(match[1], lastHeading(html.slice(0, match.index))))
    last = match.index + match[0].length
  }
  const rest = resumed(html.slice(0, last), html.slice(last))
  if (rest.trim() || !parts.length) parts.push({ kind: 'html', html: rest })
  return parts
}

export const plainText = (html: string) =>
  html
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .trim()
