import { resolveBase, showAtBase } from './base-ref.mjs'

export function grownKeys(head, base) {
  const left = new Map()
  for (const key of base) left.set(key, (left.get(key) ?? 0) + 1)
  const grown = []
  for (const key of head) {
    const n = left.get(key) ?? 0
    if (n > 0) left.set(key, n - 1)
    else grown.push(key)
  }
  return grown
}

export function baselineGrowth(repoPath, head, opts = {}) {
  const base = resolveBase(opts)
  if (!base) return { base: null, grown: [] }
  const text = showAtBase(base, repoPath)
  if (text === null) return { base, grown: [] }
  let parsed
  try {
    parsed = JSON.parse(text)
  } catch {
    return { base, grown: [] }
  }
  return { base, grown: Array.isArray(parsed) ? grownKeys(head, parsed) : [] }
}
