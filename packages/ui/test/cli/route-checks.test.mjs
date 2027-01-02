import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { runNavigationCheck } from '../../src/cli/navigation-check.js'
import { readWaivers } from '../../src/cli/route-checks.js'
import { routeFindings, unknownRouteFindings } from '../../src/cli/route-findings.js'
import { PKG_ROOT } from './lib/cli-project.mjs'

const FIXTURES = join(PKG_ROOT, 'test', 'cli', 'fixtures', 'route-checks')

const snapshot = (over = {}) => ({
  url: 'http://localhost:5173/workloads',
  lang: 'en',
  active: 'H1',
  blocks: ['view/view-table'],
  statusCode: false,
  rail: ['/workloads'],
  breadcrumbs: [],
  creates: ['Create workload'],
  textareas: [],
  options: [],
  columns: [],
  ...over
})

const rules = (findings) => findings.map((f) => f.rule.split('/').pop()).sort()

test('a block screen with labelled data passes', () => {
  assert.deepEqual(routeFindings(snapshot()), [])
})

test('a route with no data-block fails unless the waiver file names it', () => {
  const bare = snapshot({ blocks: [] })
  assert.deepEqual(rules(routeFindings(bare)), ['no-block'])
  assert.deepEqual(routeFindings(bare, { '/workloads': 'OAuth callback, no screen' }), [])
  const dir = mkdtempSync(join(tmpdir(), 'azion-ui-waivers-'))
  try {
    assert.deepEqual(readWaivers(dir), {})
    writeFileSync(join(dir, 'azion-ui.waivers.json'), '{"routes":{"/callback":"no screen"}}')
    assert.deepEqual(readWaivers(dir), { '/callback': 'no screen' })
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('a count or ID column of digits is not a bare reference, a resource column is', () => {
  const columns = [
    { head: 'ID', cells: ['12'] },
    { head: 'Requests', cells: ['40'] },
    { head: 'Firewall', cells: ['4821', ''] }
  ]
  const found = routeFindings(snapshot({ columns }))
  assert.deepEqual(rules(found), ['bare-reference'])
  assert.equal(found[0].severity, 'warn')
})

test('an unknown path needs a StatusCode, and the rail when the app has one', () => {
  assert.deepEqual(unknownRouteFindings(snapshot({ statusCode: true })), [])
  assert.match(
    unknownRouteFindings(snapshot({ rail: null }))[0].message,
    /no StatusCode and no rail/
  )
  assert.deepEqual(
    unknownRouteFindings(snapshot({ statusCode: true, rail: null }), { rail: false }),
    []
  )
})

const { chromium } = await import('playwright')
const noBrowser = existsSync(chromium.executablePath())
  ? false
  : 'Chromium is not installed (npx playwright install chromium)'

async function serve() {
  const server = createServer((req, res) => {
    const fixture = new URL(req.url, 'http://localhost').searchParams.get('fixture')
    const file = join(FIXTURES, `${fixture}.html`)
    if (!fixture || !existsSync(file)) return res.writeHead(404).end()
    res.writeHead(200, { 'content-type': 'text/html' }).end(readFileSync(file))
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const base = `http://127.0.0.1:${server.address().port}/workloads/new`
  return { server, url: (fixture) => `${base}?fixture=${fixture}` }
}

test('check --url runs the route assertions in a real browser', { skip: noBrowser }, async () => {
  const { server, url } = await serve()
  try {
    const routes = (found) => found.filter((f) => f.source === 'routes')
    const bad = routes(await runNavigationCheck(PKG_ROOT, [url('bad')]))
    assert.deepEqual(rules(bad.filter((f) => f.severity === 'error')), [
      'focus-on-open',
      'html-lang',
      'no-block',
      'one-create',
      'raw-code-cell',
      'raw-option',
      'textarea-control',
      'textarea-control'
    ])
    assert.deepEqual(rules(bad.filter((f) => f.severity === 'warn')), [
      'bare-reference',
      'create-without-rail',
      'lone-breadcrumb',
      'unknown-route'
    ])
    const good = routes(await runNavigationCheck(PKG_ROOT, [url('good')]))
    assert.deepEqual(rules(good), ['unknown-route'])
  } finally {
    server.close()
  }
})
