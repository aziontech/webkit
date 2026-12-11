import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, normalize } from 'node:path'

export const AREAS = ['app', 'site', 'docs', 'auth']

export const AREA_SURFACE = { app: 'app', auth: 'app', site: 'site', docs: 'docs' }

const OPEN = { '{': '}', '[': ']', '(': ')' }
const CLOSE = new Set(['}', ']', ')'])

function skipString(text, at) {
  const quote = text[at]
  let i = at + 1
  while (i < text.length) {
    const char = text[i]
    if (char === '\\') {
      i += 2
      continue
    }
    if (quote === '`' && char === '$' && text[i + 1] === '{') {
      i = skipGroup(text, i + 1)
      continue
    }
    if (char === quote) return i + 1
    i += 1
  }
  return i
}

function skipGroup(text, at) {
  const close = OPEN[text[at]]
  let i = at + 1
  while (i < text.length) {
    const char = text[i]
    if (char === "'" || char === '"' || char === '`') {
      i = skipString(text, i)
      continue
    }
    if (OPEN[char]) {
      i = skipGroup(text, i)
      continue
    }
    if (char === close) return i + 1
    i += 1
  }
  return i
}

function splitTopLevel(body) {
  const parts = []
  let start = 0
  let i = 0
  while (i < body.length) {
    const char = body[i]
    if (char === "'" || char === '"' || char === '`') {
      i = skipString(body, i)
      continue
    }
    if (OPEN[char]) {
      i = skipGroup(body, i)
      continue
    }
    if (char === ',' || CLOSE.has(char)) {
      parts.push(body.slice(start, i))
      start = i + 1
    }
    i += 1
  }
  parts.push(body.slice(start))
  return parts.map((part) => part.trim()).filter(Boolean)
}

function groupBody(text, open) {
  const end = skipGroup(text, open)
  return text.slice(open + 1, end - 1)
}

function objectProps(source) {
  const text = source.trim()
  if (!text.startsWith('{')) return null
  const props = {}
  for (const part of splitTopLevel(groupBody(text, 0))) {
    const match = /^([A-Za-z_$][\w$]*|'[^']*')\s*:\s*([\s\S]*)$/.exec(part)
    if (match) props[match[1].replace(/'/g, '')] = match[2].trim()
    else if (/^[A-Za-z_$][\w$]*$/.test(part)) props[part] = part
  }
  return props
}

function topLevelStatements(text) {
  const statements = []
  let current = null
  for (const line of text.split('\n')) {
    if (/^\S/.test(line) && !/^[\]})]/.test(line)) {
      if (current) statements.push(current.join('\n'))
      current = [line]
    } else if (current) {
      current.push(line)
    }
  }
  if (current) statements.push(current.join('\n'))
  return statements
}

