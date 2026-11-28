import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { showAtBase } from './base-ref.mjs'

export function withComponentDocs(catalog, readText) {
  const imports = {}
  for (const [subpath, entry] of Object.entries(catalog.imports || {})) {
    const { docsFile, ...meta } = entry
    const text = docsFile ? readText(docsFile) : null
    imports[subpath] = text ? { ...meta, ...JSON.parse(text) } : entry
  }
  return { ...catalog, imports }
}

export function readHeadCatalog(pkgRoot) {
  const catalog = JSON.parse(readFileSync(resolve(pkgRoot, 'catalog.json'), 'utf8'))
  return withComponentDocs(catalog, (file) => {
    const abs = resolve(pkgRoot, file)
    return existsSync(abs) ? readFileSync(abs, 'utf8') : null
  })
}

export function readBaseCatalog(base) {
  const raw = base ? showAtBase(base, 'packages/ui/catalog.json') : null
  if (!raw) return null
  return withComponentDocs(JSON.parse(raw), (file) => showAtBase(base, `packages/ui/${file}`))
}
