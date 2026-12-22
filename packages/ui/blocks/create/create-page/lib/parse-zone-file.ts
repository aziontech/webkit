/** One record of the imported zone file. */
export interface ZoneRecord {
  /** The owner name, `@` for the zone origin. */
  name: string
  /** The record type: A, CNAME, MX… */
  type: string
  /** The record data. */
  value: string
  /** Time to live in seconds. */
  ttl: number
}

/** What a zone file holds. */
export interface ParsedZone {
  /** The `$ORIGIN` it names, without the final dot; empty when it names none. */
  origin: string
  /** Its records, without the SOA and the nameservers. */
  records: ZoneRecord[]
}

const RECORD_TYPES = ['A', 'AAAA', 'CNAME', 'MX', 'TXT', 'SRV', 'CAA', 'PTR', 'NS', 'SOA']
const KEPT_BY_PROVIDER = ['SOA', 'NS']
const CLASS_PATTERN = /^(IN|CH|HS)$/i
const TTL_PATTERN = /^(?:\d+[smhdw])*\d*$/i
const TTL_UNITS: Record<string, number> = { s: 1, m: 60, h: 3600, d: 86_400, w: 604_800 }
const PIECE_PATTERN = /"(?:\\.|[^"\\\n])*"?|\\.|;[^\n]*|[()\n]|[^"\\;()\n]+|\\/g
const TOKEN_PATTERN = /(?:"(?:\\.|[^"\\])*"|\\.|[^\s])+/g

const parseTtl = (text = ''): number | null => {
  if (!text || !TTL_PATTERN.test(text)) return null
  return [...text.toLowerCase().matchAll(/(\d+)([smhdw]?)/g)].reduce(
    (sum, [, amount, unit]) => sum + Number(amount) * (TTL_UNITS[unit || 's'] ?? 1),
    0
  )
}

const logicalLines = (text: string): string[] => {
  const lines = ['']
  let depth = 0
  const append = (piece: string) => {
    lines[lines.length - 1] += piece
  }
  for (const [piece] of text.matchAll(PIECE_PATTERN)) {
    if (piece.startsWith(';')) continue
    if (piece === '(') depth += 1
    if (piece === ')') depth = Math.max(0, depth - 1)
    if (piece === '\n' && !depth) lines.push('')
    else append(/^[()\n]$/.test(piece) ? ' ' : piece)
  }
  return lines
}

const tokensOf = (line: string): string[] => line.match(TOKEN_PATTERN) ?? []

const isRecordField = (token: string) =>
  CLASS_PATTERN.test(token) || TTL_PATTERN.test(token) || RECORD_TYPES.includes(token)

const readHead = (tokens: string[], start: number) => {
  let at = start
  let ttl: number | null = null
  while (CLASS_PATTERN.test(tokens[at] ?? '') || parseTtl(tokens[at]) !== null) {
    ttl = parseTtl(tokens[at]) ?? ttl
    at += 1
  }
  const type = tokens[at] ?? ''
  const value = tokens.slice(at + 1).join(' ')
  const known = RECORD_TYPES.includes(type)
  return { ttl, type, value, known, kept: known && !!value && !KEPT_BY_PROVIDER.includes(type) }
}

const readDirective = (tokens: string[], zone: ParsedZone, ttl: number): number => {
  if (tokens[0] === '$ORIGIN') zone.origin = (tokens[1] ?? '').replace(/\.$/, '')
  return tokens[0] === '$TTL' ? (parseTtl(tokens[1]) ?? ttl) : ttl
}

export function parseZoneFile(text: string): ParsedZone {
  const zone: ParsedZone = { origin: '', records: [] }
  let ttl = 3600
  let owner = '@'

  for (const line of logicalLines(text.replace(/\r\n?/g, '\n'))) {
    const tokens = tokensOf(line)
    const first = tokens[0]
    if (!first) continue
    if (first.startsWith('$')) {
      ttl = readDirective(tokens, zone, ttl)
      continue
    }
    const indented = /^\s/.test(line)
    const reusesOwner = indented && isRecordField(first)
    const head = readHead(tokens, reusesOwner ? 0 : 1)
    if (!reusesOwner && (head.known || !indented)) owner = first
    if (!head.kept) continue
    zone.records.push({ name: owner, type: head.type, value: head.value, ttl: head.ttl ?? ttl })
  }

  return zone
}
