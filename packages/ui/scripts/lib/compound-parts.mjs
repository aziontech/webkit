import { existsSync, readFileSync } from 'node:fs'
import { basename, resolve } from 'node:path'

export function compoundParts(pkgRoot, target) {
  const parts = new Map()
  if (!/\/index\.ts$/.test(target || '')) return parts
  const file = resolve(pkgRoot, target)
  if (!existsSync(file)) return parts
  const text = readFileSync(file, 'utf-8')
  const files = new Map()
  for (const [, ident, path] of text.matchAll(/import\s+([A-Z]\w*)\s+from\s+'([^']+)\.vue'/g))
    files.set(ident, basename(path))
  const keys = [
    ...text.matchAll(/\b([A-Z]\w*)\s*:\s*(?:typeof\s+)?([A-Z]\w*)\b/g),
    ...text.matchAll(/\.([A-Z]\w*)\s*=\s*([A-Z]\w*)\b/g)
  ]
  for (const [, key, ident] of keys) {
    const name = files.get(ident)
    if (name && !parts.has(name)) parts.set(name, key)
  }
  return parts
}
