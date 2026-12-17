import { getSection, parseTable, parseTable2 } from '../../../../contributing/hooks/lib/spec.mjs'

const KEYS = [
  'Enter',
  'Escape',
  'Space',
  'Tab',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Home',
  'End',
  'PageUp',
  'PageDown',
  'Backspace',
  'Delete'
]

const unquote = (cell) => (cell ?? '').replace(/`/g, '').trim()
const kebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()
const camel = (name) => name.replace(/[-:]([a-z0-9])/g, (_m, c) => c.toUpperCase())
const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const word = (text) => `(?<![A-Za-z0-9_$-])${escape(text)}(?![A-Za-z0-9_$])`

function firstColumn(section, header, overflow) {
  const rows = overflow ? parseTable2(section, overflow) : parseTable(section)
  return rows
    .map((row) => unquote(row[header]))
    .filter((name) => /^[A-Za-z][\w:-]*$/.test(name) && !/^_?none_?$/i.test(name))
}

function modelName(cell) {
  if (cell === 'v-model') return 'modelValue'
  const match = /^v-model:([\w-]+)$/.exec(cell)
  return match ? camel(match[1]) : null
}

function keysOf(section) {
  const found = new Set()
  for (const match of (section ?? '').matchAll(/`([^`]+)`/g)) {
    const last = match[1].split('+').pop().trim()
    if (KEYS.includes(last)) found.add(last)
  }
  return [...found]
}

export function specRows(body) {
  const rows = []
  const add = (kind, names) => {
    for (const name of new Set(names)) rows.push({ kind, name })
  }
  add('prop', firstColumn(getSection(body, 'Props'), 'prop', 'type'))
  add(
    'model',
    parseTable(getSection(body, 'v-model'))
      .map((row) => modelName(unquote(row.model)))
      .filter(Boolean)
  )
  add('event', firstColumn(getSection(body, 'Events'), 'event'))
  add('slot', firstColumn(getSection(body, 'Slots'), 'slot'))
  const states = getSection(body, 'States') ?? ''
  add(
    'state',
    [...states.matchAll(/`(data-[a-z][a-z-]*)/g)].map((m) => m[1])
  )
  add(
    'key',
    keysOf(getSection(body, 'Accessibility (WCAG 2.1 AA)') ?? getSection(body, 'Accessibility'))
  )
  return rows
}

function patterns({ kind, name }) {
  switch (kind) {
    case 'prop':
      return [
        `${word(name)}\\s*:`,
        `[{,]\\s*${escape(name)}(?=\\s*[,}])`,
        `['"]${escape(name)}['"]`,
        `${word(kebab(name))}=`,
        `:${escape(kebab(name))}=`
      ]
    case 'model':
      return name === 'modelValue'
        ? [word('modelValue'), word('v-model')]
        : [
            `${word(name)}\\s*:`,
            `[{,]\\s*${escape(name)}(?=\\s*[,}])`,
            `[uU]pdate:${escape(name)}`,
            escape(`v-model:${kebab(name)}`)
          ]
    case 'event':
      return [
        `['"]${escape(name)}['"]`,
        word(`on${camel(name)[0].toUpperCase()}${camel(name).slice(1)}`),
        escape(`@${name}`)
      ]
    case 'slot':
      return [`${word(name)}\\s*[:(]`, `['"]${escape(name)}['"]`, escape(`#${name}`)]
    case 'state':
      return [escape(name), `dataset(\\.|\\[['"])${escape(camel(name.slice(5)))}\\b`]
    case 'key':
      return name === 'Space'
        ? [word('Space'), '\\{ \\}', "key:\\s*' '", `press\\(' '\\)`]
        : [word(name)]
    default:
      return []
  }
}

const PATTERN_CHECK = /\bdescribe[A-Z]\w*Pattern\(/

const COMMENT = /\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->|(^|[^:\\])\/\/[^\n]*/g
const OPEN_TAG =
  /<[A-Za-z][\w.:-]*((?:\s+[^\s=<>"'/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>`]+))?)*)\s*\/?>/g
const ATTRIBUTE = /([^\s=<>"'/]+)(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>`]+))?/g

function hasBareAttribute(name, source) {
  const names = new Set([name, kebab(name)])
  const code = source.replace(COMMENT, (_m, lead = '') => lead)
  for (const [, attributes] of code.matchAll(OPEN_TAG)) {
    for (const [whole, attribute] of (attributes ?? '').matchAll(ATTRIBUTE)) {
      if (whole === attribute && names.has(attribute)) return true
    }
  }
  return false
}

export function isCovered(row, source) {
  if (row.kind === 'key' && PATTERN_CHECK.test(source)) return true
  if (row.kind === 'prop' && hasBareAttribute(row.name, source)) return true
  return patterns(row).some((pattern) => new RegExp(pattern).test(source))
}

const rowKey = (component, row) => `${component}::${row.kind}:${row.name}`

export function uncoveredRows(component, body, source) {
  return specRows(body)
    .filter((row) => !isCovered(row, source))
    .map((row) => rowKey(component, row))
}
