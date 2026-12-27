import { execFile, spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

import { chromium } from 'playwright'

import { serve } from './serve.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const DOCS_DIST = resolve(HERE, '../dist')
const DEMOS_DIST = resolve(HERE, '../../demos/dist')
const ACCEPTED = JSON.parse(
  readFileSync(resolve(HERE, '../../../packages/ui/src/test/a11y-accepted.json'), 'utf8')
).exceptions

const LIGHTHOUSE = 'lighthouse@12.8.2'
const RUNS = Number(process.env.LIGHTHOUSE_RUNS ?? 3)
const OUT = process.env.LIGHTHOUSE_OUT ? resolve(process.env.LIGHTHOUSE_OUT) : null

const BUDGET = { accessibility: 100, lcp: 2500, cls: 0.1, tbt: 200, inp: 200 }
const FRAME_BUDGET = { lcp: 3000 }
const REFERENCE_BENCHMARK = 4200
const MOBILE_SLOWDOWN = 4
const REFERENCE_LAYOUT_MS = 20

const SEARCH = [{ click: '[data-slot="search-trigger"]' }, { type: 'table' }, { press: 'Escape' }]

const VIEWPORTS = {
  mobile: {
    viewport: { width: 412, height: 823 },
    deviceScaleFactor: 1.75,
    isMobile: true,
    hasTouch: true
  },
  desktop: { viewport: { width: 1350, height: 940 } }
}

const PAGES = [
  { name: 'docs-home', site: 'docs', path: '/', preset: 'mobile', interaction: SEARCH },
  {
    name: 'docs-button',
    site: 'docs',
    path: '/components/button',
    preset: 'mobile',
    interaction: SEARCH
  },
  { name: 'demos-resources', site: 'demos', path: '/console/resources', preset: 'desktop' },
  {
    name: 'docs-data-table',
    site: 'docs',
    path: '/components/data-table',
    preset: 'desktop',
    interaction: SEARCH
  },
  {
    name: 'docs-color',
    site: 'docs',
    path: '/foundations/color',
    preset: 'mobile',
    interaction: SEARCH
  },
  {
    name: 'frame-dashboard-analytics',
    site: 'docs',
    path: '/frame/block/dashboard/dashboard-analytics/default',
    preset: 'desktop',
    budget: FRAME_BUDGET
  },
  {
    name: 'frame-example-chart',
    site: 'docs',
    path: '/frame/example/chart/default',
    preset: 'mobile',
    budget: FRAME_BUDGET
  }
]

function certificate() {
  const dir = mkdtempSync(join(tmpdir(), 'azion-ui-lighthouse-'))
  const key = join(dir, 'key.pem')
  const cert = join(dir, 'cert.pem')
  const made = spawnSync(
    'openssl',
    [
      'req',
      '-x509',
      '-newkey',
      'rsa:2048',
      '-nodes',
      '-days',
      '1',
      '-subj',
      '/CN=localhost',
      '-keyout',
      key,
      '-out',
      cert
    ],
    { stdio: 'ignore' }
  )
  if (made.status !== 0) throw new Error('openssl could not create the local TLS certificate')
  const tls = { key: readFileSync(key), cert: readFileSync(cert) }
  rmSync(dir, { recursive: true, force: true })
  return tls
}

async function lighthouse(url, preset, slowdown = MOBILE_SLOWDOWN) {
  const { stdout } = await promisify(execFile)(
    'npx',
    [
      '--yes',
      LIGHTHOUSE,
      url,
      '--quiet',
      '--output=json',
      '--output-path=stdout',
      '--only-categories=accessibility,performance',
      '--chrome-flags=--headless=new --no-sandbox --ignore-certificate-errors',
      ...(preset === 'desktop'
        ? ['--preset=desktop']
        : [`--throttling.cpuSlowdownMultiplier=${slowdown}`])
    ],
    {
      encoding: 'utf8',
      maxBuffer: 256 * 1024 * 1024,
      env: { ...process.env, CHROME_PATH: chromium.executablePath() }
    }
  )
  return JSON.parse(stdout)
}

function failingA11yAudits(report) {
  const refs = report.categories.accessibility.auditRefs.filter((ref) => ref.weight > 0)
  return refs
    .map((ref) => report.audits[ref.id])
    .filter((audit) => audit.score !== null && audit.score < 1)
}

async function unacceptedNodes(browser, url, audit) {
  const page = await browser.newPage({ ignoreHTTPSErrors: true })
  await page.goto(url, { waitUntil: 'networkidle' })
  const paths = (audit.details?.items ?? []).map((item) => item.node?.path ?? '')
  const left = await page.evaluate(
    ({ paths, rule, accepted }) => {
      const theme = document.documentElement.dataset.theme ?? 'light'
      const resolveNode = (path) => {
        const steps = path.split(',')
        let node = document
        for (let at = 0; at < steps.length; at += 2) {
          const index = Number(steps[at])
          const children = [...node.childNodes].filter(
            (child) => child.nodeType !== Node.TEXT_NODE || (child.nodeValue ?? '').trim()
          )
          node = children[index]
          if (!node || node.nodeName !== steps[at + 1]) return null
        }
        return node instanceof Element ? node : null
      }
      return paths.filter((path) => {
        const element = path ? resolveNode(path) : null
        return !accepted.some(
          (entry) =>
            entry.rule === rule && entry.themes.includes(theme) && element?.closest(entry.selector)
        )
      })
    },
    { paths, rule: audit.id, accepted: ACCEPTED }
  )
  await page.close()
  return left.length
}

async function interactionDelay(url, preset, slowdown, steps) {
  const context = await browser.newContext({ ignoreHTTPSErrors: true, ...VIEWPORTS[preset] })
  const page = await context.newPage()
  await page.addInitScript(() => {
    const worst = new Map()
    globalThis.__interactionDelays = worst
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (!entry.interactionId) continue
        worst.set(
          entry.interactionId,
          Math.max(worst.get(entry.interactionId) ?? 0, entry.duration)
        )
      }
    }).observe({ type: 'event', durationThreshold: 16, buffered: true })
  })
  await page.goto(url, { waitUntil: 'networkidle' })
  const first = steps.find((step) => step.click)
  if (first) await page.locator(first.click).first().waitFor({ timeout: 30_000 })
  const cdp = await context.newCDPSession(page)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: preset === 'desktop' ? 1 : slowdown })
  for (const step of steps) {
    if (step.click) await page.locator(step.click).first().click()
    if (step.type) await page.keyboard.type(step.type, { delay: 80 })
    if (step.press) await page.keyboard.press(step.press)
    await page.waitForTimeout(300)
  }
  const inp = await page.evaluate(
    () =>
      new Promise((done) =>
        requestAnimationFrame(() =>
          setTimeout(() => done(Math.max(0, ...globalThis.__interactionDelays.values())), 0)
        )
      )
  )
  await context.close()
  return inp
}

