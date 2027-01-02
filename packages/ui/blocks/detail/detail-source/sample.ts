import type { DetailSourceFile } from './detail-source.vue'

const indexBefore = `import { route } from './router.js'

export default {
  async fetch(request, env) {
    const response = await route(request, env)
    response.headers.set('x-powered-by', 'acme-store')
    return response
  }
}
`

const indexAfter = `import { route } from './router.js'
import { withCache } from './lib/cache.js'

export default {
  async fetch(request, env) {
    const response = await withCache(request, () => route(request, env))
    response.headers.set('x-powered-by', 'acme-store')
    response.headers.set('x-version', env.VERSION)
    return response
  }
}
`

const routerCode = `const routes = {
  '/': () => fetch('https://origin.example.com/index.html'),
  '/api/products': () => fetch('https://api.example.com/products'),
  '/api/cart': (request) => fetch('https://api.example.com/cart', request)
}

export function route(request) {
  const { pathname } = new URL(request.url)
  const handler = routes[pathname]
  if (!handler) return new Response('Not found', { status: 404 })
  return handler(request)
}
`

const cacheCode = `const TTL_SECONDS = 300

export async function withCache(request, load) {
  if (request.method !== 'GET') return load()
  const cache = await caches.open('acme-store')
  const hit = await cache.match(request)
  if (hit) return hit
  const response = await load()
  if (response.ok) {
    const copy = new Response(response.body, response)
    copy.headers.set('cache-control', \`public, max-age=\${TTL_SECONDS}\`)
    await cache.put(request, copy.clone())
    return copy
  }
  return response
}
`

const configBefore = `export default {
  build: {
    entry: 'src/index.js',
    preset: 'javascript'
  },
  cache: [
    { name: 'static', browser: { maxAgeSeconds: 3600 }, edge: { maxAgeSeconds: 3600 } }
  ]
}
`

const configAfter = `export default {
  build: {
    entry: 'src/index.js',
    preset: 'javascript'
  },
  cache: [
    { name: 'static', browser: { maxAgeSeconds: 86400 }, edge: { maxAgeSeconds: 86400 } },
    { name: 'api', browser: { maxAgeSeconds: 0 }, edge: { maxAgeSeconds: 300 } }
  ]
}
`

const packageCode = `{
  "name": "acme-store",
  "version": "1.4.0",
  "private": true,
  "type": "module",
  "scripts": {
    "build": "azion build",
    "dev": "azion dev"
  },
  "devDependencies": {
    "azion": "^2.0.0"
  }
}
`

const stylesCode = `:root {
  color-scheme: light dark;
  font-family: system-ui, sans-serif;
}

body {
  margin: 0;
  line-height: 1.5;
}

.product-card {
  display: grid;
  gap: 0.75rem;
  padding: 1rem;
  border-radius: 0.5rem;
}
`

const readmeCode = `# acme-store

The storefront of Acme, served from Azion.

## Develop

Run \`npm run dev\` and open http://localhost:3333.

## Deploy

Push to main; the version builds and deploys on its own.
`

const handler = (name: string, url: string) => `export async function ${name}(request) {
  const response = await fetch('${url}', request)
  if (!response.ok) throw new Error('${name} failed: ' + response.status)
  return response
}
`

const testCode = (subject: string) => `import { describe, expect, it } from 'vitest'

import { ${subject} } from '../src/${subject === 'route' ? 'router' : 'lib/cache'}.js'

describe('${subject}', () => {
  it('is a function', () => {
    expect(typeof ${subject}).toBe('function')
  })
})
`

