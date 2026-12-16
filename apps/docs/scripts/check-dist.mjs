import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const APP = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const REPO = resolve(APP, '../..')

const PAGE_BUDGET = 3_400_000

const TEXT = /\.(html|js|css|json|txt|md|xml|svg)$/
const LEAK = /(^|\/)(\.vite|\.env[^/]*|[^/]+\.map)$/
const REMOVED_LANGUAGE =
  /(?:\bhref="|\]\(|<loc>)((?:https:\/\/design\.azion\.(?:com|run))?\/(?:pt-BR|es)(?:\/[^")\s<]*)?)(?=[")\s<#?])/g
const STYLESHEET = /<link\b[^>]*\brel="stylesheet"[^>]*\bhref="([^"]+)"/g

function files(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    out.push(path)
    if (entry.isDirectory()) files(path, out)
  }
  return out
}

function removedLanguageProblems(rel, text) {
  const hrefs = new Set([...text.matchAll(REMOVED_LANGUAGE)].map(([, href]) => href))
  return [...hrefs].map((href) => `${rel}: links ${href}, and the site is English only`)
}

export function distProblems(dist, { repo = REPO, pageBudget = PAGE_BUDGET } = {}) {
  const problems = []
  for (const path of files(dist)) {
    const rel = relative(dist, path).split(sep).join('/')
    if (LEAK.test(rel)) problems.push(`${rel}: a build file that must not ship`)
    if (statSync(path).isDirectory() || !TEXT.test(rel)) continue
    const text = readFileSync(path, 'utf8')
    if (text.includes(repo)) problems.push(`${rel}: holds the build host path ${repo}`)
    if (/\.(html|md|txt|xml)$/.test(rel)) problems.push(...removedLanguageProblems(rel, text))
    if (!rel.endsWith('.html')) continue
    if (text.length > pageBudget)
      problems.push(`${rel}: ${text.length} bytes, over the ${pageBudget} page budget`)
    const seen = new Set()
    for (const [, href] of text.matchAll(STYLESHEET)) {
      if (seen.has(href)) problems.push(`${rel}: links ${href} twice`)
      seen.add(href)
    }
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
