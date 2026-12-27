import { existsSync, rmSync } from 'node:fs'
import { dirname, isAbsolute, join, relative, resolve } from 'node:path'

import { aliasedPath, appLayout } from '../app-layout.js'
import { appSourceFiles, specifiersIn } from '../css-sources.js'
import { PACKAGE_NAME } from '../source.js'
import {
  blocksAt,
  findInManifest,
  MANIFEST,
  read,
  readManifest,
  toPosix,
  writeManifest
} from './manifest.js'

function insideProject(projectDir, path) {
  const rel = relative(resolve(projectDir), resolve(projectDir, path))
  return rel !== '' && !rel.startsWith('..') && !isAbsolute(rel)
}

function guidelinesOf(path) {
  return path.endsWith('.vue') ? `${path.slice(0, -'.vue'.length)}.guidelines.md` : null
}

export function importersOf(projectDir, removed) {
  const gone = new Set(removed.map((path) => resolve(projectDir, path)))
  const layout = appLayout(projectDir)
  const out = []
  for (const file of appSourceFiles(projectDir)) {
    if (gone.has(file)) continue
    const text = read(file) ?? ''
    for (const spec of specifiersIn(text)) {
      const aliased = aliasedPath(layout, spec)
      if (!aliased && !spec.startsWith('.')) continue
      const target = aliased ? resolve(projectDir, aliased) : resolve(dirname(file), spec)
      const hit = [target, `${target}.vue`, `${target}.ts`].find((candidate) => gone.has(candidate))
      if (hit) out.push({ file: toPosix(relative(projectDir, file)), imports: spec })
    }
  }
  return out
}

export function planRemove(projectDir, target) {
  const manifest = readManifest(projectDir)
  const hit = findInManifest(projectDir, manifest, target)
  if (!hit) {
    const known = Object.keys(manifest.blocks)
    return {
      ok: false,
      error: `"${target}" is not recorded in ${MANIFEST}${known.length ? ` (recorded: ${known.join(', ')})` : ''}. Only blocks copied with \`npx ${PACKAGE_NAME} add <block>\` can be removed.`
    }
  }
  const whole = hit.files.length === (manifest.blocks[hit.id]?.files || []).length
  const others = (path) => blocksAt(manifest, path).filter((id) => id !== hit.id)
  const shared = hit.files
    .map((file) => ({ path: file.path, blocks: others(file.path) }))
    .filter((file) => file.blocks.length)
  if (!whole && shared.length) {
    return {
      ok: false,
      error: `${shared[0].path} is shared by ${[hit.id, ...shared[0].blocks].join(', ')}: remove those blocks, and the last one deletes it.`
    }
  }
  const kept = new Set(shared.map((file) => file.path))
  const recorded = hit.files.map((file) => file.path).filter((path) => !kept.has(path))
  const extras = whole
    ? recorded.map(guidelinesOf).filter((path) => path && !recorded.includes(path))
    : []
  const paths = [...new Set([...recorded, ...extras])]
  const outside = paths.filter((path) => !insideProject(projectDir, path))
  const files = paths
    .filter((path) => insideProject(projectDir, path))
    .map((path) => ({ path, exists: existsSync(join(projectDir, path)) }))
    .filter((file) => file.exists || recorded.includes(file.path))
  return {
    ok: true,
    id: hit.id,
    whole,
    files,
    shared,
    outside,
    importers: importersOf(
      projectDir,
      files.map((file) => file.path)
    )
  }
}

export function applyRemove(projectDir, plan) {
  const removed = []
  for (const file of plan.files) {
    if (!file.exists || !insideProject(projectDir, file.path)) continue
    rmSync(join(projectDir, file.path), { force: true })
    removed.push(file.path)
  }
  const manifest = readManifest(projectDir)
  const entry = manifest.blocks[plan.id]
  if (entry) {
    const gone = new Set([...plan.files, ...plan.shared].map((file) => file.path))
    const left = entry.files.filter((file) => !gone.has(file.path))
    if (left.length) manifest.blocks[plan.id] = { ...entry, files: left }
    else delete manifest.blocks[plan.id]
    writeManifest(projectDir, manifest)
  }
  return removed
}
