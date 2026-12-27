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

const FLOW_ROUTES_DIR = 'src/router/flows'

export const FLOW_ROUTES_INDEX = `${FLOW_ROUTES_DIR}/index.ts`

const DEMO_META = new Set(['indexTitle', 'example'])
const IDENTIFIER = /^[A-Za-z_$][\w$]*$/
const INLINE_WIDTH = 96

export function flowRoutesPath(flowName) {
  return `${FLOW_ROUTES_DIR}/${flowName}.ts`
}

class Spread {
  constructor(text) {
    this.text = `...${text}`
  }
}

export const flowBinding = (name) => name.replace(/-([a-z0-9])/g, (_, char) => char.toUpperCase())

export const shellBinding = (path) =>
  `${flowBinding(path.replace(/^\//, '').replace(/[^a-z0-9]+/gi, '-'))}Routes`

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
  if (value instanceof Spread) return value.text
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

function flowRoutes(root, paths) {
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

const isCatchAll = (path) => path.includes('(.*)')

const hasChildren = (node) => node.children.length > 0 && !node.props.redirect

const printConst = (declaration, records) =>
  `${declaration}: RouteRecordRaw[] = ${printValue(records, 0)}`

const routesModule = (...parts) =>
  `${["import type { RouteRecordRaw } from 'vue-router'", ...parts].join('\n\n')}\n`

export function routeShells(root) {
  return AREAS.flatMap((area) => {
    const tree = areaTree(root, area)
    if (!tree) return []
    const context = { root, area, constants: tree.constants }
    return tree.nodes.filter(hasChildren).map((node) => {
      const fallbacks = node.children.filter((child) => isCatchAll(child.path))
      return {
        path: node.path,
        binding: shellBinding(node.path),
        routesFile: routeFile(area),
        record: routeRecord(context, node, true, []),
        fallbacks: fallbacks
          .filter((child) => !child.props.redirect)
          .map((child) => routeRecord(context, child, false, []))
      }
    })
  })
}

export function flowFileSource(root, paths) {
  const records = flowRoutes(root, paths)
  const shells = routeShells(root)
  const shellOf = (record) => shells.find((shell) => shell.path === record.path && record.children)
  const pages = records.filter((record) => !shellOf(record))
  const groups = records.filter(shellOf).map((record) => {
    const children = record.children.filter((child) => !isCatchAll(child.path))
    return printConst(`export const ${shellOf(record).binding}`, children)
  })
  return routesModule(
    ...(pages.length ? [printConst('export const routes', pages)] : []),
    ...groups
  )
}

const EXPORTED = /^export const ([A-Za-z_$][\w$]*)/gm

export function flowExports(root, text) {
  const names = new Set([...String(text).matchAll(EXPORTED)].map((match) => match[1]))
  return {
    routes: names.has('routes'),
    shells: routeShells(root).filter((shell) => names.has(shell.binding))
  }
}

export function flowIndexSource(root, flows, hosted) {
  const own = routeShells(root).filter((shell) => !hosted.has(shell.path))
  const uses = (flow, shell) => flow.exported.shells.some((entry) => entry.path === shell.path)
  const shells = own.filter((shell) => flows.some((flow) => uses(flow, shell)))
  const used = flows.filter(
    (flow) => flow.exported.routes || shells.some((shell) => uses(flow, shell))
  )
  if (!used.length) return null
  const spread = (flow, name) => new Spread(`${flowBinding(flow.name)}.${name}`)
  const records = [
    ...used.filter((flow) => flow.exported.routes).map((flow) => spread(flow, 'routes')),
    ...shells.map((shell) => ({
      ...shell.record,
      children: [
        ...used.filter((flow) => uses(flow, shell)).map((flow) => spread(flow, shell.binding)),
        ...shell.fallbacks
      ]
    }))
  ]
  const imports = used
    .map((flow) => `import * as ${flowBinding(flow.name)} from './${flow.name}'`)
    .sort()
  return routesModule(
    imports.join('\n'),
    printConst('const routes', records),
    'export default routes'
  )
}
