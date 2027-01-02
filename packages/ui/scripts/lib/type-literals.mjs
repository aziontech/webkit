import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const LITERAL = /^(?:'[^'\\]*'|"[^"\\]*"|-?\d+(?:\.\d+)?|true|false|null)$/
const ALIAS =
  /(?:^|\n)\s*(?:export\s+)?type\s+([A-Z]\w*)\s*=\s*([^;=]+?)(?=\n\s*(?:export\b|type\b|interface\b|const\b|function\b|import\b|let\b|\/\/|\/\*|<\/script>|$)|;)/g

function sources(dir, out = []) {
  if (!existsSync(dir)) return out
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) sources(path, out)
    else if (/\.(?:ts|vue)$/.test(entry.name) && !/\.(?:test|figma)\.ts$/.test(entry.name))
      out.push(path)
  }
  return out
}

function members(rhs) {
  return rhs
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^\|\s*/, '')
    .split('|')
    .map((m) => m.trim())
}

export function typeLiterals(srcDir) {
  const raw = new Map()
  const clash = new Set()
  for (const file of sources(srcDir)) {
    const text = readFileSync(file, 'utf-8')
    for (const [, name, rhs] of text.matchAll(ALIAS)) {
      const parts = members(rhs)
      if (!parts.every((p) => LITERAL.test(p) || /^[A-Z]\w*$/.test(p))) continue
      const key = parts.join(' | ')
      if (raw.has(name) && raw.get(name).join(' | ') !== key) clash.add(name)
      raw.set(name, parts)
    }
  }
  const resolved = new Map()
  const resolve = (name, seen = new Set()) => {
    if (resolved.has(name)) return resolved.get(name)
    if (clash.has(name) || !raw.has(name) || seen.has(name)) return null
    seen.add(name)
    const out = []
    for (const part of raw.get(name)) {
      if (LITERAL.test(part)) out.push(part)
      else {
        const inner = resolve(part, seen)
        if (!inner) return null
        out.push(...inner)
      }
    }
    resolved.set(name, out)
    return out
  }
  for (const name of raw.keys()) resolve(name)
  return resolved
}

export function expandType(type, literals) {
  const t = String(type ?? '').trim()
  const m = t.match(/^([A-Z]\w*)((?:\s*\|\s*(?:undefined|null))*)$/)
  if (!m) return t
  const values = literals.get(m[1])
  if (!values || values.length > 12) return t
  return [
    ...values,
    ...m[2]
      .split('|')
      .map((s) => s.trim())
      .filter(Boolean)
  ].join(' | ')
}
