import type { DnsZoneCopy } from './detail-dns-zone.dns-zone-copy'

interface ZoneLineBase {
  line: number
  name?: string
  type?: string
  ttl?: number
  value?: string
  reason: string
}

/** One line of a zone file, read for the import preview. */
export type ZoneLine =
  | (ZoneLineBase & { status: 'skipped' | 'error' })
  | (ZoneLineBase & { status: 'ready'; name: string; type: string; ttl: number; value: string })

interface ZoneParseState {
  copy: DnsZoneCopy
  origin: string
  defaultTtl: number
  lastName: string
}

interface ZoneEntryText {
  line: number
  text: string
  depth: number
}

interface ZoneRecordLine {
  line: number
  name: string
  type: string
  ttl: number
  rest: string[]
}

const SUPPORTED = ['A', 'AAAA', 'CNAME', 'MX', 'TXT', 'CAA', 'SRV', 'NS', 'PTR']

const readPhysicalLine = (line: string) => {
  let quoted = false
  let text = ''
  let depth = 0
  for (let index = 0; index < line.length; index += 1) {
    const char = line.charAt(index)
    if (char === '\\') {
      text += char + line.charAt(index + 1)
      index += 1
      continue
    }
    if (char === ';' && !quoted) break
    if (char === '"') quoted = !quoted
    const parenthesis = !quoted && (char === '(' || char === ')')
    if (parenthesis) depth += char === '(' ? 1 : -1
    text += parenthesis ? ' ' : char
  }
  return { text, depth }
}
const joinEntries = (text: string): ZoneEntryText[] => {
  const entries: ZoneEntryText[] = []
  text.split(/\r?\n/).forEach((rawLine, position) => {
    const { text: line, depth } = readPhysicalLine(rawLine)
    const open = entries.at(-1)
    if (open && open.depth > 0) {
      open.text += ` ${line}`
      open.depth = Math.max(0, open.depth + depth)
    } else if (line.trim() || depth > 0)
      entries.push({ line: position + 1, text: line, depth: Math.max(0, depth) })
  })
  return entries
}
const tokensOf = (text: string): string[] => text.match(/"(?:[^"\\]|\\.)*"|\S+/g) ?? []
const unroot = (name: string) => (name.length > 1 && name.endsWith('.') ? name.slice(0, -1) : name)
const readTtl = (token: string) => {
  if (/^\d+$/.test(token)) return Number(token)
  const match = /^(\d+)([smhdw])$/i.exec(token)
  if (!match) return null
  const units: Record<string, number> = { s: 1, m: 60, h: 3600, d: 86400, w: 604800 }
  const [, amount, unit = ''] = match
  const factor = units[unit.toLowerCase()]
  return factor === undefined ? null : Number(amount) * factor
}
const IPV4 = /^(25[0-5]|2[0-4]\d|1?\d?\d)(\.(25[0-5]|2[0-4]\d|1?\d?\d)){3}$/
const checkValue = (copy: DnsZoneCopy, type: string, value: string) => {
  if (!value) return copy.reasonNoValue
  if (type === 'A' && !IPV4.test(value)) return copy.reasonNotIpv4(value)
  if (type === 'AAAA' && !value.includes(':')) return copy.reasonNotIpv6(value)
  if (type === 'MX' && !/^\d+\s+\S+$/.test(value)) return copy.reasonMx
  return ''
}
const applyDirective = (tokens: string[], line: number, state: ZoneParseState): ZoneLine | null => {
  const directive = (tokens[0] ?? '').toUpperCase()
  if (directive === '$ORIGIN') {
    state.origin = unroot(tokens[1] ?? '')
    return null
  }
  if (directive !== '$TTL') return null
  const ttl = readTtl(tokens[1] ?? '')
  if (ttl !== null) {
    state.defaultTtl = ttl
    return null
  }
  return { line, status: 'error', reason: state.copy.reasonTtl(tokens[1] ?? '') }
}

const readOwner = (line: string, tokens: string[], state: ZoneParseState) => {
  let index = 0
  let name = state.lastName
  if (!/^\s/.test(line)) {
    name = tokens[0] ?? ''
    index = 1
  }
  state.lastName = name
  let ttl = state.defaultTtl
  for (let guard = 0; guard < 2; guard += 1) {
    const token = tokens[index]
    if (token === undefined) break
    const parsed = readTtl(token)
    if (parsed !== null) {
      ttl = parsed
      index += 1
    } else if (/^(IN|CH|HS)$/i.test(token)) index += 1
    else break
  }
  return { name, ttl, index }
}

const relativeName = (name: string, origin: string) => {
  const unrooted = unroot(name)
  if (unrooted === '@' || (origin && unrooted === origin)) return '@'
  if (origin && unrooted.endsWith(`.${origin}`)) return unrooted.slice(0, -(origin.length + 1))
  return unrooted
}

const QUOTED = /^"(?:[^"\\]|\\.)*"$/
const readText = (rest: string[]) => {
  const strings = rest.filter((part) => QUOTED.test(part))
  const text = strings.length
    ? strings.map((part) => part.slice(1, -1)).join('')
    : rest.join(' ').replace(/^"|"$/g, '')
  return text.replace(/\\(\D)/g, '$1')
}
const readValue = (type: string, rest: string[]) =>
  type === 'TXT' ? readText(rest) : rest.map(unroot).join(' ')

const skippedRecord = (
  copy: DnsZoneCopy,
  { line, name, type }: ZoneRecordLine
): ZoneLine | null => {
  if (type === 'SOA') return { line, name, type, status: 'skipped', reason: copy.reasonSoa }
  if (!SUPPORTED.includes(type))
    return {
      line,
      name,
      type: type || '—',
      status: type ? 'skipped' : 'error',
      reason: type ? copy.reasonUnsupported(type) : copy.reasonNoType
    }
  if (type === 'NS' && name === '@')
    return {
      line,
      name,
      type,
      status: 'skipped',
      reason: copy.reasonOwnNameservers
    }
  return null
}

const readRecord = (copy: DnsZoneCopy, record: ZoneRecordLine): ZoneLine => {
  const skipped = skippedRecord(copy, record)
  if (skipped) return skipped
  const { line, name, type, ttl, rest } = record
  const value = readValue(type, rest)
  const problem = checkValue(copy, type, value)
  return { line, name, type, ttl, value, status: problem ? 'error' : 'ready', reason: problem }
}

const parseEntry = ({ line, text }: ZoneEntryText, state: ZoneParseState): ZoneLine | null => {
  const tokens = tokensOf(text)
  if (tokens[0]?.startsWith('$')) return applyDirective(tokens, line, state)
  const { name, ttl, index } = readOwner(text, tokens, state)
  return readRecord(state.copy, {
    line,
    name: relativeName(name, state.origin),
    type: (tokens[index] ?? '').toUpperCase(),
    ttl,
    rest: tokens.slice(index + 1)
  })
}

export const parseZoneFile = (
  text: string,
  copy: DnsZoneCopy
): { origin: string; lines: ZoneLine[] } => {
  const state: ZoneParseState = { copy, origin: '', defaultTtl: 3600, lastName: '@' }
  const lines = joinEntries(text).flatMap((entry): ZoneLine[] => {
    const parsed = parseEntry(entry, state)
    if (entry.depth > 0)
      return [{ ...parsed, line: entry.line, status: 'error', reason: copy.reasonUnclosed }]
    return parsed ? [parsed] : []
  })
  return { origin: state.origin, lines }
}
