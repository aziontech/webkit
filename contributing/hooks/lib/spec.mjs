// Shared library for spec parsing and validation.
// Used by enforce-spec-exists.mjs (Pre) and validate-spec-compliance.mjs (Post).
// No external deps — Node built-ins only.

import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { basename, dirname, join, posix, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { COMPONENT_CATEGORIES } from './component-categories.mjs'

const STRUCTURES = ['monolithic', 'composition']
const STATUSES = ['draft', 'approved', 'implemented']
const KEBAB_RE = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/
const TEMPLATE_VERSIONS = [1, 2]
const STABILITIES = ['preview', 'ga']
export const CURRENT_TEMPLATE = 2
export const TEMPLATE_2_SINCE = '2026-11-12'
export const TEMPLATE_2_SECTIONS = [
  'Internationalization',
  'Right-to-left',
  'Responsive',
  'Performance'
]

// ---- Parts ----

const PART_LINE = /^Part: \[[^\]\n]+\]\(([^)\s]+)\).*$/gm
const PART_HEAD = /^# [^\n]+\n\n([^\n]+)\n\n/
const RELATIVE_LINK = /\]\((?![a-z][\w+.-]*:|[#/])([^)\s]+)\)/gi

/** The part files a spec's text names, in order, as paths relative to `.specs/`. */
export function specParts(text) {
  return [...text.matchAll(PART_LINE)].map((match) => match[1])
}

function readPart(filePath, name, target) {
  const where = `${name}.md: part ${target}`
  if (!new RegExp(`^${name}/[a-z0-9-]+\\.md$`).test(target))
    throw new Error(`${where} must be a file ${name}/<part>.md`)
  const file = join(dirname(filePath), target)
  if (!existsSync(file)) throw new Error(`${where} does not exist`)
  const text = readFileSync(file, 'utf-8')
  const head = PART_HEAD.exec(text)
  if (!head?.[1].includes(`](../${name}.md)`))
    throw new Error(`${where} must open with a title and a line that links ../${name}.md`)
  if (specParts(text).length) throw new Error(`${where} names a part of its own`)
  return text
    .slice(head[0].length)
    .trimEnd()
    .replace(RELATIVE_LINK, (_, link) => {
      const path = posix.normalize(posix.join(name, link))
      return `](${path.startsWith(`${name}.md#`) ? path.slice(name.length + 3) : path})`
    })
}

/**
 * The whole text of a spec: `.specs/<name>.md` with each `Part: [title](<name>/<part>.md)` line
 * replaced by that file, without its title and opening line and with its links made relative to
 * `.specs/`. Read a spec through this or parseSpecFile, never with readFileSync. Throws on a part
 * that is missing or malformed.
 */
export function readSpecText(filePath) {
  const name = basename(filePath, '.md')
  return readFileSync(filePath, 'utf-8').replace(PART_LINE, (_, target) =>
    readPart(filePath, name, target)
  )
}

/** What readSpecText leaves out of a split spec: each `Part:` line and the opening lines of its file. Empty for a whole spec. */
export function specFrame(filePath) {
  const text = readFileSync(filePath, 'utf-8')
  return [...text.matchAll(PART_LINE)]
    .map(([line, target]) => {
      const part = readFileSync(join(dirname(filePath), target), 'utf-8')
      return `\n${line}\n${PART_HEAD.exec(part)?.[0] ?? ''}`
    })
    .join('')
}

/** Files in a folder of `.specs/` that no spec reads as a part. Folders starting with `_` are not specs. */
export function orphanParts(specsDir) {
  return readdirSync(specsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('_'))
    .flatMap(({ name }) => {
      const spec = join(specsDir, `${name}.md`)
      const read = new Set(existsSync(spec) ? specParts(readFileSync(spec, 'utf-8')) : [])
      return readdirSync(join(specsDir, name), { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile())
        .map((entry) =>
          posix.join(name, entry.parentPath.slice(join(specsDir, name).length), entry.name)
        )
        .filter((path) => !read.has(path))
    })
    .sort()
}

// ---- Frontmatter ----

/** Split a spec file, its parts included, into { frontmatter (object), body (string), frame (see specFrame) }. */
export function parseSpecFile(filePath) {
  const raw = readSpecText(filePath)
  const match = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
  if (!match) return { frontmatter: null, body: raw, error: 'no frontmatter' }
  const [, fmText, body] = match
  const frontmatter = parseYamlFrontmatter(fmText)
  return { frontmatter, body, frame: specFrame(filePath) }
}

/** Minimal YAML parser — only what _schema.json needs (strings, integers, dates, nested figma object). */
export function parseYamlFrontmatter(text) {
  const out = {}
  let currentKey = null
  for (const line of text.split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue
    const nested = line.match(/^  ([a-z_]+):\s*(.*)$/i)
    if (nested && currentKey) {
      const [, k, v] = nested
      out[currentKey][k] = unquote(v)
      continue
    }
    const top = line.match(/^([a-z_]+):\s*(.*)$/i)
    if (!top) continue
    const [, key, val] = top
    if (val.trim() === '') {
      out[key] = {}
      currentKey = key
    } else {
      out[key] = coerce(unquote(val))
      currentKey = null
    }
  }
  return out
}

function unquote(s) {
  s = s.trim()
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1)
  }
  return s
}

function coerce(v) {
  if (typeof v !== 'string') return v
  if (/^-?\d+$/.test(v)) return parseInt(v, 10)
  if (/^true$/i.test(v)) return true
  if (/^false$/i.test(v)) return false
  return v
}

// ---- Schema validation (hand-rolled, mirrors .specs/_schema.json) ----

export function validateFrontmatter(fm) {
  const errors = []
  if (!fm) return ['frontmatter missing or unparseable']
  if (!fm.name || !KEBAB_RE.test(fm.name)) errors.push('name: must be kebab-case')
  if (!COMPONENT_CATEGORIES.includes(fm.category))
    errors.push(`category: must be one of ${COMPONENT_CATEGORIES.join('|')}`)
  if (!STRUCTURES.includes(fm.structure))
    errors.push(`structure: must be one of ${STRUCTURES.join('|')}`)
  if (!STATUSES.includes(fm.status)) errors.push(`status: must be one of ${STATUSES.join('|')}`)
  if (typeof fm.spec_version !== 'number' || fm.spec_version < 1)
    errors.push('spec_version: must be integer >= 1')
  if (!isIsoDate(fm.created)) errors.push('created: must be YYYY-MM-DD')
  if (!isIsoDate(fm.last_updated)) errors.push('last_updated: must be YYYY-MM-DD')
  if (['approved', 'implemented'].includes(fm.status)) {
    if (!/^[a-f0-9]{64}$/.test(fm.checksum ?? '')) {
      errors.push(`checksum: must be sha256 (64 hex) when status is ${fm.status}`)
    }
  }
  if (fm.figma && typeof fm.figma === 'object') {
    if (fm.figma.url && !/^https:\/\/(www\.)?figma\.com\//.test(fm.figma.url)) {
      errors.push('figma.url: must be a figma.com URL')
    }
    if (fm.figma.node_id && !/^[0-9]+[:-][0-9]+$/.test(fm.figma.node_id)) {
      errors.push('figma.node_id: must match <num>:<num>')
    }
  }
  if (fm.template !== undefined && !TEMPLATE_VERSIONS.includes(fm.template)) {
    errors.push(`template: must be one of ${TEMPLATE_VERSIONS.join('|')}`)
  }
  if (fm.setup !== undefined && (typeof fm.setup !== 'string' || !fm.setup.trim())) {
    errors.push('setup: must be a non-empty string when present')
  }
  if (fm.stability !== undefined && !STABILITIES.includes(fm.stability)) {
    errors.push(`stability: must be one of ${STABILITIES.join('|')} (absent means ga)`)
  }
  return errors
}

function isIsoDate(v) {
  return typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)
}

// ---- Body parsing ----

/** Pull a level-2 section's content by exact heading text. Returns the section's lines (without the heading). */
export function getSection(body, headingText) {
  const lines = body.split('\n')
  const headRe = new RegExp(`^##\\s+${escapeRegex(headingText)}\\s*$`)
  let start = -1
  for (let i = 0; i < lines.length; i++) {
    if (headRe.test(lines[i])) {
      start = i + 1
      break
    }
  }
  if (start === -1) return null
  let end = lines.length
  for (let i = start; i < lines.length; i++) {
    if (/^##\s+/.test(lines[i])) {
      end = i
      break
    }
  }
  return lines.slice(start, end).join('\n').trim()
}

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** Parse a Markdown table into an array of { col: value }. Skips empty rows and the alignment separator. */
export function parseTable(sectionText) {
  if (!sectionText) return []
  const lines = sectionText
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.startsWith('|'))
  if (lines.length < 2) return []
  const headers = splitRow(lines[0]).map((h) => h.toLowerCase())
  const rows = []
  for (let i = 2; i < lines.length; i++) {
    const cells = splitRow(lines[i])
    if (cells.every((c) => !c)) continue
    const row = {}
    headers.forEach((h, idx) => {
      row[h] = (cells[idx] ?? '').trim()
    })
    rows.push(row)
  }
  return rows
}

