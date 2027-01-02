#!/usr/bin/env node

import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

import { REPO_ROOT, resolveBase } from './lib/base-ref.mjs'
import { classifyPaths } from './lib/derived-paths.mjs'

export { classifyPaths }

const SIZE_LIMIT = 'packages/ui/.size-limit.json'
const COMPONENTS = 'packages/ui/src/components'
const BLOCKS = 'packages/ui/blocks'

const rootOf = (name, roots) => roots?.get(name) ?? name

function blockOf(group, stem, blockIds) {
  if (!blockIds) return `${group}/${stem}`
  let best = null
  for (const id of blockIds) {
    const [g, block] = id.split('/')
    if (g !== group) continue
    if (stem === block || stem.startsWith(`${block}-`)) {
      if (!best || block.length > best.split('/')[1].length) best = id
    }
  }
  return best
}

export function ownerOf(path, { componentRoots = null, blockIds = null } = {}) {
  const p = String(path).replace(/\\/g, '/')
  const component = (name) => (name ? `component:${rootOf(name, componentRoots)}` : null)
  const block = (id) => (id ? `block:${id}` : null)
  let m
  if ((m = p.match(/^packages\/ui\/src\/components\/[^/]+\/([^/]+)\/./))) return component(m[1])
  if ((m = p.match(/^\.specs\/([^/_][^/]*?)(?:\/[^/]+)?\.md$/))) return component(m[1])
  if ((m = p.match(/^packages\/ui\/examples\/([^/]+)\/./))) return component(m[1])
  if ((m = p.match(/^apps\/visual\/baselines\/examples\/([^/]+)\/./))) return component(m[1])
  if ((m = p.match(/^packages\/ui\/blocks\/([^/]+)\/([^/]+)\/./))) return block(`${m[1]}/${m[2]}`)
  if ((m = p.match(/^apps\/visual\/baselines\/blocks\/([^/]+)\/([^/]+)\/./)))
    return block(`${m[1]}/${m[2]}`)
  if ((m = p.match(/^packages\/ui\/src\/test\/blocks\/([^/]+)\/([^/]+)\.test\.ts$/)))
    return block(blockOf(m[1], m[2], blockIds))
  if (componentRoots) {
    if ((m = p.match(/^packages\/ui\/messages\/[^/]+\/([^/]+)\.json$/)) && componentRoots.has(m[1]))
      return component(m[1])
    if (
      (m = p.match(/^packages\/ui\/src\/locales\/[^/]+\/([^/]+)\.ts$/)) &&
      componentRoots.has(m[1])
    )
      return component(m[1])
  }
  return null
}

export function ownersOf(paths, options = {}) {
  const owners = new Map()
  for (const path of paths) {
    const owner = ownerOf(path, options)
    if (!owner) continue
    if (!owners.has(owner)) owners.set(owner, [])
    owners.get(owner).push(path)
  }
  return owners
}

export function hasScopeWideTrailer(messages) {
  const list = Array.isArray(messages) ? messages : [messages]
  for (const message of list) {
    const m = String(message ?? '')
      .replace(/\r\n?/g, '\n')
      .match(/^Scope-wide:[ \t]*(\S.*)$/m)
    if (m) return m[1].trim()
  }
  return null
}

