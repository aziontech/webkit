import { execFileSync } from 'node:child_process'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  renameSync,
  rmSync,
  symlinkSync,
  writeFileSync
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

import { REPO_ROOT, showAtBase } from './base-ref.mjs'

const CACHE = resolve(REPO_ROOT, 'node_modules/.cache/base-api.json')
const MAX_BUFFER = 512 * 1024 * 1024
const CATALOG_SOURCES = [
  '.specs',
  'apps/docs/content/releases',
  'contributing/hooks',
  'packages/icons',
  'packages/theme',
  'packages/ui/blocks',
  'packages/ui/examples',
  'packages/ui/package.json',
  'packages/ui/scripts',
  'packages/ui/src',
  'scripts/lib'
]
const API_FIELDS = [
  'kind',
  'props',
  'events',
  'slots',
  'models',
  'subcomponents',
  'stability',
  'rootOf',
  'parent'
]

export function withComponentDocs(catalog, readText) {
  const imports = {}
  for (const [subpath, entry] of Object.entries(catalog.imports || {})) {
    const { docsFile, ...meta } = entry
    const text = docsFile ? readText(docsFile) : null
    imports[subpath] = text ? { ...meta, ...JSON.parse(text) } : entry
  }
  return { ...catalog, imports }
}

function readBaseCatalog(base) {
  const raw = base ? showAtBase(base, 'packages/ui/catalog.json') : null
  if (!raw) return null
  return withComponentDocs(JSON.parse(raw), (file) => showAtBase(base, `packages/ui/${file}`))
}

export function extractSources(commit, dir) {
  const present = CATALOG_SOURCES.filter((path) =>
    execFileSync('git', ['ls-tree', '--name-only', commit, '--', path], {
      cwd: REPO_ROOT,
      encoding: 'utf8'
    }).trim()
  )
  const tar = execFileSync('git', ['archive', commit, ...present], {
    cwd: REPO_ROOT,
    stdio: ['ignore', 'pipe', 'ignore'],
    maxBuffer: MAX_BUFFER
  })
  execFileSync('tar', ['-x', '-C', dir], { input: tar, maxBuffer: MAX_BUFFER })
  symlinkSync(
    resolve(REPO_ROOT, 'packages/ui/node_modules'),
    join(dir, 'packages/ui/node_modules'),
    'dir'
  )
}

export function apiFromSources(dir) {
  const out = join(dir, 'api.json')
  const builder = pathToFileURL(join(dir, 'packages/ui/scripts/build-catalog.mjs')).href
  const script = `
    const { build } = await import(${JSON.stringify(builder)})
    const { writeFileSync } = await import('node:fs')
    const pick = (entry, fields) =>
      Object.fromEntries(fields.filter((f) => f in entry).map((f) => [f, entry[f]]))
    const each = (map, fields) =>
      Object.fromEntries(Object.entries(map).map(([id, entry]) => [id, pick(entry, fields)]))
    const { imports, blocks } = await build()
    const api = {
      imports: each(imports, ${JSON.stringify(API_FIELDS)}),
      blocks: each(blocks, ['stability'])
    }
    writeFileSync(${JSON.stringify(out)}, JSON.stringify(api))
  `
  execFileSync(process.execPath, ['--input-type=module', '-e', script], {
    cwd: dir,
    stdio: ['ignore', 'ignore', 'pipe'],
    maxBuffer: MAX_BUFFER
  })
  return JSON.parse(readFileSync(out, 'utf8'))
}

export function buildBaseCatalog(base) {
  const committed = readBaseCatalog(base)
  if (!committed) return null
  const commit = execFileSync('git', ['rev-parse', `${base.commit}^{commit}`], {
    cwd: REPO_ROOT,
    encoding: 'utf8'
  }).trim()
  const cached = existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, 'utf8')) : null
  if (cached?.commit === commit) return cached.api
  const dir = mkdtempSync(join(tmpdir(), 'base-catalog-'))
  try {
    extractSources(commit, dir)
    const api = apiFromSources(dir)
    mkdirSync(dirname(CACHE), { recursive: true })
    const partial = `${CACHE}.${process.pid}`
    writeFileSync(partial, JSON.stringify({ commit, api }))
    renameSync(partial, CACHE)
    return api
  } catch (error) {
    console.warn(
      `The API of ${commit.slice(0, 9)} could not be built from its sources (${String(error.message).split('\n')[0]}); comparing with its committed catalog.json.`
    )
    return committed
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}
