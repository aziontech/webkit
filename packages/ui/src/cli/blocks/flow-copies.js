import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { appName, appVersion } from '../create.js'
import { localImports, rewriteImports } from './imports.js'
import { checksum, read, readManifest, recordedCopies } from './manifest.js'

function demoRecords(source) {
  return new Map(
    Object.values(readManifest(source).blocks).flatMap((entry) =>
      (entry.files ?? []).map((file) => [file.path, file])
    )
  )
}

function reusedCopies(projectDir, records, blockFiles) {
  const copies = recordedCopies(projectDir)
  return new Map(
    blockFiles
      .filter((path) => !existsSync(join(projectDir, path)))
      .map((path) => [path, copies.find((copy) => copy.source === records.get(path)?.source)])
      .filter(([, copy]) => copy)
  )
}

function composeImports(recorded, moved) {
  const known = new Set(Object.values(recorded))
  return {
    ...Object.fromEntries(Object.entries(recorded).map(([from, to]) => [from, moved[to] ?? to])),
    ...Object.fromEntries(Object.entries(moved).filter(([from]) => !known.has(from)))
  }
}

const withImports = (record, moved, content) =>
  record && Object.keys(moved).length
    ? {
        ...record,
        imports: composeImports(record.imports ?? {}, moved),
        checksum: checksum(content)
      }
    : record

function statusOf(current, { accepted, replaced }, force) {
  if (current === null) return 'new'
  if (accepted.includes(current)) return 'unchanged'
  if (replaced(current)) return 'update'
  return force ? 'overwrite' : 'kept'
}

function ownFile(projectDir, file, { targets, record, force }) {
  const moved = localImports(file.plain, file.path, targets, file.path)
  const content = rewriteImports(file.plain, moved)
  const pristine = [file.plain, file.shipped]
  const rewritten = content !== file.plain
  const current = read(join(projectDir, file.path))
  const status = statusOf(
    current,
    {
      accepted: rewritten ? [content] : [content, file.shipped],
      replaced: (text) => rewritten && pristine.includes(text)
    },
    force
  )
  return {
    path: file.path,
    content: status === 'unchanged' ? current : content,
    status,
    record: status === 'kept' ? null : withImports(record, moved, content)
  }
}

function reusedFile(projectDir, file, { targets, record, copy, packageRoot, force }) {
  const { id: _id, ...existing } = copy
  const current = read(join(projectDir, copy.path))
  const base = { path: copy.path, reused: true }
  const canonical = read(join(packageRoot, copy.source))
  if (canonical !== null && current === rewriteImports(canonical, copy.imports)) {
    return { ...base, content: current, status: 'unchanged', record: existing }
  }
  const moved = localImports(file.plain, file.path, targets, copy.path)
  const content = rewriteImports(file.plain, moved)
  const status = statusOf(
    current,
    { accepted: [content], replaced: (text) => checksum(text) === copy.checksum },
    force
  )
  return {
    ...base,
    content,
    status,
    record:
      status === 'kept' ? existing : { ...withImports(record, moved, content), path: copy.path }
  }
}

export function flowCopies(projectDir, { source, packageRoot, paths, blockFiles, force }) {
  const records = demoRecords(source)
  const reused = reusedCopies(projectDir, records, blockFiles)
  const target = (path) => [path, reused.get(path)?.path ?? path]
  const all = Object.fromEntries(paths.map(target))
  const moved = Object.fromEntries([...reused.keys()].map(target))
  const app = appName(projectDir)
  return paths.map((path) => {
    const shipped = readFileSync(join(source, path), 'utf8')
    const file = { path, shipped, plain: appVersion(source, path, shipped, app) }
    const record = records.get(path) ?? null
    const copy = reused.get(path)
    return {
      from: path,
      ...(copy
        ? reusedFile(projectDir, file, { targets: all, record, copy, packageRoot, force })
        : ownFile(projectDir, file, { targets: moved, record, force }))
    }
  })
}
