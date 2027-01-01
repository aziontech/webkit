import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { createSecureServer } from 'node:http2'
import { dirname, extname, join, normalize, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { brotliCompressSync, constants, gzipSync } from 'node:zlib'

import { TYPES } from './lib/content-types.mjs'

const DIST = resolve(dirname(fileURLToPath(import.meta.url)), '../dist')

const FRAME_SHELLS = ['/frame/example/', '/frame/block/']

const DEMOS_APP = /^\/demos(\/|$)/

const EXAMPLES = resolve(dirname(fileURLToPath(import.meta.url)), '../../../packages/ui/examples')

export const SECURITY_HEADERS = {
  'Content-Security-Policy': "frame-ancestors 'self'; object-src 'none'; base-uri 'self'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin'
}

const INLINE_SCRIPT = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi
const DATA_BLOCK = /\btype\s*=\s*["']?application\/(?:ld\+)?json/i

const SPECULATION = /\btype\s*=\s*["']?speculationrules/i

const WIDGET_SCRIPT = /<script>([\s\S]*?)<\$\{'\/'\}script>/g

const scriptHash = (code) => `'sha256-${createHash('sha256').update(code).digest('base64')}'`

export function widgetScriptHashes(root = EXAMPLES) {
  if (!existsSync(root)) return []
  const hashes = new Set()
  for (const entry of readdirSync(root, { recursive: true })) {
    const file = String(entry)
    if (!file.endsWith('.vue')) continue
    for (const [, code] of readFileSync(join(root, file), 'utf8').matchAll(WIDGET_SCRIPT)) {
      if (!code.includes('\\') && !code.includes('${')) hashes.add(scriptHash(code))
    }
  }
  return [...hashes].sort()
}

const WIDGET_HASHES = widgetScriptHashes()

function inlineHashes(html) {
  const hashes = []
  for (const [, attributes, code] of html.matchAll(INLINE_SCRIPT))
    if (!/\bsrc\s*=/i.test(attributes) && !DATA_BLOCK.test(attributes))
      hashes.push(scriptHash(code))
  return hashes
}

export function sitePolicies(pages, widgetHashes = WIDGET_HASHES) {
  const scripts = new Set()
  for (const html of pages)
    for (const [script, attributes] of html.matchAll(INLINE_SCRIPT))
      if (SPECULATION.test(attributes)) scripts.add("'inline-speculation-rules'")
      else for (const hash of inlineHashes(script)) scripts.add(hash)
  for (const hash of widgetHashes) scripts.add(hash)
  return [
    `${SECURITY_HEADERS['Content-Security-Policy']}; worker-src 'self' blob:`,
    `script-src 'self' ${[...scripts].sort().join(' ')}`.trim()
  ]
}

export const pagePolicy = (html, widgetHashes = WIDGET_HASHES) =>
  policyOf(inlineHashes(html), widgetHashes)

function policyOf(pageHashes, widgetHashes) {
  const hashes = new Set([...pageHashes, ...widgetHashes])
  return [
    SECURITY_HEADERS['Content-Security-Policy'],
    `script-src 'self' ${[...hashes].join(' ')}`.trim(),
    "worker-src 'self' blob:"
  ].join('; ')
}

const COMPRESSIBLE = new Set(['.html', '.js', '.css', '.json', '.md', '.txt', '.svg'])

const ENCODERS = {
  br: (raw) =>
    brotliCompressSync(raw, {
      params: {
        [constants.BROTLI_PARAM_QUALITY]: 5,
        [constants.BROTLI_PARAM_SIZE_HINT]: raw.length
      }
    }),
  gzip: (raw) => gzipSync(raw, { level: 6 })
}

function pickEncoding(header) {
  const accepted = String(header ?? '')
    .split(',')
    .map((part) => part.trim().split(';')[0])
  return Object.keys(ENCODERS).find((name) => accepted.includes(name)) ?? null
}

function tlsFromEnv() {
  const { TLS_KEY: key, TLS_CERT: cert } = process.env
  return key && cert ? { key: readFileSync(key), cert: readFileSync(cert) } : null
}

function decodePath(pathname) {
  try {
    return decodeURIComponent(pathname)
  } catch {
    return null
  }
}

function locator(root, spa) {
  const locate = (pathname) => {
    if (pathname.split('/').some((segment) => segment.startsWith('.'))) return null
    const decoded = decodePath(pathname)
    if (decoded === null) return null
    const file = normalize(join(root, decoded))
    if (!file.startsWith(root)) return null
    if (existsSync(file) && statSync(file).isFile()) return file
    const page = join(file, 'index.html')
    if (existsSync(page)) return page
    if (existsSync(`${file}.html`)) return `${file}.html`
    const shell = FRAME_SHELLS.find((path) => path !== pathname && pathname.startsWith(path))
    if (shell) return locate(shell)
    if (DEMOS_APP.test(pathname) && !extname(pathname) && pathname !== '/demos/')
      return locate('/demos/')
    if (spa && !extname(pathname)) return join(root, 'index.html')
    return null
  }
  return locate
}

const STABLE_ENTRY = /^\/docs\.(js|css)$/
const HASHED_ASSET = /^\/_app\/.+-[\w-]{8}\.[a-z0-9]+$/

export function cachePolicy(pathname, type) {
  if (HASHED_ASSET.test(pathname)) return 'public, max-age=31536000, immutable'
  return type === '.html' || STABLE_ENTRY.test(pathname) ? 'no-cache' : null
}

function responder(root, spa) {
  const locate = locator(root, spa)
  const encoded = new Map()
  const policies = new Map()
  const version = (file) => {
    const { mtimeMs, size } = statSync(file)
    return `${mtimeMs}:${size}:${file}`
  }
  const policy = (file) => {
    const key = version(file)
    if (!policies.has(key)) policies.set(key, pagePolicy(readFileSync(file, 'utf8')))
    return policies.get(key)
  }
  const body = (file, encoding) => {
    const key = `${encoding}:${version(file)}`
    if (!encoded.has(key)) {
      const raw = readFileSync(file)
      encoded.set(key, encoding ? ENCODERS[encoding](raw) : raw)
    }
    return encoded.get(key)
  }
  return (req, res) => {
    const { pathname } = new URL(req.url ?? '/', 'http://localhost')
    const file = locate(pathname)
    const target = file ?? join(root, '404/index.html')
    if (!existsSync(target)) {
      res.writeHead(404, { ...SECURITY_HEADERS, 'Content-Type': TYPES['.txt'] })
      res.end('Not found')
      return
    }
    const type = extname(target)
    const encoding = COMPRESSIBLE.has(type) ? pickEncoding(req.headers['accept-encoding']) : null
    const payload = body(target, encoding)
    const cache = file ? cachePolicy(pathname, type) : null
    res.writeHead(file ? 200 : 404, {
      ...(cache ? { 'Cache-Control': cache } : {}),
      ...SECURITY_HEADERS,
      ...(type === '.html' ? { 'Content-Security-Policy': policy(target) } : {}),
      'Content-Type': TYPES[type] ?? 'application/octet-stream',
      'Content-Length': payload.length,
      Vary: 'Accept-Encoding',
      ...(encoding ? { 'Content-Encoding': encoding } : {})
    })
    res.end(req.method === 'HEAD' ? undefined : payload)
  }
}

export function serve(
  port = Number(process.env.PORT ?? 4173),
  { root = DIST, spa = false, tls = tlsFromEnv() } = {}
) {
  const respond = responder(resolve(root), spa)
  const server = tls
    ? createSecureServer({ ...tls, allowHTTP1: true }, respond)
    : createServer(respond)
  return new Promise((done) => server.listen(port, () => done(server)))
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({
    options: {
      root: { type: 'string' },
      spa: { type: 'boolean', default: false },
      port: { type: 'string' }
    }
  })
  const server = await serve(Number(values.port ?? process.env.PORT ?? 4173), {
    root: values.root ? resolve(values.root) : DIST,
    spa: values.spa
  })
  const scheme = tlsFromEnv() ? 'https' : 'http'
  console.log(`Azion UI ${values.root ?? 'docs'} on ${scheme}://localhost:${server.address().port}`)
}
