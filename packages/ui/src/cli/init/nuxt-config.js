const NUXT_CSS_ENTRY = '~/azion-ui.css'
const PLUGIN_SPECIFIER = '@aziontech/ui/vite-plugin'
const TAILWIND_SPECIFIER = '@tailwindcss/vite'
const CONFIG_START = /export\s+default\s+(?:defineNuxtConfig\s*\(\s*)?\{/g
const CLOSERS = { '{': '}', '[': ']', '(': ')' }

class Refusal extends Error {}

const refuse = (reason) => {
  throw new Refusal(reason)
}

function skipString(src, at) {
  const quote = src[at]
  for (let i = at + 1; i < src.length; i++) {
    if (src[i] === '\\') i++
    else if (src[i] === '\n' && quote !== '`') refuse('a string literal is not closed')
    else if (quote === '`' && src[i] === '$' && src[i + 1] === '{') i = skipBlock(src, i + 1) - 1
    else if (src[i] === quote) return i + 1
  }
  return refuse('a string literal is not closed')
}

function skipComment(src, at) {
  if (src[at + 1] === '/') {
    const end = src.indexOf('\n', at)
    return end < 0 ? src.length : end
  }
  if (src[at + 1] === '*') {
    const end = src.indexOf('*/', at + 2)
    return end < 0 ? refuse('a comment is not closed') : end + 2
  }
  return refuse('a division or a regular expression, which a text edit cannot read safely')
}

function skipBlock(src, open) {
  const stack = [CLOSERS[src[open]]]
  let i = open + 1
  while (i < src.length) {
    const ch = src[i]
    if (ch === '"' || ch === "'" || ch === '`') i = skipString(src, i)
    else if (ch === '/') i = skipComment(src, i)
    else {
      if (CLOSERS[ch]) stack.push(CLOSERS[ch])
      else if (ch === stack.at(-1)) stack.pop()
      else if ('}])'.includes(ch)) refuse(`an unbalanced "${ch}"`)
      i++
      if (!stack.length) return i
    }
  }
  return refuse('a bracket is not closed')
}

function skipSpace(src, at) {
  let i = at
  for (;;) {
    while (/\s/.test(src[i] ?? '')) i++
    if (src[i] !== '/' || !'/*'.includes(src[i + 1])) return i
    i = skipComment(src, i)
  }
}

function findConfigObject(src) {
  const starts = [...src.matchAll(CONFIG_START)]
  if (starts.length !== 1) refuse('there is no single `export default defineNuxtConfig({ … })`')
  const match = starts[0]
  const open = match.index + match[0].length - 1
  const close = skipBlock(src, open) - 1
  let rest = skipSpace(src, close + 1)
  if (match[0].includes('(')) {
    if (src[rest] !== ')') refuse('defineNuxtConfig takes more than one plain object')
    rest = skipSpace(src, rest + 1)
  }
  if (src[rest] === ';') rest = skipSpace(src, rest + 1)
  if (rest !== src.length) refuse('code follows the exported config')
  return { open, close }
}

function readKey(src, at) {
  const quoted = /^(['"])([^'"\n]+)\1\s*:/.exec(src.slice(at))
  if (quoted) return { key: quoted[2], valueAt: skipSpace(src, at + quoted[0].length) }
  const plain = /^([A-Za-z_$][\w$]*)\s*:/.exec(src.slice(at))
  if (plain) return { key: plain[1], valueAt: skipSpace(src, at + plain[0].length) }
  return refuse('a top-level entry is not a plain `key: value` (a spread, a shorthand or a method)')
}

function skipValue(src, at, close) {
  let i = at
  let sig = at
  while (i < close && src[i] !== ',') {
    const ch = src[i]
    if (ch === '"' || ch === "'" || ch === '`') i = sig = skipString(src, i)
    else if (ch === '/') i = skipComment(src, i)
    else if (CLOSERS[ch]) i = sig = skipBlock(src, i)
    else i = /\s/.test(ch) ? i + 1 : (sig = i + 1)
  }
  return { end: i, sig }
}

function topLevelEntries(src, { open, close }) {
  const entries = new Map()
  let last = null
  let i = skipSpace(src, open + 1)
  while (i < close) {
    const { key, valueAt } = readKey(src, i)
    const { end, sig } = skipValue(src, valueAt, close)
    entries.set(key, { keyAt: i, valueAt })
    last = { end, sig }
    i = skipSpace(src, end + 1)
  }
  return { entries, last }
}

const indentOf = (src, at) => /^[ \t]*/.exec(src.slice(0, at).split('\n').at(-1))[0]

function entryIndent(src, entries, open) {
  const first = [...entries.values()][0]
  if (first && src.slice(open, first.keyAt).includes('\n')) return indentOf(src, first.keyAt)
  return `${indentOf(src, open)}  `
}

function viteEntry(indent, quote, names) {
  const q = (text) => `${quote}${text}${quote}`
  return [
    'vite: {',
    `${indent}  plugins: [${names.tailwind}(), ${names.plugin}()],`,
    `${indent}  ssr: { noExternal: [${q('@aziontech/ui')}] }`,
    `${indent}}`
  ].join('\n')
}

function importedName(src, specifier) {
  const re = new RegExp(`^import\\s+([A-Za-z_$][\\w$]*)\\s+from\\s+['"]${specifier}['"]`, 'm')
  return re.exec(src)?.[1] ?? null
}

function addImports(src, lines) {
  if (!lines.length) return src
  const imports = [...src.matchAll(/^import\b[^;]*?['"][^'"\n]+['"];?[ \t]*$/gm)]
  const last = imports.at(-1)
  if (!last) return `${lines.join('\n')}\n\n${src}`
  const end = last.index + last[0].length
  return `${src.slice(0, end)}\n${lines.join('\n')}${src.slice(end)}`
}

function cssEdit(src, entry, quote) {
  if (!entry) return null
  if (src[entry.valueAt] !== '[') refuse('`css` is not an array literal')
  const inner = skipSpace(src, entry.valueAt + 1)
  const item = `${quote}${NUXT_CSS_ENTRY}${quote}`
  return { at: entry.valueAt + 1, text: src[inner] === ']' ? item : `${item}, ` }
}

function newEntries(needs, indent, quote, names) {
  const out = []
  if (needs.css) out.push(`css: [${quote}${NUXT_CSS_ENTRY}${quote}]`)
  if (needs.lang) out.push(`app: { head: { htmlAttrs: { lang: ${quote}en${quote} } } }`)
  if (needs.vite) out.push(viteEntry(indent, quote, names))
  return out.map((entry) => `\n${indent}${entry}`)
}

function appendEdits(src, object, last, added) {
  if (!last) {
    return [{ at: object.open + 1, text: `${added.join(',')}\n${indentOf(src, object.open)}` }]
  }
  const hasComma = src[last.end] === ','
  const from = hasComma ? last.end + 1 : last.sig
  const lineEnd = src.indexOf('\n', from)
  const restOfLine = lineEnd < 0 || lineEnd > object.close ? null : src.slice(from, lineEnd)
  const at = restOfLine !== null && /^\s*(\/\/.*)?$/.test(restOfLine) ? lineEnd : from
  const edits = [{ at, text: `${added.join(',')}${at === from && at === object.close ? ' ' : ''}` }]
  if (!hasComma) edits.push({ at: last.sig, text: ',' })
  return edits
}

function missingImports(src, quote) {
  const wanted = [
    ['tailwindcss', TAILWIND_SPECIFIER],
    ['azionUi', PLUGIN_SPECIFIER]
  ]
  return wanted
    .filter(([, specifier]) => !importedName(src, specifier))
    .map(([name, specifier]) => `import ${name} from ${quote}${specifier}${quote}`)
}

const applyEdits = (src, edits) =>
  edits
    .sort((a, b) => b.at - a.at)
    .reduce((out, edit) => `${out.slice(0, edit.at)}${edit.text}${out.slice(edit.at)}`, src)

const quoteOf = (src) =>
  /^import\b[^\n]*"/m.test(src) && !/^import\b[^\n]*'/m.test(src) ? '"' : "'"

const pluginNames = (src) => ({
  tailwind: importedName(src, TAILWIND_SPECIFIER) ?? 'tailwindcss',
  plugin: importedName(src, PLUGIN_SPECIFIER) ?? 'azionUi'
})

function htmlLangState(src, entries) {
  if (/\bhtmlAttrs\b[\s\S]*?\blang\b/.test(src)) return 'kept'
  return entries.has('app') ? 'advise' : 'added'
}

function editConfig(src, needs) {
  const object = findConfigObject(src)
  const { entries, last } = topLevelEntries(src, object)
  if (needs.vite && entries.has('vite')) refuse('it already has a `vite` entry to merge into')
  const quote = quoteOf(src)
  const names = pluginNames(src)
  const indent = entryIndent(src, entries, object.open)
  const css = needs.css ? cssEdit(src, entries.get('css'), quote) : null
  const htmlLang = htmlLangState(src, entries)
  const wanted = { css: needs.css && !css, lang: htmlLang === 'added', vite: needs.vite }
  const added = newEntries(wanted, indent, quote, names)
  const edits = css ? [css] : []
  if (added.length) edits.push(...appendEdits(src, object, last, added))
  const imports = needs.vite ? missingImports(src, quote) : []
  return { content: addImports(applyEdits(src, edits), imports), htmlLang }
}

export function patchNuxtConfig(src) {
  const needs = {
    css: !src.includes('azion-ui.css'),
    vite: !src.includes(PLUGIN_SPECIFIER)
  }
  if (!needs.css && !needs.vite) return { content: src, needs }
  try {
    return { ...editConfig(src, needs), needs }
  } catch (error) {
    if (error instanceof Refusal) return { refused: error.message, needs }
    throw error
  }
}
