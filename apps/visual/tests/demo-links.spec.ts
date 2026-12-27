import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { expect, type Page, test } from '@playwright/test'

import { DEMOS, prepare } from './lib'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..')
const index = JSON.parse(readFileSync(join(ROOT, 'packages/ui/catalog/demos.json'), 'utf8')) as {
  routes: { path: string; url: string | null }[]
}
const MAX_VISITS = 400
const PAGES_AT_ONCE = 6
const NOT_FOUND = /not found/i

const origin = new URL(DEMOS).origin
const base = new URL(DEMOS).pathname.replace(/\/$/, '')
const appPath = (pathname: string, prefix: string) => {
  if (!prefix) return pathname
  if (pathname === prefix) return '/'
  return pathname.startsWith(`${prefix}/`) ? pathname.slice(prefix.length) : pathname
}
const inApp = (pathname: string) => appPath(pathname, base)

async function landedOnNotFound(page: Page) {
  if (NOT_FOUND.test(await page.title())) return true
  const heading = page.getByRole('heading', { level: 1 }).first()
  if (!(await heading.count())) return false
  return NOT_FOUND.test((await heading.textContent()) ?? '')
}

const outsideBase = (pathname: string) =>
  Boolean(base) && pathname !== base && !pathname.startsWith(`${base}/`)

async function links(page: Page) {
  const hrefs = await page.$$eval('a[href]', (anchors) =>
    anchors.map((anchor) => (anchor as HTMLAnchorElement).href)
  )
  const urls = hrefs.map((href) => new URL(href)).filter((url) => url.origin === origin)
  return {
    inside: urls
      .filter((url) => !outsideBase(url.pathname))
      .map((url) => inApp(url.pathname) + url.search),
    outside: urls.filter((url) => outsideBase(url.pathname)).map((url) => url.pathname)
  }
}

const CANCELED = /ERR_ABORTED|NS_BINDING_ABORTED|cancelled|canceled|Load request cancelled/i

test('demo links: the base path is stripped only on a segment boundary', () => {
  expect(appPath('/settings', '')).toBe('/settings')
  expect(appPath('/demos', '/demos')).toBe('/')
  expect(appPath('/demos/', '/demos')).toBe('/')
  expect(appPath('/demos/settings', '/demos')).toBe('/settings')
  expect(appPath('/demos-x/settings', '/demos')).toBe('/demos-x/settings')
  expect(appPath('/other', '/demos')).toBe('/other')
})

function watchErrors(page: Page) {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    const source = message.location().url
    if (message.type() !== 'error') return
    if (source && new URL(source, DEMOS).origin !== origin) return
    errors.push(message.text())
  })
  page.on('requestfailed', (request) => {
    const reason = request.failure()?.errorText ?? ''
    if (new URL(request.url()).origin !== origin || CANCELED.test(reason)) return
    errors.push(`failed ${request.url()} (${reason})`)
  })
  return errors
}

test('no in-app link of a demo lands on a not-found page or logs an error', async ({ browser }) => {
  test.setTimeout(20 * 60_000)
  const starts = index.routes.flatMap((route) => (route.url ? [route.url] : []))
  const queue = [...new Set(starts)]
  const seen = new Set(queue)
  const failures: string[] = []
  const escaping = new Set<string>()
  const pageErrors: string[] = []
  let visits = 0
  let busy = 0

  async function visit(page: Page, errors: string[], path: string) {
    errors.length = 0
    await page.goto(`${DEMOS}${path}`)
    await page.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => undefined)
    if (outsideBase(new URL(page.url()).pathname)) return
    if (errors.length) pageErrors.push(`${path}: ${[...new Set(errors)].join(' | ')}`)
    if (await landedOnNotFound(page)) {
      failures.push(path)
      return
    }
    if (!starts.includes(path)) return
    const found = await links(page)
    for (const pathname of found.outside) escaping.add(`${path} -> ${pathname}`)
    for (const link of found.inside) {
      if (seen.has(link)) continue
      seen.add(link)
      queue.push(link)
    }
  }

  async function crawl() {
    const context = await browser.newContext()
    const page = await context.newPage()
    await prepare(page, { theme: 'light', width: 1280 })
    const errors = watchErrors(page)
    while (visits < MAX_VISITS && (queue.length || busy)) {
      const path = queue.shift()
      if (!path) {
        await page.waitForTimeout(100)
        continue
      }
      visits++
      busy++
      try {
        await visit(page, errors, path)
      } finally {
        busy--
      }
    }
    await context.close()
  }

  await Promise.all(Array.from({ length: PAGES_AT_ONCE }, crawl))
  test.info().annotations.push({
    type: 'crawl',
    description: `${visits} pages visited, ${queue.length} left unvisited (cap ${MAX_VISITS})`
  })
  expect(queue, `more than ${MAX_VISITS} in-app links: raise the cap`).toEqual([])
  expect.soft(failures, 'these demo links land on a not-found page').toEqual([])
  expect.soft([...escaping], `these links leave the demos base ${base}`).toEqual([])
  expect.soft(pageErrors, 'these demo pages log an error').toEqual([])
})
