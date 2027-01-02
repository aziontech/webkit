import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const AXE = require.resolve('axe-core/axe.min.js')

const INVISIBLE = /[\u00ad\u200b-\u200f\u2060\u2066-\u2069]/g

export const plain = (text) => text.replace(INVISIBLE, '').replaceAll('’', "'")

export const SORRY =
  /(?:was|were|is|are) ?n[o']t|could ?n[o']t|can(?:no|')t|unable|failed|went wrong|not available|unavailable|did ?n[o']t|problem|unreachable/i
export const RETRY = /try again|retry|reload|refresh/i

export function chromium() {
  return require('playwright').chromium
}

export async function settle(page, ms = 700) {
  await page.waitForTimeout(ms)
}

export async function open(page, origin, path, network = 'ok') {
  await page.goto(`${origin}${path}${network === 'ok' ? '' : `?network=${network}`}`, {
    waitUntil: 'load'
  })
  if (network !== 'slow') await settle(page, 1200)
}

export const mainText = async (page) =>
  plain(await page.evaluate(() => (document.querySelector('main') ?? document.body).innerText))

export const bodyText = async (page) => plain(await page.evaluate(() => document.body.innerText))

export const requests = (page) => page.evaluate(() => window.sentRequests ?? [])

export async function firstVisible(locator) {
  for (const one of await locator.all()) if (await one.isVisible()) return one
  return null
}

export async function clickNamed(scope, name, roles = ['button', 'link']) {
  for (const role of roles) {
    const found = await firstVisible(scope.getByRole(role, { name }))
    if (!found) continue
    await found.click({ timeout: 3000 })
    return true
  }
  return false
}

export const dialog = (page) => page.locator('[role=dialog]:visible, [role=alertdialog]:visible')

export const invalidCount = (scope) => scope.locator('[aria-invalid="true"]').count()

export async function axeProblems(page) {
  await page.addScriptTag({ path: AXE })
  const { violations } = await page.evaluate(() =>
    window.axe.run(document, { resultTypes: ['violations'] })
  )
  return violations
    .filter(({ impact }) => impact === 'serious' || impact === 'critical')
    .map(({ id, nodes }) => `${id}: ${nodes[0].html.slice(0, 160)}`)
}

export const sidewaysPixels = (page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
