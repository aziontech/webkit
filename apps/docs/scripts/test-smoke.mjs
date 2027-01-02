import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { chromium } from 'playwright'

import { blockFrameRoutes, exampleFrameRoutes } from '../plugins/content.ts'
import { serve } from './serve.mjs'

const DIST = resolve(dirname(fileURLToPath(import.meta.url)), '../dist')
const require = createRequire(import.meta.url)
const AXE_SOURCE = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8')
const KNOWN_FILE = resolve(
  dirname(fileURLToPath(import.meta.url)),
  '../../../packages/ui/src/test/a11y-known.json'
)
const KNOWN = existsSync(KNOWN_FILE) ? JSON.parse(readFileSync(KNOWN_FILE, 'utf8')) : {}
const ACCEPTED = JSON.parse(
  readFileSync(
    resolve(
      dirname(fileURLToPath(import.meta.url)),
      '../../../packages/ui/src/test/a11y-accepted.json'
    ),
    'utf8'
  )
).exceptions
const COMPONENT_KNOWN = [
  {
    rule: 'aria-required-children',
    selector: 'table',
    source: 'examples/data-table/default.vue'
  },
  {
    rule: 'aria-required-children',
    selector: '[data-testid="navigation-menu__list"]',
    source: 'examples/navigation-menu/default.vue'
  }
]
const CONCURRENCY = Number(process.env.SMOKE_CONCURRENCY ?? 6)
const AXE_EVERY = Number(process.env.SMOKE_AXE_EVERY ?? 8)

const isRedirect = (file) => readFileSync(file, 'utf8').includes('http-equiv="refresh"')

function routes(dir = DIST, out = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) routes(path, out)
    else if (name === 'index.html' && !isRedirect(join(dir, name)))
      out.push(`/${relative(DIST, dir)}`.replace(/\/$/, '') || '/')
  }
  return out.sort()
}

const all = [...routes(), ...blockFrameRoutes(), ...exampleFrameRoutes()]
const only = process.env.SMOKE_ONLY
  ? all.filter((route) => route.includes(process.env.SMOKE_ONLY))
  : all
const axeRoutes = new Set(
  only.filter(
    (route, at) =>
      at % AXE_EVERY === 0 ||
      ['/', '/components', '/blocks', '/foundations', '/foundations/color'].includes(route)
  )
)

const server = await serve(0)
const origin = `http://localhost:${server.address().port}`
const browser = await chromium.launch()
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })

const failures = []
const axeFailures = []
let axeChecked = 0
let knownAzionUi = 0

const MOTION_WAIT = 15_000
const CLICK_AGAIN = 1000

const watchMotion = (el, wait) =>
  new Promise((done) => {
    const timing = ['offset', 'computedOffset', 'easing', 'composite']
    const moves = (animation) => {
      if (animation.effect.target.closest('button')) return false
      const frames = animation.effect.getKeyframes()
      return Object.keys(frames[0])
        .filter((key) => !timing.includes(key))
        .some((key) => frames.some((frame) => frame[key] !== frames[0][key]))
    }
    const until = performance.now() + wait
    const look = () => {
      if (el.getAnimations({ subtree: true }).some(moves)) done(true)
      else if (performance.now() > until) done(false)
      else requestAnimationFrame(look)
    }
    look()
  })

async function stillMotionSamples(page) {
  await page.waitForLoadState('networkidle')
  await page.waitForFunction(() => document.querySelector('#app')?.__vue_app__)
  const still = []
  const samples = page.locator('[data-motion-sample]')
  for (let at = 0; at < (await samples.count()); at += 1) {
    const sample = samples.nth(at)
    const moved = sample.evaluate(watchMotion, MOTION_WAIT)
    let seen = null
    while (seen === null) {
      await sample.getByRole('button').click()
      seen = await Promise.race([moved, page.waitForTimeout(CLICK_AGAIN).then(() => null)])
    }
    if (!seen) still.push(await sample.getAttribute('data-motion-sample'))
  }
  return still
}

