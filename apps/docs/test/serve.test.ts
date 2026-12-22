import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, test } from 'node:test'

const { SECURITY_HEADERS, cachePolicy, pagePolicy, serve, widgetScriptHashes } =
  await import('../scripts/serve.mjs')

const INLINE = "document.documentElement.dataset.theme='dark'"
const PAGE = `<!doctype html><title>Docs</title><script>${INLINE}</script><script type="module" src="/app.js"></script><script type="application/ld+json">{}</script>`

const root = mkdtempSync(join(tmpdir(), 'docs-serve-'))
let base = ''
let server: { close: () => void; address: () => AddressInfo | string | null }

before(async () => {
  writeFileSync(join(root, 'index.html'), PAGE)
  writeFileSync(join(root, 'notes.txt'), 'notes')
  mkdirSync(join(root, '.vite'))
  writeFileSync(join(root, '.vite/ssr-manifest.json'), '{"/abs/build/host/path": []}')
  server = await serve(0, { root, tls: null })
  base = `http://localhost:${(server.address() as AddressInfo).port}`
})

after(() => {
  server.close()
  rmSync(root, { recursive: true, force: true })
})

test('every response carries the security headers', async () => {
  const res = await fetch(`${base}/notes.txt`)
  assert.equal(res.status, 200)
  for (const [name, value] of Object.entries(SECURITY_HEADERS))
    assert.equal(res.headers.get(name), value, name)
})

test('a page allows only its own scripts and the inline scripts it carries, by hash', async () => {
  const res = await fetch(`${base}/`)
  const policy = res.headers.get('Content-Security-Policy') ?? ''
  const hash = createHash('sha256').update(INLINE).digest('base64')
  assert.ok(policy.startsWith(SECURITY_HEADERS['Content-Security-Policy']))
  assert.match(
    policy,
    new RegExp(`script-src 'self' 'sha256-${hash.replace(/[+/]/g, '\\$&')}'( 'sha256-[^']+')*(;|$)`)
  )
  assert.doesNotMatch(policy, /unsafe-inline/)
  assert.equal(policy, pagePolicy(PAGE))
})

test('the inline script of an example widget runs in its sandboxed frame, by hash only', () => {
  const examples = mkdtempSync(join(tmpdir(), 'docs-widgets-'))
  try {
    const widget = "\n  parent.postMessage({ ready: true }, '*')\n"
    mkdirSync(join(examples, 'app-frame'))
    writeFileSync(
      join(examples, 'app-frame/default.vue'),
      `<script setup>\n  const html = \`<p>Hi</p><script>${widget}<\${'/'}script>\`\n</script>`
    )
    const hashes = widgetScriptHashes(examples)
    const expected = `'sha256-${createHash('sha256').update(widget).digest('base64')}'`
    assert.deepEqual(hashes, [expected])
    const policy = pagePolicy(PAGE, hashes)
    assert.ok(policy.includes(expected))
    assert.doesNotMatch(policy, /unsafe-inline/)
  } finally {
    rmSync(examples, { recursive: true, force: true })
  }
  const shipped = widgetScriptHashes()
  assert.ok(shipped.length > 0, 'the McpAppFrame example widget is found')
  assert.ok(shipped.every((hash) => pagePolicy(PAGE).includes(hash)))
})

test('the build manifests under .vite are never served', async () => {
  const res = await fetch(`${base}/.vite/ssr-manifest.json`)
  assert.equal(res.status, 404)
  assert.ok(!(await res.text()).includes('/abs/build/host/path'))
  assert.equal(res.headers.get('X-Content-Type-Options'), 'nosniff')
})

test('the demos are previewed through this server, so a client route carries the same policy', async () => {
  const demos = JSON.parse(
    (await import('node:fs')).readFileSync(
      new URL('../../demos/package.json', import.meta.url),
      'utf8'
    )
  ) as { scripts: Record<string, string> }
  assert.match(demos.scripts.preview, /\.\.\/docs\/scripts\/serve\.mjs --root dist --spa/)
  const spa = await serve(0, { root, spa: true, tls: null })
  try {
    const port = (spa.address() as AddressInfo).port
    const response = await fetch(`http://localhost:${port}/resources/edit`)
    assert.equal(response.status, 200)
    assert.equal(response.headers.get('x-content-type-options'), 'nosniff')
    const hash = createHash('sha256').update(INLINE).digest('base64')
    assert.match(
      response.headers.get('content-security-policy') ?? '',
      new RegExp(`script-src 'self' 'sha256-${hash.replace(/[+/]/g, '\\$&')}'`)
    )
  } finally {
    spa.close()
  }
})

test('a file rebuilt in place is served fresh, without a restart', async () => {
  writeFileSync(join(root, 'build.txt'), 'first build')
  assert.equal(await (await fetch(`${base}/build.txt`)).text(), 'first build')
  writeFileSync(join(root, 'build.txt'), 'second build, longer')
  assert.equal(await (await fetch(`${base}/build.txt`)).text(), 'second build, longer')
})

test('hashed app assets are cached for good, so a preview frame reuses the page stylesheet', () => {
  assert.equal(
    cachePolicy('/_app/main-BmiKplRZ.css', '.css'),
    'public, max-age=31536000, immutable'
  )
  assert.equal(cachePolicy('/_app/app-BSxDwI2_.js', '.js'), 'public, max-age=31536000, immutable')
  assert.equal(cachePolicy('/components/button/index.html', '.html'), 'no-cache')
  assert.equal(cachePolicy('/notes.txt', '.txt'), null)
  assert.equal(cachePolicy('/_app/logo.svg', '.svg'), null)
})

test('a malformed percent sign gets the not-found answer and the server keeps running', async () => {
  assert.equal((await fetch(`${base}/%`)).status, 404)
  assert.equal((await fetch(`${base}/notes.txt`)).status, 200)
})

test('a page is served no-cache', async () => {
  const response = await fetch(`${base}/`)
  assert.equal(response.headers.get('cache-control'), 'no-cache')
})
