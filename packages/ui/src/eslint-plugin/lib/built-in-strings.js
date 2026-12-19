export const STRING_MESSAGES = {
  'hardcoded-ui-string':
    'Literal UI string in a template attribute (aria-label, title, placeholder, label…). Read it ' +
    "from the locale catalog: `useLocale().t('<component>.<key>')` with the key added to " +
    'src/locales/en/<component>.ts and every other locale.',
  'hardcoded-default-string':
    "Prop default is an English UI string. Default the prop to '' and fall back to the locale catalog (`props.x || t('<component>.<key>')`), so the prop still wins.",
  'hardcoded-element-text':
    'Literal UI text between the tags of a console mock-up. Read it from the consoleMockup ' +
    "catalog: `{{ t('consoleMockup.<key>') }}` with the key in messages/<locale>/console-mockup.json. " +
    'Code and terminal output sit in a code, pre, kbd or samp element, or one marked translate="no".',
  'hardcoded-script-string':
    'Literal UI string in the script or lib data of a console mock-up. Read it from the ' +
    "consoleMockup catalog (`t('consoleMockup.<key>')`, a lib builder takes `t`); sample values " +
    'that read the same in every language (names, logs, terminal output) go in lib/sample-*.ts.'
}

const COMPONENT_VUE = /^packages\/ui\/src\/(components|assets\/visuals)\/.+\.vue$/

const CONSOLE_TEXT = /^packages\/ui\/src\/(components\/content\/console-mockup|assets\/visuals)\//

const VOID_TAGS = new Set([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'source',
  'track',
  'wbr'
])

const LITERAL_TAGS = new Set(['code', 'pre', 'kbd', 'samp'])

const PROPER_NOUNS = new Set(['Azion'])

const ATTRIBUTE =
  /(?<=\s)(aria-label|aria-description|aria-roledescription|aria-valuetext|aria-placeholder|title|placeholder|alt|label|text|description|[a-z][a-zA-Z]*(?:Label|Title|Placeholder|Text|Description)|[a-z][a-z-]*-(?:label|title|placeholder|text|description))="([^"]*)"/g

const TEXT_PROP = /(label|title|placeholder|text|description|caption|message|heading)$/i

const appliesToConsoleText = (rel) =>
  CONSOLE_TEXT.test(rel) &&
  /\.(vue|ts)$/.test(rel) &&
  !/\.(test|spec)\.ts$/.test(rel) &&
  !/\/lib\/sample-[^/]+\.ts$/.test(rel)

export const appliesToBuiltInStrings = (rel) => COMPONENT_VUE.test(rel) || appliesToConsoleText(rel)

const isUiText = (value) => {
  const text = value.trim()
  if (!/[A-Za-z]{2,}/.test(text)) return false
  if (PROPER_NOUNS.has(text)) return false
  if (/^(pi|ai) /.test(text)) return false
  return true
}