function splitRow(line) {
  // Strip leading/trailing pipes, then split on unescaped pipes.
  const trimmed = line.replace(/^\||\|$/g, '')
  return trimmed.split(/\s*\|\s*/).map((c) => c.trim())
}

/**
 * Like parseTable, but tolerant of a union type cell containing unescaped `|`
 * (e.g. `'a' | 'b' | 'c'`). Extra cells are absorbed into `overflowHeader`'s column so
 * the columns AFTER it (Default, Required, JSDoc) keep their positions. Needed to read
 * the Default column reliably. Mirrors build-catalog.mjs's parseSpecTable.
 */
export function parseTable2(sectionText, overflowHeader) {
  if (!sectionText) return []
  const lines = sectionText
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.startsWith('|'))
  if (lines.length < 2) return []
  const headers = splitRow(lines[0]).map((h) => h.toLowerCase())
  const n = headers.length
  const oIdx = headers.indexOf(overflowHeader)
  const rows = []
  for (let i = 2; i < lines.length; i++) {
    let cells = splitRow(lines[i])
    if (cells.every((c) => !c)) continue
    if (cells.length > n && oIdx >= 0) {
      const tailCount = n - 1 - oIdx
      const before = cells.slice(0, oIdx)
      const tail = tailCount > 0 ? cells.slice(cells.length - tailCount) : []
      const mid = cells.slice(oIdx, cells.length - tailCount).join(' | ')
      cells = [...before, mid, ...tail]
    }
    const row = {}
    headers.forEach((h, idx) => {
      row[h] = (cells[idx] ?? '').trim()
    })
    rows.push(row)
  }
  return rows
}

