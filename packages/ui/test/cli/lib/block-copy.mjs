import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { basename, join, posix } from 'node:path'

import { checksum } from '../../../src/cli/blocks.js'
import { rewriteImports } from '../../../src/cli/blocks/imports.js'
import { PKG_ROOT } from './cli-project.mjs'

const BLOCKS = join(PKG_ROOT, 'blocks')
const RELATIVE = /(?:\bfrom\s+|\bimport\s*\(\s*)['"](\.{1,2}\/[^'"]+)['"]/g
const SUFFIXES = ['', '.ts', '.vue', '.js', '/index.ts']

const isFile = (path) => existsSync(path) && statSync(path).isFile()
const pascal = (s) => s.replace(/(^|-)([a-z0-9])/g, (_, __, c) => c.toUpperCase())

export const blockDir = (id) => join(BLOCKS, id)
export const blockMeta = (id) => JSON.parse(readFileSync(join(blockDir(id), 'block.json'), 'utf8'))
export const shipped = (id, file) => readFileSync(join(blockDir(id), file), 'utf8')

export function variantOf(id, name) {
  const variant = (blockMeta(id).variants || []).find((v) => v.name === name)
  assert.ok(variant, `${id} has no variant ${name}`)
  return variant
}

export function localImports(id, file) {
  const out = []
  for (const m of shipped(id, file).matchAll(RELATIVE)) {
    const spec = m[1]
    const joined = posix.normalize(posix.join(posix.dirname(file), spec.replace(/[?#].*$/, '')))
    if (!posix.join('blocks', id, joined).startsWith('blocks/')) continue
    const suffix = SUFFIXES.find((s) => isFile(join(blockDir(id), joined + s)))
    if (suffix !== undefined) out.push({ spec, file: joined + suffix })
  }
  return out
}

export function reachable(id, roots) {
  const seen = new Set(roots.map((file) => posix.normalize(file)))
  const queue = [...seen]
  for (let i = 0; i < queue.length; i += 1) {
    for (const { file } of localImports(id, queue[i])) {
      if (seen.has(file)) continue
      seen.add(file)
      queue.push(file)
    }
  }
  return seen
}

export function expectedSources(id, variant, { whole = !variant } = {}) {
  const meta = blockMeta(id)
  return reachable(id, [
    meta.primary.file,
    ...(whole ? meta.files || [] : []),
    ...(variant ? [variantOf(id, variant).file] : [])
  ])
}

function partName(stem, part) {
  if (/[A-Z]/.test(stem)) {
    const name = pascal(part)
    return `${name.startsWith(stem) ? name : `${stem}${name}`}.vue`
  }
  return `${part.startsWith(`${stem}-`) ? part : `${stem}-${part}`}.vue`
}

export function copyName(id, stem, file) {
  const meta = blockMeta(id)
  if (posix.normalize(file) === posix.normalize(meta.primary.file)) return `${stem}.vue`
  const variant = (meta.variants || []).find((v) => posix.normalize(v.file) === file)
  if (variant || (file.startsWith('variants/') && file.endsWith('.vue'))) {
    const name = variant ? variant.name : pascal(basename(file, '.vue'))
    return /[A-Z]/.test(stem) ? `${stem}${name}.vue` : `${stem}-${basename(file, '.vue')}.vue`
  }
  const own = file.replace(/^(\.\.\/)+/, '')
  if (own.endsWith('.vue')) return partName(stem, basename(own, '.vue'))
  return `${stem}.${basename(own)}`
}

function longCopyName(stem, file) {
  const own = file.replace(/^(\.\.\/)+/, '')
  if (own.endsWith('.vue')) return partName(stem, own.slice(0, -4).split('/').join('-'))
  return `${stem}.${own.split('/').join('.')}`
}

export function expectedCopies(
  id,
  { variant, whole, dir = 'src/views', stem = id.split('/').pop() } = {}
) {
  const sources = [...expectedSources(id, variant, { whole })]
  const meta = blockMeta(id)
  const isVariant = (file) => file.startsWith('variants/') || file === meta.primary.file
  const reserved = new Set([
    copyName(id, stem, meta.primary.file),
    ...(meta.variants || []).map((v) => copyName(id, stem, v.file))
  ])
  const short = sources.map((file) => copyName(id, stem, file))
  const names = new Map()
  sources.forEach((file, i) => {
    const twice = short.filter((name) => name === short[i]).length > 1
    const clash = !isVariant(file) && (twice || reserved.has(short[i]))
    names.set(file, `${dir}/${clash ? longCopyName(stem, file) : short[i]}`)
  })
  return names
}

export function expectedImports(id, file, path, expected) {
  const wanted = {}
  for (const { spec, file: target } of localImports(id, file)) {
    const to = posix.relative(posix.dirname(path), expected.get(target))
    let next = posix.extname(spec) ? to : to.slice(0, to.length - posix.extname(to).length)
    if (!next.startsWith('.')) next = `./${next}`
    if (next !== spec) wanted[spec] = next
  }
  return wanted
}

export function expectedContent(id, file, options = {}) {
  const expected = expectedCopies(id, options)
  return rewriteImports(shipped(id, file), expectedImports(id, file, expected.get(file), expected))
}

export function assertBlockCopy(projectDir, id, options = {}) {
  const expected = expectedCopies(id, options)
  const manifest = JSON.parse(readFileSync(join(projectDir, 'azion-ui.blocks.json'), 'utf8'))
  const files = manifest.blocks[id].files
  const bySource = new Map(files.map((f) => [posix.relative(`blocks/${id}`, f.source), f]))
  assert.deepEqual(
    [...bySource.keys()].sort(),
    [...expected.keys()].sort(),
    `${id}: the copied files are the ones the copy reaches`
  )
  const copied = new Set(files.map((f) => f.path))
  for (const [file, path] of expected) {
    const entry = bySource.get(file)
    assert.equal(entry.path, path, `${file} is copied as ${path}`)
    const content = readFileSync(join(projectDir, path), 'utf8')
    if (!options.edited?.includes(path)) {
      assert.equal(
        content,
        rewriteImports(shipped(id, file), entry.imports),
        `${path} is the block file`
      )
      assert.equal(entry.checksum, checksum(content), `${path} checksum`)
    }
    const wanted = expectedImports(id, file, path, expected)
    assert.deepEqual(entry.imports ?? {}, wanted, `${path} points every local import at its copy`)
    for (const to of Object.values(entry.imports ?? {})) {
      const target = posix.normalize(posix.join(posix.dirname(path), to))
      assert.ok(
        SUFFIXES.some((s) => copied.has(target + s)),
        `${path} imports ${to}, a copy`
      )
    }
  }
  return { files, expected }
}