function parseEntries(text) {
  try {
    const data = JSON.parse(text ?? '[]')
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

export function sizeLimitChanges(
  baseText,
  headText,
  { addedComponents = new Set(), ...options } = {}
) {
  const base = parseEntries(baseText)
  const head = parseEntries(headText)
  const key = (e) => e.name ?? e.path
  const before = new Map(base.map((e) => [key(e), e]))
  const after = new Map(head.map((e) => [key(e), e]))
  const changes = []
  for (const [name, entry] of after) {
    const old = before.get(name)
    if (!old) {
      const owner = entry.path ? ownerOf(`packages/ui/${entry.path}`, options) : null
      if (!owner || !addedComponents.has(owner)) changes.push({ name, change: 'added' })
    } else if (JSON.stringify(old) !== JSON.stringify(entry)) {
      changes.push({ name, change: 'changed', from: old.limit, to: entry.limit })
    }
  }
  for (const name of before.keys()) {
    if (!after.has(name)) changes.push({ name, change: 'removed' })
  }
  return changes.sort((a, b) => a.name.localeCompare(b.name))
}

export function analyzeScope({
  changed,
  added = [],
  addedComponents = new Set(),
  sizeLimit = null,
  messages = [],
  componentRoots = null,
  blockIds = null
}) {
  const { derived, ratchet, source } = classifyPaths(changed)
  const addedSet = new Set(added)
  for (const entry of derived) entry.added = addedSet.has(entry.path)
  let sizeEntries = []
  const ratchets = []
  for (const entry of ratchet) {
    if (entry.path === SIZE_LIMIT && sizeLimit) {
      sizeEntries = sizeLimitChanges(sizeLimit.base, sizeLimit.head, {
        addedComponents,
        componentRoots,
        blockIds
      })
      if (!sizeEntries.length) continue
    }
    ratchets.push({ ...entry, added: addedSet.has(entry.path) })
  }
  const owners = ownersOf(source, { componentRoots, blockIds })
  const scopeWide = hasScopeWideTrailer(messages)
  const spread = owners.size > 1 && !scopeWide
  return {
    derived,
    ratchet: ratchets,
    sizeEntries,
    owners: [...owners.keys()].sort(),
    spread,
    scopeWide,
    warnings: derived.length + ratchets.length + (spread ? 1 : 0)
  }
}

const git = (args) =>
  execFileSync('git', args, {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
    maxBuffer: 256 * 1024 * 1024
  })

const lines = (text) =>
  text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)

const tryGit = (args, fallback = '') => {
  try {
    return git(args)
  } catch {
    return fallback
  }
}

const existsAt = (commit, path) => {
  try {
    git(['cat-file', '-e', `${commit}:${path}`])
    return true
  } catch {
    return false
  }
}

function componentRootsOnDisk() {
  const roots = new Map()
  const dir = join(REPO_ROOT, COMPONENTS)
  if (!existsSync(dir)) return roots
  for (const category of readdirSync(dir)) {
    const catDir = join(dir, category)
    if (!statSync(catDir).isDirectory()) continue
    for (const root of readdirSync(catDir)) {
      const rootDir = join(catDir, root)
      if (!statSync(rootDir).isDirectory()) continue
      roots.set(root, root)
      for (const part of readdirSync(rootDir)) {
        if (existsSync(join(rootDir, part, `${part}.vue`))) roots.set(part, root)
      }
    }
  }
  return roots
}

function blockIdsOnDisk() {
  const ids = new Set()
  const dir = join(REPO_ROOT, BLOCKS)
  if (!existsSync(dir)) return ids
  for (const group of readdirSync(dir)) {
    const groupDir = join(dir, group)
    if (!statSync(groupDir).isDirectory()) continue
    for (const block of readdirSync(groupDir)) {
      if (existsSync(join(groupDir, block, 'block.json'))) ids.add(`${group}/${block}`)
    }
  }
  return ids
}

export function freshestBase(base, { localRef, mergeBaseOf, isAncestor }) {
  if (!base || !localRef) return base
  const local = mergeBaseOf(localRef)
  if (!local || local === base.commit) return base
  return isAncestor(base.commit, local) ? { ref: base.ref, commit: local, local: localRef } : base
}

function fetchBase(base) {
  if (process.env.GITHUB_ACTIONS || !base.ref.startsWith('origin/')) return
  try {
    execFileSync('git', ['fetch', '--quiet', 'origin', base.ref.slice('origin/'.length)], {
      cwd: REPO_ROOT,
      stdio: 'ignore',
      timeout: 30_000
    })
  } catch {
    return
  }
}

const isAncestor = (a, b) => {
  try {
    git(['merge-base', '--is-ancestor', a, b])
    return true
  } catch {
    return false
  }
}

function settleBase(base, { fetch = true } = {}) {
  if (fetch) fetchBase(base)
  const fresh = resolveBase({ against: base.ref }) ?? base
  const name = fresh.ref.replace(/^origin\//, '')
  const localRef = tryGit(['rev-parse', '--verify', '--quiet', `refs/heads/${name}`]).trim()
    ? `refs/heads/${name}`
    : null
  return freshestBase(fresh, {
    localRef,
    mergeBaseOf: (ref) => tryGit(['merge-base', 'HEAD', ref]).trim() || null,
    isAncestor
  })
}

function collect(base) {
  const head = git(['rev-parse', 'HEAD']).trim()
  const branch = tryGit(['rev-parse', '--abbrev-ref', 'HEAD']).trim()
  const baseName = base.ref.replace(/^origin\//, '')
  const uncommitted = [
    ...lines(tryGit(['diff', '--name-only', 'HEAD'])),
    ...lines(tryGit(['ls-files', '--others', '--exclude-standard']))
  ]
  if (head === base.commit && (branch === baseName || !uncommitted.length)) return null
  const committed = lines(tryGit(['diff', '--name-only', `${base.commit}...HEAD`]))
  const changed = [...new Set([...committed, ...uncommitted])].sort()
  const added = changed.filter((path) => !existsAt(base.commit, path))
  const componentRoots = componentRootsOnDisk()
  const addedComponents = new Set()
  for (const path of changed) {
    const m = path.match(/^(packages\/ui\/src\/components\/[^/]+\/[^/]+)\//)
    if (m && !existsAt(base.commit, m[1])) addedComponents.add(ownerOf(path, { componentRoots }))
  }
  let sizeLimit = null
  if (changed.includes(SIZE_LIMIT)) {
    const headPath = join(REPO_ROOT, SIZE_LIMIT)
    sizeLimit = {
      base: tryGit(['show', `${base.commit}:${SIZE_LIMIT}`], '[]'),
      head: existsSync(headPath) ? readFileSync(headPath, 'utf8') : '[]'
    }
  }
  const messages = [tryGit(['log', '--format=%B%x00', `${base.commit}..HEAD`])]
  return {
    head,
    changed,
    added,
    addedComponents,
    sizeLimit,
    messages,
    componentRoots,
    blockIds: blockIdsOnDisk()
  }
}

export function formatReport(result, base) {
  const out = []
  const short = base.commit.slice(0, 10)
  if (result.derived.length) {
    out.push(
      `Derived files on this branch (${result.derived.length}): leave them to pnpm sync:base after merge.`
    )
    for (const d of result.derived) out.push(`  ${d.path}  (${d.why})`)
    const revert = result.derived.filter((d) => !d.added).map((d) => d.path)
    const drop = result.derived.filter((d) => d.added).map((d) => d.path)
    if (revert.length) out.push(`  Revert: git checkout ${short} -- ${revert.join(' ')}`)
    if (drop.length) out.push(`  Drop: git rm --cached ${drop.join(' ')}`)
    out.push('')
  }
  if (result.ratchet.length) {
    out.push(`Ratchet files on this branch (${result.ratchet.length}): the base settles them.`)
    for (const r of result.ratchet) out.push(`  ${r.path}  (${r.why})`)
    for (const e of result.sizeEntries) {
      const detail = e.change === 'changed' ? ` ${e.from} to ${e.to}` : ''
      out.push(`    ${e.name}: ${e.change}${detail}`)
    }
    out.push(
      `  Keep only the size entries of components this branch adds; revert the rest with git checkout ${short} -- <file>.`
    )
    out.push('')
  }
  if (result.spread) {
    const shown = result.owners.slice(0, 12).join(', ')
    const more = result.owners.length > 12 ? ` and ${result.owners.length - 12} more` : ''
    out.push(`This branch touches ${result.owners.length} components or blocks: ${shown}${more}.`)
    out.push(
      '  One change per branch keeps the PR small. Split it, or add a commit trailer "Scope-wide: <reason>".'
    )
    out.push('')
  } else if (result.scopeWide && result.owners.length > 1) {
    out.push(`Scope-wide (${result.scopeWide}): ${result.owners.length} components or blocks.`)
    out.push('')
  }
  if (!out.length)
    out.push(
      `check:change-scope: the branch carries only hand-written source (against ${base.ref}).`
    )
  return out.join('\n')
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const args = process.argv.slice(2)
  const json = args.includes('--json')
  const strict = args.includes('--strict')
  const againstAt = args.indexOf('--against')
  const against = againstAt >= 0 ? args[againstAt + 1] : null
  const resolved = resolveBase(against ? { against } : {})
  const base =
    resolved && !against ? settleBase(resolved, { fetch: !args.includes('--no-fetch') }) : resolved
  const print = (text) => process.stdout.write(`${text}\n`)
  if (!base) {
    if (json) print(JSON.stringify({ skipped: 'no base found' }))
    else print('check:change-scope: no base branch found, nothing to check.')
    process.exit(0)
  }
  const data = collect(base)
  if (!data) {
    if (json) print(JSON.stringify({ base: base.ref, skipped: 'on the base branch' }))
    else print(`check:change-scope: on the base branch (${base.ref}), nothing to check.`)
    process.exit(0)
  }
  const result = analyzeScope(data)
  if (json) {
    print(
      JSON.stringify(
        {
          base: base.ref,
          mergeBase: base.commit,
          head: data.head,
          changed: data.changed.length,
          ...result
        },
        null,
        2
      )
    )
  } else {
    print(formatReport(result, base))
    if (result.warnings) {
      print(
        `check:change-scope: ${result.warnings} warning(s)${strict ? '' : ' (advisory; --strict makes them fail)'}.`
      )
    }
  }
  process.exit(strict && result.warnings ? 1 : 0)
}