/**
 * True when a Props-table Default cell is the STRING LITERAL 'undefined' or 'null'
 * (the quoted text, not the JS value `undefined`). The cell text may be wrapped in
 * backticks, e.g. "`'undefined'`". Used by spec-validate to reject the empty-string
 * default anti-pattern. Legitimate unquoted `undefined` (e.g. `open`, `modelValue`,
 * `src`) does NOT match and stays valid.
 */
export function defaultCellIsStringUndefined(cell) {
  if (!cell) return false
  const inner = String(cell).trim().replace(/^`|`$/g, '').trim()
  return /^'(undefined|null)'$/.test(inner)
}

// ---- Template versions ----

export function templateVersion(fm) {
  return Number.isInteger(fm?.template) ? fm.template : 1
}

const TEMPLATE_PATH = fileURLToPath(new URL('../../../.specs/_template.md', import.meta.url))

function stripComments(text) {
  return text.replace(/<!--[\s\S]*?-->/g, '').trim()
}

function templatePlaceholderLines(heading) {
  if (!existsSync(TEMPLATE_PATH)) return new Set()
  const section = getSection(readFileSync(TEMPLATE_PATH, 'utf-8'), heading) ?? ''
  return new Set(
    stripComments(section)
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.includes('<') && !/^\|[-| ]+\|$/.test(l))
  )
}

function isPlaceholderSection(heading, text) {
  const content = stripComments(text)
  if (!content) return true
  if (/^(TBD|TODO)\.?$/i.test(content)) return true
  const placeholders = templatePlaceholderLines(heading)
  return content.split('\n').some((l) => placeholders.has(l.trim()))
}

/**
 * Template-2 checks for one spec: a spec created on or after TEMPLATE_2_SINCE must declare
 * `template: 2`, and a template-2 spec must fill every TEMPLATE_2_SECTIONS heading.
 * Specs on template 1 created before the cutoff are exempt. Returns error strings.
 */
