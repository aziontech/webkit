import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const APP = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const REPO = resolve(APP, '../..')

const PAGE_BUDGET = 3_400_000

const TEXT = /\.(html|js|css|json|txt|md|xml|svg)$/
const LEAK = /(^|\/)(\.vite|\.env[^/]*|[^/]+\.map)$/
const STYLESHEET = /<link\b[^>]*\brel="stylesheet"[^>]*\bhref="([^"]+)"/g
const CLASS_ATTRIBUTE = /\bclass="([^"]*)"/g
const CLASS_SELECTOR = /\.((?:\\[0-9a-fA-F]{1,6} ?|\\[^0-9a-fA-F]|[\w-])+)/g
const UTILITIES = /\/\*! tailwindcss v/
const ROUTE_MARKER = '[data-docs-route-sheet='

function files(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    out.push(path)
    if (entry.isDirectory()) files(path, out)
  }
  return out
}

const unescape = (name) =>
  name.replace(/\\([0-9a-fA-F]{1,6}) ?|\\(.)/g, (_, hex, char) =>
    hex ? String.fromCodePoint(parseInt(hex, 16)) : char
  )

function sheetClasses(cache, file) {
  let entry = cache.get(file)
  if (!entry) {
    const css = existsSync(file) ? readFileSync(file, 'utf8') : ''
    entry = {
      utilities: UTILITIES.test(css),
      classes: new Set([...css.matchAll(CLASS_SELECTOR)].map(([, name]) => unescape(name)))
    }
    cache.set(file, entry)
  }
  return entry
}

export function cascadeProblems(dist, html, text, cache = new Map()) {
  const sheets = [...text.matchAll(STYLESHEET)]
    .slice(1)
    .map(([, href]) => ({ href, ...sheetClasses(cache, join(dist, href.split(/[?#]/)[0])) }))
    .filter((sheet) => sheet.utilities)
  if (sheets.length < 2) return []
  const last = sheets.at(-1)
  const rendered = new Set(
    [...text.matchAll(CLASS_ATTRIBUTE)].flatMap(([, value]) => value.split(/\s+/).filter(Boolean))
  )
  const missing = [...rendered].filter(
    (name) =>
      !last.classes.has(name) && sheets.slice(0, -1).some((sheet) => sheet.classes.has(name))
  )
  if (!missing.length) return []
  return [
    `${html}: renders ${missing.length} class(es) its last utility sheet ${last.href} does not define, so that sheet's rules can override them (${missing.slice(0, 5).join(' ')})`
  ]
}

export function topLevelSelectors(css) {
  const preludes = []
  let depth = 0
  let start = 0
  let quote = ''
  for (let at = 0; at < css.length; at++) {
    const char = css[at]
    if (char === '\\') at++
    else if (quote) {
      if (char === quote) quote = ''
    } else if (char === '"' || char === "'") quote = char
    else if (char === '/' && css[at + 1] === '*') at = css.indexOf('*/', at + 2) + 1 || css.length
    else if (char === '{') {
      if (depth === 0) preludes.push(css.slice(start, at).trim())
      depth++
    } else if (char === '}') {
      depth--
      if (depth === 0) start = at + 1
    } else if (char === ';' && depth === 0) start = at + 1
  }
  return preludes.filter((prelude) => !prelude.startsWith('@'))
}

export function routeSheetProblems(rel, css) {
  if (!css.includes(ROUTE_MARKER)) return []
  const last = topLevelSelectors(css).at(-1) ?? ''
  if (last.startsWith(ROUTE_MARKER)) return []
  return [
    `${rel}: its route sheet marker is not its last top-level style rule, so useRouteSheet cannot find it`
  ]
}

export function distProblems(dist, { repo = REPO, pageBudget = PAGE_BUDGET } = {}) {
  const problems = []
  const sheets = new Map()
  for (const path of files(dist)) {
    const rel = relative(dist, path).split(sep).join('/')
    if (LEAK.test(rel)) problems.push(`${rel}: a build file that must not ship`)
    if (statSync(path).isDirectory() || !TEXT.test(rel)) continue
    const text = readFileSync(path, 'utf8')
    if (text.includes(repo)) problems.push(`${rel}: holds the build host path ${repo}`)
    if (rel.endsWith('.css')) problems.push(...routeSheetProblems(rel, text))
    if (!rel.endsWith('.html')) continue
    if (text.length > pageBudget)
      problems.push(`${rel}: ${text.length} bytes, over the ${pageBudget} page budget`)
    const seen = new Set()
    for (const [, href] of text.matchAll(STYLESHEET)) {
      if (seen.has(href)) problems.push(`${rel}: links ${href} twice`)
      seen.add(href)
    }
    problems.push(...cascadeProblems(dist, rel, text, sheets))
  }
  return problems
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const dists = process.argv.slice(2).length
    ? process.argv.slice(2).map((dir) => resolve(dir))
    : [join(APP, 'dist'), join(REPO, 'apps/demos/dist')].filter((dir) => existsSync(dir))
  let failed = 0
  for (const dist of dists) {
    const problems = distProblems(dist)
    failed += problems.length
    for (const problem of problems) console.error(`[dist] ${relative(REPO, dist)}/${problem}`)
  }
  if (failed) {
    console.error(`check-dist: ${failed} problem(s) in ${dists.length} build(s).`)
    process.exit(1)
  }
  console.log(`check-dist: ${dists.map((d) => relative(REPO, d)).join(', ')} ship no build files.`)
}
