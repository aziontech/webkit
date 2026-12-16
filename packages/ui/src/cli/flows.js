import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { checksum, readManifest, writeManifest } from './blocks/manifest.js'
import { appName, appVersion, starterSource } from './create.js'
import { AREAS, flowRecords, readAreaRoutes, resolveFlow } from './demos.js'
import { flowRoutesPath, flowRoutesSource } from './flow-routes.js'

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

function sourceManifestEntries(source, blockFiles) {
  const wanted = new Set(blockFiles)
  const manifest = readManifest(source)
  const entries = {}
  for (const [id, entry] of Object.entries(manifest.blocks)) {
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
  if (flow) return { flow, routes }
  const names = flows.map((entry) => entry.name).join(', ') || 'none'
  return { reason: `Unknown flow "${name}". Flows: ${names}.` }
}

function appRouter(projectDir) {
  const path = APP_ROUTERS.find((file) => existsSync(join(projectDir, file))) ?? null
  if (!path) return { path: null, defaultExport: false }
  const text = readFileSync(join(projectDir, path), 'utf8')
  return { path, defaultExport: /^export\s+default\b/m.test(text) }
}

function registered(projectDir, paths) {
  const own = new Set(AREAS.flatMap((area) => readAreaRoutes(projectDir, area)).map((r) => r.path))
  return paths.length > 0 && paths.every((path) => own.has(path))
}

function recordedRoutes(projectDir, flow) {
  const recorded = readManifest(projectDir).flows?.[flow.name]
  const target = join(projectDir, flowRoutesPath(flow.name))
  if (!recorded || !existsSync(target)) return []
  return checksum(readFileSync(target, 'utf8')) === recorded.checksum ? recorded.routes : []
}

function routesFile(projectDir, source, flow, opts) {
  const recorded = recordedRoutes(projectDir, flow)
  const wanted = new Set([...recorded, ...flow.routes])
  const paths = opts.declared.routes.filter((path) => wanted.has(path))
  const { pages, catchAlls } = flowRecords(source, { ...flow, routes: paths })
  const content = flowRoutesSource(
    source,
    [...pages, ...catchAlls].map((record) => record.path)
  )
  const file = fileStatus(projectDir, flowRoutesPath(flow.name), content, [content], opts.force)
  const status = recorded.length && file.status === 'kept' ? 'update' : file.status
  return { ...file, status, routes: paths }
}

function resolveSources(projectDir, id, opts) {
  const packageRoot = opts.packageRoot ?? PACKAGE_ROOT
  const found = findFlow(packageRoot, id)
  if (!found.flow) return found
  const source = opts.source ?? starterSource(packageRoot)
  if (!source) return { reason: 'This @aziontech/ui install ships no demo pages to copy.' }
  const narrowed = narrowFlow(source, found.flow, opts.pages)
  if (!narrowed.flow) return narrowed
  return { flow: narrowed.flow, declared: found.flow, routes: found.routes, source }
}

export function planAddFlow(projectDir, id, opts = {}) {
  const { flow, declared, routes, source, reason } = resolveSources(projectDir, id, opts)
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
    routesFile: routesFile(projectDir, source, flow, { declared, force: opts.force }),
    blocks: sourceManifestEntries(source, blockFiles),
    routes: flow.routes.map((path) => {
      const route = routes.find((entry) => entry.path === path)
      return { path, name: route?.name ?? null, files: route?.files ?? [] }
    }),
    router: appRouter(projectDir),
    importsRouter: resolved.requires.includes(DEMO_ROUTER),
    registered: registered(projectDir, flow.routes),
    requires: resolved.requires.filter((path) => path !== DEMO_ROUTER),
    packages: resolved.packages.filter((name) => !declaredPackages(projectDir).has(name))
  }
}

export const flowWrites = (plan) =>
  [...plan.files, plan.routesFile].filter((file) => WRITES.has(file.status))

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
      files: [...kept, ...entry.files].sort((a, b) => a.path.localeCompare(b.path))
    }
  }
  if (plan.routesFile.status !== 'kept') {
    const { routes, content } = plan.routesFile
    manifest.flows = { ...manifest.flows, [plan.flow]: { routes, checksum: checksum(content) } }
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