export function templateSectionErrors(fm, body) {
  const errors = []
  const version = templateVersion(fm)
  if (
    version < CURRENT_TEMPLATE &&
    typeof fm?.created === 'string' &&
    fm.created >= TEMPLATE_2_SINCE
  ) {
    errors.push(
      `template: a spec created on or after ${TEMPLATE_2_SINCE} must declare \`template: ${CURRENT_TEMPLATE}\``
    )
    return errors
  }
  if (version < 2) return errors
  for (const heading of TEMPLATE_2_SECTIONS) {
    const section = getSection(body, heading)
    if (section === null) errors.push(`## ${heading}: section missing (required by template 2)`)
    else if (isPlaceholderSection(heading, section))
      errors.push(`## ${heading}: section is empty, TBD or still a placeholder`)
  }
  return errors
}

// ---- Checksum ----

function sha256(text) {
  return createHash('sha256').update(text).digest('hex')
}

/** sha256 of the body normalized to LF endings. */
export function bodyChecksum(body) {
  return sha256(body.replace(/\r\n/g, '\n'))
}

// ---- Constraints ----

export const CONSTRAINTS_FILE = '_constraints.md'
const CONSTRAINTS_HEADING = 'Constraints — DO NOT'
export const CONSTRAINTS_PATH = fileURLToPath(
  new URL(`../../../.specs/${CONSTRAINTS_FILE}`, import.meta.url)
)

const CANONICAL_CONSTRAINTS = [
  'Do not add props beyond the Props table',
  'Do not add events beyond the Events table',
  'Do not invent imports',
  'HEX/RGB/HSL',
  'positioning/animation lib',
  'improvise animations',
  'class presets in JavaScript',
  'inherit artifacts as-is',
  'Figma references to examples',
  'Do not add examples beyond',
  'TOKENS.md',
  'COMPONENT_REQUIREMENTS',
  '.github/workflows',
  'Object.assign',
  'Do not change `structure`',
  'Do not create files outside the paths declared by your task',
  'Do not run `git` commands',
  'BLOCKED'
]

/** Canonical rules absent from the text of .specs/_constraints.md, the one copy of the constraints. */
export function missingCanonicalConstraints(text) {
  return CANONICAL_CONSTRAINTS.filter((phrase) => !text.includes(phrase))
}

const bulletKeys = (text) =>
  text
    .split('\n')
    .filter((line) => /^\s*[-*] /.test(line))
    .map((line) => line.trim().slice(2, 24).toLowerCase())

/**
 * A spec points at .specs/_constraints.md from its Constraints section and never carries a copy of
 * the list. Bullets of its own (a limit of that one component) are allowed. Returns error strings.
 */