function referenceTbt(report, factor) {
  const tbt = report.audits['total-blocking-time'].numericValue
  if (factor <= 1) return tbt
  const tasks = report.audits['long-tasks'].details?.items ?? []
  const blocking = (scale) =>
    tasks.reduce((sum, task) => sum + Math.max(0, task.duration / scale - 50), 0)
  const measured = blocking(1)
  return measured > 0 ? (tbt * blocking(factor)) / measured : tbt
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b)
  return sorted[Math.floor(sorted.length / 2)]
}

const tls = certificate()
const servers = {
  docs: await serve(0, { root: DOCS_DIST, tls }),
  demos: await serve(0, { root: DEMOS_DIST, spa: true, tls })
}
const browser = await chromium.launch({ args: ['--ignore-certificate-errors'] })
if (OUT) mkdirSync(OUT, { recursive: true })

async function calibratedSlowdown(url) {
  const report = await lighthouse(url, 'mobile')
  const benchmark = report.environment.benchmarkIndex
  const slowdown = Math.min(8, Math.max(1, (MOBILE_SLOWDOWN * benchmark) / REFERENCE_BENCHMARK))
  const desktop = Math.max(1, REFERENCE_BENCHMARK / benchmark)
  return {
    benchmark: Math.round(benchmark),
    slowdown: Number(slowdown.toFixed(2)),
    desktop: Number(desktop.toFixed(2))
  }
}

const layoutWork = `(() => {
  const host = document.createElement('div')
  document.body.append(host)
  const started = performance.now()
  host.innerHTML = Array.from({ length: 400 }, (_, row) =>
    '<div style="display:flex;gap:8px;padding:4px"><span style="flex:1;min-width:0">Row ' + row +
    ' of the reference list with a sentence that wraps on a phone</span><button>Open</button>' +
    '<ul><li>one</li><li>two</li></ul></div>').join('')
  void host.offsetHeight
  for (let step = 0; step < 4; step++) {
    host.style.width = 380 - step * 20 + 'px'
    void host.offsetHeight
  }
  const spent = performance.now() - started
  host.remove()
  return spent
})()`

