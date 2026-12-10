import { createRequire } from 'node:module'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

import {
  COLLECT_NAVIGATION_SCRIPT,
  NAVIGATION_RULE,
  navigationFindings
} from './navigation-levels.js'
import { COLLECT_ROUTE_SCRIPT, readWaivers, UNKNOWN_PATH } from './route-checks.js'
import { routeFindings, unknownRouteFindings } from './route-findings.js'
import { PACKAGE_NAME } from './source.js'

const finding = (message, extra = {}) => ({
  source: 'navigation',
  severity: 'error',
  message,
  ...extra
})

export function parseUrls(value) {
  return String(value ?? '')
    .split(',')
    .map((url) => url.trim())
    .filter(Boolean)
}

async function loadChromium(projectDir) {
  try {
    const require = createRequire(join(projectDir, 'package.json'))
    const mod = await import(pathToFileURL(require.resolve('playwright')).href)
    return mod.chromium ?? mod.default?.chromium ?? null
  } catch {
    return null
  }
}

const firstLine = (error) => String(error?.message || error).split('\n')[0]

const asFinding = (url) => (f) =>
  finding(f.message, { source: 'routes', file: url, rule: f.rule, severity: f.severity })

async function checkRoute(browser, url, timeout, context) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout })
    const snapshot = await page.evaluate(COLLECT_NAVIGATION_SCRIPT)
    const route = await page.evaluate(COLLECT_ROUTE_SCRIPT)
    if (route.rail) context.rail = true
    return [
      ...navigationFindings(snapshot).map((f) =>
        finding(f.message, { file: url, rule: f.rule, route: f.route })
      ),
      ...routeFindings(route, context.waivers).map(asFinding(url))
    ]
  } catch (error) {
    return [
      finding(`could not check the navigation levels of this route: ${firstLine(error)}`, {
        file: url,
        rule: NAVIGATION_RULE
      })
    ]
  } finally {
    await page.close()
  }
}

function unknownUrl(url) {
  const base = new URL(url)
  if (base.hash.startsWith('#/')) return `${base.origin}${base.pathname}#${UNKNOWN_PATH}`
  return `${base.origin}${UNKNOWN_PATH}`
}

async function checkUnknownRoute(browser, first, timeout, context) {
  const url = unknownUrl(first)
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout })
    const route = await page.evaluate(COLLECT_ROUTE_SCRIPT)
    return unknownRouteFindings(route, { rail: context.rail }).map(asFinding(url))
  } catch {
    return []
  } finally {
    await page.close()
  }
}

const NO_PLAYWRIGHT = () =>
  finding(
    `--url drives the routes in a browser and needs Playwright in this project: install it with ` +
      `\`npm i -D playwright && npx playwright install chromium\`, then run \`npx ${PACKAGE_NAME} ` +
      `check --url <url>\` again.`
  )

export async function runNavigationCheck(projectDir, urls, { timeout = 30000, chromium } = {}) {
  if (!urls.length) return []
  const engine = chromium ?? (await loadChromium(projectDir))
  if (!engine) return [NO_PLAYWRIGHT()]

  let browser
  try {
    browser = await engine.launch()
  } catch (error) {
    return [
      finding(
        `Chromium did not start (${firstLine(error)}): run \`npx playwright install chromium\`.`
      )
    ]
  }

  const findings = []
  const context = { waivers: readWaivers(projectDir), rail: false }
  try {
    for (const url of urls) findings.push(...(await checkRoute(browser, url, timeout, context)))
    findings.push(...(await checkUnknownRoute(browser, urls[0], timeout, context)))
  } finally {
    await browser.close()
  }
  return findings
}
