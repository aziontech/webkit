import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'

import { sizeProblem } from '../../../scripts/lib/build-budgets.mjs'
import { FIRST_PAINT_SHEET, FULL_SHEET } from './lib/first-paint.mjs'
import { sitePolicy } from './serve.mjs'
import { catalogPointerProblems, markdownLinkProblems } from './lib/markdown-links.mjs'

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

const gzipKb = (path) =>
  existsSync(path) ? Math.round(gzipSync(readFileSync(path)).length / 102.4) / 10 : 0

function distMetrics(dist) {
  let bytes = 0
  let count = 0
  let pages = 0
  let largestScriptKb = 0
  for (const path of files(dist)) {
    const stat = statSync(path)
    if (stat.isDirectory()) continue
    count += 1
    bytes += stat.size
    if (path.endsWith('.html')) pages += 1
    if (path.endsWith('.js')) largestScriptKb = Math.max(largestScriptKb, gzipKb(path))
  }
  return {
    'docs-dist-mb': Math.round(bytes / 1e5) / 10,
    'docs-dist-files': count,
    'docs-pages': pages,
    'docs-first-paint-css-kb': gzipKb(join(dist, FIRST_PAINT_SHEET)),
    'docs-full-css-kb': gzipKb(join(dist, FULL_SHEET)),
    'docs-largest-script-kb': largestScriptKb
  }
}

const AZION_CONFIG = join(APP, 'azion.config.cjs')
const POLICY = 'Content-Security-Policy: '
const AZION_VALUE_LIMIT = 255

export function policyProblems(dist, { config = AZION_CONFIG, write = false } = {}) {
  const pages = files(dist).filter((path) => path.endsWith('.html'))
  const built = POLICY + sitePolicy(pages.map((path) => readFileSync(path, 'utf8')))
  if (built.length > AZION_VALUE_LIMIT)
    return [
      `azion.config.cjs: Azion takes ${AZION_VALUE_LIMIT} characters in a header and the policy needs ` +
        `${built.length}; move an inline script to a file`
    ]
  const { applications } = createRequire(import.meta.url)(config)
  const sent = applications[0].rules.response
    .flatMap((rule) => rule.behaviors)
    .map((behavior) => behavior.attributes?.value ?? '')
    .filter((value) => value.startsWith(POLICY))
  if (sent.length !== 1)
    return [
      `azion.config.cjs: sends ${sent.length} Content-Security-Policy headers, and Azion delivers only the last one`
    ]
  if (sent[0] === built) return []
  if (write) {
    const text = readFileSync(config, 'utf8')
    writeFileSync(
      config,
      text.replace(sent[0], () => built)
    )
    console.log('wrote the policy of this build in azion.config.cjs')
    return []
  }
  return [
    'azion.config.cjs: its Content-Security-Policy is not the one of this build, so the site would ' +
      'block its own inline scripts; run `node scripts/check-dist.mjs --write-policy` and commit it'
  ]
}

function distSizeProblems(metrics) {
  return Object.entries(metrics)
    .map(([key, value]) => sizeProblem(key, value))
    .filter(Boolean)
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const dists = process.argv.slice(2).filter((arg) => !arg.startsWith('--')).length
    ? process.argv
        .slice(2)
        .filter((arg) => !arg.startsWith('--'))
        .map((dir) => resolve(dir))
    : [join(APP, 'dist'), join(REPO, 'apps/demos/dist')].filter((dir) => existsSync(dir))
  let failed = 0
  for (const dist of dists) {
    const problems = distProblems(dist)
    failed += problems.length
    for (const problem of problems) console.error(`[dist] ${relative(REPO, dist)}/${problem}`)
  }
  const docsDist = join(APP, 'dist')
  if (dists.includes(docsDist) && existsSync(join(docsDist, 'index.html'))) {
    const broken = [...markdownLinkProblems(docsDist), ...catalogPointerProblems(docsDist)]
    failed += broken.length
    for (const problem of broken) console.error(`[link] ${problem}`)
    const policy = policyProblems(docsDist, { write: process.argv.includes('--write-policy') })
    failed += policy.length
    for (const problem of policy) console.error(`[policy] ${problem}`)
    const metrics = distMetrics(docsDist)
    const problems = distSizeProblems(metrics)
    failed += problems.length
    for (const problem of problems) console.error(`[budget] ${problem}`)
    if (process.argv.includes('--metrics')) console.log(JSON.stringify(metrics, null, 2))
  }
  if (failed) {
    console.error(`check-dist: ${failed} problem(s) in ${dists.length} build(s).`)
    process.exit(1)
  }
  console.log(`check-dist: ${dists.map((d) => relative(REPO, d)).join(', ')} ship no build files.`)
}
