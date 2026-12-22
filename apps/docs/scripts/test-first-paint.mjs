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

await browser.close()
server.close()

if (failures.length) {
  console.error(
    '\nThe page HTML must hold every control and menu the settled page shows in the first ' +
      'screen (decision DB-9); render it on the server instead of only after mount.'
  )
  process.exit(1)
}
console.log(`\nfirst paint holds the settled page on ${ROUTES.length} routes at 2 widths.`)
