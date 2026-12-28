#!/usr/bin/env node

import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import { parseSpecFile, getSection, parseVueSfc } from '../../../contributing/hooks/lib/spec.mjs'
import { specAriaPatterns } from './lib/aria-patterns.mjs'
import { vocabularySnapshot } from '../../../contributing/hooks/lib/prop-vocabulary.mjs'
import { missingComponentDocs } from './lib/component-docs.mjs'
import { kebab, readBlocks, readExamples } from './lib/blocks.mjs'
import { expandThemeUtilities } from './lib/theme-utilities.mjs'
import { GUIDELINE_FILE } from './lib/guidelines.mjs'
import {
  buildLlms,
  catalogView,
  summary as llmsSummary,
  undocumentedExports,
  writeLlms
} from './build-llms.mjs'
import { exportTarget } from './lib/exports.mjs'
import { cleanProse } from './lib/lean-component-doc.mjs'
import {
  formatStaleReferences,
  retiredReferenceNames,
  staleReferences
} from './lib/catalog-references.mjs'
import { buildAliases, buildRenamed, removedNames, retiredNames } from './lib/naming.mjs'
import { CHANNELS, channelsOf } from './lib/content-channels.mjs'
import { buildDemosIndex, DEMOS_FILE } from './lib/demos-index.mjs'
import { buildGenerativeCatalog, GENERATIVE_FILE } from './lib/generative-catalog.mjs'
import { SURFACES, surfaceFromTarget } from './lib/surfaces.mjs'
import { buildWhatsNew, WHATS_NEW_FILE } from './lib/whats-new.mjs'
import { sameVariant } from '../src/catalog/queries.js'
import { entryKeywords } from '../../icons/scripts/lib/icon-keywords.mjs'
import { classOf, loadManifest } from '../../icons/scripts/lib/icons-manifest.mjs'
import {
  animate as themeAnimate,
  useWhen as themeAnimateUseWhen
} from '../../theme/src/tokens/primitives/animations/animate.js'
import { buildTokenExport } from '../../theme/src/tokens/token-export.js'
import { illustrationFrame } from '../src/assets/illustrations/frames.ts'

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(SCRIPT_DIR, '../../..')
const PKG_ROOT = resolve(SCRIPT_DIR, '..')
const PKG_PATH = resolve(REPO_ROOT, 'packages/ui/package.json')
const SPECS_DIR = resolve(REPO_ROOT, '.specs')
const OUT_PATH = resolve(REPO_ROOT, 'packages/ui/catalog.json')
const PARTS_DIR = resolve(REPO_ROOT, 'packages/ui/catalog')
const BLOCK_HEAVY_KEYS = ['sfc', 'variants', 'guidelines', 'files']
const COMPONENT_PROSE_KEYS = [
  'purpose',
  'useWhen',
  'avoidWhen',
  'related',
  'bestPractices',
  'channels'
]
const COMPONENT_API_KEYS = ['props', 'events', 'slots', 'models']
const V6_MIGRATION = resolve(PKG_ROOT, 'src/cli/migrations/v6.json')
const V6_BLOCKS = resolve(PKG_ROOT, 'src/cli/migrations/v6-blocks.json')

const THEME_GLOBALS_CANDIDATES = [
  resolve(REPO_ROOT, 'packages/theme/dist/v3/globals.css'),
  resolve(REPO_ROOT, 'packages/theme/dist/globals.css')
]
const THEME_TEXTS = resolve(REPO_ROOT, 'packages/theme/src/tokens/semantic/typography.js')
const SRC = resolve(PKG_ROOT, 'src')
const ASSET_PART_DIR = 'catalog/assets'
const TOKEN_VALUES_FILE = 'catalog/tokens.json'

const PKG_NAME = '@aziontech/ui'

const TOKEN_RULES = [
  {
    id: 'hex-color',
    pattern: '#[0-9a-fA-F]{3,8}\\b',
    flags: 'g',
    message:
      'Hex color hardcoded. Use semantic tokens (var(--primary), var(--bg-surface), var(--text-default), ...).'
  },
  {
    id: 'rgb-hsl',
    pattern: '\\b(rgba?|hsla?)\\s*\\(',
    flags: 'g',
    message: 'RGB/HSL hardcoded. Use semantic tokens via var(--*).'
  },
  {
    id: 'tailwind-palette',
    pattern:
      '\\b(?:bg|text|border|ring|outline|fill|stroke|divide|placeholder|caret|accent)-(?:gray|slate|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\\d{2,3}\\b',
    flags: 'g',
    message:
      'Tailwind palette color. Use semantic Azion UI tokens (var(--primary), var(--text-default), var(--bg-surface), ...).'
  },
  {
    id: 'typography-raw-size',
    pattern: '\\btext-(?:xs|sm|base|lg|xl|2xl|3xl|4xl|5xl|6xl|7xl|8xl|9xl)\\b(?!-)',
    flags: 'g',
    message:
      'Raw Tailwind text size. Use a generated typography class (text-heading-md, text-body-sm, text-button-lg, ...).'
  },
  {
    id: 'legacy-color-util',
    pattern:
      '(?<![\\w-])(?:text-color|surface-(?:0|50|100|200|300|400|500|600|700|800|900|ground|section|card|overlay|border|hover))\\b',
    flags: 'g',
    message:
      'Legacy/external color utility. Use semantic Azion UI tokens (var(--text-default), var(--bg-surface), ...).'
  }
]

