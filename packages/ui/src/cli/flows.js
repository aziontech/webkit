import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { readManifest, writeManifest } from './blocks/manifest.js'
import { appName, appVersion, starterSource } from './create.js'
import { resolveFlow } from './demos.js'

const FLOW_PREFIX = 'flow/'

const PACKAGE_ROOT = fileURLToPath(new URL('../..', import.meta.url))
const DEMOS_INDEX = 'catalog/demos.json'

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

function flowFiles(projectDir, source, paths) {
  const app = appName(projectDir)
  return paths.map((path) => {
    const shipped = readFileSync(join(source, path), 'utf8')
    const content = appVersion(source, path, shipped, app)
    const target = join(projectDir, path)
    const current = existsSync(target) ? readFileSync(target, 'utf8') : null
    const same = current === content || current === shipped
    return {
      path,
      content: same ? current : content,
      clash: current !== null && !same
    }
  })
}

export function planAddFlow(projectDir, id, opts = {}) {
  const packageRoot = opts.packageRoot ?? PACKAGE_ROOT
  const name = id.slice(FLOW_PREFIX.length)
  const { routes, flows } = readFlows(packageRoot)
  const flow = flows.find((entry) => entry.name === name)
  if (!flow) {
    return {
      ok: false,
      id,
      reason: `Unknown flow "${name}". Flows: ${flows.map((entry) => entry.name).join(', ') || 'none'}.`
    }
  }
  const source = opts.source ?? starterSource(packageRoot)
  if (!source) {
    return {
      ok: false,
      id,
      reason: 'This @aziontech/ui install ships no demo pages to copy.'
    }
  }
  const resolved = resolveFlow(source, flow)
  const paths = [...resolved.pages, ...resolved.blockFiles, ...resolved.glue]
  const missing = paths.filter((path) => !existsSync(join(source, path)))
  if (missing.length) {
    return {
      ok: false,
      id,
      reason: `The demo sources lack ${missing.join(', ')}.`
    }
  }
  const files = flowFiles(projectDir, source, paths)
  const clashes = files.filter((file) => file.clash)
  if (clashes.length && !opts.force) {
    return {
      ok: false,
      id,
      reason: `These files exist with other content: ${clashes.map((file) => file.path).join(', ')}. Pass --force to overwrite them.`
    }
  }
  return {
    ok: true,
    id,
    flow: flow.name,
    title: flow.title,
    files: files.map(({ path, content }) => ({ path, content })),
    blocks: sourceManifestEntries(source, resolved.blockFiles),
    routes: flow.routes.map((path) => {
      const route = routes.find((entry) => entry.path === path)
      return { path, name: route?.name ?? null, files: route?.files ?? [] }
    }),
    requires: resolved.requires,
    packages: resolved.packages.filter((name) => !declaredPackages(projectDir).has(name))
  }
}

export function applyAddFlow(projectDir, plan) {
  for (const file of plan.files) {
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
  writeManifest(projectDir, manifest)
  return plan.files.map((file) => file.path)
}

export function listFlows(packageRoot = PACKAGE_ROOT) {
  return readFlows(packageRoot).flows.map((flow) => ({
    name: flow.name,
    title: flow.title,
    description: flow.description
  }))
}
