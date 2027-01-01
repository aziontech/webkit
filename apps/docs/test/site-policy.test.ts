import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'

import { policyProblems } from '../scripts/check-dist.mjs'
import { pagePolicy, sitePolicy } from '../scripts/serve.mjs'

const HOME = '<script>theme()</script><script type="module" src="/docs.js"></script>'
const MOVED = '<script>forward()</script><script type="application/ld+json">{}</script>'
const hashes = (policy: string) => policy.match(/'sha256-[^']+'/g) ?? []

test('the policy of the site allows the inline scripts of every page and nothing else', () => {
  const site = sitePolicy([HOME, MOVED, HOME], [])
  const pages = [HOME, MOVED].flatMap((page) => hashes(pagePolicy(page, [])))
  assert.deepEqual(hashes(site).sort(), pages.sort())
  assert.match(site, /script-src 'self' 'sha256-/)
  assert.doesNotMatch(site, /unsafe-inline|unsafe-eval/)
})

test('a build whose inline scripts the site would block fails, and the command writes the policy', () => {
  const root = mkdtempSync(join(tmpdir(), 'docs-policy-'))
  try {
    const dist = join(root, 'dist')
    mkdirSync(dist)
    writeFileSync(join(dist, 'index.html'), HOME)
    const config = join(root, 'azion.config.cjs')
    const value = `Content-Security-Policy: ${sitePolicy([MOVED])}`
    const rules = { response: [{ behaviors: [{ attributes: { value } }] }] }
    writeFileSync(config, `module.exports = ${JSON.stringify({ applications: [{ rules }] })}\n`)
    assert.equal(policyProblems(dist, { config }).length, 1)
    assert.deepEqual(policyProblems(dist, { config, write: true }), [])
    assert.ok(readFileSync(config, 'utf8').includes(sitePolicy([HOME])))
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})