async function layoutTime() {
  const page = await browser.newPage({ viewport: VIEWPORTS.mobile.viewport })
  await page.goto('about:blank')
  const times = []
  for (let run = 0; run < 30; run++) times.push(await page.evaluate(layoutWork))
  await page.close()
  return median(times.slice(5))
}

async function interactionSlowdown() {
  const layout = await layoutTime()
  const slowdown = Math.min(8, Math.max(1, (MOBILE_SLOWDOWN * REFERENCE_LAYOUT_MS) / layout))
  return { layout: Number(layout.toFixed(1)), slowdown: Number(slowdown.toFixed(2)) }
}

const interactionCalibration = await interactionSlowdown()
const calibration = await calibratedSlowdown(`https://localhost:${servers.docs.address().port}/`)
console.log(
  `CPU benchmark ${calibration.benchmark} (reference ${REFERENCE_BENCHMARK}): mobile CPU slowdown ${calibration.slowdown}x, desktop TBT and INP divided by ${calibration.desktop}`
)
console.log(
  `Layout reference ${interactionCalibration.layout} ms (reference ${REFERENCE_LAYOUT_MS}): mobile INP slowdown ${interactionCalibration.slowdown}x`
)

const failures = []
for (const target of PAGES) {
  const url = `https://localhost:${servers[target.site].address().port}${target.path}`
  const runs = []
  const audits = new Set()
  for (let run = 1; run <= RUNS; run++) {
    const report = await lighthouse(url, target.preset, calibration.slowdown)
    if (OUT) writeFileSync(join(OUT, `${target.name}-${run}.json`), JSON.stringify(report))
    const failing = []
    for (const audit of failingA11yAudits(report)) {
      const left = await unacceptedNodes(browser, url, audit)
      if (left || !audit.details?.items?.length) failing.push(`${audit.id} (${left} node(s))`)
    }
    failing.forEach((audit) => audits.add(audit))
    const factor = target.preset === 'desktop' ? calibration.desktop : 1
    runs.push({
      accessibility: failing.length ? Math.round(report.categories.accessibility.score * 100) : 100,
      lcp: report.audits['largest-contentful-paint'].numericValue,
      cls: report.audits['cumulative-layout-shift'].numericValue,
      tbt: referenceTbt(report, factor),
      inp: target.interaction
        ? (await interactionDelay(
            url,
            target.preset,
            interactionCalibration.slowdown,
            target.interaction
          )) / factor
        : null
    })
  }
  const budget = { ...BUDGET, ...target.budget }
  const result = {
    accessibility: Math.min(...runs.map((run) => run.accessibility)),
    lcp: Math.round(median(runs.map((run) => run.lcp))),
    cls: Number(median(runs.map((run) => run.cls)).toFixed(3)),
    tbt: Math.round(median(runs.map((run) => run.tbt))),
    inp: target.interaction ? Math.round(median(runs.map((run) => run.inp))) : null
  }
  console.log(
    `${target.name} (${target.preset}, median of ${RUNS}): accessibility ${result.accessibility}, LCP ${result.lcp} ms, CLS ${result.cls}, TBT ${result.tbt} ms${result.inp === null ? '' : `, INP ${result.inp} ms`}`
  )
  if (result.accessibility < budget.accessibility)
    failures.push(
      `${target.name}: accessibility ${result.accessibility}: ${[...audits].join(', ')}`
    )
  if (result.lcp > budget.lcp) failures.push(`${target.name}: LCP ${result.lcp} ms > ${budget.lcp}`)
  if (result.cls > budget.cls) failures.push(`${target.name}: CLS ${result.cls} > ${budget.cls}`)
  if (result.tbt > budget.tbt) failures.push(`${target.name}: TBT ${result.tbt} ms > ${budget.tbt}`)
  if (result.inp !== null && result.inp > budget.inp)
    failures.push(`${target.name}: INP ${result.inp} ms > ${budget.inp}`)
}

await browser.close()
for (const server of Object.values(servers)) server.close()

if (failures.length) {
  console.error(`check-lighthouse: ${failures.length} problem(s)\n${failures.join('\n')}`)
  process.exit(1)
}
console.log('check-lighthouse: every page meets the accessibility and performance budget.')
