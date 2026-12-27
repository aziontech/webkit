import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import {
  checksum,
  readManifest,
  shareRecords,
  sortFiles,
  writeManifest
} from './blocks/manifest.js'
import { importersOf } from './blocks/remove.js'
import { appName, appVersion, starterSource } from './create.js'
import { AREAS, flowRecords, readAreaRoutes, resolveFlow } from './demos.js'
import {
  FLOW_ROUTES_INDEX,
  flowBinding,
  flowExports,
  flowFileSource,
  flowIndexSource,
  flowRoutesPath,
  flowRoutesSource,
  routeShells
} from './flow-routes.js'

const FLOW_PREFIX = 'flow/'

const PACKAGE_ROOT = fileURLToPath(new URL('../..', import.meta.url))
const DEMOS_INDEX = 'catalog/demos.json'
const DEMO_ROUTER = 'src/router.ts'
const APP_ROUTERS = ['src/router.ts', 'src/router/index.ts', 'src/router.js', 'src/router/index.js']
const WRITES = new Set(['new', 'update', 'overwrite'])

export const isFlowId = (id) => typeof id === 'string' && id.startsWith(FLOW_PREFIX)

export function readFlows(packageRoot = PACKAGE_ROOT) {
  const path = join(packageRoot, DEMOS_INDEX)
  if (!existsSync(path)) return { routes: [], flows: [] }
  const index = JSON.parse(readFileSync(path, 'utf8'))
  return { routes: index.routes ?? [], flows: index.flows ?? [] }
}

function sourceManifestEntries(source, blockFiles, blocks) {
  const wanted = new Set(blockFiles)
  const manifest = readManifest(source)
  const entries = {}
  for (const [id, entry] of Object.entries(manifest.blocks)) {
    if (!blocks.includes(id)) continue
    const files = (entry.files ?? []).filter((file) => wanted.has(file.path))
    if (files.length) entries[id] = { ...entry, files }
  }
  return entries
}

function declaredPackages(projectDir) {
  const path = join(projectDir, 'package.json')
  if (!existsSync(path)) return new Set()
  const pkg = JSON.parse(readFileSync(path, 'utf8'))
  return new Set([
    ...Object.keys(pkg.dependencies ?? {}),
    ...Object.keys(pkg.devDependencies ?? {}),
    ...Object.keys(pkg.peerDependencies ?? {})
  ])
}

function fileStatus(projectDir, path, content, accepted, force) {
  const target = join(projectDir, path)
  const current = existsSync(target) ? readFileSync(target, 'utf8') : null
  if (current === null) return { path, content, status: 'new' }
  if (accepted.includes(current)) return { path, content: current, status: 'unchanged' }
  return { path, content, status: force ? 'overwrite' : 'kept' }
}

function flowFiles(projectDir, source, paths, force) {
  const app = appName(projectDir)
  return paths.map((path) => {
    const shipped = readFileSync(join(source, path), 'utf8')
    const content = appVersion(source, path, shipped, app)
    return fileStatus(projectDir, path, content, [content, shipped], force)
  })
}

function routeKey(record) {
  return [record.name, record.path].filter(Boolean)
}

function selectRoutes(declared, records, pages) {
  const picked = records.filter((record) => routeKey(record).some((key) => pages.includes(key)))
  const unknown = pages.filter((page) => !records.some((record) => routeKey(record).includes(page)))
  const tabs = picked.filter((record) => record.parents.length > 1)
  const siblings = records.filter((record) =>
    tabs.some((tab) => tab.parents.join('\n') === record.parents.join('\n'))
  )
  const paths = new Set([...picked, ...siblings].map((record) => record.path))
  return { unknown, routes: declared.filter((path) => paths.has(path)) }
}

function narrowFlow(source, flow, pages) {
  if (!pages?.length) return { flow }
  const { pages: records } = flowRecords(source, flow)
  const { unknown, routes } = selectRoutes(flow.routes, records, pages)
  if (!unknown.length) return { flow: { ...flow, routes } }
  const known = records.map((record) => `${record.name ?? '-'} (${record.path})`).join(', ')
  return { reason: `flow/${flow.name} has no page ${unknown.join(', ')}. Pages: ${known}.` }
}