async function visit(route) {
  const page = await context.newPage()
  const errors = []
  page.on('console', (message) => {
    if (message.type() !== 'error') return
    const url = message.location()?.url ?? ''
    if (url && !url.startsWith(origin)) return
    errors.push(message.text())
  })
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`))
  const stylesheets = new Map()
  page.on('response', (response) => {
    if (response.url().startsWith(origin) && response.status() >= 400)
      errors.push(`${response.status()} ${response.url().slice(origin.length)}`)
    if (
      response.request().resourceType() === 'stylesheet' &&
      response.frame() === page.mainFrame()
    ) {
      const path = response.url().slice(origin.length)
      stylesheets.set(path, (stylesheets.get(path) ?? 0) + 1)
    }
  })
  try {
    const response = await page.goto(origin + route, { waitUntil: 'load', timeout: 60000 })
    if (!response || response.status() >= 400) errors.push(`status ${response?.status()}`)
    if (/^\/frame\/\w+\//.test(route))
      await page.locator('[data-frame][data-ready]').waitFor({ state: 'attached', timeout: 30000 })
    await page.waitForTimeout(400)
    const text = await page.evaluate(() => document.body.innerText.trim().length)
    if (!route.startsWith('/frame') && text < 20) errors.push('empty page')
    for (const [path, count] of stylesheets)
      if (count > 1) errors.push(`stylesheet ${path} loaded ${count} times`)
    if (!route.startsWith('/frame')) {
      const headings = await page.evaluate(
        () =>
          [...document.querySelectorAll('h1')].filter(
            (h) => h.getClientRects().length && !h.closest('[data-example]')
          ).length
      )
      if (headings !== 1) errors.push(`${headings} visible h1 headings, not one`)
    }
    if (route === '/foundations/motion') {
      const still = await stillMotionSamples(page)
      if (still.length) errors.push(`motion samples that do not move: ${still.join(', ')}`)
    }
    if (axeRoutes.has(route)) {
      await page.evaluate(AXE_SOURCE)
      const result = await page.evaluate(
        async ({ known, chrome, accepted }) => {
          const style = document.createElement('style')
          style.textContent =
            '*,*::before,*::after{transition:none!important;animation:none!important}'
          document.head.append(style)
          const out = []
          let skipped = 0
          for (const theme of ['dark', 'light']) {
            const root = document.documentElement
            root.dataset.theme = theme
            await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
            const listed = known[theme] ?? {}
            const check = () =>
              globalThis.axe.run(document, {
                runOnly: {
                  type: 'tag',
                  values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
                }
              })
            let run = await check()
            if (run.violations.length) {
              await new Promise((done) => setTimeout(done, 500))
              run = await check()
            }
            for (const violation of run.violations) {
              const nodes = violation.nodes.filter((node) => {
                const element = document.querySelector(node.target.join(' '))
                if (
                  accepted.some(
                    (entry) =>
                      entry.rule === violation.id &&
                      entry.themes.includes(theme) &&
                      element?.closest(entry.selector)
                  )
                )
                  return false
                const host = element?.closest('[data-example], [data-source]')
                const source = host?.dataset.example
                  ? `examples/${host.dataset.example}`
                  : host?.dataset.source
                const isKnown =
                  (source && listed[source]?.includes(violation.id)) ||
                  chrome.some(
                    (entry) =>
                      entry.rule === violation.id &&
                      element?.matches(entry.selector) &&
                      listed[entry.source]?.includes(entry.rule)
                  )
                if (isKnown) skipped++
                return !isKnown
              })
              if (!nodes.length) continue
              out.push({
                id: `${violation.id} [${theme}]`,
                impact: violation.impact,
                nodes: nodes.length,
                target: nodes[0].target.join(' '),
                summary: nodes[0].failureSummary?.split('\n').slice(1).join(' ')
              })
            }
          }
          style.remove()
          return { violations: out, known: skipped }
        },
        { known: KNOWN, chrome: COMPONENT_KNOWN, accepted: ACCEPTED }
      )
      knownAzionUi += result.known
      axeChecked++
      if (result.violations.length) axeFailures.push({ route, violations: result.violations })
    }
  } catch (error) {
    errors.push(`navigation: ${error.message}`)
  }
  if (errors.length) failures.push({ route, errors: [...new Set(errors)] })
  await page.close()
}

const queue = [...only]
await Promise.all(
  Array.from({ length: CONCURRENCY }, async () => {
    while (queue.length) await visit(queue.shift())
  })
)

await browser.close()
server.close()

for (const failure of failures) {
  console.log(`\n✗ ${failure.route}`)
  for (const error of failure.errors.slice(0, 8)) console.log(`    ${error.slice(0, 300)}`)
}
for (const failure of axeFailures) {
  console.log(`\n✗ axe ${failure.route}`)
  for (const v of failure.violations)
    console.log(
      `    ${v.id} (${v.impact}) ×${v.nodes}: ${v.target} — ${v.summary ?? ''}`.slice(0, 500)
    )
}
console.log(
  `\nRoutes: ${only.length}, console/page errors on ${failures.length}; axe (dark + light) on ${axeChecked}, violations on ${axeFailures.length}; known Azion UI findings listed in packages/ui/src/test/a11y-known.json: ${knownAzionUi} nodes`
)
process.exit(failures.length || axeFailures.length ? 1 : 0)