function clean(cell) {
  const text = String(cell ?? '').trim()
  return /^`[^`]*`$/.test(text) ? text.slice(1, -1).trim() : text
}

function splitRow(line) {
  return line
    .replace(/^\||\|$/g, '')
    .split(/\s*\|\s*/)
    .map((c) => c.trim().replace(/\s*\\$/, ''))
}

function parseSpecTable(section, overflowHeader) {
  if (!section) return []
  const lines = section
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.startsWith('|'))
  if (lines.length < 2) return []
  const headers = splitRow(lines[0]).map((h) => h.toLowerCase())
  const n = headers.length
  const oIdx = headers.indexOf(overflowHeader)
  const rows = []
  for (let i = 2; i < lines.length; i++) {
    let cells = splitRow(lines[i])
    if (cells.every((c) => !c)) continue
    if (cells.length > n && oIdx >= 0) {
      const tailCount = n - 1 - oIdx
      const before = cells.slice(0, oIdx)
      const tail = tailCount > 0 ? cells.slice(cells.length - tailCount) : []
      const mid = cells.slice(oIdx, cells.length - tailCount).join(' | ')
      cells = [...before, mid, ...tail]
    }
    const row = {}
    headers.forEach((h, idx) => {
      row[h] = (cells[idx] ?? '').trim()
    })
    rows.push(row)
  }
  return rows
}

function categoryFromTarget(target) {
  const m = target.match(/^\.\/src\/components\/([^/]+)\/([^/]+)\//)
  if (!m) return null
  return m[1]
}

function kindFromTarget(target) {
  if (target.startsWith('./src/eslint-plugin/')) return 'other'
  if (target.startsWith('./src/catalog/')) return 'other'
  if (target.startsWith('./src/cli/')) return 'other'
  if (target.startsWith('./src/utils/')) return 'util'
  if (target.startsWith('./src/composables/')) return 'composable'
  if (target.startsWith('./src/svg/')) return 'svg'
  if (target.startsWith('./src/assets/')) return 'asset'
  if (target.startsWith('./src/styles/')) return 'style'
  if (target.startsWith('./src/locales/')) return 'locale'
  if (/\.vue$/.test(target) || /\/index\.(ts|js)$/.test(target)) return 'component'
  return 'other'
}

const _specCache = new Map()
function loadSpec(subpath) {
  if (_specCache.has(subpath)) return _specCache.get(subpath)
  const value = _readSpec(subpath)
  _specCache.set(subpath, value)
  return value
}

function stripHtmlComments(text) {
  let out = String(text)
  let prev
  do {
    prev = out
    out = out.replace(/<!--[\s\S]*?-->/g, '')
  } while (out !== prev)
  return out
}

function firstProse(section) {
  if (!section) return ''
  const text = stripHtmlComments(section)
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#') && !l.startsWith('|') && l !== '_none_')
    .join(' ')
    .trim()
  return text
}

export function bullets(section) {
  if (!section) return []
  const items = []
  let open = false
  for (const raw of stripHtmlComments(section).split('\n')) {
    const line = raw.trim()
    if (/^[-*]\s+/.test(line)) {
      items.push(line.replace(/^[-*]\s+/, '').trim())
      open = true
    } else if (!line || line.startsWith('#') || line.startsWith('|')) {
      open = false
    } else if (open) {
      items[items.length - 1] = `${items[items.length - 1]} ${line}`
    }
  }
  return items.filter((l) => l && l !== '_none_')
}

function targetSfc(target) {
  if (typeof target !== 'string') return null
  let file = resolve(PKG_ROOT, target)
  if (/[\\/]index\.(ts|js)$/.test(file)) {
    file = file.replace(/index\.(ts|js)$/, `${file.split(/[\\/]/).at(-2)}.vue`)
  }
  if (!existsSync(file) && file.endsWith('.vue')) file = file.replace(/\.vue$/, '-root.vue')
  if (!file.endsWith('.vue') || !existsSync(file)) return null
  return { file, text: readFileSync(file, 'utf-8') }
}

export function modelProps(target) {
  const src = targetSfc(target)?.text
  if (!src) return []
  const models = []
  const re = /defineModel<((?:[^<>]|<[^<>]*>)*)>\(\s*(?:'([^']+)')?/g
  for (const match of src.matchAll(re)) {
    const name = match[2] ?? 'modelValue'
    const rest = src.slice(match.index + match[0].length, match.index + match[0].length + 200)
    const options = rest.match(/^\s*,?\s*\{[^]*?default:\s*([^,}\n]+?)\s*[,}\n]/)
    let fallback = options?.[1]?.trim() ?? 'undefined'
    const opens = (fallback.match(/[([{]/g) ?? []).length
    const closes = (fallback.match(/[)\]}]/g) ?? []).length
    if (opens !== closes) fallback = '—'
    if (fallback === 'undefined as never') fallback = 'undefined'
    models.push({
      name,
      type: match[1].replace(/\s+/g, ' ').trim(),
      default: fallback,
      required: 'false',
      doc:
        name === 'modelValue'
          ? 'Two-way value (`v-model`).'
          : `Two-way value (\`v-model:${name}\`).`
    })
  }
  return models
}

const BRACKET_DEPTH = { '{': 1, '[': 1, '(': 1, '<': 1, '}': -1, ']': -1, ')': -1, '>': -1 }

const depthOf = (text) =>
  [...text.replace(/=>/g, '')].reduce((depth, ch) => depth + (BRACKET_DEPTH[ch] ?? 0), 0)

function bracedBody(source, open) {
  let depth = 0
  for (let at = open; at < source.length; at++) {
    if (source[at] === '{') depth++
    else if (source[at] === '}' && --depth === 0) return source.slice(open + 1, at)
  }
  return ''
}

function importedSource(source, name, dir) {
  for (const match of source.matchAll(/import\s*(?:type\s*)?\{([^}]*)\}\s*from\s*'(\.[^']+)'/g)) {
    const names = match[1].split(',').map((part) => part.replace(/^\s*type\s+/, '').trim())
    const found = names.find((part) => part.split(/\s+as\s+/).at(-1) === name)
    if (!found) continue
    const original = found.split(/\s+as\s+/)[0]
    for (const candidate of [`${match[2]}.ts`, `${match[2]}/index.ts`, match[2]]) {
      const file = resolve(dir, candidate)
      if (existsSync(file) && /\.(ts|vue)$/.test(file))
        return { name: original, text: readFileSync(file, 'utf-8'), dir: dirname(file) }
    }
  }
  return null
}

function declaredBody(source, name, dir, kind, hops = 3) {
  const own =
    kind === 'interface'
      ? new RegExp(`interface\\s+${name}\\b[^{]*\\{`).exec(source)
      : new RegExp(`const\\s+${name}\\b[^=]*=\\s*\\{`).exec(source)
  if (own) return bracedBody(source, own.index + own[0].length - 1)
  if (!hops) return ''
  const alias =
    kind === 'interface' &&
    new RegExp(`type\\s+${name}\\s*=\\s*([A-Z][\\w$]*)\\s*$`, 'm').exec(source)
  if (alias) return declaredBody(source, alias[1], dir, kind, hops - 1)
  const imported = importedSource(source, name, dir)
  return imported ? declaredBody(imported.text, imported.name, imported.dir, kind, hops - 1) : ''
}

