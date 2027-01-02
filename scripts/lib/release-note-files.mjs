import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { basename, join } from 'node:path'

export const NOTES_DIR = 'release-notes'
export const RELEASES_DIR = 'apps/docs/content/releases'
const NOTE_TYPES = {
  breaking: 'Breaking',
  new: 'New',
  improved: 'Improved',
  fixed: 'Fixed'
}
const NOTE_PACKAGES = ['ui', 'theme', 'icons', 'ui-mcp', 'brand', 'templates']
const TEXT_MAX = 400
const FIELDS = ['type', 'package', 'names', 'for', 'do']
const WHO = '**Who:**'
const WHAT = '**What to do:**'
const CHANGELOG_TITLE = '### What changed for you'

const PRIVATE_WORDS = [
  [/\u2014/, 'an em dash'],
  [/!(?:\s|$)/, 'an exclamation mark'],
  [/\b(?:[A-Z]{2,}\d*-)+\d+\b/, 'an issue or decision code'],
  [/\(#\d+\)|\bPR #?\d+/, 'a pull request number'],
  [/contributing\/|\.specs\//, 'a path of this repository']
]

const list = (value) =>
  String(value ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)

export function parseNote(source, file = '') {
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(source.replace(/\r\n?/g, '\n'))
  const fields = Object.fromEntries(
    (match?.[1] ?? '')
      .split('\n')
      .map((line) => /^([a-z]+):\s*(.*)$/.exec(line.trim()))
      .filter(Boolean)
      .map((field) => [field[1], field[2].trim()])
  )
  return {
    file,
    fields: Object.keys(fields),
    type: fields.type ?? '',
    packages: list(fields.package),
    names: list(fields.names),
    who: fields.for ?? '',
    todo: fields.do ?? '',
    text: (match?.[2] ?? '').replace(/\s+/g, ' ').trim()
  }
}

export function noteProblems(note) {
  const problems = []
  const add = (text) => problems.push(`${note.file || 'note'}: ${text}`)
  for (const field of FIELDS)
    if (!note.fields.includes(field)) add(`has no "${field}:" line in its front matter.`)
  for (const field of note.fields) if (!FIELDS.includes(field)) add(`"${field}:" is not a field.`)
  if (note.type && !NOTE_TYPES[note.type])
    add(`type "${note.type}" is not one of ${Object.keys(NOTE_TYPES).join(', ')}.`)
  for (const name of note.packages)
    if (!NOTE_PACKAGES.includes(name))
      add(`package "${name}" is not one of ${NOTE_PACKAGES.join(', ')}.`)
  if (note.fields.includes('names') && !note.names.length) add('"names:" is empty.')
  if (note.fields.includes('package') && !note.packages.length) add('"package:" is empty.')
  if (note.fields.includes('for') && !note.who) add('"for:" is empty: say who the change affects.')
  if (note.fields.includes('do') && !note.todo)
    add('"do:" is empty: say what to do, or "Nothing.".')
  if (note.type === 'breaking' && /^(nothing|none)\b/i.test(note.todo))
    add('a breaking change says what to change in the app.')
  if (!note.text) add('has no text after the front matter: say what changed.')
  if (note.text.length > TEXT_MAX)
    add(`text is ${note.text.length} characters; keep it under ${TEXT_MAX}.`)
  const words = [note.text, note.who, note.todo].join(' ')
  for (const [pattern, name] of PRIVATE_WORDS) if (pattern.test(words)) add(`holds ${name}.`)
  return problems
}

export const isNoteFile = (path) =>
  new RegExp(`^${NOTES_DIR}/[^/]+\\.md$`).test(path) && basename(path) !== 'README.md'

export function readNotes(root) {
  const dir = join(root, NOTES_DIR)
  if (!existsSync(dir)) return []
  return readdirSync(dir)
    .map((name) => `${NOTES_DIR}/${name}`)
    .filter(isNoteFile)
    .sort()
    .map((file) => parseNote(readFileSync(join(root, file), 'utf8'), file))
}

const noteItem = (note) =>
  `- ${note.names.map((name) => `**${name}**`).join(', ')}: ${note.text} ${WHO} ${note.who} ${WHAT} ${note.todo}`

export function mergeNotes(page, notes) {
  let body = page.trim()
  for (const [type, title] of Object.entries(NOTE_TYPES)) {
    const items = notes.filter((note) => note.type === type).map(noteItem)
    if (!items.length) continue
    const heading = `### ${title}`
    const lines = body ? body.split('\n') : []
    const at = lines.indexOf(heading)
    if (at < 0) {
      const later = Object.values(NOTE_TYPES)
        .slice(Object.keys(NOTE_TYPES).indexOf(type) + 1)
        .map((name) => lines.indexOf(`### ${name}`))
        .filter((index) => index >= 0)
      lines.splice(
        later.length ? Math.min(...later) : lines.length,
        0,
        '',
        heading,
        '',
        ...items,
        ''
      )
    } else {
      const next = lines.findIndex((line, index) => index > at && /^#{1,3} /.test(line))
      const end = next < 0 ? lines.length : next
      const before = lines.slice(0, end).join('\n').trimEnd().split('\n')
      lines.splice(0, end, ...before, ...items, '')
    }
    body = lines
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim()
  }
  return body
}

export function pageBody(source) {
  return source.replace(/^---\n[\s\S]*?\n---\n/, '').trim()
}

export const pageDate = (source) =>
  /^---\n[\s\S]*?^date:\s*(\S+)[\s\S]*?\n---\n/m.exec(source)?.[1] ?? ''

function parseItem(type, line) {
  const [, names = '', rest = ''] =
    /^- ((?:\*\*[^*]+\*\*(?:, | and )?)+):?\s*(.*)$/.exec(line) ?? []
  if (!names) return { type, names: [], text: line.slice(2) }
  const [said, after = ''] = rest.split(` ${WHO} `)
  const [who = '', todo = ''] = after.split(` ${WHAT} `)
  return {
    type,
    names: [...names.matchAll(/\*\*([^*]+)\*\*/g)].map((match) => match[1]),
    text: said,
    ...(who ? { who } : {}),
    ...(todo ? { todo } : {})
  }
}

export function pageItems(body) {
  const items = []
  let type = null
  for (const line of body.split('\n')) {
    const heading = /^### (.+)$/.exec(line)?.[1]
    if (heading) type = Object.keys(NOTE_TYPES).find((key) => NOTE_TYPES[key] === heading) ?? null
    else if (type && line.startsWith('- ')) items.push(parseItem(type, line))
  }
  return items
}

const versionOf = (name) => /^(\d+)\.(\d+)\.(\d+)\.md$/.exec(name)?.slice(1).map(Number)
const newestFirst = (a, b) => b[0] - a[0] || b[1] - a[1] || b[2] - a[2]

export function draftPages(root) {
  const dir = join(root, RELEASES_DIR)
  return (existsSync(dir) ? readdirSync(dir) : [])
    .filter((name) => versionOf(name) && !pageDate(readFileSync(join(dir, name), 'utf8')))
    .map((name) => `${RELEASES_DIR}/${name}`)
}

export function releaseHistory(root, { since = [6, 0, 0] } = {}) {
  const dir = join(root, RELEASES_DIR)
  const pages = (existsSync(dir) ? readdirSync(dir) : [])
    .map(versionOf)
    .filter((version) => version && newestFirst(since, version) >= 0)
    .sort(newestFirst)
    .map((version) => {
      const source = readFileSync(join(dir, `${version.join('.')}.md`), 'utf8')
      return { version: version.join('.'), date: pageDate(source) || null, body: pageBody(source) }
    })
  return withPending(pages, readNotes(root))
}

export function withPending(pages, notes) {
  if (!notes.length) return pages
  const [newest, ...older] = pages
  if (newest && !newest.date) return [{ ...newest, body: mergeNotes(newest.body, notes) }, ...older]
  return [{ version: 'next', date: null, body: mergeNotes('', notes) }, ...pages]
}

export function changelogWithNotes(changelog, version, body) {
  const lines = changelog.split('\n')
  const start = lines.findIndex((line) => {
    const [, named] = /^##? \[?(\d+\.\d+\.\d+)\]?/.exec(line) ?? []
    return named === version
  })
  if (start < 0) return changelog
  const rest = lines.slice(start + 1)
  const next = rest.findIndex((line) => /^##? \[?\d+\.\d+\.\d+/.test(line))
  const entry = rest.slice(0, next < 0 ? rest.length : next)
  const after = next < 0 ? [] : rest.slice(next)
  const old = entry.indexOf(CHANGELOG_TITLE)
  if (old >= 0) {
    const end = entry.findIndex((line, index) => index > old && /^### /.test(line))
    entry.splice(old, (end < 0 ? entry.length : end) - old)
  }
  const text = body.replace(/^### /gm, '#### ')
  const kept = entry.join('\n').trim()
  return [
    ...lines.slice(0, start + 1),
    '',
    CHANGELOG_TITLE,
    '',
    text,
    '',
    ...(kept ? [kept, ''] : []),
    ...after
  ].join('\n')
}