function findFlow(packageRoot, id) {
  const name = id.slice(FLOW_PREFIX.length)
  const { routes, flows } = readFlows(packageRoot)
  const flow = flows.find((entry) => entry.name === name)
  if (flow) return { flow, routes, flowNames: flows.map((entry) => entry.name) }
  const names = flows.map((entry) => entry.name).join(', ') || 'none'
  return { reason: `Unknown flow "${name}". Flows: ${names}.` }
}

function appRouter(projectDir) {
  const path = APP_ROUTERS.find((file) => existsSync(join(projectDir, file))) ?? null
  if (!path) return { path: null, defaultExport: false }
  const text = readFileSync(join(projectDir, path), 'utf8')
  return { path, defaultExport: /^export\s+default\b/m.test(text) }
}

const registeredPaths = (projectDir) =>
  new Set(AREAS.flatMap((area) => readAreaRoutes(projectDir, area)).map((route) => route.path))

const readApp = (projectDir, path) => {
  const target = join(projectDir, path)
  return existsSync(target) ? readFileSync(target, 'utf8') : null
}

function recordedRoutes(projectDir, manifest, name) {
  const recorded = manifest.flows?.[name]
  const text = readApp(projectDir, flowRoutesPath(name))
  if (!recorded || text === null) return []
  return checksum(text) === recorded.checksum ? recorded.routes : []
}

const isSeparate = (text) => /^export default\b/m.test(text) && !/^export const \w/m.test(text)

const importers = (projectDir, path) =>
  importersOf(projectDir, [path]).filter(({ file }) => file !== FLOW_ROUTES_INDEX)

function flowRoutesFile(projectDir, context) {
  const { source, flow, declared, manifest, own, force } = context
  const path = flowRoutesPath(flow.name)
  const recorded = recordedRoutes(projectDir, manifest, flow.name)
  const wanted = new Set([...recorded, ...flow.routes])
  const paths = declared.routes.filter((route) => wanted.has(route) && !own.has(route))
  const { pages, fallbacks } = flowRecords(source, { ...flow, routes: paths })
  const records = [...pages, ...fallbacks].map((record) => record.path)
  const current = readApp(projectDir, path)
  const separate = current !== null && isSeparate(current) && importers(projectDir, path).length > 0
  const content = separate ? flowRoutesSource(source, records) : flowFileSource(source, records)
  const file = fileStatus(projectDir, path, content, [content], force)
  const status = recorded.length && file.status === 'kept' ? 'update' : file.status
  return { ...file, status, routes: paths }
}

function appFlows(projectDir, context, routesFile) {
  const { source, flow, flowNames } = context
  return flowNames.flatMap((name) => {
    const mine = name === flow.name && routesFile.status !== 'kept'
    const text = mine ? routesFile.content : readApp(projectDir, flowRoutesPath(name))
    if (text === null) return []
    return [{ name, separate: isSeparate(text), exported: flowExports(source, text) }]
  })
}

function flowIndexFile(projectDir, context, flows, hosted) {
  const { source, manifest, force } = context
  const content = flowIndexSource(source, flows, hosted)
  if (content === null) return null
  const file = fileStatus(projectDir, FLOW_ROUTES_INDEX, content, [content], force)
  const current = readApp(projectDir, FLOW_ROUTES_INDEX)
  const untouched = current !== null && checksum(current) === manifest.flowRoutes?.checksum
  return {
    ...file,
    status: file.status === 'kept' && untouched ? 'update' : file.status,
    imported:
      importersOf(projectDir, [FLOW_ROUTES_INDEX, FLOW_ROUTES_INDEX.replace(/\/index\.ts$/, '')])
        .length > 0
  }
}

const NO_ROUTE_FILES = {
  registered: true,
  routesFile: null,
  routesIndex: null,
  routeFiles: [],
  hostedShells: [],
  separateFlows: [],
  exported: { routes: false, shells: [] }
}

function planRoutes(projectDir, options) {
  const own = registeredPaths(projectDir)
  const { flow } = options
  if (flow.routes.length && flow.routes.every((path) => own.has(path))) return NO_ROUTE_FILES
  const context = { ...options, own, manifest: readManifest(projectDir) }
  const appShells = new Map(routeShells(projectDir).map((shell) => [shell.path, shell.routesFile]))
  const routesFile = flowRoutesFile(projectDir, context)
  const flows = appFlows(projectDir, context, routesFile)
  const { exported } = flows.find((entry) => entry.name === flow.name)
  const routesIndex = flowIndexFile(projectDir, context, flows, appShells)
  return {
    registered: false,
    routesFile,
    routesIndex,
    routeFiles: [routesFile, ...(routesIndex ? [routesIndex] : [])],
    hostedShells: exported.shells
      .filter((shell) => appShells.has(shell.path))
      .map((shell) => ({ ...shell, routesFile: appShells.get(shell.path) })),
    separateFlows: flows.filter((entry) => entry.separate).map((entry) => entry.name),
    exported
  }
}

