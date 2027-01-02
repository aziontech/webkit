import { readFileSync } from 'node:fs'
import { basename, dirname, join, posix } from 'node:path'

import { dependencyPiece, importedPaths } from './imports.js'
import { checksum, read, recordedCopies, sortFiles } from './manifest.js'
import { importersOf } from './remove.js'
import { targetPaths } from './targets.js'

const BLOCKS = 'blocks'

const sourceOf = (block, file) => posix.normalize(posix.join(BLOCKS, block.id, file))

const isForeign = (block, file) => !sourceOf(block, file).startsWith(`${BLOCKS}/${block.id}/`)

function ownerOf(ui, source) {
  for (let dir = dirname(source); dir !== BLOCKS && dir !== '.'; dir = dirname(dir)) {
    const meta = read(join(ui.root, dir, 'block.json'))
    if (meta) return { id: posix.relative(BLOCKS, dir), meta: JSON.parse(meta), variant: null }
  }
  return null
}

function looseName(source) {
  const parts = posix.relative(BLOCKS, source).split('/')
  const file = parts.pop()
  return `${parts.join('-')}${file.endsWith('.vue') ? '-' : '.'}${file}`
}

function ownerName(projectDir, owner, source) {
  const paths = targetPaths(projectDir, owner, '.')
  const file = posix.relative(`${BLOCKS}/${owner.id}`, source)
  if (file === posix.normalize(owner.meta.primary.file)) return paths.primary
  const extra = paths.extras.find((entry) => posix.normalize(entry.file) === file)
  const taken = new Set([paths.primary, ...paths.extras.map((entry) => entry.path)])
  return extra?.path ?? dependencyPiece(file, owner, paths, taken).path
}

function sharedName(projectDir, ui, source) {
  const owner = ownerOf(ui, source)
  if (!owner) return { owner: null, name: looseName(source) }
  return { owner: owner.id, name: ownerName(projectDir, owner, source) }
}

export function recordedHome(projectDir, block, fallback) {
  const own = recordedCopies(projectDir).filter(
    (copy) => copy.id === block.id && copy.source.startsWith(`${BLOCKS}/${block.id}/`)
  )
  const primary = own.filter((copy) => copy.source === sourceOf(block, block.meta.primary.file))
  const homes = primary.length
    ? primary.map((copy) => copy.path)
    : own.map((copy) => `${dirname(copy.path)}/${basename(fallback)}`)
  return homes.includes(fallback) ? null : (homes[0] ?? null)
}

export function sharedCopies(projectDir, ui, block, paths, keepOwn) {
  const records = recordedCopies(projectDir)
  const usable = (source, { owner, name }) =>
    records.filter(
      (copy) => copy.source === source && (copy.id === owner || basename(copy.path) === name)
    )

  function ownPath(file, path) {
    const source = sourceOf(block, file)
    const copies = records.filter((copy) => copy.source === source)
    if (copies.some((copy) => copy.path === path)) return path
    const { name } = sharedName(projectDir, ui, source)
    const other = copies.find((copy) => copy.id !== block.id && basename(copy.path) === name)
    return other?.path ?? path
  }

  function foreignPath(file, path, taken) {
    const source = sourceOf(block, file)
    const own = (copy) => copy.id === block.id && copy.path === path && copy.source === source
    if (keepOwn && records.some(own)) return path
    const shared = sharedName(projectDir, ui, source)
    const home = paths.at(shared.name)
    const copies = usable(source, shared)
    const found = copies.find((copy) => copy.path === home) ?? copies[0]
    if (found) return found.path
    return taken.has(home) ? paths.at(looseName(source)) : home
  }

  return {
    records,
    place: (file, path, taken) =>
      isForeign(block, file)
        ? foreignPath(file, path, taken)
        : file.startsWith('variants/')
          ? path
          : ownPath(file, path)
  }
}

export function sharedStatus(projectDir, block, records, file, force) {
  if (!file.exists) return { ...file, status: 'new' }
  const users = records.filter(
    (copy) => copy.path === file.path && copy.source === file.source && copy.id !== block.id
  )
  const local = checksum(readFileSync(join(projectDir, file.path), 'utf8'))
  if (!users.length) {
    return { ...file, status: local === file.checksum ? 'unchanged' : 'overwrite' }
  }
  const shared = { ...file, sharedWith: users.map((copy) => copy.id) }
  if (local === file.checksum) return { ...shared, status: 'unchanged' }
  if (force) return { ...shared, status: 'overwrite' }
  if (local === users[0].checksum) return { ...shared, status: 'update' }
  const { imports: _imports, ...rest } = shared
  const recorded = users[0].imports ? { imports: users[0].imports } : {}
  return { ...rest, ...recorded, checksum: users[0].checksum, status: 'kept' }
}

export function supersededCopies(projectDir, block, records, pieces, files) {
  const old = pieces
    .filter((piece) => piece.ownPath && piece.ownPath !== piece.path)
    .flatMap((piece) =>
      records.filter(
        (copy) =>
          copy.id === block.id &&
          copy.path === piece.ownPath &&
          copy.source === sourceOf(block, piece.file)
      )
    )
  const written = new Set(files.map((file) => file.path))
  const edited = old.filter(
    (copy) => checksum(readFileSync(join(projectDir, copy.path), 'utf8')) !== copy.checksum
  )
  let gone = old.filter((copy) => !edited.includes(copy) && !written.has(copy.path))
  for (;;) {
    const paths = new Set(gone.map((copy) => copy.path))
    const used = gone.filter((copy) =>
      importersOf(projectDir, [copy.path]).some(
        ({ file }) => !written.has(file) && !paths.has(file)
      )
    )
    if (!used.length) break
    gone = gone.filter((copy) => !used.includes(copy))
  }
  const removed = gone.map((copy) => copy.path)
  const kept = old.map((copy) => copy.path).filter((path) => !removed.includes(path))
  return { removed, kept: kept.filter((path) => !written.has(path)) }
}

export function completeSharedRecords(manifest, id, files) {
  const known = new Map(files.map((file) => [file.path, file]))
  for (const [other, entry] of Object.entries(manifest.blocks)) {
    if (other === id) continue
    const recorded = new Set(entry.files.map((file) => file.path))
    const queue = entry.files.filter((file) => known.has(file.path)).map((file) => file.path)
    for (let i = 0; i < queue.length; i += 1) {
      for (const path of importedPaths(known.get(queue[i]).content, queue[i], known)) {
        if (recorded.has(path)) continue
        recorded.add(path)
        queue.push(path)
        entry.files.push(known.get(path).record)
      }
    }
    entry.files = sortFiles(entry.files)
  }
}