const projectFiles: DetailSourceFile[] = [
  {
    path: '.github/workflows/deploy.yml',
    code: `name: Deploy
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci
      - run: npx azion deploy
`
  },
  {
    path: 'public/index.html',
    code: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Acme store</title>
    <link rel="stylesheet" href="./styles.css" />
  </head>
  <body>
    <main id="app"></main>
  </body>
</html>
`
  },
  {
    path: 'public/favicon.svg',
    code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><circle cx="8" cy="8" r="7" /></svg>
`
  },
  { path: 'public/robots.txt', code: 'User-agent: *\nAllow: /\n' },
  {
    path: 'scripts/seed.js',
    code: `const products = [
  { id: 'p-100', name: 'Desk lamp', price: 49 },
  { id: 'p-101', name: 'Notebook', price: 12 }
]

console.log(JSON.stringify(products, null, 2))
`
  },
  {
    path: 'src/config.js',
    code: `export const config = {
  origin: 'https://origin.example.com',
  api: 'https://api.example.com',
  cacheTtl: 300
}
`
  },
  {
    path: 'src/errors.js',
    code: `export const notFound = () => new Response('Not found', { status: 404 })

export const failed = (error) =>
  new Response(error.message, { status: 502, headers: { 'content-type': 'text/plain' } })
`
  },
  {
    path: 'src/headers.js',
    code: `export const securityHeaders = {
  'strict-transport-security': 'max-age=31536000',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin'
}
`
  },
  {
    path: 'src/logger.js',
    code: `export const log = (request, response) =>
  console.log(request.method, new URL(request.url).pathname, response.status)
`
  },
  {
    path: 'src/analytics.js',
    code: `export const track = (event, data) =>
  fetch('https://api.example.com/events', { method: 'POST', body: JSON.stringify({ event, data }) })
`
  },
  {
    path: 'src/i18n.js',
    code: `export const locales = ['en-US', 'es', 'pt-BR']

export const localeOf = (request) =>
  locales.find((locale) => request.headers.get('accept-language')?.startsWith(locale)) ?? 'en-US'
`
  },
  {
    path: 'src/images.js',
    code: `export const resize = (url, width) => \`\${url}?ims=\${width}x\`
`
  },
  {
    path: 'src/redirects.js',
    code: `export const redirects = {
  '/shop': '/products',
  '/basket': '/cart'
}
`
  },
  {
    path: 'src/sitemap.js',
    code: `export const sitemap = (paths) =>
  paths.map((path) => \`<url><loc>https://example.com\${path}</loc></url>\`).join('')
`
  },
  {
    path: 'src/types.ts',
    code: `export interface Product {
  id: string
  name: string
  price: number
}
`
  },
  {
    path: 'src/handlers/products.js',
    code: handler('products', 'https://api.example.com/products')
  },
  { path: 'src/handlers/cart.js', code: handler('cart', 'https://api.example.com/cart') },
  {
    path: 'src/handlers/checkout.js',
    code: handler('checkout', 'https://api.example.com/checkout')
  },
  {
    path: 'src/middleware/auth.js',
    code: `export const requireSession = (request) => {
  const session = request.headers.get('cookie')?.includes('session=')
  return session ? null : new Response('Sign in to continue', { status: 401 })
}
`
  },
  {
    path: 'src/middleware/cors.js',
    code: `export const cors = (response) => {
  response.headers.set('access-control-allow-origin', 'https://example.com')
  return response
}
`
  },
  {
    path: 'src/lib/kv.js',
    code: `const store = new Map()

export const get = (key) => store.get(key)
export const set = (key, value) => store.set(key, value)
`
  },
  { path: 'tests/router.test.js', code: testCode('route') },
  { path: 'tests/cache.test.js', code: testCode('withCache') },
  { path: '.editorconfig', code: 'root = true\n\n[*]\nindent_style = space\nindent_size = 2\n' },
  { path: '.gitignore', code: 'node_modules\n.edge\ndist\n' },
  { path: '.nvmrc', code: '24\n' },
  {
    path: 'CHANGELOG.md',
    code: `# Changelog

## 1.4.0

- Cache product pages at the edge.
- Send the version in a response header.
`
  },
  { path: 'LICENSE', code: 'MIT License\n\nCopyright (c) 2026 Acme Inc.\n' },
  {
    path: 'tsconfig.json',
    code: `{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "checkJs": true,
    "noEmit": true
  },
  "include": ["src", "tests"]
}
`
  },
  {
    path: 'vitest.config.js',
    code: `import { defineConfig } from 'vitest/config'

export default defineConfig({ test: { include: ['tests/**/*.test.js'] } })
`
  }
]

export const sampleSourceName = 'acme-store'

export const sampleSourceFiles: DetailSourceFile[] = [
  { path: 'src/index.js', code: indexAfter },
  { path: 'src/router.js', code: routerCode },
  { path: 'src/lib/cache.js', code: cacheCode },
  { path: 'public/styles.css', code: stylesCode },
  { path: 'azion.config.js', code: configAfter },
  { path: 'package.json', code: packageCode },
  { path: 'README.md', code: readmeCode },
  ...projectFiles
]

export const sampleSourceChanges: DetailSourceFile[] = [
  { path: 'src/index.js', code: indexAfter, original: indexBefore },
  { path: 'src/router.js', code: routerCode, original: routerCode },
  { path: 'src/lib/cache.js', code: cacheCode, original: '' },
  { path: 'public/styles.css', code: stylesCode },
  { path: 'azion.config.js', code: configAfter, original: configBefore },
  { path: 'package.json', code: packageCode },
  { path: 'README.md', code: readmeCode },
  ...projectFiles
]

export const sampleSelectedKey = 'src/index.js'