function propsBody(script, dir) {
  const named = script.match(/defineProps<\s*([A-Z][\w$]*)/)
  if (named) return declaredBody(script, named[1], dir, 'interface')
  const inline = /defineProps<\s*\{/.exec(script)
  return inline ? bracedBody(script, inline.index + inline[0].length - 1) : ''
}

function propDefaults(script, dir) {
  const call = /withDefaults\(\s*defineProps<[^(]*\(\)\s*,\s*([A-Za-z_$][\w$]*|\{)/.exec(script)
  if (!call) return {}
  const body =
    call[1] === '{'
      ? bracedBody(script, call.index + call[0].length - 1)
      : declaredBody(script, call[1], dir, 'const')
  return parseVueSfc(`<script setup>withDefaults(defineProps(), {${body}})</script>`).defaults ?? {}
}

const jsdocText = (lines) =>
  lines
    .join(' ')
    .replace(/\/\*\*|\*\//g, ' ')
    .replace(/(^|\s)\*(?=\s|$)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

function sourceDefault(raw, required) {
  if (raw === undefined) return required ? '—' : 'undefined'
  return raw
    .replace(/^\(\)\s*=>\s*/, '')
    .replace(/\s+/g, ' ')
    .trim()
}

export function sourceProps(target) {
  const sfc = targetSfc(target)
  const script = sfc?.text.match(/<script\s+setup[^>]*>([\s\S]*?)<\/script>/)?.[1]
  if (!script) return []
  const dir = dirname(sfc.file)
  const defaults = propDefaults(script, dir)
  const props = []
  const finish = ({ name, type, required, doc }) => {
    props.push({
      name,
      type: type
        .replace(/\/\*\*[\s\S]*?\*\//g, ' ')
        .replace(/\s+/g, ' ')
        .replace(/[;,]\s*$/, '')
        .trim(),
      default: sourceDefault(defaults[name], required),
      required: String(required),
      doc
    })
  }
  let doc = []
  let open = null
  for (const raw of propsBody(script, dir).split('\n')) {
    const line = raw.trim()
    if (open) {
      open.type += ` ${line}`
      open.depth += depthOf(line)
      if (open.depth <= 0) {
        finish(open)
        open = null
      }
      continue
    }
    if (!line) continue
    if (/^(\/\*\*|\*)/.test(line)) {
      doc.push(line)
      continue
    }
    const member = line.match(/^(?:readonly\s+)?([A-Za-z_$][\w$]*)(\?)?\s*:\s*(.*)$/)
    if (!member) {
      doc = []
      continue
    }
    const entry = {
      name: member[1],
      type: member[3],
      required: !member[2],
      doc: jsdocText(doc),
      depth: depthOf(member[3])
    }
    doc = []
    if (entry.depth <= 0) finish(entry)
    else open = entry
  }
  return props
}

export function sourceDeprecation(source) {
  const exports = [
    ...source.matchAll(
      /(\/\*\*(?:(?!\*\/)[\s\S])*\*\/\s*)?^export\s+(?:\{|\*|default\b|const\b|let\b|var\b|function\b|async\b|class\b)/gm
    )
  ]
  if (!exports.length) return null
  const notes = exports.map((match) => {
    const doc = match[1] ?? ''
    const tag = doc.match(/@deprecated\b([\s\S]*?)(?=\n\s*\*\s*@|\*\/)/)
    return tag
      ? tag[1]
          .split('\n')
          .map((line) => line.replace(/^\s*\*\s?/, '').trim())
          .join(' ')
          .trim()
      : null
  })
  if (notes.some((note) => note === null)) return null
  return notes[0] || 'Deprecated.'
}

export function componentDeprecation(source) {
  const match = source.match(
    /\/\*\*((?:(?!\*\/)[\s\S])*?@deprecated(?:(?!\*\/)[\s\S])*?)\*\/\s*defineOptions\(/
  )
  if (!match) return null
  const tag = match[1].match(/@deprecated\b([\s\S]*?)(?=\n\s*\*\s*@|$)/)
  return (
    (tag?.[1] ?? '')
      .split('\n')
      .map((line) => line.replace(/^\s*\*\s?/, '').trim())
      .join(' ')
      .trim() || 'Deprecated.'
  )
}

function targetDeprecation(target) {
  if (typeof target !== 'string') return null
  const file = resolve(PKG_ROOT, target)
  if (!existsSync(file)) return null
  if (/\.vue$/.test(target)) return componentDeprecation(readFileSync(file, 'utf-8'))
  if (!/\.(js|mjs|ts)$/.test(target)) return null
  return sourceDeprecation(readFileSync(file, 'utf-8'))
}

function _readSpec(subpath) {
  const specFile = resolve(SPECS_DIR, `${subpath.split('/').pop()}.md`)
  if (!existsSync(specFile)) return null
  const { frontmatter, body } = parseSpecFile(specFile)
  if (!frontmatter) return null

  const props = parseSpecTable(getSection(body, 'Props') || '', 'type')
    .map((r) => ({
      name: clean(r.prop),
      type: clean(r.type),
      default: clean(r.default),
      required: clean(r.required),
      doc: clean(r.jsdoc)
    }))
    .filter((p) => p.name && p.name !== '_none_')
  const events = parseSpecTable(getSection(body, 'Events') || '', 'payload')
    .map((r) => ({ name: clean(r.event), payload: clean(r.payload), notes: clean(r.notes) }))
    .filter((e) => e.name && e.name !== '_none_')
  const slots = parseSpecTable(getSection(body, 'Slots') || '', 'notes')
    .map((r) => ({
      name: clean(r.slot ?? Object.values(r)[0]),
      scope: clean(r.scope ?? ''),
      notes: clean(r.notes ?? '')
    }))
    .filter((s) => s.name && s.name !== '_none_')

  return {
    category: frontmatter.category ?? null,
    structure: frontmatter.structure ?? null,
    status: frontmatter.status ?? null,
    deprecated: frontmatter.deprecated === true,
    replacedBy: frontmatter.replaced_by ?? null,
    setup:
      typeof frontmatter.setup === 'string' && frontmatter.setup.trim()
        ? frontmatter.setup.trim()
        : null,
    styleSeam: frontmatter.style_seam === true,
    stability: frontmatter.stability ?? null,
    purpose: firstProse(getSection(body, 'Purpose')),
    useWhen: bullets(getSection(body, 'When to use')),
    avoidWhen: bullets(getSection(body, 'When NOT to use')),
    related: bullets(getSection(body, 'Related')),
    bestPractices: bullets(getSection(body, 'Best practices')),
    ariaPatterns: specAriaPatterns(body),
    props,
    events,
    slots
  }
}

export async function build() {
  const pkg = JSON.parse(readFileSync(PKG_PATH, 'utf-8'))
  const exportsMap = Object.fromEntries(
    Object.entries(pkg.exports || {}).map(([key, entry]) => [key, exportTarget(entry)])
  )
  const subpaths = Object.keys(exportsMap)
    .filter((k) => k.startsWith('./'))
    .map((k) => k.slice(2))
  const subpathSet = new Set(subpaths)
  const v6Migration = JSON.parse(readFileSync(V6_MIGRATION, 'utf-8'))

  const compoundRoots = subpaths.filter((s) => {
    if (s.includes('/')) return false
    if (subpathSet.has(`${s}-root`)) return true
    if (/^\.\/src\/components\/.+\/index\.(ts|js)$/.test(exportsMap[`./${s}`] || '')) return true
    return loadSpec(s)?.structure === 'composition'
  })
  const companionRoots = subpaths.filter((s) => {
    const target = exportsMap[`./${s}`] || ''
    if (s.includes('/') || compoundRoots.includes(s) || !target.endsWith('.vue')) return false
    const folder = `${dirname(target)}/`
    return subpaths.some(
      (o) => o.startsWith(`${s}-`) && (exportsMap[`./${o}`] || '').startsWith(folder)
    )
  })
  const compoundByLength = [...compoundRoots, ...companionRoots].sort((a, b) => b.length - a.length)

  function compoundDir(c) {
    const target = exportsMap[`./${c}-root`] || exportsMap[`./${c}`] || ''
    return target.match(/^\.\/src\/components\/[^/]+\//)?.[0] ?? ''
  }

  function parentCompound(subpath) {
    if (subpath.endsWith('-root') || compoundRoots.includes(subpath)) return null
    const target = exportsMap[`./${subpath}`] || ''
    for (const c of compoundByLength) {
      if (subpath !== c && subpath.startsWith(`${c}-`) && target.startsWith(compoundDir(c)))
        return c
    }
    return null
  }

  const attachedCache = new Map()
  function attachedTargets(c) {
    if (attachedCache.has(c)) return attachedCache.get(c)
    const index = exportsMap[`./${c}`] || ''
    let found = companionRoots.includes(c) ? new Map() : null
    if (/\/index\.ts$/.test(index)) {
      const text = readFileSync(resolve(PKG_ROOT, index), 'utf-8')
      const dir = dirname(index)
      const files = new Map()
      for (const m of text.matchAll(/^import\s+([A-Z][\w$]*)\s+from\s+'(\.[^']+)'/gm))
        files.set(m[1], join(dir, m[2]).replace(/^(?!\.)/, './'))
      const body = text.match(/Object\.assign\(\s*[\w$]+\s*,\s*\{([\s\S]*?)\}\s*\)/)?.[1] ?? ''
      found = new Map()
      for (const m of body.matchAll(/([A-Z][\w$]*)\s*:\s*([A-Z][\w$]*)/g))
        if (files.has(m[2])) found.set(files.get(m[2]), m[1])
    }
    attachedCache.set(c, found)
    return found
  }

  const imports = {}
  for (const subpath of subpaths) {
    const target = exportsMap[`./${subpath}`]
    const importPath = `${PKG_NAME}/${subpath}`
    const entry = { import: importPath, target }

    if (subpath.endsWith('.json') || subpath.endsWith('.md')) {
      entry.kind = subpath.endsWith('.md') ? 'doc' : 'other'
      entry.treeShakeableImport = importPath
      imports[subpath] = entry
      continue
    }

    const isCompound = compoundRoots.includes(subpath)
    const isRoot = subpath.endsWith('-root') && subpathSet.has(subpath.slice(0, -'-root'.length))
    const parent = parentCompound(subpath)

    if (isRoot) {
      entry.kind = 'root'
      entry.rootOf = subpath.slice(0, -'-root'.length)
      entry.treeShakeableImport = importPath
    } else if (parent) {
      entry.kind = 'subcomponent'
      entry.parent = parent
      entry.treeShakeableImport = importPath
      const attached = attachedTargets(parent)
      if (attached && !attached.has(target)) entry.attached = false
    } else if (subpath.includes('/')) {
      const seg = subpath.split('/')[0]
      entry.kind =
        seg === 'svg'
          ? 'svg'
          : seg === 'assets'
            ? 'asset'
            : seg === 'utils'
              ? 'util'
              : seg === 'styles'
                ? 'style'
                : seg === 'locales'
                  ? 'locale'
                  : 'component'
      entry.treeShakeableImport = importPath
    } else {
      entry.kind = kindFromTarget(target)
      if (companionRoots.includes(subpath))
        entry.subcomponents = subpaths
          .filter((s) => parentCompound(s) === subpath)
          .map((s) => `${PKG_NAME}/${s}`)
      if (isCompound) {
        entry.compoundRoot = true
        const rootKey = `${subpath}-root`
        const isBarrel = /\/index\.(ts|js)$/.test(target)
        if (subpathSet.has(rootKey)) {
          entry.treeShakeableImport = `${PKG_NAME}/${rootKey}`
        } else if (isBarrel) {
          entry.treeShakeableImport = null
          entry.treeShakeableNote = `No tree-shakeable root. Add "./${rootKey}" -> the root .vue, or import sub-components individually.`
        } else {
          entry.treeShakeableImport = importPath
        }
        entry.subcomponents = subpaths
          .filter(
            (s) =>
              s !== rootKey &&
              s !== subpath &&
              s.startsWith(`${subpath}-`) &&
              parentCompound(s) === subpath
          )
          .map((s) => `${PKG_NAME}/${s}`)
      } else {
        entry.treeShakeableImport = importPath
      }
    }

    const spec =
      entry.kind === 'locale'
        ? null
        : loadSpec(subpath) || (entry.kind === 'root' ? loadSpec(entry.rootOf) : null)
    if (['component', 'root', 'subcomponent'].includes(entry.kind)) {
      const models = modelProps(target)
      if (models.length) entry.models = models.map((m) => m.name)
      const documented = new Set(spec?.props.map((p) => p.name) ?? [])
      const fromSource = [...sourceProps(target), ...models].filter(
        (p) => !documented.has(p.name) && documented.add(p.name)
      )
      const props = [...(spec?.props ?? []), ...fromSource]
      if (props.length) entry.props = props
    }
    if (spec) {
      entry.category = spec.category ?? categoryFromTarget(target)
      entry.structure = spec.structure
      if (spec.events.length) entry.events = spec.events
      if (spec.slots.length) entry.slots = spec.slots
      if (spec.purpose) entry.purpose = spec.purpose
      if (spec.useWhen.length) entry.useWhen = spec.useWhen
      if (spec.avoidWhen.length) entry.avoidWhen = spec.avoidWhen
      if (spec.related.length) entry.related = spec.related
      if (spec.bestPractices.length) entry.bestPractices = spec.bestPractices
      if (spec.ariaPatterns.length) entry.ariaPatterns = spec.ariaPatterns
      if (spec.deprecated) entry.deprecated = true
      if (spec.replacedBy) entry.replacedBy = spec.replacedBy
      if (spec.styleSeam) entry.styleSeam = true
      if (spec.setup) entry.setup = spec.setup
    } else if (entry.kind === 'component') {
      entry.category = categoryFromTarget(target)
    }
    if (['component', 'root', 'subcomponent'].includes(entry.kind)) {
      const owner = entry.parent || entry.rootOf
      const stability = loadSpec(subpath)?.stability ?? (owner ? loadSpec(owner)?.stability : null)
      if (stability === 'preview') entry.stability = 'preview'
    }
    const deprecation = targetDeprecation(target)
    if (deprecation) {
      entry.deprecated = true
      entry.deprecation = deprecation
    }

    const surface = surfaceFromTarget(target)
    if (surface) entry.surface = surface
    const channels = channelsOf(target)
    if (channels) entry.channels = channels
    imports[subpath] = entry
  }

  const blocks = readBlocks(PKG_ROOT)
  const blockAliases = readBlockAliases(blocks)
  const examples = readExamples(PKG_ROOT, subpathSet)
  for (const [subpath, list] of Object.entries(examples)) {
    if (imports[subpath]) imports[subpath].examples = list
  }

  const tokens = buildTokens()
  const users = animationUsers(imports, blocks)
  for (const [name, guide] of Object.entries(tokens.animationGuide)) {
    guide.usedBy = users[name] ?? { components: [], blocks: [] }
  }

  return cleanProse({
    package: PKG_NAME,
    azionUiVersion: pkg.version,
    deniedPrefixes: [`${PKG_NAME}/src/`],
    tokenRules: TOKEN_RULES,
    tokens,
    vocabulary: vocabularySnapshot(),
    surfaces: SURFACES,
    channels: CHANNELS,
    aliases: buildAliases(subpaths),
    renamed: buildRenamed(subpaths, retiredNames(v6Migration)),
    removed: removedNames(subpaths, v6Migration),
    imports,
    assets: buildAssets(imports),
    blocks,
    blockAliases
  })
}

const RECOGNITION_NAMES_FILE = 'src/assets/logos/recognitions/names.ts'

const ASSET_KINDS = {
  illustrations: {
    title: 'Illustrations',
    deprecated: true,
    summary:
      'Deprecated: the product illustration scenes, drawn into the page as inline SVG and repainted from the theme. Do not add new ones or put them on new pages: show a screen with a product visual (`ConsoleMockup`) and a concept with a diagram (`Diagram`). The names still render so existing page data keeps working, and each moves to a product visual as one is built (`replacedBy`). Pass the name to `Illustration` (`name`) or to a section that shows one (`illustration`).',
    markers: [
      'assets/illustrations/registry.ts',
      'components/content/illustration/illustration.vue'
    ],
    registry: 'src/assets/illustrations/registry.ts',
    unknown: 'An unknown name renders a "PLACE DESIGN ASSET" placeholder and warns in the console.'
  },
  diagrams: {
    title: 'Diagrams',
    summary:
      'The registered product architecture diagrams. Pass the name to `Diagram` (`name`) or to a section that shows one; the label is the diagram\u2019s accessible description.',
    markers: ['assets/diagrams/registry.ts', 'components/marketing/diagram/diagram.vue'],
    registry: 'src/assets/diagrams/registry.ts',
    unknown: 'An unknown name draws nothing.'
  },
  brandMarks: {
    title: 'Brand marks',
    summary:
      'Client, analyst, partner and framework marks drawn as theme-aware SVG. Pass the name where a component asks for a mark (`Marquee` `marks`, `QuoteTabs` `mark`, `ClientQuotesSection` `mark`); the label is the accessible name. A `recognition` entry is an analyst firm, a review site or one of its badges: its logo files are for the Azion team (`@aziontech/ui/assets/recognition-registry`); a `wordmark` recognition (the G2 Leader and High Performer badges) renders as its label in plain text until its badge file ships. A `client` entry is an Azion client and a `partner` entry an Azion partner: their logo files are for the Azion team. The docs site shows every non-framework mark, the client, investor and partner logo files and the recognitions on one team page, Marketing › Logos.',
    markers: ['assets/logos/marks/registry.ts'],
    registry: 'src/assets/logos/marks/registry.ts',
    unknown:
      'An unknown name is not drawn as a mark: `Marquee` prints it as a typographic wordmark, the quote components show no mark.'
  },
  productVisuals: {
    title: 'Product visuals',
    summary:
      'The official product visuals: small, animated mocks of an Azion Console screen or fragment, built from real Azion UI components and sample data, that a marketing band or a feature card shows next to its claim. Pass the name to `ConsoleMockup` (`name`) or to a section that shows one (`widget` on a `FeatureWidgetsSection` item). A `screen` is a full console page; a `fragment` is the one part of a screen a sentence talks about.',
    markers: [
      'components/content/console-mockup/registry.ts',
      'components/content/console-mockup/console-mockup.vue'
    ],
    registry: 'src/components/content/console-mockup/registry.ts',
    unknown: 'An unknown name renders nothing and warns in the console.'
  },
  scenes: {
    title: 'Scenes',
    summary:
      'The large, choreographed product compositions: a whole console page, a trace or the runtime hero, playing a scripted sequence of moves. Each scene is its own component under `@aziontech/ui/assets/<name>`; a site section names it in its scene slot or in page data (`component`).',
    markers: ['assets/scene-registry.ts'],
    unknown: 'An unknown scene name in page data draws nothing.'
  },
  backdrops: {
    title: 'Backdrops',
    summary:
      'The ambient layers that sit behind content: the `Texture` patterns, the dotted world map (`NetworkMap`) and the globe. A backdrop sits behind words only, never behind a chart, a diagram or a stat. Use them through `Backdrop` (`kind`), `Texture` (`variant`) or `NetworkMap`.',
    markers: [
      'components/content/texture/texture.vue',
      'components/content/network-map/network-map.vue',
      'components/marketing/backdrop/backdrop.vue'
    ],
    unknown: 'An unknown variant falls back to the component default.'
  },
  icons: {
    title: 'Icons',
    summary:
      'Every icon class of `@aziontech/icons`, grouped as Azion (products, product features, platform, solutions, services), Interface (arrows, actions, status, files, media, communication, commerce, people, devices, data, layout, objects, git) and External (frameworks, AI models, developer tools, languages, online services). A monochrome icon is `az az-<name>`, coloured by the text colour; a colour logo is `az-color az-<name>`. Pick an icon by what it stands for: a product icon names only that product. Import `@aziontech/icons` once at the app entry (the font); the colour logos come with the Azion UI stylesheet, compiled only for the classes written whole in your sources. An `icon` prop takes the class string.',
    unknown: 'An unknown class renders nothing.'
  }
}

const VISUAL_CATEGORIES = [
  { id: 'workloads', title: 'Workloads', products: ['workloads'] },
  {
    id: 'applications',
    title: 'Applications',
    products: ['applications', 'application-accelerator', 'image-processor', 'load-balancer']
  },
  { id: 'functions', title: 'Functions', products: ['functions'] },
  {
    id: 'firewall',
    title: 'Firewall and WAF',
    products: [
      'firewall',
      'web-application-firewall',
      'ddos-protection',
      'bot-manager',
      'network-shield'
    ]
  },
  { id: 'metrics', title: 'Metrics', products: ['real-time-metrics'] },
  { id: 'events', title: 'Events', products: ['real-time-events', 'data-stream'] },
  { id: 'storage', title: 'Storage', products: ['object-storage', 'sql-database', 'kv-store'] },
  { id: 'dns', title: 'Edge DNS', products: ['edge-dns'] },
  { id: 'ai', title: 'AI Inference', products: ['ai-inference'] },
  { id: 'platform', title: 'Platform', products: ['cli', 'platform'] }
]

const ILLUSTRATION_REPLACEMENTS = {
  'improve-application-performance-and-reliability': 'real-time-metrics-performance-score',
  'real-time-metrics-error-rate': 'real-time-metrics-error-rate',
  'real-time-metrics-status-codes': 'real-time-metrics-status-codes'
}

const VISUAL_PRODUCTS = [
  'ai-inference',
  'application-accelerator',
  'applications',
  'application',
  'bot-manager',
  'cli-terminal',
  'data-stream',
  'ddos',
  'edge-dns',
  'firewall',
  'functions',
  'function',
  'image-processor',
  'kv-store',
  'load-balancer',
  'network-shield',
  'object-storage',
  'real-time-events',
  'real-time-metrics',
  'sql-database',
  'waf',
  'workloads',
  'workload'
]

const VISUAL_PRODUCT_NAMES = {
  application: 'applications',
  function: 'functions',
  workload: 'workloads',
  'cli-terminal': 'cli',
  waf: 'web-application-firewall',
  ddos: 'ddos-protection'
}

function visualItem(name, type) {
  const prefix = VISUAL_PRODUCTS.find((p) => name === p || name.startsWith(`${p}-`))
  const product = prefix ? (VISUAL_PRODUCT_NAMES[prefix] ?? prefix) : 'platform'
  const category = VISUAL_CATEGORIES.find((c) => c.products.includes(product))?.id ?? 'platform'
  return { name, type, product, category }
}

const SCENE_ITEMS = [
  {
    name: 'console-application-scene',
    label:
      'The console Application page for a chosen tab: plays the page, then opens the create drawer on list tabs or raises the save bar on form tabs',
    component: 'ConsoleApplicationScene'
  },
  {
    name: 'console-trace-scene',
    label: 'A request trace: the flow diagram, the run trace and its logs, revealed step by step',
    component: 'ConsoleTraceScene'
  },
  {
    name: 'runtime-api-scene',
    label: 'The Functions hero: the runtime API cloud drawn on scroll',
    component: 'FunctionsHeroCanvas'
  },
  {
    name: 'brand-globe-scene',
    label: 'The brand globe with the network points, for a hero or a closing band',
    component: 'BrandGlobeScene'
  }
]

const BACKDROP_ITEMS = [
  {
    name: 'texture-dots',
    label: 'Sparse or dense dots behind a hero, a call to action or a newsletter band',
    component: 'Texture',
    variant: 'dots'
  },
  {
    name: 'texture-grid',
    label: 'A fine grid behind content',
    component: 'Texture',
    variant: 'grid'
  },
  { name: 'texture-lines', label: 'Fine parallel lines', component: 'Texture', variant: 'lines' },
  {
    name: 'texture-dither',
    label: 'A dithered field that fades out',
    component: 'Texture',
    variant: 'dither'
  },
  {
    name: 'texture-pixelate',
    label: 'A pixelated field that fades out',
    component: 'Texture',
    variant: 'pixelate'
  },
  {
    name: 'network-map',
    label: 'The dotted world map with the Azion network, full-bleed and decorative',
    component: 'NetworkMap'
  },
  {
    name: 'network-globe',
    label: 'The dotted globe with the Azion network, turning into place once',
    component: 'NetworkMap',
    projection: 'globe'
  }
]

function objectKeys(file, variable) {
  const src = readFileSync(resolve(PKG_ROOT, file), 'utf-8')
  const start = src.search(new RegExp(`^(?:export )?const ${variable}\\b[^=]*= \\{`, 'm'))
  if (start === -1) throw new Error(`${file}: no "const ${variable}" object`)
  const body = src.slice(src.indexOf('{', start) + 1, src.indexOf('\n}', start))
  const entries = []
  for (const m of body.matchAll(/^\s*'?([a-z0-9-]+)'?:\s*(?:'([^']*)')?/gm)) {
    entries.push({ name: m[1], value: m[2] ?? null })
  }
  return entries
}

function quoted(src, key, from = 0) {
  const m = src
    .slice(from)
    .match(new RegExp(`\\b${key}:\\s*(["'\`])((?:\\\\.|(?!\\1)[\\s\\S])*)\\1`))
  return m ? m[2].replace(/\\'/g, "'").replace(/\s+/g, ' ').trim() : null
}

function sourceFiles(dir, out = []) {
  if (!existsSync(dir)) return out
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name)
    if (e.isDirectory()) sourceFiles(p, out)
    else if (/\.(vue|ts|js)$/.test(e.name) && !/\.test\.|\.d\.ts$/.test(e.name)) out.push(p)
  }
  return out
}

function animationNames(file) {
  return new Set(
    [...expandThemeUtilities(readFileSync(file, 'utf-8')).matchAll(/\banimate-([a-z0-9-]+)/g)].map(
      (m) => m[1]
    )
  )
}

export function animationUsers(imports, blocks) {
  const owners = Object.entries(imports)
    .filter(([, e]) => ['component', 'root', 'subcomponent', 'asset'].includes(e.kind))
    .filter(([, e]) => e.target?.startsWith('./src/'))
    .map(([sub, e]) => [sub, dirname(resolve(PKG_ROOT, e.target)) + '/'])
    .sort((a, b) => b[1].length - a[1].length)
  const display = (sub) => {
    const entry = imports[sub]
    const top = entry.parent || (entry.kind === 'root' ? entry.rootOf : null) || sub
    return top
      .split('/')
      .pop()
      .replace(/(^|-)([a-z0-9])/g, (_, __, c) => c.toUpperCase())
  }
  const users = {}
  const add = (name, kind, label) => {
    const entry = (users[name] ||= { components: new Set(), blocks: new Set() })
    entry[kind].add(label)
  }
  for (const file of sourceFiles(SRC)) {
    const names = animationNames(file)
    if (!names.size) continue
    const owner = owners.find(([, dir]) => file.startsWith(dir))
    if (!owner) continue
    for (const name of names) add(name, 'components', display(owner[0]))
  }
  for (const [id, block] of Object.entries(blocks)) {
    const dir = dirname(resolve(PKG_ROOT, block.source))
    for (const file of sourceFiles(dir)) {
      for (const name of animationNames(file)) add(name, 'blocks', id)
    }
  }
  return Object.fromEntries(
    Object.entries(users).map(([name, { components, blocks: ids }]) => [
      name,
      { components: [...components].sort(), blocks: [...ids].sort() }
    ])
  )
}

function canvasOf(name) {
  const { width, height } = illustrationFrame(name)
  return `${Math.round(width)}x${Math.round(height)}`
}

function importGraph() {
  const graph = new Map()
  const walk = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name)
      if (e.isDirectory()) walk(p)
      else if (/\.(vue|ts|js)$/.test(e.name) && !/\.test\.|\.d\.ts$/.test(e.name)) {
        const src = readFileSync(p, 'utf-8')
        const deps = []
        for (const m of src.matchAll(/(?:from\s+|import\(\s*)['"](\.{1,2}\/[^'"]+)['"]/g)) {
          const base = resolve(dirname(p), m[1])
          const hit = ['', '.ts', '.js', '.vue', '/index.ts', '/index.js'].find((ext) =>
            existsSync(base + ext)
          )
          if (hit != null) deps.push(base + hit)
        }
        graph.set(p, deps)
      }
    }
  }
  walk(SRC)
  return graph
}

function reaches(graph, from, markers) {
  const seen = new Set()
  const stack = [from]
  while (stack.length) {
    const file = stack.pop()
    if (seen.has(file)) continue
    seen.add(file)
    if (markers.has(file)) return true
    for (const dep of graph.get(file) || []) stack.push(dep)
  }
  return false
}

function iconItems() {
  return loadManifest().icons.map((entry) => ({
    name: `az-${entry.name}`,
    class: classOf(entry),
    set: entry.set === 'color' ? 'color' : 'azionicons',
    group: entry.group,
    category: entry.category,
    label: entry.means,
    ...(entry.product ? { product: entry.product } : {}),
    keywords: entryKeywords(entry)
  }))
}

export function buildAssets(imports) {
  const items = {
    illustrations: (() => {
      const labels = new Map(
        objectKeys('src/assets/illustrations/labels.ts', 'illustrationLabels').map((e) => [
          e.name,
          e.value
        ])
      )
      return objectKeys(ASSET_KINDS.illustrations.registry, 'illustrationAssets').map(
        ({ name }) => ({
          name,
          canvas: canvasOf(name),
          ...(labels.get(name) ? { label: labels.get(name) } : {}),
          deprecated: true,
          ...(ILLUSTRATION_REPLACEMENTS[name]
            ? { replacedBy: ILLUSTRATION_REPLACEMENTS[name] }
            : {})
        })
      )
    })().sort((a, b) => a.name.localeCompare(b.name)),
    diagrams: objectKeys(ASSET_KINDS.diagrams.registry, 'diagrams')
      .map(({ name }) => ({
        name,
        label: quoted(
          readFileSync(resolve(SRC, 'assets/diagrams', `${name}.ts`), 'utf-8'),
          'ariaLabel'
        )
      }))
      .sort((a, b) => a.name.localeCompare(b.name)),
    brandMarks: (() => {
      const labels = new Map(
        objectKeys(ASSET_KINDS.brandMarks.registry, 'brandMarkLabels').map((e) => [e.name, e.value])
      )
      const clients = new Set(
        readdirSync(resolve(SRC, 'assets/logos/clients')).map((file) =>
          file.replace(/-(extended|symbol)-.*$/, '')
        )
      )
      const client = (name) => (clients.has(name) ? { client: true } : {})
      const partners = new Set(
        readdirSync(resolve(SRC, 'assets/logos/partners')).map((file) =>
          file.replace(/-(extended|symbol)-.*$/, '')
        )
      )
      const partner = (name) => (partners.has(name) ? { partner: true } : {})
      const recognitions = new Map(
        objectKeys(RECOGNITION_NAMES_FILE, 'RECOGNITION_NAMES').map((e) => [e.name, e.value])
      )
      const recognition = (name) => (recognitions.has(name) ? { recognition: true } : {})
      const drawn = objectKeys(ASSET_KINDS.brandMarks.registry, 'brandMarks').map(
        ({ name }) => name
      )
      return [
        ...drawn.map((name) => ({
          name,
          label: labels.get(name) ?? name,
          ...client(name),
          ...partner(name),
          ...recognition(name)
        })),
        ...[...recognitions]
          .filter(([name]) => !drawn.includes(name))
          .map(([name, label]) => ({
            name,
            label: label ?? name,
            wordmark: true,
            recognition: true
          }))
      ].sort((a, b) => a.name.localeCompare(b.name))
    })(),
    productVisuals: [
      ...objectKeys(ASSET_KINDS.productVisuals.registry, 'consoleMockupScreens').map(({ name }) =>
        visualItem(name, 'screen')
      ),
      ...objectKeys(ASSET_KINDS.productVisuals.registry, 'consoleMockupFragments').map(({ name }) =>
        visualItem(name, 'fragment')
      )
    ].sort((a, b) => a.name.localeCompare(b.name)),
    scenes: SCENE_ITEMS,
    backdrops: BACKDROP_ITEMS,
    icons: iconItems()
  }
  const graph = importGraph()
  const componentFiles = Object.entries(imports)
    .filter(([, e]) => e.kind === 'component' && e.target?.startsWith('./src/components/'))
    .map(([sub, e]) => [sub, resolve(PKG_ROOT, e.target)])
  const assets = {}
  for (const [kind, meta] of Object.entries(ASSET_KINDS)) {
    const { markers, registry, ...rest } = meta
    let usedBy
    if (markers) {
      const set = new Set(markers.map((m) => resolve(SRC, m)))
      usedBy = componentFiles.filter(([, file]) => reaches(graph, file, set)).map(([sub]) => sub)
    } else {
      usedBy = Object.entries(imports)
        .filter(([, e]) => e.kind === 'component' && (e.props || []).some(isIconProp))
        .map(([sub]) => sub)
    }
    assets[kind] = {
      ...rest,
      ...(registry ? { registry } : {}),
      ...(kind === 'productVisuals'
        ? { categories: VISUAL_CATEGORIES.map(({ id, title }) => ({ id, title })) }
        : {}),
      usedBy: usedBy.sort(),
      count: items[kind].length,
      items: items[kind]
    }
  }
  return assets
}

export function isIconProp(prop) {
  return /^(icon|[a-z]+Icon)$/.test(prop.name) && /string/.test(prop.type)
}

function readBlockAliases(blocks) {
  const aliases = existsSync(V6_BLOCKS) ? JSON.parse(readFileSync(V6_BLOCKS, 'utf-8')) : {}
  const broken = []
  for (const [from, to] of Object.entries(aliases)) {
    const [id, variant] = to.split('#')
    const p = blocks[id]
    if (blocks[from.split('#')[0]]) broken.push(`${from}: old id still names a block`)
    else if (!p) broken.push(`${from} -> ${to}: no block "${id}"`)
    else if (
      variant &&
      !sameVariant(variant, p.primary) &&
      !p.variants.some((v) => sameVariant(v.name, variant))
    )
      broken.push(`${from} -> ${to}: block "${id}" has no variant "${variant}"`)
  }
  if (broken.length) throw new Error(`src/cli/migrations/v6-blocks.json:\n  ${broken.join('\n  ')}`)
  return Object.fromEntries(Object.entries(aliases).sort(([a], [b]) => a.localeCompare(b)))
}

function buildTokens() {
  const cssVarSet = new Set()
  for (const globals of THEME_GLOBALS_CANDIDATES.filter((p) => existsSync(p))) {
    const css = readFileSync(globals, 'utf-8')
    for (const m of css.matchAll(/^\s*(--[a-z0-9-]+)\s*:/gim)) cssVarSet.add(m[1])
  }
  const cssVars = [...cssVarSet].sort()

  const typoSet = new Set()
  if (existsSync(THEME_TEXTS)) {
    const src = readFileSync(THEME_TEXTS, 'utf-8')
    for (const m of src.matchAll(/['"](text-[a-z0-9-]+)['"]/g)) typoSet.add(m[1])
  }
  const typography = [...typoSet].sort()

  const grouped = {}
  for (const v of cssVars) {
    const name = v.slice(2)
    const seg = name.includes('-') ? name.slice(0, name.indexOf('-')) : name
    ;(grouped[seg] ||= []).push(v)
  }
  const groups = {}
  for (const k of Object.keys(grouped).sort()) groups[k] = grouped[k]

  const animSet = new Set()
  for (const v of cssVars) {
    const m = /^--animate-([a-z0-9-]+)$/.exec(v)
    if (m) animSet.add(m[1])
  }
  const animations = [...animSet].sort()

  const animationGuide = {}
  for (const name of animations) {
    animationGuide[name] = {
      value: themeAnimate[name] ?? null,
      useWhen: themeAnimateUseWhen[name] ?? null
    }
  }

  const tokenExport = buildTokenExport()
  const values = {}
  for (const { name, ...entry } of tokenExport.tokens) values[name] = entry

  return {
    cssVars,
    typography,
    groups,
    animations,
    animationGuide,
    themes: tokenExport.themes,
    values
  }
}

export function splitCatalog(full) {
  const files = {}
  const blocks = {}
  for (const [id, p] of Object.entries(full.blocks)) {
    const file = `catalog/blocks/${id}.json`
    const part = {}
    const meta = {}
    for (const [k, v] of Object.entries(p)) {
      if (BLOCK_HEAVY_KEYS.includes(k)) part[k] = v
      else meta[k] = v
    }
    if (part.sfc !== undefined) {
      delete part.sfc
      part.sfcFile = p.source
    }
    if (part.guidelines !== undefined) {
      delete part.guidelines
      part.guidelinesFile = `blocks/${id}/${GUIDELINE_FILE}`
    }
    if (part.files !== undefined) {
      part.fileSources = Object.keys(part.files)
      delete part.files
    }
    part.variants = (p.variants || []).map(({ sfc, ...v }) => v)
    meta.variants = (p.variants || []).map(({ name, products, aliases }) => ({
      name,
      ...(products ? { products } : {}),
      ...(aliases ? { aliases } : {})
    }))
    meta.file = file
    blocks[id] = meta
    files[file] = part
  }
  const assets = {}
  for (const [kind, { items, ...meta }] of Object.entries(full.assets || {})) {
    const file = `${ASSET_PART_DIR}/${kebab(kind)}.json`
    files[file] = { items }
    assets[kind] = { ...meta, file }
  }
  const imports = {}
  const docsFiles = new Map()
  const byOwnName = Object.keys(full.imports).sort(
    (a, b) => Number(a.endsWith('-root')) - Number(b.endsWith('-root'))
  )
  for (const subpath of byOwnName) {
    const prose = {}
    for (const [k, v] of Object.entries(full.imports[subpath])) {
      if (COMPONENT_PROSE_KEYS.includes(k) || COMPONENT_API_KEYS.includes(k)) prose[k] = v
    }
    if (!Object.keys(prose).length) continue
    const text = serialize(prose)
    if (!docsFiles.has(text)) {
      const file = `catalog/components/${subpath}.json`
      docsFiles.set(text, file)
      files[file] = prose
    }
    docsFiles.set(subpath, docsFiles.get(text))
  }
  for (const [subpath, e] of Object.entries(full.imports)) {
    const meta = {}
    for (const [k, v] of Object.entries(e)) {
      if (k === 'examples') continue
      if (!COMPONENT_PROSE_KEYS.includes(k) && !COMPONENT_API_KEYS.includes(k)) meta[k] = v
    }
    if (e.examples) {
      const file = `catalog/examples/${subpath}.json`
      meta.examplesFile = file
      files[file] = { examples: e.examples.map(({ sfc, ...x }) => x) }
    }
    if (docsFiles.has(subpath)) meta.docsFile = docsFiles.get(subpath)
    imports[subpath] = meta
  }
  const { values, ...tokenMeta } = full.tokens || {}
  const tokens = values ? { ...tokenMeta, valuesFile: TOKEN_VALUES_FILE } : full.tokens
  if (values) files[TOKEN_VALUES_FILE] = { values }
  return { catalog: { ...full, tokens, imports, assets, blocks }, files }
}

const isScalar = (value) => value === null || typeof value !== 'object'
const FLAT_OBJECT_WIDTH = 100
const COMPACT_FILES = new Set([DEMOS_FILE])

const isShortFlatObject = (value) =>
  !Array.isArray(value) &&
  Object.values(value).every(isScalar) &&
  JSON.stringify(value).length <= FLAT_OBJECT_WIDTH

function layout(value, indent, compact) {
  if (isScalar(value)) return JSON.stringify(value)
  const inner = `${indent} `
  if (Array.isArray(value)) {
    if (!value.length || value.every(isScalar)) return JSON.stringify(value)
    return `[\n${value.map((item) => inner + layout(item, inner, compact)).join(',\n')}\n${indent}]`
  }
  if (compact && indent && isShortFlatObject(value)) return JSON.stringify(value)
  const entries = Object.entries(value)
  if (!entries.length) return '{}'
  const lines = entries.map(
    ([key, item]) => `${inner}${JSON.stringify(key)}: ${layout(item, inner, compact)}`
  )
  return `{\n${lines.join(',\n')}\n${indent}}`
}

const serialize = (value, file = '') =>
  layout(JSON.parse(JSON.stringify(value)), '', COMPACT_FILES.has(file)) + '\n'

function listParts(dir, out = []) {
  if (!existsSync(dir)) return out
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name)
    if (e.isDirectory()) listParts(p, out)
    else out.push(relative(PKG_ROOT, p).split('\\').join('/'))
  }
  return out
}

function checkParts(catalog, files) {
  const drift = []
  const expected = { 'catalog.json': serialize(catalog) }
  for (const [file, part] of Object.entries(files)) expected[file] = serialize(part, file)
  for (const [file, text] of Object.entries(expected)) {
    const abs = resolve(PKG_ROOT, file)
    if (!existsSync(abs)) drift.push(`missing ${file}`)
    else if (readFileSync(abs, 'utf-8') !== text) drift.push(`stale ${file}`)
  }
  for (const file of listParts(PARTS_DIR)) if (!(file in expected)) drift.push(`extra ${file}`)
  return drift
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const full = await build()
  const missingDocs = missingComponentDocs(full.imports)
  if (missingDocs.length) {
    process.stderr.write(
      `✖ ${missingDocs.length} exported component(s) without agent docs in .specs/<name>.md:\n  ${missingDocs.join('\n  ')}\n` +
        'Every exported component needs ## Purpose, ## When to use and ## When NOT to use in its spec.\n'
    )
    process.exit(1)
  }
  const { catalog, files } = splitCatalog(full)
  const generative = buildGenerativeCatalog()
  if (generative.problems.length) {
    process.stderr.write(
      `✖ ${generative.problems.length} problem(s) in the chat channel (scripts/lib/content-channels.mjs CHAT_COMPONENTS):\n  ${generative.problems.join('\n  ')}\n`
    )
    process.exit(1)
  }
  files[GENERATIVE_FILE] = generative.catalog
  files[DEMOS_FILE] = buildDemosIndex()
  files[WHATS_NEW_FILE] = buildWhatsNew()
  const view = catalogView(catalog, (file) => JSON.parse(serialize(files[file], file)))
  const undocumented = undocumentedExports(view, buildLlms(view))
  if (undocumented.length) {
    process.stderr.write(
      `✖ ${undocumented.length} public export(s) missing from llms/components/:\n  ${undocumented.join('\n  ')}\n` +
        'Every component export needs its own page, and every sub-component and -root export must be listed on its compound page.\n'
    )
    process.exit(1)
  }
  const stale = formatStaleReferences(
    staleReferences(full, {
      retired: retiredReferenceNames(
        JSON.parse(readFileSync(V6_MIGRATION, 'utf-8')),
        existsSync(V6_BLOCKS) ? JSON.parse(readFileSync(V6_BLOCKS, 'utf-8')) : {}
      )
    })
  )
  if (stale.length) {
    process.stderr.write(
      `${process.argv.includes('--check') ? '✖' : '⚠'} ${stale.length} stale reference(s) in spec Purpose / When to use / When NOT to use / Related:\n  ${stale.join('\n  ')}\n` +
        'Name an export, a catalog alias or a block id; fix the text in .specs/<name>.md.\n'
    )
    if (process.argv.includes('--check')) process.exit(1)
  }
  if (process.argv.includes('--check')) {
    const drift = checkParts(catalog, files)
    if (drift.length) {
      process.stderr.write(
        `✖ catalog out of sync (${drift.length}):\n  ${drift.slice(0, 20).join('\n  ')}\nRun: pnpm --filter @aziontech/ui build:catalog\n`
      )
      process.exit(1)
    }
    process.stdout.write(`✓ catalog.json and ${Object.keys(files).length} catalog/ files in sync\n`)
    process.exit(0)
  }
  rmSync(PARTS_DIR, { recursive: true, force: true })
  for (const [file, part] of Object.entries(files)) {
    const abs = resolve(PKG_ROOT, file)
    mkdirSync(dirname(abs), { recursive: true })
    writeFileSync(abs, serialize(part, file), 'utf-8')
  }
  writeFileSync(OUT_PATH, serialize(catalog), 'utf-8')
  const llms = writeLlms()
  const componentCount = Object.values(catalog.imports).filter((e) => e.kind === 'component').length
  process.stdout.write(
    `catalog.json written: ${Object.keys(catalog.imports).length} exports (${componentCount} components), ${Object.keys(catalog.blocks).length} blocks @ ${catalog.azionUiVersion}; ${Object.keys(files).length} files in catalog/\n${llmsSummary(llms)}\n`
  )
}
