import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'

import { policyProblems } from '../scripts/check-dist.mjs'
import { pagePolicy, sitePolicy } from '../scripts/serve.mjs'

const HOME =
  '<script>theme()</script><script type="speculationrules">{}</script><script src="/docs.js"></script>'
const MENU = '<script>reveal()</script><script type="application/ld+json">{}</script>'
const hashes = (policy = '') => policy.match(/'sha256-[^']+'/g) ?? []

function inFolder(run: (dist: string, config: string) => void, values: string[]) {
  const root = mkdtempSync(join(tmpdir(), 'docs-policy-'))
  try {
    const dist = join(root, 'dist')
    mkdirSync(dist)
    const config = join(root, 'azion.config.cjs')
    const behaviors = values.map((value) => ({
      attributes: { value: `Content-Security-Policy: ${value}` }
    }))
    const rules = { response: [{ behaviors }] }
    writeFileSync(config, `module.exports = ${JSON.stringify({ applications: [{ rules }] })}\n`)
    run(dist, config)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
}

test('the site allows the inline scripts of every page and nothing else', () => {
  const scripts = sitePolicy([HOME, MENU, HOME], [])
  const pages = [HOME, MENU].flatMap((page) => hashes(pagePolicy(page, [])))
  assert.deepEqual(hashes(scripts).sort(), pages.sort())
  assert.match(scripts, /; script-src 'self' 'sha256-/)
  assert.doesNotMatch(scripts, /unsafe-inline|unsafe-eval/)
})

test('a build whose inline scripts the site would block fails, and the command writes the policy', () => {
  inFolder(
    (dist, config) => {
      writeFileSync(join(dist, 'index.html'), HOME)
      assert.equal(policyProblems(dist, { config }).length, 1)
      assert.deepEqual(policyProblems(dist, { config, write: true }), [])
      assert.ok(readFileSync(config, 'utf8').includes(sitePolicy([HOME])))
    },
    [sitePolicy([MENU])]
  )
})

test('a policy longer than Azion takes in a header fails before the deploy', () => {
  inFolder(
    (dist, config) => {
      const many = ['a', 'b', 'c', 'd'].map((code) => `<script>${code}</script>`)
      writeFileSync(join(dist, 'index.html'), many.join(''))
      assert.match(policyProblems(dist, { config }).join(), /255 characters/)
    },
    [sitePolicy([HOME])]
  )
})

test('a config that sends the policy in two headers fails, as Azion delivers only the last', () => {
  inFolder(
    (dist, config) => {
      writeFileSync(join(dist, 'index.html'), HOME)
      assert.match(policyProblems(dist, { config }).join(), /only the last/)
    },
    ["frame-ancestors 'self'", sitePolicy([HOME])]
  )
})