export function constraintsReferenceErrors(body) {
  const section = getSection(body, CONSTRAINTS_HEADING)
  if (section === null) return [`## ${CONSTRAINTS_HEADING}: section missing`]
  const text = stripComments(section)
  const errors = []
  if (!/\]\((?:\.\.\/)?_constraints\.md\)/.test(text))
    errors.push(
      `## ${CONSTRAINTS_HEADING}: must link [\`${CONSTRAINTS_FILE}\`](${CONSTRAINTS_FILE})`
    )
  const shared = existsSync(CONSTRAINTS_PATH)
    ? new Set(bulletKeys(readFileSync(CONSTRAINTS_PATH, 'utf-8').split(/^## The list$/m)[1] ?? ''))
    : new Set()
  const pasted = bulletKeys(text).filter((key) => shared.has(key))
  if (pasted.length)
    errors.push(
      `## ${CONSTRAINTS_HEADING}: ${pasted.length} bullet(s) copied from ${CONSTRAINTS_FILE} ("${pasted[0]}…"); keep only the link`
    )
  return errors
}

// ---- History: decisions, open questions and internal codes ----

const HISTORY_HEADING =
  /^#{2,4} (?:.*\b)?(?:Decisions?|Open (?:questions?|points?|items?)|Spec review|Change ?log|History)\b.*$/gim
const INTERNAL_CODE =
  /(?<![\w/.#-])(?!(?:UTF|UTC|ISO|SHA|AES|RSA|MD|RFC|HTTP|GPT|BCP|WCAG|ARIA|CVE|MPEG|EC|IPV)-)[A-Z][A-Z0-9]*(?:-[A-Z0-9]+)*-[A-Z]*\d+[a-z]?(?![\w-])/g
const DECISION_CREDIT =
  /\b(?:owner|lead)(?:'s)? (?:decision|direction|request|delegation|call|review)\b|\((?:decided|owner,? 20\d\d)|\bdecisions? [A-Z][A-Z-]*\d/gi
const REGISTER_PATH = fileURLToPath(new URL('../../docs/DECISIONS.md', import.meta.url))

let registerIds
function decisionIds() {
  if (registerIds) return registerIds
  const text = existsSync(REGISTER_PATH) ? readFileSync(REGISTER_PATH, 'utf-8') : ''
  registerIds = new Set(
    [...text.matchAll(/^\| ([A-Z]{2,}\d{2,}) \|/gm)].map((m) => m[1]).filter((id) => id.length > 3)
  )
  return registerIds
}

/**
 * A spec says what the component is; why it is so lives in contributing/docs/DECISIONS.md. Flags a
 * decision, open-question or review section, a decision or audit code, and a credit to who decided.
 * Code fences, inline code and comments are not read, so a literal such as `AB-12` goes in backticks.
 */
export function historyErrors(body) {
  const text = stripComments(body).replace(/^```[\s\S]*?^```/gm, '')
  const errors = (text.match(HISTORY_HEADING) ?? []).map(
    (heading) => `history section "${heading}"`
  )
  const prose = text.replace(/`[^`\n]*`/g, '``')
  const ids = decisionIds()
  const codes = [
    ...(prose.match(INTERNAL_CODE) ?? []),
    ...(prose.match(/\b[A-Z]{2,}\d{2,}\b/g) ?? []).filter((word) => ids.has(word))
  ]
  for (const code of new Set(codes)) errors.push(`internal code ${code}`)
  for (const credit of new Set(prose.match(DECISION_CREDIT) ?? []))
    errors.push(`decision credit "${credit}"`)
  return errors
}

// ---- Spec lookup from a .vue path ----

/**
 * Absolute component .vue path → { category, name, specPath }; null for non-component
 * paths and wip/. Accepts categorized (components/<category>/<name>/…/<file>.vue) and
 * flat (components/<name>/…/<file>.vue) layouts — flat uses the 'content' testid category.
 */
export function resolveSpecForComponentPath(filePath, repoRoot) {
  const rel = filePath.startsWith(repoRoot) ? filePath.slice(repoRoot.length + 1) : filePath
  const m = rel.match(/^packages\/ui\/src\/components\/(.+)\.vue$/)
  if (!m) return null
  const segs = m[1].split('/')
  if (segs[0] === 'wip') return null
  let category, name
  if (COMPONENT_CATEGORIES.includes(segs[0])) {
    if (segs.length < 3) return null // stray .vue directly under a category folder
    category = segs[0]
    name = segs[1]
  } else {
    if (segs.length < 2) return null // stray .vue directly under components/
    category = 'content' // flat components use the content-<name> testid convention
    name = segs[0]
  }
  const specPath = resolve(repoRoot, '.specs', `${name}.md`)
  return { category, name, specPath }
}

/**
 * THE root predicate — single definition consumed by check-tests.mjs (CI gate),
 * enforce-test-exists.mjs and spec-compliance-checks.mjs (write-time hooks).
 * A ROOT component .vue sits directly in its own component folder:
 *   <category>/<name>/<name>[-root].vue   (2 segments after components/)
 *   <name>/<name>[-root].vue              (flat, e.g. tag/tag.vue — 1 segment)
 * Composition sub-components live deeper (<category>/<name>/<sub>/<sub>.vue) or are a
 * dashed part next to the root (<name>-part.vue) — they are covered THROUGH their root.
 * Returns the component name, or null when the file is not a root.
 */
export function componentRootName(relFromComponents) {
  if (!relFromComponents.endsWith('.vue')) return null
  const parts = relFromComponents.split('/')
  const name = parts.pop().replace(/\.vue$/, '')
  const base = name.endsWith('-root') ? name.slice(0, -5) : name
  if (parts.length === 2 && parts[1] === base) return base
  if (parts.length === 1 && parts[0] === base) return base
  return null
}

// ---- .vue parsing (defineProps / defineEmits / defineSlots / defineOptions) ----

/**
 * Light parser: extracts the script setup block, then runs targeted regexes.
 * Good enough for the spec-compliance check; not a real Vue parser.
 */
export function parseVueSfc(vueText) {
  const script = extractScriptSetup(vueText)
  if (!script)
    return {
      defineOptionsName: null,
      props: [],
      emits: [],
      slots: [],
      hasInjectionKey: false,
      raw: ''
    }
  return {
    defineOptionsName: extractDefineOptionsName(script),
    props: extractProps(script),
    emits: extractEmits(script),
    slots: extractSlots(script),
    defaults: extractDefaults(script),
    hasInjectionKey: /InjectionKey\b/.test(script) && /\bprovide\(/.test(script),
    raw: script
  }
}

function extractScriptSetup(text) {
  const m = text.match(/<script\s+setup[^>]*>([\s\S]*?)<\/script>/)
  return m ? m[1] : null
}

function extractDefineOptionsName(script) {
  const m = script.match(/defineOptions\(\s*\{[^}]*name:\s*['"]([^'"]+)['"]/)
  return m ? m[1] : null
}

/** Extract the inner text of a `{ ... }` block immediately after `pattern` matches. */
function extractBracedBlockAfter(script, pattern) {
  const m = script.match(pattern)
  if (!m) return null
  const braceStart = m.index + m[0].length - 1
  if (script[braceStart] !== '{') return null
  let depth = 1
  for (let i = braceStart + 1; i < script.length; i++) {
    if (script[i] === '{') depth++
    else if (script[i] === '}') {
      depth--
      if (depth === 0) return script.slice(braceStart + 1, i)
    }
  }
  return null
}

function extractProps(script) {
  // Match `interface Props {` AND named prop interfaces (`interface PricingCardProps {`)
  // so components that name their props interface aren't silently skipped by the checks.
  let block = extractBracedBlockAfter(script, /interface\s+\w*Props\s*\{/)
  if (!block) block = extractBracedBlockAfter(script, /defineProps<\s*\{/)
  if (!block) return []
  return parsePropsInterface(block)
}

function parsePropsInterface(block) {
  // Each row: optional /** ... */ JSDoc, then `name?: type`
  const out = []
  const lines = block.split('\n')
  let pendingDoc = ''
  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed) continue
    if (trimmed.startsWith('/**') || trimmed.startsWith('*')) {
      pendingDoc += trimmed.replace(/^\/\*\*|\*\/|\*\s?/g, '').trim() + ' '
      continue
    }
    const m = trimmed.match(/^([a-zA-Z_][\w]*)\s*(\??)\s*:\s*(.+?)\s*$/)
    if (m) {
      const [, name, opt, type] = m
      out.push({
        name,
        optional: opt === '?',
        type: type.replace(/;$/, '').trim(),
        jsdoc: pendingDoc.trim()
      })
      pendingDoc = ''
    }
  }
  return out
}

function extractEmits(script) {
  const block = extractBracedBlockAfter(script, /defineEmits<\s*\{/)
  if (!block) return []
  const out = []
  // Only TOP-LEVEL entries are event names; a payload tuple may span multiple
  // lines (`'item-double-click': [\n  event: MouseEvent,\n  payload: { … }\n]`).
  let depth = 0
  for (const rawLine of block.split('\n')) {
    const t = rawLine.trim().replace(/;$/, '')
    if (depth === 0 && t) {
      // shapes: `name: [args]`, `'update:open': [boolean]`, or `name: [` (tuple continues below)
      const em = t.match(/^['"]?([\w:-]+)['"]?\s*:\s*\[(.*?)\]?$/)
      if (em) out.push({ name: em[1], payload: em[2].trim() })
    }
    for (const ch of rawLine) {
      if (ch === '{' || ch === '(' || ch === '[') depth++
      else if (ch === '}' || ch === ')' || ch === ']') depth--
    }
  }
  return out
}

function extractSlots(script) {
  const block = extractBracedBlockAfter(script, /defineSlots<\s*\{/)
  if (!block) return []
  const out = []
  // Only TOP-LEVEL entries are slot names; a scoped slot's prop object
  // (`default(props: { move: …, count: … })`) is nested and must be skipped.
  let depth = 0
  for (const rawLine of block.split('\n')) {
    const t = rawLine.trim().replace(/;$/, '')
    if (depth === 0 && t) {
      // Match both slot syntaxes: `name(): T` and `name?: () => T`.
      const sm = t.match(/^['"]?([a-zA-Z_][\w-]*)['"]?\s*\??\s*[:(]/)
      if (sm) out.push({ name: sm[1] })
    }
    for (const ch of rawLine) {
      if (ch === '{' || ch === '(' || ch === '[') depth++
      else if (ch === '}' || ch === ')' || ch === ']') depth--
    }
  }
  return out
}

/**
 * Extract the `withDefaults(defineProps<…>(), { … })` defaults object as
 * { propName: rawValueString }. Walks paren depth to find the SECOND argument's
 * `{ … }`, then splits it at top level (string- and bracket-aware). Returns {} when
 * there is no withDefaults call. Used for the Default-column drift check.
 */
function extractDefaults(script) {
  const idx = script.indexOf('withDefaults(')
  if (idx === -1) return {}
  const open = script.indexOf('(', idx)
  if (open === -1) return {}
  // Find the top-level comma (depth 1) separating defineProps() from the defaults object.
  let depth = 0
  let commaPos = -1
  for (let i = open; i < script.length; i++) {
    const ch = script[i]
    if (ch === '(') depth++
    else if (ch === ')') {
      depth--
      if (depth === 0) break
    } else if (ch === ',' && depth === 1) {
      commaPos = i
      break
    }
  }
  if (commaPos === -1) return {}
  const braceStart = script.indexOf('{', commaPos)
  if (braceStart === -1) return {}
  let d = 1
  let end = -1
  for (let i = braceStart + 1; i < script.length; i++) {
    if (script[i] === '{') d++
    else if (script[i] === '}') {
      d--
      if (d === 0) {
        end = i
        break
      }
    }
  }
  if (end === -1) return {}
  return parseDefaultsObject(script.slice(braceStart + 1, end))
}

function parseDefaultsObject(inner) {
  const out = {}
  for (const part of splitTopLevel(inner)) {
    const m = part.match(/^\s*([a-zA-Z_$][\w$]*)\s*:\s*([\s\S]+)$/)
    if (m) out[m[1]] = m[2].trim()
  }
  return out
}

/** Split a comma-separated fragment at top level, ignoring commas inside strings/brackets. */
function splitTopLevel(s) {
  const parts = []
  let depth = 0
  let cur = ''
  let inStr = null
  for (let i = 0; i < s.length; i++) {
    const ch = s[i]
    if (inStr) {
      cur += ch
      if (ch === inStr && s[i - 1] !== '\\') inStr = null
      continue
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      inStr = ch
      cur += ch
      continue
    }
    if (ch === '(' || ch === '[' || ch === '{') depth++
    else if (ch === ')' || ch === ']' || ch === '}') depth--
    if (ch === ',' && depth === 0) {
      if (cur.trim()) parts.push(cur)
      cur = ''
      continue
    }
    cur += ch
  }
  if (cur.trim()) parts.push(cur)
  return parts
}

/**
 * Resolve a `size?: SomeAlias` type reference to the underlying string union declared in
 * the same script (`type SomeAlias = 'small' | 'medium' | 'large'`). Returns the union
 * text, or null when the name isn't a simple identifier or has no local type alias.
 */
export function resolveTypeUnion(script, typeName) {
  if (!typeName || !/^[A-Za-z_$][\w$]*$/.test(typeName)) return null
  const re = new RegExp(`type\\s+${typeName}\\s*=\\s*([^\\n]+(?:\\n\\s*\\|[^\\n]+)*)`)
  const m = script.match(re)
  return m ? m[1].replace(/;\s*$/, '').trim() : null
}

// ---- Animation cross-check ----

export function extractAnimationClasses(vueText) {
  const out = new Set()
  const re = /\b(animate-[a-z0-9-]+|transition-[a-z]+|duration-\d+|ease-(in|out|in-out))\b/g
  let m
  while ((m = re.exec(vueText)) !== null) {
    out.add(m[1])
  }
  return [...out]
}

export function hasMotionReduceEscape(vueText) {
  return /\bmotion-reduce:(transition-none|transform-none|animate-none)\b/.test(vueText)
}