function stringValue(source, strings) {
  const text = String(source ?? '').trim()
  const literal = /^'((?:[^'\\]|\\.)*)'$/.exec(text) ?? /^"((?:[^"\\]|\\.)*)"$/.exec(text)
  if (literal) return literal[1].replace(/\\(.)/g, '$1')
  const template = /^`([^`]*)`$/.exec(text)
  if (template) {
    let unresolved = false
    const value = template[1].replace(/\$\{\s*([A-Za-z_$][\w$.]*)\s*\}/g, (_, name) => {
      if (strings.has(name)) return strings.get(name)
      unresolved = true
      return ''
    })
    return unresolved || /\$\{/.test(value) ? null : value
  }
  return strings.get(text) ?? null
}

function objectStrings(name, value, strings) {
  const props = objectProps(value)
  if (!props) return
  for (const [key, source] of Object.entries(props)) {
    const resolved = stringValue(source, strings)
    if (resolved !== null) strings.set(`${name}.${key}`, resolved)
  }
}

function importedConstants(root, file, text, strings) {
  for (const match of text.matchAll(/^import\s+\{([^}]*)\}\s+from\s+['"](\.[^'"]+)['"]/gm)) {
    const target = resolveImport(root, file, match[2])
    if (!target || !target.endsWith('.ts')) continue
    const names = match[1]
      .split(',')
      .map((part) => part.trim())
      .filter((part) => part && !part.startsWith('type '))
    const found = moduleConstants(readFileSync(join(root, target), 'utf8')).strings
    for (const name of names) {
      for (const [key, value] of found) {
        if (key === name || key.startsWith(`${name}.`)) strings.set(key, value)
      }
    }
  }
}

function moduleConstants(text, { root, file } = {}) {
  const strings = new Map()
  const imports = new Map()
  if (root && file) importedConstants(root, file, text, strings)
  for (const statement of topLevelStatements(text)) {
    const match = /^(?:export\s+)?(?:const|async function|function)\s+([A-Za-z_$][\w$]*)/.exec(
      statement
    )
    if (!match) continue
    const name = match[1]
    const value = /^(?:export\s+)?const\s+[A-Za-z_$][\w$]*(?:\s*:[^=]+)?\s*=\s*([\s\S]*)$/.exec(
      statement
    )?.[1]
    const resolved = value === undefined ? null : stringValue(value, strings)
    if (resolved !== null) strings.set(name, resolved)
    else if (value?.trim().startsWith('{')) objectStrings(name, value.trim(), strings)
    const found = dynamicImports(statement)
    if (found.length) imports.set(name, found)
  }
  return { strings, imports }
}

function dynamicImports(text) {
  return [...String(text).matchAll(/import\(\s*['"]([^'"]+)['"]\s*\)/g)].map((m) => m[1])
}

function identifiers(text) {
  return [...String(text).matchAll(/\b([A-Za-z_$][\w$]*)\b/g)].map((m) => m[1])
}

function routeArray(text) {
  for (const statement of topLevelStatements(text)) {
    const at = /(?:RouteRecordRaw\[\]\s*=\s*|export\s+default\s+)\[/.exec(statement)
    if (at) return groupBody(statement, at.index + at[0].length - 1)
  }
  return ''
}

function joinPath(parent, child) {
  if (child.startsWith('/')) return child
  if (!child) return parent || '/'
  return `${parent.replace(/\/$/, '')}/${child}`
}

function componentImports(props, constants) {
  const sources = [props.component, props.components].filter(Boolean).join('\n')
  const found = dynamicImports(sources)
  for (const name of identifiers(sources)) found.push(...(constants.imports.get(name) ?? []))
  return [...new Set(found)]
}

function isPage(props, path, page) {
  return page.length > 0 && !props.redirect && !props.children && !path.includes('(.*)')
}

function pageRecord(props, path, imports, strings) {
  const meta = objectProps(props.meta ?? '') ?? {}
  return {
    path,
    name: stringValue(props.name, strings),
    title: stringValue(meta.title, strings),
    example: stringValue(meta.example, strings),
    home: meta.home === 'true',
    imports
  }
}

function routeRecords(body, constants, parent = { path: '', imports: [] }) {
  const records = []
  for (const element of splitTopLevel(body)) {
    const props = objectProps(element)
    if (!props?.path) continue
    const path = joinPath(parent.path, stringValue(props.path, constants.strings) ?? '')
    const page = componentImports(props, constants)
    const imports = [...parent.imports, ...page]
    if (isPage(props, path, page)) records.push(pageRecord(props, path, imports, constants.strings))
    if (props.children?.startsWith('[')) {
      records.push(...routeRecords(groupBody(props.children, 0), constants, { path, imports }))
    }
  }
  return records
}

export function routeFile(area) {
  return `src/routes/${area}.ts`
}

export function readAreaRoutes(root, area) {
  const file = join(root, routeFile(area))
  if (!existsSync(file)) return []
  const text = readFileSync(file, 'utf8')
  const constants = moduleConstants(text, { root, file: routeFile(area) })
  return routeRecords(routeArray(text), constants).map((record) => ({
    ...record,
    area,
    imports: record.imports
      .map((spec) => resolveImport(root, routeFile(area), spec))
      .filter(Boolean)
  }))
}

const EXTENSIONS = ['', '.ts', '.vue', '.js', '.mjs', '/index.ts', '/index.js']

export function resolveImport(root, fromFile, spec) {
  if (!spec.startsWith('.')) return null
  const base = normalize(join(dirname(fromFile), spec))
  for (const ext of EXTENSIONS) {
    const candidate = `${base}${ext}`
    const full = join(root, candidate)
    if (existsSync(full) && !candidate.endsWith('/') && readableFile(full)) {
      return candidate.split('\\').join('/')
    }
  }
  return null
}

function readableFile(full) {
  try {
    readFileSync(full)
    return true
  } catch {
    return false
  }
}

const IMPORT_SPECIFIERS = [
  /\bimport\s+(?:type\s+)?[^'"`;]*?\bfrom\s+['"]([^'"]+)['"]/g,
  /\bexport\s+[^'"`;]*?\bfrom\s+['"]([^'"]+)['"]/g,
  /\bimport\s+['"]([^'"]+)['"]/g,
  /\bimport\(\s*['"]([^'"]+)['"]\s*\)/g,
  /@import\s+['"]([^'"]+)['"]/g
]

