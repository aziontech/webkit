import { chromium } from 'playwright'

import { firstPaintProbe, lateElements } from './lib/first-paint-probe.mjs'
import { serve } from './serve.mjs'

const ROUTES = [
  '/',
  '/brand',
  '/brand/logo',
  '/foundations',
  '/foundations/color',
  '/foundations/motion',
  '/foundations/internationalization',
  '/foundations/right-to-left',
  '/product-ui',
  '/components',
  '/components/button',
  '/components/data-table',
  '/blocks',
  '/blocks/view/view-table',
  '/product-ui/demos',
  '/product-ui/demos/applications',
  '/patterns/ai-surfaces',
  '/marketing/assets',
  '/ai/generative-ui',
  '/this-page-does-not-exist'
]
const VIEWPORTS = {
  phone: { width: 390, height: 844 },
  desktop: { width: 1440, height: 900 }
}
const SAVED = [
  { theme: 'light', dir: 'rtl', 'package-manager': 'yarn' },
  { theme: 'dark', 'package-manager': 'bun' }
]
const SAVED_ROUTES = [
  '/',
  '/components/button',
  '/components/data-table',
  '/blocks/view/view-table'
]

const server = await serve(0)
const origin = `http://localhost:${server.address().port}`
const browser = await chromium.launch()
const failures = []

async function snapshot(route, viewport, settled) {
  const context = await browser.newContext({ viewport, reducedMotion: 'reduce' })
  if (!settled) await context.route(/\/(docs\.js|_app\/.*\.js)(\?|$)/, (request) => request.abort())
  const page = await context.newPage()
  await page.goto(origin + route, { waitUntil: settled ? 'networkidle' : 'load' })
  if (settled) await page.waitForTimeout(2500)
  const boxes = await page.evaluate(firstPaintProbe)
  await context.close()
  return boxes
}

for (const route of ROUTES) {
  for (const [name, viewport] of Object.entries(VIEWPORTS)) {
    const [painted, settled] = await Promise.all([
      snapshot(route, viewport, false),
      snapshot(route, viewport, true)
    ])
    const { late, moved } = lateElements(painted, settled)
    if (moved.length)
      console.log(`  ${route} at ${name}: ${moved.length} element(s) moved by a preview that grew`)
    const line = late.length
      ? `✗ ${route} at ${name}: ${late.length} element(s) the first paint lacks\n` +
        late
          .slice(0, 12)
          .map(
            (box) => `  ${box.tag} "${box.text}" at ${box.x},${box.y} (${box.width}×${box.height})`
          )
          .join('\n')
      : `✓ ${route} at ${name}`
    console.log(line)
    if (late.length) failures.push(line)
  }
}

async function savedSettings(route, viewport, saved) {
  const context = await browser.newContext({ viewport, reducedMotion: 'reduce' })
  await context.addInitScript((values) => {
    for (const [name, value] of Object.entries(values))
      localStorage.setItem(`azion-ui-docs:${name}`, value)
  }, saved)
  const page = await context.newPage()
  const problems = []
  page.on('console', (message) => {
    if (/hydration/i.test(message.text()))
      problems.push(message.text().replace(/\s+/g, ' ').slice(0, 200))
  })
  await page.goto(origin + route, { waitUntil: 'networkidle' })
  const checked = `[role="radio"][aria-label="${saved.theme}" i][aria-checked="true"]`
  await page
    .waitForSelector(checked, { state: 'attached', timeout: 10000 })
    .catch(() => problems.push(`the theme switcher does not show the saved ${saved.theme} theme`))
  await page.waitForTimeout(500)
  await context.close()
  return problems
}

for (const route of SAVED_ROUTES) {
  for (const [name, viewport] of Object.entries(VIEWPORTS)) {
    const runs = await Promise.all(SAVED.map((saved) => savedSettings(route, viewport, saved)))
    const problems = runs.flat()
    const line = problems.length
      ? `✗ ${route} at ${name} with saved settings:\n  ${problems.join('\n  ')}`
      : `✓ ${route} at ${name} with saved settings`
    console.log(line)
    if (problems.length) failures.push(line)
  }
}

await browser.close()
server.close()

if (failures.length) {
  console.error(
    '\nThe page HTML must hold every control and menu the settled page shows in the first ' +
      'screen (decision DB-9); render it on the server instead of only after mount. A control that ' +
      'reads a saved setting starts at the server default and takes the saved value once mounted.'
  )
  process.exit(1)
}
console.log(`\nfirst paint holds the settled page on ${ROUTES.length} routes at 2 widths.`)
