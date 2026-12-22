import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

export const PACKAGE_INPUTS = [
  'packages/',
  'package.json',
  'pnpm-lock.yaml',
  'pnpm-workspace.yaml',
  'tsconfig.base.json',
  'tsconfig.json',
  'eslint.config.js',
  '.stylelintrc.json',
  '.oxfmtrc.json',
  '.editorconfig',
  '.nvmrc'
]

export const TYPECHECK_INPUTS = [...PACKAGE_INPUTS, 'apps/docs/', 'apps/visual/']

const TOOL_VERSIONS = [
  ['typos', '--version'],
  ['actionlint', '-version'],
  ['zizmor', '--version']
]

function run(cwd, cmd, args) {
  const res = spawnSync(cmd, args, { cwd, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 })
  return res.status === 0 ? res.stdout : ''
}

function nulList(text) {
  return text.split('\0').filter(Boolean)
}

function contentHash(root, path) {
  const file = resolve(root, path)
  if (!existsSync(file)) return 'deleted'
  try {
    return createHash('sha1').update(readFileSync(file)).digest('hex')
  } catch {
    return 'unreadable'
  }
}

export function fingerprintFiles(root) {
  const files = new Map()
  for (const line of nulList(run(root, 'git', ['ls-files', '-s', '-z']))) {
    const [meta, path] = line.split('\t')
    files.set(path, meta.split(' ')[1])
  }
  const dirty = nulList(run(root, 'git', ['ls-files', '-m', '-o', '--exclude-standard', '-z']))
  for (const path of dirty) files.set(path, contentHash(root, path))
  return files
}

export function globalFacts(root, env = process.env) {
  const base = run(root, 'git', ['rev-parse', '--verify', '-q', 'origin/main']).trim()
  const mergeBase = base ? run(root, 'git', ['merge-base', 'HEAD', base]).trim() : ''
  const tools = TOOL_VERSIONS.map(([cmd, flag]) => run(root, cmd, [flag]).trim())
  return { node: process.version, base, mergeBase, tools, prTitle: env.PR_TITLE ?? '' }
}

export function matchesInputs(path, inputs) {
  if (!inputs) return true
  return inputs.some((input) => (input.endsWith('/') ? path.startsWith(input) : path === input))
}

export function gateKey(gate, files, facts) {
  const hash = createHash('sha256')
  hash.update(JSON.stringify({ steps: gate.steps, root: Boolean(gate.root), facts }))
  for (const path of [...files.keys()].sort()) {
    if (matchesInputs(path, gate.inputs)) hash.update(`${path}\0${files.get(path)}\n`)
  }
  return hash.digest('hex')
}

export function cacheEnabled({ env = process.env, noCache = false } = {}) {
  return !noCache && !env.CI && !env.GATES_NO_CACHE
}

export function openCache(file) {
  let entries = {}
  try {
    entries = JSON.parse(readFileSync(file, 'utf8'))
  } catch {
    entries = {}
  }
  return {
    hit: (id, key) => entries[id] === key,
    store(id, key) {
      entries[id] = key
      mkdirSync(dirname(file), { recursive: true })
      writeFileSync(file, JSON.stringify(entries, null, 2) + '\n')
    },
    drop(id) {
      if (!(id in entries)) return
      delete entries[id]
      writeFileSync(file, JSON.stringify(entries, null, 2) + '\n')
    }
  }
}