const isDataWord = (word) =>
  !/[A-Za-z]/.test(word) ||
  /^[A-Z0-9_./:%+()-]+$/.test(word) ||
  /[._/:#()[\]{}=<>|$\\*@0-9-]/.test(word) ||
  /[a-z][A-Z]/.test(word) ||
  /^(px|ms|s|rem|em|deg|fr|vh|vw|translate|scale|rotate)$/.test(word)

const isDataToken = (token) =>
  isDataWord(token.replace(/^[("'“]+/, '').replace(/[)"'”.,:;!?…]+$/, '') || token)

const JOINED = /\s+[·•|–—]\s+/

const pieceReadsAsProse = (text, loneWords) => {
  if (!/[A-Za-z]{2,}/.test(text)) return false
  if (PROPER_NOUNS.has(text)) return false
  if (/^(pi|ai|az|az-color) /.test(text)) return false
  if (/\S@\S|:\/\/|[{};=<>]/.test(text)) return false
  const tokens = text.split(/\s+/)
  if (tokens.every(isDataToken)) return false
  const lower = tokens.every((token) => !/^[A-Z]/.test(token))
  if (lower && tokens.length === 1) return loneWords
  if (lower && tokens.some((token) => /[a-z]-[a-z]|[^\w'’,.!?-]/.test(token))) return false
  return true
}

const readsAsProse = (value, element = false) => {
  const text = value.trim()
  if (JOINED.test(text))
    return text.split(JOINED).some((piece) => pieceReadsAsProse(piece.trim(), true))
  return pieceReadsAsProse(text, element)
}

function readString(src, i) {
  const quote = src[i]
  let out = ''
  let j = i + 1
  while (j < src.length && src[j] !== quote) {
    if (src[j] === '\\') {
      out += src[j + 1] ?? ''
      j += 2
      continue
    }
    if (quote === '`' && src[j] === '$' && src[j + 1] === '{') {
      let depth = 1
      j += 2
      while (j < src.length && depth > 0) {
        if (src[j] === '{') depth += 1
        else if (src[j] === '}') depth -= 1
        j += 1
      }
      out += ' 0 '
      continue
    }
    out += src[j]
    j += 1
  }
  return { value: out, end: j + 1 }
}

function withoutDeveloperMessages(src) {
  let out = src
  let at
  while ((at = out.search(/\bconsole\.\w+\s*\(|\bnew \w*Error\s*\(/)) !== -1) {
    let i = out.indexOf('(', at) + 1
    let depth = 1
    while (i < out.length && depth > 0) {
      if (out[i] === '(') depth += 1
      else if (out[i] === ')') depth -= 1
      i += 1
    }
    out = out.slice(0, at) + out.slice(i)
  }
  return out
}

function scriptStrings(source) {
  const src = withoutDeveloperMessages(source)
  const found = []
  let i = 0
  while (i < src.length) {
    const c = src[i]
    if (c === '/' && src[i + 1] === '/') {
      const end = src.indexOf('\n', i)
      i = end === -1 ? src.length : end
      continue
    }
    if (c === '/' && src[i + 1] === '*') {
      const end = src.indexOf('*/', i + 2)
      i = end === -1 ? src.length : end + 2
      continue
    }
    if (c === "'" || c === '"' || c === '`') {
      const before = src.slice(Math.max(0, i - 12), i)
      const { value, end } = readString(src, i)
      if (!/(\bfrom\s*|\bimport\s*\(?\s*|\bt\(\s*)$/.test(before)) found.push(value)
      i = end
      continue
    }
    i += 1
  }
  return found
}

function scriptsOf(content) {
  return [...content.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1])
}

function templateSource(content) {
  const start = content.indexOf('<template')
  if (start === -1) return ''
  const end = content.lastIndexOf('</template>')
  return content.slice(start, end === -1 ? content.length : end + '</template>'.length)
}

function readTag(src, i) {
  let j = i + 1
  let quote = ''
  while (j < src.length) {
    const c = src[j]
    if (quote) {
      if (c === quote) quote = ''
    } else if (c === '"' || c === "'") quote = c
    else if (c === '>') break
    j += 1
  }
  return { raw: src.slice(i, j + 1), end: j + 1 }
}

const BOUND_ATTRIBUTE = /\s(?::|v-bind:|v-[\w-]+|@|#)[\w.:[\]-]*(?:="([^"]*)"|='([^']*)')/g

const VALUE_ATTRIBUTE = /\s(?:model-value|default-value|value|content)="([^"]*)"/g

function nextChunk(src, i) {
  if (src[i] === '{' && src[i + 1] === '{') {
    const end = src.indexOf('}}', i + 2)
    return { tag: false, end: end === -1 ? src.length : end + 2 }
  }
  if (src[i] !== '<' || !/[A-Za-z/]/.test(src[i + 1] ?? '')) return { tag: false, end: i + 1 }
  return { tag: true, end: i }
}

function closeTag(name, stack) {
  const at = stack.map((entry) => entry.name).lastIndexOf(name)
  if (at !== -1) stack.length = at
}

function openTag(raw, stack, values, expressions) {
  const name = (raw.match(/^<\/?\s*([A-Za-z][\w.-]*)/) ?? [])[1] ?? ''
  if (raw.startsWith('</')) return closeTag(name, stack)
  for (const m of raw.matchAll(BOUND_ATTRIBUTE)) expressions.push(m[1] ?? m[2] ?? '')
  if (!stack.some((entry) => entry.literal))
    for (const m of raw.matchAll(VALUE_ATTRIBUTE)) values.push(m[1])
  if (raw.endsWith('/>') || VOID_TAGS.has(name.toLowerCase())) return
  stack.push({
    name,
    literal: LITERAL_TAGS.has(name.toLowerCase()) || /\stranslate="no"/.test(raw)
  })
}

function templateTexts(content) {
  const src = templateSource(content).replace(/<!--[\s\S]*?-->/g, '')
  const texts = []
  const values = []
  const expressions = []
  const stack = []
  let i = 0
  let text = ''
  const flush = () => {
    const plain = text.replace(/\{\{([\s\S]*?)\}\}/g, (_, expr) => {
      expressions.push(expr)
      return ' '
    })
    if (!stack.some((entry) => entry.literal) && plain.trim())
      texts.push(plain.trim().replace(/\s+/g, ' '))
    text = ''
  }
  while (i < src.length) {
    const chunk = nextChunk(src, i)
    if (!chunk.tag) {
      text += src.slice(i, chunk.end)
      i = chunk.end
      continue
    }
    flush()
    const { raw, end } = readTag(src, i)
    i = end
    openTag(raw, stack, values, expressions)
  }
  flush()
  return { texts, values, expressions }
}

function proseStrings(sources) {
  const found = []
  for (const source of sources)
    for (const s of scriptStrings(source))
      if (readsAsProse(s)) found.push('hardcoded-script-string')
  return found
}

function scanTemplateText(content) {
  const found = []
  const { texts, values, expressions } = templateTexts(content)
  for (const text of texts) if (readsAsProse(text, true)) found.push('hardcoded-element-text')
  for (const value of values) if (readsAsProse(value)) found.push('hardcoded-element-text')
  return [...found, ...proseStrings(expressions)]
}

function scanConsoleText(content, rel) {
  if (!rel.endsWith('.vue')) return proseStrings([content])
  return [...scanTemplateText(content), ...proseStrings(scriptsOf(content))]
}

function templateOf(content) {
  const start = content.indexOf('<template')
  return start === -1 ? '' : content.slice(start)
}

function defaultsBlocks(content) {
  const blocks = []
  const re = /withDefaults\s*\(/g
  let match
  while ((match = re.exec(content))) {
    let depth = 1
    let i = match.index + match[0].length
    while (i < content.length && depth > 0) {
      if (content[i] === '(') depth += 1
      else if (content[i] === ')') depth -= 1
      i += 1
    }
    blocks.push(content.slice(match.index, i))
  }
  return blocks
}

export function scanBuiltInStrings(content, rel = '') {
  const found = appliesToConsoleText(rel) ? scanConsoleText(content, rel) : []
  if (rel && !rel.endsWith('.vue')) return found
  for (const m of templateOf(content).matchAll(ATTRIBUTE)) {
    if (isUiText(m[2])) found.push('hardcoded-ui-string')
  }
  for (const block of defaultsBlocks(content)) {
    for (const m of block.matchAll(/\n\s*([A-Za-z]\w*)\s*:\s*'([^'\n]*)'/g)) {
      if (TEXT_PROP.test(m[1]) && isUiText(m[2])) found.push('hardcoded-default-string')
    }
  }
  return found
}
