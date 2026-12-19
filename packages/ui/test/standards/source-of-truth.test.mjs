import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const PKG = resolve(dirname(fileURLToPath(import.meta.url)), '../..')

function files(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === 'dist') continue
    const p = join(dir, name)
    if (statSync(p).isDirectory()) files(p, out)
    else if (/\.(m?js|ts|vue|json)$/.test(name)) out.push(p)
  }
  return out
}

const DEMO_READERS = new Set([
  'scripts/lib/demos-index.mjs',
  'scripts/lib/demos-gate.mjs',
  'scripts/check-demos.mjs',
  'scripts/lib/derived-paths.mjs'
])

test('nothing in the package reads or imports from apps/ (the package is the source of truth)', () => {
  const offenders = ['src', 'scripts', 'blocks', 'examples']
    .flatMap((d) => files(join(PKG, d)))
    .filter((f) => /apps\/(storybook|docs|demos)\//.test(readFileSync(f, 'utf8')))
    .map((f) => relative(PKG, f))
    .filter((f) => !DEMO_READERS.has(f))
  assert.deepEqual(offenders, [])
})