function resolveSources(projectDir, id, opts) {
  const packageRoot = opts.packageRoot ?? PACKAGE_ROOT
  const found = findFlow(packageRoot, id)
  if (!found.flow) return found
  const source = opts.source ?? starterSource(packageRoot)
  if (!source) return { reason: 'This @aziontech/ui install ships no demo pages to copy.' }
  const narrowed = narrowFlow(source, found.flow, opts.pages)
  if (!narrowed.flow) return narrowed
  return {
    flow: narrowed.flow,
    declared: found.flow,
    routes: found.routes,
    flowNames: found.flowNames,
    source
  }
}

export function planAddFlow(projectDir, id, opts = {}) {
  const { flow, declared, routes, flowNames, source, reason } = resolveSources(projectDir, id, opts)
  if (!flow) return { ok: false, id, reason }
  const resolved = resolveFlow(source, flow)
  const paths = [...resolved.pages, ...resolved.blockFiles, ...resolved.glue]
  const missing = paths.filter((path) => !existsSync(join(source, path)))
  if (missing.length) {
    return { ok: false, id, reason: `The demo sources lack ${missing.join(', ')}.` }
  }
  const files = flowFiles(projectDir, source, paths, opts.force)
  const kept = new Set(files.filter((file) => file.status === 'kept').map((file) => file.path))
  const blockFiles = resolved.blockFiles.filter((path) => !kept.has(path))
  return {
    ok: true,
    id,
    flow: flow.name,
    title: flow.title,
    files,
    binding: flowBinding(flow.name),
    ...planRoutes(projectDir, { source, flow, declared, flowNames, force: opts.force }),
    blocks: sourceManifestEntries(source, blockFiles, resolved.blocks),
    routes: flow.routes.map((path) => {
      const route = routes.find((entry) => entry.path === path)
      return { path, name: route?.name ?? null, files: route?.files ?? [] }
    }),
    router: appRouter(projectDir),
    importsRouter: resolved.requires.includes(DEMO_ROUTER),
    requires: resolved.requires.filter((path) => path !== DEMO_ROUTER),
    packages: resolved.packages.filter((name) => !declaredPackages(projectDir).has(name))
  }
}

const flowWrites = (plan) =>
  [...plan.files, ...plan.routeFiles].filter((file) => WRITES.has(file.status))

export function applyAddFlow(projectDir, plan) {
  const writes = flowWrites(plan)
  for (const file of writes) {
    const target = join(projectDir, file.path)
    mkdirSync(dirname(target), { recursive: true })
    writeFileSync(target, file.content)
  }
  const manifest = readManifest(projectDir)
  for (const [id, entry] of Object.entries(plan.blocks)) {
    const fresh = new Set(entry.files.map((file) => file.path))
    const kept = (manifest.blocks[id]?.files ?? []).filter((file) => !fresh.has(file.path))
    manifest.blocks[id] = {
      version: entry.version,
      files: sortFiles([...kept, ...entry.files])
    }
    shareRecords(manifest, id, entry.files)
  }
  if (plan.routesIndex && plan.routesIndex.status !== 'kept') {
    manifest.flowRoutes = {
      path: plan.routesIndex.path,
      checksum: checksum(plan.routesIndex.content)
    }
  }
  if (plan.routesFile && plan.routesFile.status !== 'kept') {
    const { routes, content } = plan.routesFile
    const flows = { ...manifest.flows, [plan.flow]: { routes, checksum: checksum(content) } }
    manifest.flows = Object.fromEntries(
      Object.entries(flows).sort(([a], [b]) => a.localeCompare(b))
    )
  }
  writeManifest(projectDir, manifest)
  return writes.map((file) => file.path)
}

export function listFlows(packageRoot = PACKAGE_ROOT) {
  return readFlows(packageRoot).flows.map((flow) => ({
    name: flow.name,
    title: flow.title,
    description: flow.description
  }))
}
