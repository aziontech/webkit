import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { packageDir } from './package-dir.js'

export const VUE_TSC_KNOWN_GOOD = '3.4.1'

export const TYPESCRIPT_RANGE = '^6.0.3'

export const STYLELINT_RANGE = '^18.2.0'

export const STYLELINT_LEGACY_RANGE = '^17.7.0'

export const STYLELINT_NODE = '^22.22.2 || ^24.15.0 || >=26.0.0'

const NODE_VERSION_FILES = ['.nvmrc', '.node-version']

const DOUBLE_SLASH_SCOPE =
  'a static attribute containing "//" on a component inside a v-for (href="https://…", eyebrow-prefix="//") drops the loop variable from type-checking (TS2304 / TS2552); vuejs/language-tools#6240'

export const VUE_TSC_BROKEN = {
  '3.3.12': DOUBLE_SLASH_SCOPE,
  '3.3.13': DOUBLE_SLASH_SCOPE,
  '3.3.14':
    'a static attribute containing "//" on a component drops a surrounding v-for scope and types ' +
    'later template expressions as refs ("Property \'value\' does not exist"); ' +
    'vuejs/language-tools#6240, #6322'
}

const parse = (version) => {
  const m = /^(\d+)\.(\d+)\.(\d+)$/.exec(String(version).trim())
  return m ? m.slice(1).map(Number) : null
}

const compare = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]

export function rangeAdmits(range, version) {
  const v = parse(version)
  if (!v) return false
  const raw = String(range ?? '').trim()
  if (raw === '' || raw === '*' || raw === 'latest' || raw === 'x') return true
  return raw.split('||').some((alt) => {
    const m = /^(\^|~|>=|=)?\s*v?(\d+)\.(\d+)\.(\d+)$/.exec(alt.trim())
    if (!m) return /^[<>]/.test(alt.trim())
    const r = m.slice(2, 5).map(Number)
    if (compare(v, r) < 0) return false
    switch (m[1]) {
      case '^':
        return r[0] > 0
          ? v[0] === r[0]
          : r[1] > 0
            ? v[0] === 0 && v[1] === r[1]
            : compare(v, r) === 0
      case '~':
        return v[0] === r[0] && v[1] === r[1]
      case '>=':
        return true
      default:
        return compare(v, r) === 0
    }
  })
}

export function brokenVueTscIn(range) {
  return Object.keys(VUE_TSC_BROKEN).filter((version) => rangeAdmits(range, version))
}

function readJson(path) {
  try {
    return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : null
  } catch {
    return null
  }
}

function packageVersion(projectDir, name) {
  const dir = packageDir(projectDir, name)
  return (dir && readJson(join(dir, 'package.json'))?.version) || null
}

export function vueTscState(projectDir) {
  const pkg = readJson(join(projectDir, 'package.json')) || {}
  const field = pkg.dependencies?.['vue-tsc'] ? 'dependencies' : 'devDependencies'
  const declared = pkg[field]?.['vue-tsc'] ?? null
  const installed = packageVersion(projectDir, 'vue-tsc')
  const languageCore = packageVersion(projectDir, '@vue/language-core')
  return {
    declared,
    field,
    installed,
    languageCore,
    typescript: Boolean(declared) || existsSync(join(projectDir, 'tsconfig.json'))
  }
}

const RANGE_PART = /^(\^|~|>=|=)?\s*v?(\d+)(?:\.(\d+|x|\*))?(?:\.(\d+|x|\*))?(?:-[\w.]+)?$/

const isWild = (part) => part == null || part === 'x' || part === '*'

const IMPLIED_OP = { 1: '^', 2: '~', 3: '=' }

function wildPosition(m) {
  if (isWild(m[3])) return 1
  return isWild(m[4]) ? 2 : 3
}

function rangeFloors(range) {
  const alts = String(range ?? '')
    .split('||')
    .map((alt) => alt.trim())
  const floors = []
  for (const alt of alts) {
    const m = RANGE_PART.exec(alt)
    if (!m) return null
    const nums = m.slice(2, 5).map((n) => (isWild(n) ? 0 : Number(n)))
    const op = m[1] || IMPLIED_OP[wildPosition(m)]
    floors.push({ op, version: nums })
  }
  return floors
}

export function depDecision(declared, wanted) {
  if (declared == null) return 'add'
  const want = rangeFloors(wanted)?.[0]
  const have = rangeFloors(declared)
  if (!want || !have) return 'keep'
  const floor = want.version.join('.')
  if (have.some((h) => rangeAdmits(`${h.op}${h.version.join('.')}`, floor))) return 'keep'
  const highest = have.reduce((a, b) => (compare(a.version, b.version) >= 0 ? a : b))
  if (compare(highest.version, want.version) > 0) return 'keep'
  if (have.some((h) => h.op === '>=')) return 'keep'
  return 'upgrade'
}

function nodeVersionFile(projectDir) {
  for (const file of NODE_VERSION_FILES) {
    const path = join(projectDir, file)
    if (!existsSync(path)) continue
    const text = readFileSync(path, 'utf8').trim().replace(/^v/, '')
    const m = /^(\d+)(?:\.(\d+)\.(\d+))?$/.exec(text)
    if (!m) continue
    return { node: m[2] == null ? `${m[1]}.9999.9999` : text, source: file }
  }
  return null
}

export function appNode(projectDir, pkg) {
  const engines = pkg?.engines?.node
  if (engines) return { node: String(engines), source: 'engines.node' }
  return (
    nodeVersionFile(projectDir) ?? { node: process.versions.node, source: 'the Node running init' }
  )
}

export function stylelintRangeFor(node) {
  const floors = rangeFloors(node)
  if (!floors?.length) return STYLELINT_LEGACY_RANGE
  const admitted = floors.every((floor) => rangeAdmits(STYLELINT_NODE, floor.version.join('.')))
  return admitted ? STYLELINT_RANGE : STYLELINT_LEGACY_RANGE
}
