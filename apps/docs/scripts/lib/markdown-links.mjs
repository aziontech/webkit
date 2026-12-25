import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, posix, relative, sep } from 'node:path'

const SITE_ORIGIN = 'https://design.azion.run'

const SCANNED = /\.(md|txt)$/
const SKIPPED_DIRS = new Set(['_app', 'assets', 'node_modules'])
const DYNAMIC_ROUTES = [/^\/frame\//, /^\/demos(?:\/|$)/]
const FENCE = /^(\s*)(`{3,}|~{3,})[\s\S]*?^\1\2[^\S\n]*$/gm
const INLINE_CODE = /(`+)[^`\n]*?\1/g
const MARKDOWN_LINK = /\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g
const AUTOLINK = /<(https?:\/\/[^>\s]+)>/g
const BARE_SITE_URL = /(?<![(<\w/])https:\/\/design\.azion\.(?:run|com)(?:\/[^\s)<>`'"\]|*,;]*)?/g
const OTHER_SCHEME = /^[a-z][a-z0-9+.-]*:/i
const DEAD_HOST = /^https?:\/\/design\.azion\.com(?:\/|$)/

function scannedFiles(dir, out = [], match = SCANNED) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) {
      if (!SKIPPED_DIRS.has(entry.name)) scannedFiles(path, out, match)
    } else if (match.test(entry.name)) out.push(path)
  }
  return out
}

export function linkTargets(text) {
  const prose = text.replace(FENCE, '').replace(INLINE_CODE, '')
  const targets = new Set()
  for (const pattern of [MARKDOWN_LINK, AUTOLINK, BARE_SITE_URL])
    for (const match of prose.matchAll(pattern)) targets.add(match[1] ?? match[0])
  return [...targets].map((target) => target.replace(/[.:]+$/, ''))
}

function sitePath(target, file) {
  const bare = target.split('#', 1)[0].split('?', 1)[0]
  if (!bare) return null
  if (bare.startsWith(SITE_ORIGIN)) return bare.slice(SITE_ORIGIN.length) || '/'
  if (bare.startsWith('//') || OTHER_SCHEME.test(bare)) return null
  if (bare.startsWith('/')) return bare
  return posix.join('/', posix.dirname(file), bare)
}

function resolvesInDist(dist, path) {
  let decoded
  try {
    decoded = decodeURIComponent(path)
  } catch {
    return false
  }
  const file = join(dist, decoded)
  if (relative(dist, file).startsWith('..')) return false
  if (existsSync(file) && statSync(file).isFile()) return true
  if (existsSync(join(file, 'index.html'))) return true
  if (existsSync(`${file.replace(/\/$/, '')}.html`)) return true
  return DYNAMIC_ROUTES.some((route) => route.test(decoded))
}

const POINTER_KEY = /(?:^file|File)$/
const MIRRORED_POINTER = /^catalog(?:\.json$|\/)/

function catalogFiles(dist) {
  const root = join(dist, 'catalog.json')
  const tree = join(dist, 'catalog')
  const nested = existsSync(tree)
    ? scannedFiles(tree, [], /\.json$/).map((path) => relative(dist, path).split(sep).join('/'))
    : []
  return [...(existsSync(root) ? ['catalog.json'] : []), ...nested]
}

export function catalogPointers(value, out = []) {
  if (Array.isArray(value)) for (const item of value) catalogPointers(item, out)
  else if (value && typeof value === 'object')
    for (const [key, item] of Object.entries(value)) {
      if (typeof item === 'string' && POINTER_KEY.test(key)) out.push(item)
      else catalogPointers(item, out)
    }
  return out
}

export function catalogPointerProblems(dist) {
  const problems = []
  for (const file of catalogFiles(dist)) {
    let data
    try {
      data = JSON.parse(readFileSync(join(dist, file), 'utf8'))
    } catch {
      problems.push(`${file}: is not valid JSON`)
      continue
    }
    for (const pointer of new Set(catalogPointers(data))) {
      if (!MIRRORED_POINTER.test(pointer)) continue
      if (!resolvesInDist(dist, `/${pointer}`))
        problems.push(`${file}: points at ${pointer}, and /${pointer} is not in the build`)
    }
  }
  return problems
}

export function markdownLinkProblems(dist) {
  const problems = []
  for (const path of scannedFiles(dist)) {
    const file = relative(dist, path).split(sep).join('/')
    for (const target of linkTargets(readFileSync(path, 'utf8'))) {
      if (target.includes('<') || target.includes('{')) continue
      if (DEAD_HOST.test(target)) {
        problems.push(`${file}: links ${target}, a host that does not resolve (use ${SITE_ORIGIN})`)
        continue
      }
      const site = sitePath(target, file)
      if (site !== null && !resolvesInDist(dist, site))
        problems.push(`${file}: links ${target}, and ${site} is not in the build`)
    }
  }
  return problems
}
