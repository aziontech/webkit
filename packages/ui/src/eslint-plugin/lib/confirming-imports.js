import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

export const CONFIRMS = /^@aziontech\/ui\/confirm-dialog$|(confirm|delete)-dialog(\.vue)?$/

const IMPORT_SOURCE = /\bimport\s[^'"]*?['"]([^'"]+)['"]/g
const LOCAL_EXTENSIONS = ['', '.vue', '.ts', '.js']
const MAX_DEPTH = 3

function localFile(from, source) {
  if (!source.startsWith('.')) return ''
  const base = resolve(dirname(from), source)
  for (const extension of LOCAL_EXTENSIONS) {
    const file = base + extension
    if (/\.(vue|ts|js)$/.test(file) && existsSync(file)) return file
  }
  return ''
}

function importSources(file) {
  try {
    return [...readFileSync(file, 'utf-8').matchAll(IMPORT_SOURCE)].map((match) => match[1])
  } catch {
    return []
  }
}

export function fileConfirms(file, depth = MAX_DEPTH, seen = new Set()) {
  if (!file || seen.has(file)) return false
  seen.add(file)
  const sources = importSources(file)
  if (sources.some((source) => CONFIRMS.test(source))) return true
  if (depth <= 0) return false
  return sources.some((source) => fileConfirms(localFile(file, source), depth - 1, seen))
}

export function localComponentFile(from, source) {
  const file = localFile(from, source)
  return file.endsWith('.vue') ? file : ''
}
