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

export function splitTables(html: string): HtmlPart[] {
  const parts: HtmlPart[] = []
  let last = 0
  for (const match of html.matchAll(TABLE)) {
    const before = html.slice(last, match.index)
    if (before.trim()) parts.push({ kind: 'html', html: before })
    parts.push(parseTable(match[1], lastHeading(html.slice(0, match.index))))
    last = match.index + match[0].length
  }
  const rest = html.slice(last)
  if (rest.trim() || !parts.length) parts.push({ kind: 'html', html: rest })
  return parts
}

export const hasTable = (html: string) => /<table\b/i.test(html)

export const plainText = (html: string) =>
  html
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .trim()
