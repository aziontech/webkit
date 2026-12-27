#!/usr/bin/env node

import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..')

const GLOBAL = [
  /^packages\/theme\//,
  /^packages\/icons\//,
  /^packages\/ui\/src\/styles/,
  /^packages\/ui\/package\.json$/,
  /^packages\/ui\/vite-plugin/,
  /^apps\/docs\//,
  /^apps\/visual\/(?!baselines\/|scripts\/review-baselines|README)/,
  /^package\.json$/,
  /^pnpm-lock\.yaml$/,
  /^pnpm-workspace\.yaml$/,
  /^\.github\/workflows\/governance\.yml$/
]

const IMPORT =
  /(?:^|[\s;])(?:import|export)\s+(?!type\b)(?:[^'";]*?\sfrom\s+)?['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)/gm

function walk(dir, match, out = []) {
  if (!existsSync(dir)) return out
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) {
      if (entry.name !== 'node_modules') walk(path, match, out)
    } else if (match(entry.name)) out.push(path)
  }
  return out
}

function exportTargets(ui) {
  const pkg = JSON.parse(readFileSync(join(ui, 'package.json'), 'utf8'))
  const targets = new Map()
  for (const [key, value] of Object.entries(pkg.exports ?? {})) {
    const target = typeof value === 'string' ? value : value?.default
    if (!key.startsWith('./') || typeof target !== 'string') continue
    targets.set(`@aziontech/ui/${key.slice(2)}`, resolve(ui, target))
  }
  return targets
}

function resolveImport(from, specifier, targets) {
  const bare = specifier.split('?')[0]
  if (targets.has(bare)) return targets.get(bare)
  if (!bare.startsWith('.')) return null
  const base = resolve(dirname(from), bare)
  for (const candidate of [
    base,
    `${base}.ts`,
    `${base}.vue`,
    `${base}.js`,
    join(base, 'index.ts')
  ]) {
    if (existsSync(candidate) && statSync(candidate).isFile()) return candidate
  }
  return null
}

export function importGraph(root = ROOT) {
  const ui = join(root, 'packages/ui')
  const targets = exportTargets(ui)
  const files = [
    ...walk(join(ui, 'src'), (name) => /\.(ts|vue|js)$/.test(name) && !/\.test\.ts$/.test(name)),
    ...walk(join(ui, 'examples'), (name) => name.endsWith('.vue')),
    ...walk(join(ui, 'blocks'), (name) => /\.(ts|vue)$/.test(name) && !/\.test\.ts$/.test(name))
  ]
  const dependents = new Map()
  for (const file of files) {
    for (const match of readFileSync(file, 'utf8').matchAll(IMPORT)) {
      const target = resolveImport(file, match[1] ?? match[2], targets)
      if (!target) continue
      if (!dependents.has(target)) dependents.set(target, new Set())
      dependents.get(target).add(file)
    }
  }
  return { files: new Set(files), dependents }
}

function blockIdOf(root, file) {
  let dir = dirname(file)
  const blocksDir = join(root, 'packages/ui/blocks')
  while (dir.startsWith(blocksDir) && dir !== blocksDir) {
    const manifest = join(dir, 'block.json')
    if (existsSync(manifest)) {
      const { id } = JSON.parse(readFileSync(manifest, 'utf8'))
      return id ?? relative(blocksDir, dir)
    }
    dir = dirname(dir)
  }
  return null
}

export function changedScope(changed, root = ROOT, graph = importGraph(root)) {
  const relevant = changed.filter((file) => /^(packages|apps|package\.json|pnpm-)/.test(file))
  const global = relevant.find((file) => GLOBAL.some((rule) => rule.test(file)))
  if (global) return { all: true, reason: global, examples: [], blocks: [] }
  const ui = join(root, 'packages/ui')
  const seeds = []
  const examples = new Set()
  for (const file of relevant) {
    const baseline = file.match(/^apps\/visual\/baselines\/(?:examples|states)\/(.+)\/[^/]+$/)
    if (baseline) examples.add(baseline[1])
    if (!file.startsWith('packages/ui/')) continue
    const abs = join(root, file)
    if (graph.files.has(abs)) {
      seeds.push(abs)
      continue
    }
    if (/^packages\/ui\/(examples|blocks)\//.test(file)) {
      seeds.push(abs)
      continue
    }
    if (/^packages\/ui\/src\//.test(file) && !/\.(test\.ts|md|figma\.ts)$/.test(file)) {
      const component = file.match(/^packages\/ui\/src\/components\/[^/]+\/[^/]+\//)
      if (!component) return { all: true, reason: file, examples: [], blocks: [] }
      seeds.push(...[...graph.files].filter((f) => f.startsWith(join(root, component[0]))))
    }
  }
  const affected = new Set()
  const visit = (file) => {
    if (affected.has(file)) return
    affected.add(file)
    for (const dependent of graph.dependents.get(file) ?? []) visit(dependent)
  }
  seeds.forEach(visit)
  const blocks = new Set()
  for (const file of affected) {
    const rel = relative(ui, file)
    const example = rel.match(/^examples\/(.+)\/[^/]+$/)
    if (example) examples.add(example[1])
    if (rel.startsWith('blocks/')) {
      const id = blockIdOf(root, file)
      if (id) blocks.add(id)
    }
  }
  return { all: false, examples: [...examples].sort(), blocks: [...blocks].sort() }
}

function changedFiles(base) {
  return execFileSync('git', ['diff', '--name-only', base, 'HEAD'], {
    cwd: ROOT,
    encoding: 'utf8',
    maxBuffer: 1 << 28
  })
    .split('\n')
    .filter(Boolean)
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { values } = parseArgs({
    options: {
      base: { type: 'string', default: 'HEAD^1' },
      out: { type: 'string', default: '' }
    }
  })
  const scope = changedScope(changedFiles(values.base))
  const text = JSON.stringify(scope, null, 2)
  if (values.out) writeFileSync(values.out, `${text}\n`)
  console.log(
    scope.all
      ? `Probe scope: everything (${scope.reason} changed)`
      : `Probe scope: ${scope.examples.length} example group(s), ${scope.blocks.length} block(s)`
  )
}
