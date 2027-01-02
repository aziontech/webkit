import { existsSync, statSync } from 'node:fs'
import { basename, extname, join, posix, resolve, sep } from 'node:path'

import { packageDir } from '../package-dir.js'
import { PACKAGE_NAME } from '../source.js'
import { read } from './manifest.js'
import { extraFile, longExtraFile, variantFile } from './targets.js'

const AZION_UI_SUBPATH = /['"`]@aziontech\/ui\/([^'"`\s]+)['"`]/g

const BARE_IMPORT = /(?:\bfrom\s+|\bimport\s*\(\s*|^\s*import\s+)['"]([^./'"][^'"]*)['"]/gm

const LOCAL_SPECIFIER = /(\bfrom\s+|\bimport\s*\(\s*)(['"])(\.{1,2}\/[^'"]+)\2/g

const RESOLVE_SUFFIXES = ['', '.ts', '.vue', '.js', '/index.ts']

const isFile = (p) => existsSync(p) && statSync(p).isFile()

const pascal = (s) => s.replace(/(^|-)([a-z0-9])/g, (_, __, c) => c.toUpperCase())

function packageInstalled(projectDir, spec) {
  const parts = spec.split('/')
  const name = spec.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0]
  return { name, ok: packageDir(projectDir, name) !== null }
}

export function checkImports(projectDir, ui, sources) {
  const azionUiSubpaths = new Set()
  const foreign = new Set()
  for (const src of sources) {
    for (const m of src.matchAll(AZION_UI_SUBPATH)) azionUiSubpaths.add(m[1])
    for (const m of src.matchAll(BARE_IMPORT)) {
      if (m[1] !== PACKAGE_NAME && !m[1].startsWith(`${PACKAGE_NAME}/`)) foreign.add(m[1])
    }
  }
  const azionUiImports = [...azionUiSubpaths].sort().map((sub) => ({
    spec: `${PACKAGE_NAME}/${sub}`,
    ok: ui.exports.has(sub)
  }))
  const packages = new Map()
  for (const spec of foreign) {
    const hit = packageInstalled(projectDir, spec)
    if (!packages.has(hit.name)) packages.set(hit.name, hit)
  }
  return {
    ui: azionUiImports,
    missing: azionUiImports.filter((i) => !i.ok).map((i) => i.spec),
    packages: [...packages.values()].sort((a, b) => a.name.localeCompare(b.name))
  }
}

const IMPORT_START = /^\s*import\s/
const IMPORT_FROM = /\bfrom\s+(['"])([^'"]+)\1;?\s*$/

const importCollator = new Intl.Collator('en', { sensitivity: 'base', numeric: true })

const swapPunctuation = { '.': '_', '/': '-', _: '.', '-': '/' }

const sortKey = (source) =>
  source
    .replace(/^[./]*\.$/, '$&/')
    .replace(/^[./]*\/$/, '$&,')
    .replace(/[./_-]/g, (char) => swapPunctuation[char])

const compareSource = (a, b) => importCollator.compare(a, b) || (a < b ? -1 : a > b ? 1 : 0)

function importStatements(lines, start) {
  const statements = []
  let i = start
  while (i < lines.length && IMPORT_START.test(lines[i])) {
    let end = i
    while (end < lines.length && !IMPORT_FROM.test(lines[end])) end += 1
    if (end === lines.length) break
    statements.push({ lines: lines.slice(i, end + 1), source: lines[end].match(IMPORT_FROM)[2] })
    i = end + 1
  }
  return { statements, next: i }
}

function sortRelativeImports(content) {
  const lines = content.split('\n')
  const out = []
  let i = 0
  while (i < lines.length) {
    if (!IMPORT_START.test(lines[i])) {
      out.push(lines[i])
      i += 1
      continue
    }
    const { statements, next } = importStatements(lines, i)
    if (!statements.length) {
      out.push(lines[i])
      i += 1
      continue
    }
    const relative = statements.every((s) => s.source.startsWith('.'))
    const ordered = relative
      ? statements
          .map((s, index) => ({ ...s, index }))
          .sort(
            (a, b) =>
              compareSource(sortKey(a.source), sortKey(b.source)) ||
              compareSource(a.source, b.source) ||
              a.index - b.index
          )
      : statements
    for (const s of ordered) out.push(...s.lines)
    i = next
  }
  return out.join('\n')
}

export function rewriteImports(content, imports) {
  if (!imports || !Object.keys(imports).length) return content
  return sortRelativeImports(
    String(content).replace(LOCAL_SPECIFIER, (match, lead, quote, spec) =>
      Object.hasOwn(imports, spec) ? `${lead}${quote}${imports[spec]}${quote}` : match
    )
  )
}

export function localImports(content, fromFile, targets, toPath) {
  const out = {}
  for (const m of String(content).matchAll(LOCAL_SPECIFIER)) {
    const spec = m[3]
    const resolved = posix.normalize(posix.join(posix.dirname(fromFile), spec))
    const suffix = RESOLVE_SUFFIXES.find((s) => targets[resolved + s])
    if (suffix === undefined) continue
    const target = targets[resolved + suffix]
    let next = posix.relative(posix.dirname(toPath), target)
    if (!spec.endsWith(extname(target))) next = next.slice(0, next.length - extname(next).length)
    if (!next.startsWith('.')) next = `./${next}`
    if (next !== spec) out[spec] = next
  }
  return out
}

function insideBlocks(blockDir, file) {
  const root = resolve(blockDir, '..', '..')
  const target = resolve(blockDir, file)
  return target.startsWith(`${root}${sep}`)
}

function blockImports(content, fromFile, blockDir) {
  const out = new Set()
  for (const m of String(content).matchAll(LOCAL_SPECIFIER)) {
    const resolved = posix.normalize(
      posix.join(posix.dirname(fromFile), m[3].replace(/[?#].*$/, ''))
    )
    if (!insideBlocks(blockDir, resolved)) continue
    const suffix = RESOLVE_SUFFIXES.find((s) => isFile(join(blockDir, resolved + s)))
    if (suffix !== undefined) out.add(resolved + suffix)
  }
  return [...out]
}

export function importedPaths(content, fromPath, known) {
  const out = new Set()
  for (const m of String(content).matchAll(LOCAL_SPECIFIER)) {
    const target = posix.normalize(posix.join(posix.dirname(fromPath), m[3].replace(/[?#].*$/, '')))
    const suffix = RESOLVE_SUFFIXES.find((s) => known.has(target + s))
    if (suffix !== undefined) out.add(target + suffix)
  }
  return [...out]
}

export function reachableFiles(blockDir, roots) {
  const seen = new Set(roots.map((file) => posix.normalize(file)))
  const queue = [...seen]
  for (let i = 0; i < queue.length; i += 1) {
    for (const file of blockImports(read(join(blockDir, queue[i])) ?? '', queue[i], blockDir)) {
      if (seen.has(file)) continue
      seen.add(file)
      queue.push(file)
    }
  }
  return seen
}

export function dependencyPiece(file, block, paths, taken) {
  const declared = (block.meta.variants || []).find((v) => posix.normalize(v.file) === file)
  const sibling =
    declared ||
    (file.startsWith('variants/') && file.endsWith('.vue')
      ? { name: pascal(basename(file, '.vue')), file }
      : null)
  const named = file.replace(/^(\.\.\/)+/, '')
  const short = paths.at(sibling ? variantFile(paths.stem, sibling) : extraFile(paths.stem, named))
  const long = paths.at(longExtraFile(paths.stem, named))
  const clash = taken.has(short) || (!sibling && Boolean(paths.reserved?.has(short)))
  return { path: clash ? long : short, file, variant: declared ? declared.name : 'Data' }
}

export function dependencyPieces(block, paths, targets, place = (_file, path) => path) {
  const taken = new Set(Object.values(targets))
  const queue = Object.keys(targets)
  const found = []
  for (let i = 0; i < queue.length; i += 1) {
    const content = read(join(block.dir, queue[i])) ?? ''
    for (const file of blockImports(content, queue[i], block.dir)) {
      if (targets[file]) continue
      const own = dependencyPiece(file, block, paths, taken)
      const piece = { ...own, path: place(file, own.path, taken), ownPath: own.path }
      targets[file] = piece.path
      taken.add(piece.path)
      queue.push(file)
      found.push(piece)
    }
  }
  return found
}
