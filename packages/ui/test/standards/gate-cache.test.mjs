import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'

import {
  cacheEnabled,
  fingerprintFiles,
  gateKey,
  matchesInputs,
  openCache,
  PACKAGE_INPUTS,
  TYPECHECK_INPUTS
} from '../../scripts/lib/gate-cache.mjs'
import { GATES, gateCache, parseGateArgs } from '../../scripts/run-gates.mjs'

function makeRepo(files) {
  const dir = mkdtempSync(join(tmpdir(), 'azion-ui-gate-cache-'))
  const git = (...args) => execFileSync('git', args, { cwd: dir, stdio: 'ignore' })
  git('init', '-q')
  for (const [path, body] of Object.entries(files)) writeFileSync(join(dir, path), body)
  git('add', '.')
  git(
    '-c',
    'user.name=t',
    '-c',
    'user.email=t@example.com',
    'commit',
    '-q',
    '--no-verify',
    '-m',
    'x'
  )
  return dir
}

const facts = { node: 'v24', base: '', mergeBase: '', tools: [], prTitle: '' }
const wide = { id: 'wide', steps: [['node', 'a.mjs']] }
const narrow = { id: 'narrow', steps: [['node', 'b.mjs']], inputs: ['packages/', 'package.json'] }

test('a key changes when any input changes, committed, edited or untracked', () => {
  const dir = makeRepo({ 'package.json': '{}', 'README.md': 'a' })
  try {
    const before = gateKey(wide, fingerprintFiles(dir), facts)
    assert.equal(gateKey(wide, fingerprintFiles(dir), facts), before)
    writeFileSync(join(dir, 'README.md'), 'b')
    const edited = gateKey(wide, fingerprintFiles(dir), facts)
    assert.notEqual(edited, before)
    writeFileSync(join(dir, 'new.txt'), 'c')
    assert.notEqual(gateKey(wide, fingerprintFiles(dir), facts), edited)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('a gate scoped to the packages ignores a change outside its inputs', () => {
  const dir = makeRepo({ 'package.json': '{}', 'ROADMAP.md': 'a' })
  try {
    const before = gateKey(narrow, fingerprintFiles(dir), facts)
    writeFileSync(join(dir, 'ROADMAP.md'), 'b')
    assert.equal(gateKey(narrow, fingerprintFiles(dir), facts), before)
    writeFileSync(join(dir, 'package.json'), '{"a":1}')
    assert.notEqual(gateKey(narrow, fingerprintFiles(dir), facts), before)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('the command, the base branch, the PR title and the toolchain are part of the key', () => {
  const files = new Map([['a.txt', '1']])
  const key = gateKey(wide, files, facts)
  assert.notEqual(gateKey({ ...wide, steps: [['node', 'c.mjs']] }, files, facts), key)
  assert.notEqual(gateKey(wide, files, { ...facts, mergeBase: 'abc' }), key)
  assert.notEqual(gateKey(wide, files, { ...facts, prTitle: 'feat: x' }), key)
  assert.notEqual(gateKey(wide, files, { ...facts, node: 'v26' }), key)
  assert.notEqual(gateKey(wide, files, { ...facts, tools: ['typos 2'] }), key)
})

test('the cache is off in CI, with --no-cache and with GATES_NO_CACHE', () => {
  assert.equal(cacheEnabled({ env: {} }), true)
  assert.equal(cacheEnabled({ env: { CI: 'true' } }), false)
  assert.equal(cacheEnabled({ env: { GATES_NO_CACHE: '1' } }), false)
  assert.equal(cacheEnabled({ env: {}, noCache: true }), false)
  assert.equal(parseGateArgs(['--no-cache']).noCache, true)
})

test('only a passing gate is stored, and a failure drops the stored key', () => {
  const dir = makeRepo({ 'package.json': '{}', 'a.mjs': '', 'fail.mjs': 'process.exit(1)' })
  const out = mkdtempSync(join(tmpdir(), 'azion-ui-gate-cache-out-'))
  const file = join(out, 'passed.json')
  try {
    const cache = gateCache({ PATH: process.env.PATH }, { root: dir, file })
    const ok = { id: 'ok', label: 'ok', root: true, steps: [['node', join(dir, 'a.mjs')]] }
    const bad = { id: 'bad', label: 'bad', root: true, steps: [['node', join(dir, 'fail.mjs')]] }
    const json = { json: true }
    assert.equal(cache.run(ok, json).cached, undefined)
    assert.equal(cache.run(ok, json).cached, true)
    assert.equal(cache.run(bad, json).pass, false)
    assert.equal(cache.run(bad, json).cached, undefined)
    writeFileSync(join(dir, 'a.mjs'), 'process.exit(0)')
    assert.equal(cache.run(ok, json).cached, undefined)
    assert.equal(openCache(file).hit('bad', 'x'), false)
  } finally {
    rmSync(dir, { recursive: true, force: true })
    rmSync(out, { recursive: true, force: true })
  }
})

test('only the package-scoped compilers and linters narrow their inputs', () => {
  const narrowed = GATES.filter((g) => g.inputs).map((g) => g.id)
  for (const id of ['typecheck', 'types-tests', 'lint', 'ssr', 'size']) {
    assert.ok(narrowed.includes(id), id)
  }
  for (const id of ['toolkit', 'spelling', 'api-diff', 'docs-tests', 'catalog', 'hooks']) {
    assert.ok(!narrowed.includes(id), id)
  }
  assert.ok(
    GATES.filter((g) => g.inputs && g.id !== 'typecheck').every((g) => g.inputs === PACKAGE_INPUTS)
  )
  assert.equal(GATES.find((g) => g.id === 'typecheck').inputs, TYPECHECK_INPUTS)
  assert.equal(matchesInputs('apps/visual/tests/lib.ts', TYPECHECK_INPUTS), true)
  assert.equal(matchesInputs('apps/docs/src/main.ts', TYPECHECK_INPUTS), true)
  assert.equal(matchesInputs('apps/visual/tests/lib.ts', PACKAGE_INPUTS), false)
  assert.equal(matchesInputs('packages/ui/a.ts', PACKAGE_INPUTS), true)
  assert.equal(matchesInputs('ROADMAP.md', PACKAGE_INPUTS), false)
  assert.equal(matchesInputs('ROADMAP.md', undefined), true)
})
