import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const REPO = join(dirname(fileURLToPath(import.meta.url)), '../../../..')
const ROOTS = ['packages', 'apps', 'contributing', 'scripts']
const SKIP = new Set(['node_modules', 'dist', '.git', '.cache', 'baselines'])
const SOURCE = /\.(mjs|cjs|js|ts)$/

export function leaksTempDir(source) {
  return /\bmkdtemp(Sync)?\(/.test(source) && !/\brm(Sync)?\(/.test(source)
}

function sources(dir, out = []) {
  let entries
  try {
    entries = readdirSync(dir, { withFileTypes: true })
  } catch {
    return out
  }
  for (const entry of entries) {
    if (SKIP.has(entry.name)) continue
    const path = join(dir, entry.name)
    if (entry.isDirectory()) sources(path, out)
    else if (SOURCE.test(entry.name) && !entry.name.endsWith('.d.ts')) out.push(path)
  }
  return out
}

test('leaksTempDir flags a temp folder nobody removes', () => {
  assert.equal(leaksTempDir("const d = mkdtempSync(join(tmpdir(), 'x-'))"), true)
  assert.equal(
    leaksTempDir(
      "const d = mkdtempSync(p)\nprocess.on('exit', () => rmSync(d, { recursive: true }))"
    ),
    false
  )
  assert.equal(leaksTempDir('await rm(dir, { recursive: true })\nawait mkdtemp(p)'), false)
  assert.equal(leaksTempDir('writeFileSync(p, s)'), false)
})

test('every file that makes a temp folder removes it', () => {
  const leaks = ROOTS.flatMap((root) => sources(join(REPO, root)))
    .filter((path) => path !== fileURLToPath(import.meta.url))
    .filter((path) => leaksTempDir(readFileSync(path, 'utf8')))
    .map((path) => relative(REPO, path))
  assert.deepEqual(
    leaks,
    [],
    'Remove each mkdtemp folder (rmSync in a finally, an after hook, or process exit), so a test or gate run leaves /tmp as it found it.'
  )
})
