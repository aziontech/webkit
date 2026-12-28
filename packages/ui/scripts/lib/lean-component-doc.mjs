import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const PKG_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..')

const STYLING_DETAIL =
  /--[a-z][a-z0-9-]*|::(?:before|after)|\butilit(?:y|ies)\b|\bclass\b|`text-[a-z]/
const STYLING_TOLERANCE = 1
const STOCK_LINE =
  /^- (?:Layout: logical utilities only|Keyboard: no |User data: none|No hover-only affordance)/
const EMPTY_FACT =
  /^- (?:Keyboard|Icons|Container queries|Formatting|Touch|Reflow): (?:none|none of its own|unchanged|not interactive|no horizontal scroll at 320 px(?: and 200 ?% zoom)?)\.?$/
const TEMPLATE_LINE =
  /^- (?:Keyboard map: `Tab` focuses; `Enter`\/`Space` activates; `Escape` closes overlays where applicable|(?:WAI-ARIA|Role)[^:]*: root uses appropriate roles\b)/
const STANDARD_STATES =
  /^- Visual states:(?:[\s,/]|and|`(?:default|hover|focus|focus-visible|focus-within|active|pressed|disabled|loading|invalid|readonly|open|closed)`)+\.?$/
const BUILT_IN_LINE =
  /^- (?:Visible focus|Contrast|Touch target|Motion|Forced colors|`motion-reduce:)/
