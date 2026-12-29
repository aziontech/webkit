import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..')
const PIN = JSON.parse(readFileSync(join(ROOT, 'playwright-version.json'), 'utf8'))
const REGISTRY = 'mcr.microsoft.com/playwright'
const PACKAGES = ['playwright', 'playwright-core', '@playwright/test']
const DEPENDENCY_FIELDS = [
  'dependencies',
  'devDependencies',
  'peerDependencies',
  'optionalDependencies'
]
const HISTORY = [
  /^ROADMAP\.md$/,
  /(^|\/)CHANGELOG\.md$/,
  /^contributing\/docs\/DECISIONS\.md$/,
  /^packages\/ui\/docs\/reviews\//,
  /^apps\/visual\/baselines\//,
  /^packages\/ui\/test\/standards\/playwright-version\.test\.mjs$/
]
const TEXT = /\.(md|mdx|ya?ml|json|mjs|cjs|js|ts|sh|txt)$/

const tracked = execFileSync('git', ['ls-files'], { cwd: ROOT, encoding: 'utf8' })
  .split('\n')
  .filter((file) => file && TEXT.test(file) && !HISTORY.some((pattern) => pattern.test(file)))
  .filter((file) => existsSync(join(ROOT, file)))
const read = (file) => readFileSync(join(ROOT, file), 'utf8')
const imageRefs = (text) =>
  [...text.matchAll(/mcr\.microsoft\.com\/playwright:([\w.-]+)(@sha256:[0-9a-f]+)?/g)].map((m) => ({
    tag: m[1],
    digest: m[2] ? m[2].slice(1) : ''
  }))

test('playwright-version.json names one version, its noble image and the image digest', () => {
  assert.match(PIN.version, /^\d+\.\d+\.\d+$/)
  assert.equal(PIN.image, `${REGISTRY}:v${PIN.version}-noble`)
  assert.match(PIN.digest, /^sha256:[0-9a-f]{64}$/)
})

test('every package.json pins the Playwright packages to exactly that version', () => {
  const wrong = []
  for (const file of tracked.filter(
    (f) => f === 'package.json' || /^(apps|packages)\/[^/]+\/package\.json$/.test(f)
  )) {
    const manifest = JSON.parse(read(file))
    for (const field of DEPENDENCY_FIELDS) {
      for (const name of PACKAGES) {
        const range = manifest[field]?.[name]
        if (range !== undefined && range !== PIN.version)
          wrong.push(`${file} ${field}.${name} = ${range}`)
      }
    }
  }
  assert.deepEqual(wrong, [], `Set these to "${PIN.version}" (playwright-version.json)`)
})

test('the lockfile resolves only that version of the Playwright packages', () => {
  const lock = read('pnpm-lock.yaml')
  const resolved = new Set()
  for (const name of PACKAGES) {
    const escaped = name.replace(/[/@.-]/g, (c) => `\\${c}`)
    for (const m of lock.matchAll(
      new RegExp(`^ {2}'?${escaped}@(\\d+\\.\\d+\\.\\d+[^':(]*)`, 'gm')
    )) {
      resolved.add(`${name}@${m[1]}`)
    }
  }
  const wrong = [...resolved].filter((entry) => !entry.endsWith(`@${PIN.version}`))
  assert.deepEqual(wrong, [], 'Run pnpm install after changing playwright-version.json')
  assert.ok(
    resolved.has(`playwright@${PIN.version}`),
    `pnpm-lock.yaml has no playwright@${PIN.version}`
  )
})

test('every workflow runs in the pinned image, pinned by its digest', () => {
  const wrong = []
  let count = 0
  for (const file of tracked.filter((f) => f.startsWith('.github/workflows/'))) {
    for (const ref of imageRefs(read(file))) {
      count += 1
      if (ref.tag !== `v${PIN.version}-noble` || ref.digest !== PIN.digest) {
        wrong.push(`${file}: ${REGISTRY}:${ref.tag}${ref.digest ? `@${ref.digest}` : ''}`)
      }
    }
  }
  assert.ok(count > 0, 'No workflow names the Playwright image')
  assert.deepEqual(wrong, [], `Use ${PIN.image}@${PIN.digest}`)
})

test('every doc, script and skill names the pinned image and version', () => {
  const wrong = []
  for (const file of tracked.filter((f) => !f.startsWith('.github/workflows/'))) {
    const text = read(file)
    for (const ref of imageRefs(text)) {
      if (ref.tag !== `v${PIN.version}-noble` || (ref.digest && ref.digest !== PIN.digest)) {
        wrong.push(`${file}: ${REGISTRY}:${ref.tag}${ref.digest ? `@${ref.digest}` : ''}`)
      }
    }
    for (const m of text.matchAll(/\bPlaywright v?(\d+\.\d+(?:\.\d+)?)\b/g)) {
      if (m[1] !== PIN.version) wrong.push(`${file}: ${m[0]}`)
    }
  }
  assert.deepEqual(wrong, [], `Write ${PIN.image} and Playwright ${PIN.version}`)
})
