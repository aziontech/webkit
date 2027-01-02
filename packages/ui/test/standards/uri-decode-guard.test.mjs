import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..')
const SCANNED = ['src/components', 'src/utils', 'src/composables', 'blocks']

function sourceFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return sourceFiles(path)
    if (/\.(test|spec)\.[jt]s$/.test(entry.name)) return []
    return /\.(vue|ts|js|mjs)$/.test(entry.name) ? [path] : []
  })
}

function insideTry(text, index) {
  let depth = 0
  for (let i = index - 1; i >= 0; i--) {
    const char = text[i]
    if (char === '}') depth++
    else if (char === '{') {
      if (depth === 0) {
        if (/\btry\s*$/.test(text.slice(Math.max(0, i - 12), i))) return true
      } else depth--
    }
  }
  return false
}

export function unguardedDecodes(text) {
  const lines = []
  for (const match of text.matchAll(/\bdecodeURI(?:Component)?\s*\(/g)) {
    if (!insideTry(text, match.index)) lines.push(text.slice(0, match.index).split('\n').length)
  }
  return lines
}

test('fires on a decode outside a try block', () => {
  assert.deepEqual(unguardedDecodes('const a = 1\nconst id = decodeURIComponent(hash)\n'), [2])
  assert.deepEqual(
    unguardedDecodes('function f(s) {\n  if (s) {\n    return decodeURI(s)\n  }\n}\n'),
    [3]
  )
  assert.deepEqual(
    unguardedDecodes('try {\n  x()\n} catch {}\nconst id = decodeURIComponent(h)\n'),
    [4]
  )
})

test('stays silent on a decode inside a try block', () => {
  assert.deepEqual(
    unguardedDecodes(
      'try {\n  return decodeURIComponent(segment)\n} catch {\n  return segment\n}\n'
    ),
    []
  )
  assert.deepEqual(
    unguardedDecodes('try {\n  if (a) { b() }\n  id = decodeURI(id)\n} catch {}\n'),
    []
  )
  assert.deepEqual(unguardedDecodes("const label = 'decodeURIComponent'\n"), [])
})

test('every URI decode in shipped source sits inside a try block, so a malformed % cannot crash a render', () => {
  const offenders = SCANNED.flatMap((dir) => sourceFiles(join(ROOT, dir))).flatMap((file) =>
    unguardedDecodes(readFileSync(file, 'utf8')).map((line) => `${relative(ROOT, file)}:${line}`)
  )
  assert.deepEqual(offenders, [])
})
