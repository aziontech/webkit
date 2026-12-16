import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import {
  AREAS,
  componentImports,
  joinPath,
  moduleConstants,
  resolveImport,
  routeArray,
  routeFile
} from './demos.js'
import { groupBody, objectProps, splitTopLevel, stringValue } from './demos/source-parse.js'

export const FLOW_ROUTES_DIR = 'src/router/flows'

const DEMO_META = new Set(['indexTitle', 'example'])
const IDENTIFIER = /^[A-Za-z_$][\w$]*$/
const INLINE_WIDTH = 96

export function flowRoutesPath(flowName) {
  return `${FLOW_ROUTES_DIR}/${flowName}.ts`
}

function literal(source, strings) {
  const text = String(source ?? '').trim()
  if (text === 'true' || text === 'false') return text === 'true'
  if (/^-?\d+(\.\d+)?$/.test(text)) return Number(text)
  if (text.startsWith('[')) {
    const items = splitTopLevel(groupBody(text, 0)).map((item) => literal(item, strings))
    return items.includes(undefined) ? undefined : items
  }
  if (text.startsWith('{')) {
    const entries = Object.entries(objectProps(text)).map(([key, value]) => [
      key,
      literal(value, strings)
    ])
    return entries.some(([, value]) => value === undefined)
      ? undefined
      : Object.fromEntries(entries)
  }
  return stringValue(text, strings) ?? undefined
}

function quote(text) {
  return `'${text.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`
}

function printValue(value, indent) {
  if (typeof value === 'string') return value.startsWith('() =>') ? value : quote(value)
  if (typeof value !== 'object' || value === null) return String(value)
  const isArray = Array.isArray(value)
  const entries = isArray ? value.map((item) => [null, item]) : Object.entries(value)
  const pad = '  '.repeat(indent + 1)
  const label = (key) => (key === null ? '' : `${IDENTIFIER.test(key) ? key : quote(key)}: `)
  const parts = entries.map(([key, item]) => `${label(key)}${printValue(item, indent + 1)}`)
  const [open, close] = isArray ? ['[', ']'] : ['{', '}']
  if (!parts.length) return `${open}${close}`
  const inline = isArray ? `[${parts.join(', ')}]` : `{ ${parts.join(', ')} }`
  if (!inline.includes('\n') && inline.length + indent * 2 <= INLINE_WIDTH) return inline
  const lines = parts.map((part) => `${pad}${part}`).join(',\n')
  return `${open}\n${lines}\n${'  '.repeat(indent)}${close}`
}

function routeNodes(body, constants, parentPath = '') {
  return splitTopLevel(body).flatMap((element) => {
    const props = objectProps(element)
    if (!props?.path) return []
    const relative = stringValue(props.path, constants.strings) ?? ''
    const path = joinPath(parentPath, relative)
    const children = props.children?.startsWith('[')
      ? routeNodes(groupBody(props.children, 0), constants, path)
      : []
    return [{ path, relative, props, children }]
  })
}

function areaTree(root, area) {
  const file = join(root, routeFile(area))
  if (!existsSync(file)) return null
  const text = readFileSync(file, 'utf8')
  const constants = moduleConstants(text, { root, file: routeFile(area) })
  return { area, constants, nodes: routeNodes(routeArray(text), constants) }
}

function pageImport(root, area, constants, source) {
  const spec = componentImports({ component: source }, constants)[0]
  const file = spec ? resolveImport(root, routeFile(area), spec) : null
  return file ? `() => import('../../${file.replace(/^src\//, '')}')` : null
}

function components(context, props) {
  const { root, area, constants } = context
  if (props.component) {
    const component = pageImport(root, area, constants, props.component)
    return component ? { component } : {}
  }
  const views = objectProps(props.components ?? '')
  if (!views) return {}
  const entries = Object.entries(views).map(([key, value]) => [
    key,
    pageImport(root, area, constants, value)
  ])
  return { components: Object.fromEntries(entries.filter(([, value]) => value)) }
}

function routeMeta(props, strings) {
  const source = objectProps(props.meta ?? '') ?? {}
  const meta = {}
  for (const [key, value] of Object.entries(source)) {
    if (DEMO_META.has(key)) continue
    const resolved = literal(value, strings)
    if (resolved !== undefined) meta[key] = resolved
  }
  if (meta.title === undefined && source.indexTitle) {
    const title = literal(source.indexTitle, strings)
    if (title !== undefined) meta.title = title
  }
  return Object.keys(meta).length ? { meta } : {}
}

function routeRecord(context, node, top, children) {
  const { strings } = context.constants
  const catchAll = node.path.includes('(.*)')
  const name = catchAll ? null : stringValue(node.props.name, strings)
  return {
    path: top ? node.path : node.relative,
    ...(name ? { name } : {}),
    ...components(context, node.props),
    ...routeMeta(node.props, strings),
    ...(children.length ? { children } : {})
  }
}

function keptRecords(context, nodes, wanted, top) {
  return nodes.flatMap((node) => {
    if (node.props.redirect) return []
    const children = keptRecords(context, node.children, wanted, false)
    if (!wanted.has(node.path) && !children.length) return []
    return [routeRecord(context, node, top, children)]
  })
}

export function flowRoutes(root, paths) {
  const wanted = new Set(paths)
  return AREAS.flatMap((area) => {
    const tree = areaTree(root, area)
    if (!tree) return []
    return keptRecords({ root, area, constants: tree.constants }, tree.nodes, wanted, true)
  })
}

export function flowRoutesSource(root, paths) {
  const records = flowRoutes(root, paths)
  return [
    "import type { RouteRecordRaw } from 'vue-router'",
    '',
    `const routes: RouteRecordRaw[] = ${printValue(records, 0)}`,
    '',
    'export default routes',
    ''
  ].join('\n')
}
