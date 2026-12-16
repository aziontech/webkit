import { createRequire } from 'node:module'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const ROUTE_FILES = ['demo', 'app', 'auth', 'site', 'docs']
const DYNAMIC = '__dynamic__'
const LINK_CONTEXTS = [
  /\b(?:href|to|home|example|redirect|[a-z]\w*(?:Href|Url|Link)|[a-z][\w-]*-(?:href|url|link))\s*[:=]\s*(['"`])(\/(?!\/)[^'"`\s]*)\1/g,
  /[:]?(?:href|to|[\w-]*-href)\s*=\s*"\s*(['`])(\/(?!\/)[^'`"\s]*)\1\s*"/g,
  /\b(?:push|replace)\(\s*(['"`])(\/(?!\/)[^'"`\s]*)\1/g,
  /\b(?:push|replace)\(\s*\{[^}]*?\bpath:\s*(['"`])(\/(?!\/)[^'"`\s]*)\1/g
]
const CONSTANT =
  /\b(?:const|let)\s+((?:[A-Z][A-Z0-9_]*_)?(?:PATHS?|HREFS?|URLS?|LINKS?))\b[^=]*=\s*/g
const LITERAL = /(['"])(\/(?!\/)[^'"\s]*)\1|`(\/(?!\/)(?:[^`\\$\s]|\\.|\$\{[^}]*\}|\$(?!\{))*)`/g

function lineOf(text, index) {
  let line = 1
  for (let i = 0; i < index; i++) if (text.charCodeAt(i) === 10) line++
  return line
}

function bracketBody(text, start) {
  const open = text[start]
  if (open !== '{' && open !== '[') return text.slice(start, text.indexOf('\n', start))
  let depth = 0
  for (let i = start; i < text.length; i++) {
    if (text[i] === '{' || text[i] === '[') depth++
    else if (text[i] === '}' || text[i] === ']') depth--
    if (depth === 0) return text.slice(start, i + 1)
  }
  return text.slice(start)
}

function prefixTargets(text, prefixes) {
  const found = []
  for (const match of text.matchAll(LITERAL)) {
    const raw = match[2] ?? match[3]
    const first = raw.slice(1).split(/[/?#]/)[0]
    if (prefixes.has(first)) found.push({ index: match.index, raw })
  }
  return found
}

function constantTargets(text) {
  const found = []
  for (const match of text.matchAll(CONSTANT)) {
    const start = match.index + match[0].length
    const body = bracketBody(text, start)
    for (const value of body.matchAll(/(['"`])(\/(?!\/)[^'"`\s]*)\1/g)) {
      found.push({ index: start + value.index, raw: value[2] })
    }
  }
  return found
}

export function linkTargets(text, { prefixes } = {}) {
  const found = new Map()
  const add = (index, raw) => {
    const key = `${index}:${raw}`
    if (!found.has(key)) found.set(key, { line: lineOf(text, index), raw })
  }
  for (const pattern of LINK_CONTEXTS) {
    for (const match of text.matchAll(pattern)) add(match.index, match[2])
  }
  for (const hit of constantTargets(text)) add(hit.index, hit.raw)
  if (prefixes?.size) for (const hit of prefixTargets(text, prefixes)) add(hit.index, hit.raw)
  return [...found.values()]
    .map((hit) => ({ ...hit, target: normalizeTarget(hit.raw) }))
    .filter((hit) => hit.target)
}

export function normalizeTarget(raw) {
  const replaced = raw.replace(/\$\{[^}]*\}/g, DYNAMIC)
  if (replaced.startsWith(`/${DYNAMIC}`) || /^\/[^/]*__dynamic__/.test(replaced)) return null
  if (/\/:[A-Za-z]/.test(replaced)) return null
  return replaced.split('#')[0] || '/'
}

const isDynamic = (value) => String(value).includes(DYNAMIC)

export async function loadDemoRouter(demosRoot) {
  const require = createRequire(join(demosRoot, 'package.json'))
  const { createServer } = await import(pathToFileURL(require.resolve('vite')).href)
  const server = await createServer({
    root: demosRoot,
    configFile: false,
    logLevel: 'silent',
    appType: 'custom',
    server: { middlewareMode: true, hmr: false, ws: false },
    optimizeDeps: { noDiscovery: true, include: [] }
  })
  const load = (path) => server.ssrLoadModule(path)
  try {
    const { createMemoryHistory, createRouter } = await load('vue-router')
    const pages = await load('/src/lib/pages.ts')
    const routes = []
    for (const name of ROUTE_FILES) routes.push(...(await load(`/src/routes/${name}.ts`)).default)
    const router = createRouter({ history: createMemoryHistory(), routes: pages.withHome(routes) })
    return { router, load, close: () => server.close() }
  } catch (error) {
    await server.close()
    throw error
  }
}

const isCatchAll = (record) => /\(\.\*\)/.test(record.path)

async function followRedirects(router, target) {
  let resolved = router.resolve(target)
  for (let hops = 0; hops < 5; hops++) {
    const last = resolved.matched.at(-1)
    if (!last?.redirect) return resolved
    const next = typeof last.redirect === 'function' ? last.redirect(resolved) : last.redirect
    resolved = router.resolve(next)
  }
  return resolved
}

export async function seedCheckers(load, seeds) {
  const checkers = new Map()
  for (const [routeName, seed] of Object.entries(seeds ?? {})) {
    const mod = await load(`/${seed.module}`)
    if (seed.find) {
      const find = mod[seed.find]
      checkers.set(routeName, (value) => Boolean(find?.(value)))
    } else if (seed.list) {
      const source = mod[seed.list]
      const items = source?.value ?? source ?? []
      const key = seed.key ?? 'id'
      checkers.set(routeName, (value) => items.some((item) => String(item[key]) === value))
    }
  }
  return checkers
}

export async function resolveTarget(router, checkers, target) {
  const resolved = await followRedirects(router, target)
  const last = resolved.matched.at(-1)
  if (
    (!last || isCatchAll(last)) &&
    isDynamic(target) &&
    (patternMatches(router, target) || patternMatches(router, resolved.path))
  ) {
    return { ok: true, route: null }
  }
  if (!last || isCatchAll(last)) {
    return {
      ok: false,
      reason: `matches no page (it lands on ${String(resolved.name ?? 'the not-found route')})`
    }
  }
  const params = Object.entries(resolved.params).filter(([, value]) => !isDynamic(value))
  if (!params.length) return { ok: true, route: resolved.name }
  const check = checkers.get(String(resolved.name))
  if (!check) {
    return {
      ok: false,
      reason: `opens ${String(resolved.name)}, whose params have no seed lookup in demos-allowed.json "seeds"`
    }
  }
  for (const [name, value] of params) {
    const text = Array.isArray(value) ? value.join('/') : String(value)
    if (!check(text)) {
      return {
        ok: false,
        reason: `opens ${String(resolved.name)} with ${name} "${text}", which no seeded record has`
      }
    }
  }
  return { ok: true, route: resolved.name }
}

function patternMatches(router, target) {
  const wanted = target.split('?')[0].split('/').filter(Boolean)
  return router.getRoutes().some((record) => {
    if (isCatchAll(record) || record.redirect) return false
    const parts = record.path.split('/').filter(Boolean)
    return (
      parts.length === wanted.length &&
      parts.every(
        (part, i) =>
          part.startsWith(':') ||
          wanted[i] === DYNAMIC ||
          wanted[i].includes(DYNAMIC) ||
          part === wanted[i]
      )
    )
  })
}

export function routePrefixes(router) {
  const prefixes = new Set()
  for (const record of router.getRoutes()) {
    if (isCatchAll(record)) continue
    const first = record.path.split('/').filter(Boolean)[0]
    if (first && !first.startsWith(':')) prefixes.add(first)
  }
  return prefixes
}

export function paramRoutes(router) {
  return router
    .getRoutes()
    .filter(
      (record) => record.name && !isCatchAll(record) && !record.redirect && /\/:/.test(record.path)
    )
    .map((record) => String(record.name))
}