const CONSUMER_DUTY = /\b(?:consumers?|consumer's|apps?|should|the copy beside)\b/i
const INTERNAL_CLAUSE =
  /[:;,]?\s*(?:the list|listed|defined|see)?\s*in `[^`]*(?:src|contributing)\/[^`]+`/g

const ALLOWED_IDS =
  /^(?:UTC|GMT|UTF|ISO|SD|RFC|WCAG|APG|ARIA|HTTP|HTTPS|ES|TLS|SSL|IPV|GPT|SHA|AES|RSA|HS|RS|ES|P|H|X|CVE)-/
const DECISION_ID = /\b(?:[A-Z][A-Z0-9]*-)+[A-Z0-9]+\b/g
const INTERNAL_TOKEN =
  /(?:^|[\s(`/'"])(?:src|contributing|\.specs)\/|CODE_QUALITY|\.test\.ts|package\.json#exports|\bdecision\s+[A-Z]|\bowners?,?\s+\d{4}-\d{2}-\d{2}|\bowner decision\b|\bdecisions?\s+[A-Z][A-Z0-9]*-|\bROADMAP\b|\broadmap \d|\bM\d\.\d+\b|\bFR\d{2}\b|\brun R\d\b|\bWP app-|\bowner (?:decided|request)|figma\.com\//
const INTERNAL_FENCE = /(?<!\.)\.\/src\/|packages\/ui\/src|\.test\.ts|contributing\//
const REPO_TARGET =
  /^https:\/\/github\.com\/aziontech\/webkit\/blob\/main\/(?:contributing|\.specs|packages\/ui\/(?:src|scripts|test)|packages\/ui\/docs\/reviews|apps)\//
const RELATIVE_REPO_TARGET =
  /^(?:\.{1,2}\/)+(?:contributing|\.specs|packages\/ui\/(?:src|scripts|test)|apps)\//
const DANGLING =
  /\s*\b(?:per|see|in|from|by|under|with)\s+(?:the\s+)?\u0000(?:\s+(?:and|or)\s+\u0000)*(?=\s*(?:[.,;:)]|$))/gi
const LEADING_PER = /^(\s*(?:[-*] |\d+\. )?)Per \u0000,?\s*(\S)/

const FIGMA_TARGET = /^https:\/\/(?:www\.)?figma\.com\//
const NODE_ID = /^\d+[:-]\d+$/

const isInternalTarget = (target) =>
  REPO_TARGET.test(target) || RELATIVE_REPO_TARGET.test(target) || FIGMA_TARGET.test(target)

function decisionId(id, text, index) {
  return (
    /\d/.test(id) &&
    /[A-Z]{2}|[A-Z]\d/.test(id) &&
    !ALLOWED_IDS.test(id) &&
    !/^\.\d/.test(text.slice(index + id.length))
  )
}

function hasDecisionId(text) {
  const t = String(text)
  return [...t.matchAll(DECISION_ID)].some((m) => decisionId(m[0], t, m.index))
}

function dropDecisionPhrases(text) {
  return text.replace(
    /\s+(?:of|per|by|in|under|from)\s+(?:the\s+)?(?:owner\s+)?(?:decisions?\s+)?((?:[A-Z][A-Z0-9]*-)+[A-Z0-9]+)\b/g,
    (m, id, offset, all) => (decisionId(id, all, offset + m.length - id.length) ? '' : m)
  )
}

export function isInternal(text) {
  return INTERNAL_TOKEN.test(text) || hasDecisionId(text)
}

function dropInternalParens(text) {
  let out = text
  let prev
  do {
    prev = out
    out = out.replace(/(\]?)( *)\(([^()]*)\)/g, (m, bracket, space, inner) => {
      if (bracket || (!isInternal(inner) && !inner.includes('\u0000'))) return m
      const parts = inner.split(
        /;\s+|,\s+(?=(?:and\s+)?(?:the\s+)?(?:owner|decisions?\b|[A-Z][A-Z0-9]*-[A-Z0-9]))/
      )
      const clean = (p) => !isInternal(p) && !p.includes('\u0000')
      const kept = parts.filter(clean)
      const [, head, tail] = /^([^,]+),\s+(.+)$/.exec(inner) ?? []
      if (!kept.length && head && !clean(head) && clean(tail)) return `${space}(${tail})`
      return kept.length && kept.length < parts.length ? `${space}(${kept.join('; ')})` : ''
    })
  } while (out !== prev)
  return out
}

function stripLine(line) {
  let out = /(?:src|contributing)\//.test(line) ? line.replace(INTERNAL_CLAUSE, '') : line
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, label, target) =>
    isInternalTarget(target) ? (isInternal(label) || NODE_ID.test(label) ? '\u0000' : label) : m
  )
  out = dropDecisionPhrases(dropInternalParens(out))
    .replace(LEADING_PER, (_, lead, first) => lead + first.toUpperCase())
    .replace(DANGLING, '')
    .replace(/\s*\u0000/g, '')
  if (isInternal(out) && !/^\s*\|/.test(out)) {
    const indent = out.match(/^\s*(?:[-*] |\d+\. )?/)[0]
    const body = out.slice(indent.length)
    const sentences = body.match(/(?:[^.;]|[.;](?!\s|$))+(?:[.;](?=\s|$)|$)/g) ?? [body]
    const kept = sentences.filter((x) => !isInternal(x))
    out = kept.length ? indent + kept.join('').trim() : ''
  }
  if (out === line) return line
  const lead = out.match(/^\s*/)[0]
  return (
    lead +
    out
      .slice(lead.length)
      .replace(/ {2,}/g, ' ')
      .replace(/ +([,.;:])(?=\s|$)/g, '$1')
      .replace(/([,;:])([.;:])(?=\s|$)/g, '$2')
      .replace(/\(\s*\)/g, '')
      .trimEnd()
  )
}

const BLOCK_START = /^\s*(?:[-*+] |\d+\. |\||#|>|```|~~~|<)/

function unwrap(lines) {
  const close = lines[0] === '---' ? lines.indexOf('---', 1) : -1
  const out = close > 0 ? lines.slice(0, close + 1) : []
  let fence = false
  for (const line of close > 0 ? lines.slice(close + 1) : lines) {
    if (/^\s*(?:```|~~~)/.test(line)) fence = !fence
    const prev = out.at(-1)
    const joinable =
      !fence &&
      prev !== undefined &&
      prev.trim() &&
      line.trim() &&
      !BLOCK_START.test(line) &&
      !/^\s*(?:\||```|~~~|#)/.test(prev) &&
      !/ {2}$/.test(prev) &&
      (!/^\s{4,}/.test(line) || /^\s*[-*] /.test(prev) || /^\s{2,}\S/.test(prev))
    if (joinable) out[out.length - 1] = `${prev.trimEnd()} ${line.trim()}`
    else out.push(line)
  }
  return out
}

function dropInternalFences(lines) {
  const out = []
  for (let i = 0; i < lines.length; i++) {
    if (!/^\s*(?:```|~~~)/.test(lines[i])) {
      out.push(lines[i])
      continue
    }
    let end = i + 1
    while (end < lines.length && !/^\s*(?:```|~~~)/.test(lines[end])) end++
    const body = lines.slice(i + 1, end).join('\n')
    if (INTERNAL_FENCE.test(body)) {
      while (out.length && !out.at(-1).trim()) out.pop()
      if (out.length && /:\s*$/.test(out.at(-1)) && !/^\s*[-*] /.test(out.at(-1))) out.pop()
    } else out.push(...lines.slice(i, end + 1))
    i = end
  }
  return out
}

export function stripInternal(md) {
  let fence = false
  const lines = dropInternalFences(unwrap(String(md ?? '').split('\n')))
  const out = []
  for (const line of lines) {
    if (/^\s*(?:```|~~~)/.test(line)) {
      fence = !fence
      out.push(line)
      continue
    }
    if (fence) {
      out.push(line)
      continue
    }
    const stripped = stripLine(line)
    if (line.trim() && !stripped.trim()) continue
    if (/^\s*[-*]\s*$/.test(stripped)) continue
    out.push(stripped)
  }
  return out.join('\n')
}

function keepBullets(md, keep) {
  const lines = String(md ?? '').split('\n')
  const out = []
  for (let i = 0; i < lines.length; i++) {
    if (!/^- /.test(lines[i])) {
      out.push(lines[i])
      continue
    }
    let end = i + 1
    while (end < lines.length && /^\s+\S/.test(lines[end])) end++
    const chunk = lines.slice(i, end).join('\n')
    if (keep(chunk)) out.push(chunk)
    i = end - 1
  }
  return stripInternal(out.join('\n'))
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function namesApi(bullet, names) {
  for (const m of bullet.matchAll(/`([^`]+)`/g)) {
    const token = m[1].replace(/^[@#:]|^v-model:/, '').split(/[=\s]/)[0]
    if (names.has(token) || m[1].startsWith('v-model')) return true
  }
  return false
}

function kebab(name) {
  return name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)
}

export function apiNames(entries) {
  const out = new Set()
  for (const entry of entries)
    for (const list of [entry?.props, entry?.events, entry?.slots])
      for (const item of list ?? [])
        if (typeof item?.name === 'string' && item.name) {
          out.add(item.name)
          out.add(kebab(item.name))
        }
  return out
}

export const isTemplateLine = (line) => {
  const text = String(line).trim()
  return EMPTY_FACT.test(text) || TEMPLATE_LINE.test(text) || STANDARD_STATES.test(text)
}

export const leanSection = {
  States: (md, names = new Set()) =>
    keepBullets(
      md,
      (b) =>
        !isTemplateLine(b) &&
        (!STYLING_DETAIL.test(b) ||
          (namesApi(b, names) &&
            (b.match(new RegExp(STYLING_DETAIL.source, 'g')) ?? []).length <= STYLING_TOLERANCE))
    ),
  'Accessibility (WCAG 2.2 AA)': (md) =>
    keepBullets(md, (b) => !isTemplateLine(b) && (!BUILT_IN_LINE.test(b) || CONSUMER_DUTY.test(b))),
  'Right-to-left': (md) => keepBullets(md, (b) => !STOCK_LINE.test(b) && !isTemplateLine(b)),
  Responsive: (md) => keepBullets(md, (b) => !STOCK_LINE.test(b) && !isTemplateLine(b)),
  Internationalization: (md) =>
    /^\|/m.test(String(md ?? '')) ? keepBullets(md, (b) => !isTemplateLine(b)) : ''
}

export const TAG_CLASS_RULE =
  'Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.'
export const STYLE_SEAM_RULE =
  'Classes on the tag: any class is accepted (style seam: this component is built to be personalized).'

export function tagClassFact(styleSeam) {
  return styleSeam ? STYLE_SEAM_RULE : TAG_CLASS_RULE
}

const MIGRATIONS_FILE = resolve(PKG_ROOT, 'src/cli/migrations/v6-props.json')
let migrations

function v6Props() {
  migrations ??= existsSync(MIGRATIONS_FILE)
    ? JSON.parse(readFileSync(MIGRATIONS_FILE, 'utf-8'))
    : {}
  return migrations
}

const quote = (v) => `\`${v}\``

function mistake(oldName, rule) {
  const kind = oldName.startsWith('#') ? 'slot' : oldName.startsWith('@') ? 'event' : 'prop'
  const label =
    kind === 'prop' ? quote(oldName) : `${kind === 'slot' ? 'Slot' : 'Event'} ${quote(oldName)}`
  const rename = (to) =>
    kind === 'slot'
      ? `#${String(to).replace(/^#/, '')}`
      : kind === 'event'
        ? `@${String(to).replace(/^@/, '')}`
        : to
  if (typeof rule === 'string') return `${label} is now ${quote(rename(rule))}.`
  if (rule.removed) {
    const why = rule.removed.replace(/\s*\([^()]*MIGRATION_V6[^()]*\)/, '').trim()
    return `${label} was removed: ${/[.!?]$/.test(why) ? why : `${why}.`}`
  }
  if (rule.attribute) return `${label} is now the ${quote(rule.to)} attribute.`
  if (rule.holds)
    return `${label} is now ${quote(rename(rule.to))} (it holds ${quote(rule.holds)}).`
  const parts = []
  if (rule.to && rule.to !== oldName) parts.push(`${label} is now ${quote(rename(rule.to))}`)
  const values = Object.entries(rule.values || {}).map(([a, b]) => `${quote(a)} → ${quote(b)}`)
  if (values.length)
    parts.push(`${parts.length ? 'values' : `${label} values`}: ${values.join(', ')}`)
  const expand = Object.entries(rule.expand || {})[0]
  if (expand)
    parts.push(
      `a combined value splits into props (${quote(expand[0])} → ${Object.entries(expand[1])
        .map(([k, v]) => quote(`${k}="${v}"`))
        .join(' ')})`
    )
  const moves = Object.entries(rule.moves || {})
  if (moves.length)
    parts.push(`${moves.map(([v]) => quote(v)).join(', ')} moved to ${quote(moves[0][1])}`)
  return parts.length ? `${parts.join('; ')}.` : null
}

export function commonMistakes(name, parts = [], max = 8) {
  const map = v6Props()
  const lines = []
  for (const [subpath, prefix] of [[name, ''], ...parts]) {
    for (const [oldName, rule] of Object.entries(map[subpath] || {})) {
      const line = mistake(oldName, rule)
      if (line) lines.push(prefix ? `On ${quote(prefix)}: ${line}` : line)
    }
  }
  return lines.slice(0, max)
}

const PROSE_KEYS = new Set([
  'purpose',
  'setup',
  'useWhen',
  'avoidWhen',
  'bestPractices',
  'related',
  'doc',
  'notes',
  'summary',
  'guidelinesSummary',
  'description',
  'steps',
  'removed'
])

export function proseLeaks(value, path = '', prose = false) {
  if (typeof value === 'string') return prose && isInternal(value) ? [`${path}: ${value}`] : []
  if (!value || typeof value !== 'object') return []
  return Object.entries(value).flatMap(([key, item]) =>
    proseLeaks(item, path ? `${path}.${key}` : key, prose || PROSE_KEYS.has(key))
  )
}

export function cleanProse(value, prose = false) {
  if (typeof value === 'string') return prose && isInternal(value) ? stripInternal(value) : value
  if (Array.isArray(value))
    return value
      .map((item) => cleanProse(item, prose))
      .filter((item, i) => item !== '' || value[i] === '')
  if (!value || typeof value !== 'object') return value
  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [
      key,
      cleanProse(item, prose || PROSE_KEYS.has(key))
    ])
  )
}