export function importSpecifiers(text, { types = true } = {}) {
  const found = new Set()
  const source = types ? text : text.replace(/\bimport\s+type\s+[^;]*?\bfrom\s+['"][^'"]+['"]/g, '')
  for (const pattern of IMPORT_SPECIFIERS) {
    for (const match of source.matchAll(pattern)) found.add(match[1])
  }
  return [...found]
}

function importGraph(root, entries, { types = true, skip = () => false } = {}) {
  const seen = new Set()
  const bare = new Set()
  const outside = []
  const queue = [...entries]
  while (queue.length) {
    const file = queue.shift()
    if (seen.has(file)) continue
    seen.add(file)
    if (skip(file)) continue
    const text = readFileSync(join(root, file), 'utf8')
    for (const spec of importSpecifiers(text, { types })) {
      if (!spec.startsWith('.')) {
        bare.add(packageName(spec))
        continue
      }
      const target = resolveImport(root, file, spec)
      if (!target) continue
      if (target.startsWith('..')) outside.push({ file, spec })
      else queue.push(target)
    }
  }
  return { files: [...seen].sort(), packages: [...bare].sort(), outside }
}

function packageName(spec) {
  const parts = spec.split('/')
  return spec.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0]
}

export function blockFiles(root) {
  const file = join(root, 'azion-ui.blocks.json')
  if (!existsSync(file)) return new Map()
  const manifest = JSON.parse(readFileSync(file, 'utf8'))
  const byFile = new Map()
  for (const [id, entry] of Object.entries(manifest.blocks ?? {})) {
    for (const copied of entry.files ?? []) byFile.set(copied.path, id)
  }
  return byFile
}

export function routeBlocks(root, record, byFile = blockFiles(root)) {
  const { files } = importGraph(root, record.imports, {
    types: false,
    skip: (file) => file.startsWith('src/lib/') || file.startsWith('src/routes/')
  })
  return [...new Set(files.map((file) => byFile.get(file)).filter(Boolean))].sort()
}

export function pathPattern(path) {
  const source = path
    .split('/')
    .map((segment) =>
      segment.startsWith(':') ? '[^/]+' : segment.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    )
    .join('/')
  return new RegExp(`^${source}$`)
}

export function pathsIn(text) {
  const { strings } = moduleConstants(text)
  return [...text.matchAll(/\bpath:\s*('[^']*'|`[^`]*`)/g)]
    .map((match) => stringValue(match[1], strings))
    .filter(Boolean)
}

const FLOWS_FILE = 'flows.json'

const APP_ENTRIES = ['src/main.ts', 'src/router.ts', 'src/app.vue']

const isEntry = (file) => APP_ENTRIES.includes(file) || file.startsWith('src/routes/')

export function readFlowDeclarations(root) {
  const file = join(root, FLOWS_FILE)
  if (!existsSync(file)) return []
  return JSON.parse(readFileSync(file, 'utf8')).flows ?? []
}

function flowFiles(root, records, byFile = blockFiles(root)) {
  const entries = [...new Set(records.flatMap((record) => record.imports))]
  const { files, packages } = importGraph(root, entries, { skip: isEntry })
  const local = files.filter((file) => !isEntry(file))
  const blockCopies = local.filter((file) => byFile.has(file))
  const pages = local.filter((file) => file.startsWith('src/pages/'))
  const glue = local.filter((file) => !byFile.has(file) && !file.startsWith('src/pages/'))
  return {
    pages,
    glue,
    blockFiles: blockCopies,
    blocks: [...new Set(blockCopies.map((file) => byFile.get(file)))].sort(),
    requires: files.filter(isEntry),
    packages
  }
}

export function resolveFlow(root, flow, byFile = blockFiles(root)) {
  const wanted = new Set(flow.routes)
  const records = AREAS.flatMap((area) => readAreaRoutes(root, area)).filter((record) =>
    wanted.has(record.path)
  )
  return flowFiles(root, records, byFile)
}
