import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, normalize } from 'node:path'

import {
  groupBody,
  objectProps,
  splitTopLevel,
  stringValue,
  topLevelStatements
} from './demos/source-parse.js'

export const AREAS = ['app', 'site', 'docs', 'auth']

export const AREA_SURFACE = { app: 'app', auth: 'app', site: 'site', docs: 'docs' }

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

export function moduleConstants(text, { root, file } = {}) {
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

export function routeArray(text) {
  for (const statement of topLevelStatements(text)) {
    const at = /(?:RouteRecordRaw\[\]\s*=\s*|export\s+default\s+)\[/.exec(statement)
    if (at) return groupBody(statement, at.index + at[0].length - 1)
  }
  return ''
}

export function joinPath(parent, child) {
  if (child.startsWith('/')) return child
  if (!child) return parent || '/'
  return `${parent.replace(/\/$/, '')}/${child}`
}

export function componentImports(props, constants) {
  const sources = [props.component, props.components].filter(Boolean).join('\n')
  const found = dynamicImports(sources)
  for (const name of identifiers(sources)) found.push(...(constants.imports.get(name) ?? []))
  return [...new Set(found)]
}

function isPage(props, path, page) {
  return page.length > 0 && !props.redirect && !props.children && !path.includes('(.*)')
}

function isCatchAll(props, path, page) {
  return page.length > 0 && !props.redirect && path.includes('(.*)')
}

function pageRecord(props, path, imports, strings, parents) {
  const meta = objectProps(props.meta ?? '') ?? {}
  return {
    path,
    parents,
    name: stringValue(props.name, strings),
    title: stringValue(meta.indexTitle, strings) ?? stringValue(meta.title, strings),
    example: stringValue(meta.example, strings),
    home: meta.home === 'true',
    imports
  }
}

const ROOT = { path: '', imports: [], parents: [] }

function routeRecords(body, constants, parent = ROOT, wanted = isPage) {
  const records = []
  for (const element of splitTopLevel(body)) {
    const props = objectProps(element)
    if (!props?.path) continue
    const path = joinPath(parent.path, stringValue(props.path, constants.strings) ?? '')
    const page = componentImports(props, constants)
    const imports = [...parent.imports, ...page]
    if (wanted(props, path, page)) {
      records.push(pageRecord(props, path, imports, constants.strings, parent.parents))
    }
    if (props.children?.startsWith('[')) {
      const parents = [...parent.parents, path]
      const child = { path, imports, parents }
      records.push(...routeRecords(groupBody(props.children, 0), constants, child, wanted))
    }
  }
  return records
}

export function routeFile(area) {
  return `src/routes/${area}.ts`
}

export function readAreaRoutes(root, area, { catchAll = false } = {}) {
  const file = join(root, routeFile(area))
  if (!existsSync(file)) return []
  const text = readFileSync(file, 'utf8')
  const constants = moduleConstants(text, { root, file: routeFile(area) })
  const wanted = catchAll ? isCatchAll : isPage
  return routeRecords(routeArray(text), constants, ROOT, wanted).map((record) => ({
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
    for (const copied of entry.files ?? []) {
      byFile.set(copied.path, [...(byFile.get(copied.path) ?? []), id])
    }
  }
  return byFile
}

function blocksOf(files, byFile) {
  const owners = files.map((file) => byFile.get(file)).filter(Boolean)
  const found = new Set(owners.filter((ids) => ids.length === 1).map(([id]) => id))
  for (const ids of owners) if (!ids.some((id) => found.has(id))) found.add(ids[0])
  return [...found].sort()
}

export function routeBlocks(root, record, byFile = blockFiles(root)) {
  const { files } = importGraph(root, record.imports, {
    types: false,
    skip: (file) => file.startsWith('src/lib/') || file.startsWith('src/routes/')
  })
  return blocksOf(files, byFile)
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
    blocks: blocksOf(blockCopies, byFile),
    requires: files.filter(isEntry),
    packages
  }
}

const startsWith = (list, prefix) => prefix.every((path, index) => list[index] === path)

export function flowRecords(root, flow) {
  const wanted = new Set(flow.routes)
  const pages = AREAS.flatMap((area) => readAreaRoutes(root, area)).filter((record) =>
    wanted.has(record.path)
  )
  const fallbacks = AREAS.flatMap((area) => readAreaRoutes(root, area, { catchAll: true })).filter(
    (record) =>
      record.parents.length > 0 && pages.some((page) => startsWith(page.parents, record.parents))
  )
  return { pages, fallbacks }
}

export function resolveFlow(root, flow, byFile = blockFiles(root)) {
  const { pages, fallbacks } = flowRecords(root, flow)
  return flowFiles(root, [...pages, ...fallbacks], byFile)
}
