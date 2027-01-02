import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { expect, type Locator, type Page, test, type TestInfo } from '@playwright/test'

import { findBandEdges } from './band-edges'
import { findDoubledLines } from './doubled-lines'
import { DOCS, probedBlocks, probedExampleGroups, stem } from './lib'
import { findTightRegions } from './region-gaps'

type Finding = { kind: string; detail: string }

const BASELINE_FILE = resolve(dirname(fileURLToPath(import.meta.url)), '../engines-baseline.json')

const BASELINE: Record<string, Record<string, string[]>> = existsSync(BASELINE_FILE)
  ? JSON.parse(readFileSync(BASELINE_FILE, 'utf8')).known
  : {}

const SCOPE = process.env.ENGINES_SCOPE ?? 'all'

const ENGINE_NOISE = /^Button failed to load, iconName = /

const CANCELED = /ERR_ABORTED|NS_BINDING_ABORTED|cancelled|canceled|Load request cancelled/i

const ORIGIN = new URL(DOCS).origin

function watch(page: Page) {
  const findings: Finding[] = []
  page.on('console', (message) => {
    const url = message.location()?.url ?? ''
    if (url && !url.startsWith(ORIGIN)) return
    const text = message.text()
    if (ENGINE_NOISE.test(text)) return
    if (/hydrat/i.test(text) && ['error', 'warning'].includes(message.type()))
      findings.push({ kind: 'hydration', detail: text })
    else if (message.type() === 'error') findings.push({ kind: 'console-error', detail: text })
  })
  page.on('pageerror', (error) => findings.push({ kind: 'page-error', detail: error.message }))
  page.on('response', (response) => {
    if (response.url().startsWith(ORIGIN) && response.status() >= 400)
      findings.push({
        kind: 'request',
        detail: `${response.status()} ${response.url().slice(ORIGIN.length)}`
      })
  })
  page.on('requestfailed', (request) => {
    const failure = request.failure()?.errorText ?? ''
    if (!request.url().startsWith(ORIGIN) || CANCELED.test(failure)) return
    findings.push({
      kind: 'request',
      detail: `${failure} ${request.url().slice(ORIGIN.length)}`
    })
  })
  return findings
}

async function open(page: Page, path: string) {
  await page.route(
    (url) => url.hostname !== 'localhost',
    (route) => route.abort()
  )
  await page.addInitScript(() => {
    try {
      localStorage.setItem('azion-ui-docs:theme', 'light')
    } catch {}
  })
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
  const response = await page.goto(`${DOCS}${path}`, { waitUntil: 'load' })
  return response?.status() ?? 0
}

async function quiet(page: Page) {
  await page.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => undefined)
  await page.evaluate(async () => {
    await document.fonts.ready
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
  })
}

async function inspect(page: Page, root: string): Promise<Finding[]> {
  return page.evaluate(async (selector) => {
    const out: { kind: string; detail: string }[] = []
    const host = () => document.querySelector(selector) ?? document.body
    const drawn = () =>
      [...host().querySelectorAll('*')].some((el) => {
        const box = el.getBoundingClientRect()
        return box.width > 0 && box.height > 0
      })
    const until = performance.now() + 3000
    while (!drawn() && performance.now() < until) await new Promise((done) => setTimeout(done, 100))
    if (!drawn()) out.push({ kind: 'empty', detail: `nothing rendered inside ${selector}` })
    const page = document.documentElement
    const wide = () => page.scrollWidth > page.clientWidth + 1
    const frame = () => new Promise((done) => requestAnimationFrame(done))
    const latest = performance.now() + 10_000
    for (let still = 0, last = page.scrollWidth; wide() && still < 10;) {
      if (performance.now() > latest) break
      await frame()
      still = page.scrollWidth === last ? still + 1 : 0
      last = page.scrollWidth
    }
    if (wide())
      out.push({
        kind: 'sideways',
        detail: `${page.scrollWidth - page.clientWidth}px wider than ${page.clientWidth}px`
      })
    return out
  }, root)
}

function judge(findings: Finding[], page: string, info: TestInfo) {
  const own = BASELINE[info.project.name]?.[page] ?? []
  const known = new Set([...own, ...(BASELINE['*']?.[page] ?? [])])
  const fresh = findings.filter((finding) => !known.has(finding.kind))
  for (const kind of own)
    if (!findings.some((finding) => finding.kind === kind))
      info.annotations.push({
        type: 'fixed',
        description: `${kind} no longer happens on ${page}: drop it from engines-baseline.json`
      })
  expect(
    [...new Set(fresh.map((finding) => `${finding.kind}: ${finding.detail.slice(0, 300)}`))],
    `${page} on ${info.project.name}`
  ).toEqual([])
}

const geometry = async (page: Page) => [
  ...(await page.evaluate(findDoubledLines)).map((line) => ({
    kind: 'doubled-line',
    detail: `${line.orientation} at ${line.at}px: ${line.first} | ${line.second}`
  })),
  ...(await page.evaluate(findTightRegions)).map((region) => ({
    kind: 'region-gap',
    detail: JSON.stringify(region).slice(0, 200)
  }))
]

const groups = probedExampleGroups()
const allBlocks = probedBlocks()

for (const group of groups) {
  const examples = SCOPE === 'first' ? group.examples.slice(0, 1) : group.examples
  examples.forEach((example, index) => {
    const path = `/frame/example/${group.dir}/${stem(example.file)}`
    test(`engines example ${group.dir}/${stem(example.file)}`, async ({ page }, info) => {
      const findings = watch(page)
      const status = await open(page, path)
      if (status >= 400) findings.push({ kind: 'request', detail: `status ${status}` })
      await page.locator('[data-example][data-ready]').waitFor()
      await quiet(page)
      findings.push(...(await inspect(page, '[data-example]')))
      if (index === 0) findings.push(...(await geometry(page)))
      judge(findings, path, info)
    })
  })
}

for (const block of allBlocks) {
  const states = SCOPE === 'first' ? block.states.slice(0, 1) : block.states
  states.forEach((state, index) => {
    const path = `/frame/block/${block.id}/${state.slug}`
    test(`engines block ${block.id} ${state.slug}`, async ({ page }, info) => {
      const findings = watch(page)
      const status = await open(page, path)
      if (status >= 400) findings.push({ kind: 'request', detail: `status ${status}` })
      await quiet(page)
      findings.push(...(await inspect(page, 'body')))
      if (index === 0) findings.push(...(await geometry(page)))
      judge(findings, path, info)
    })
  })
}

test('engines docs home bands share one edge', async ({ page }, info) => {
  const findings = watch(page)
  await open(page, '/')
  await quiet(page)
  findings.push(...(await inspect(page, 'body')))
  const bands = await page.evaluate(findBandEdges)
  expect(bands.length, 'the page renders its bands').toBeGreaterThan(1)
  const [first] = bands
  for (const band of bands)
    if (Math.abs(band.edge - first.edge) > 1)
      findings.push({
        kind: 'band-edge',
        detail: `${band.band} starts at ${band.edge}px, ${first.band} at ${first.edge}px`
      })
  judge(findings, '/', info)
})

const press = async (target: Locator, touch: boolean) => (touch ? target.tap() : target.click())

async function example(page: Page, path: string) {
  const findings = watch(page)
  await open(page, `/frame/example/${path}`)
  await page.locator('[data-example][data-ready]').waitFor()
  await quiet(page)
  return findings
}

test.describe('engines touch paths', () => {
  test('select opens, picks an item and closes', async ({ page, hasTouch }, info) => {
    const findings = await example(page, 'select/default')
    const trigger = page.getByRole('combobox').first()
    await press(trigger, hasTouch)
    const list = page.getByRole('listbox')
    await expect(list).toBeVisible()
    const option = list.getByRole('option').nth(1)
    const name = (await option.innerText()).trim()
    await press(option, hasTouch)
    await expect(list).toBeHidden()
    await expect(trigger).toContainText(name)
    judge(findings, 'touch select', info)
  })

  test('combobox opens, picks an option and closes', async ({ page, hasTouch }, info) => {
    const findings = await example(page, 'combobox/default')
    const field = page.getByRole('combobox').first()
    await press(field, hasTouch)
    const list = page.getByRole('listbox')
    await expect(list).toBeVisible()
    const option = list.getByRole('option').first()
    const [name] = (await option.innerText()).trim().split('\n')
    await press(option, hasTouch)
    await expect(list).toBeHidden()
    await expect(field).toHaveValue(name)
    judge(findings, 'touch combobox', info)
  })

  test('dropdown menu opens and closes on an item', async ({ page, hasTouch }, info) => {
    const findings = await example(page, 'dropdown-menu/default')
    await press(page.getByRole('button', { name: 'Account menu' }), hasTouch)
    const menu = page.getByRole('menu')
    await expect(menu).toBeVisible()
    await press(menu.getByRole('menuitem', { name: 'Settings' }), hasTouch)
    await expect(menu).toBeHidden()
    judge(findings, 'touch dropdown-menu', info)
  })

  test('dialog opens and closes', async ({ page, hasTouch }, info) => {
    const findings = await example(page, 'dialog/default')
    await press(page.getByRole('button', { name: 'Rename application' }), hasTouch)
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    const field = dialog.getByRole('textbox', { name: 'Name' })
    await press(field, hasTouch)
    await field.fill('acme-store')
    await expect(field).toHaveValue('acme-store')
    await press(dialog.getByRole('button', { name: 'Cancel' }), hasTouch)
    await expect(dialog).toBeHidden()
    judge(findings, 'touch dialog', info)
  })

  test('drawer opens and closes', async ({ page, hasTouch }, info) => {
    const findings = await example(page, 'drawer/default')
    await press(page.getByRole('button', { name: 'Edit cache settings' }), hasTouch)
    const drawer = page.getByRole('dialog')
    await expect(drawer).toBeVisible()
    await press(drawer.getByRole('button', { name: 'Cancel' }), hasTouch)
    await expect(drawer).toBeHidden()
    judge(findings, 'touch drawer', info)
  })

  test('popover opens and closes', async ({ page, hasTouch }, info) => {
    const findings = await example(page, 'popover/default')
    await press(page.getByRole('button', { name: 'Open popover' }), hasTouch)
    const popover = page.getByRole('dialog')
    await expect(popover).toBeVisible()
    await press(popover.getByRole('button').last(), hasTouch)
    await expect(popover).toBeHidden()
    judge(findings, 'touch popover', info)
  })

  test('date picker opens, picks a day and closes', async ({ page, hasTouch }, info) => {
    const findings = await example(page, 'date-picker/default')
    const field = page.locator('[data-example]')
    await press(field.getByRole('button').first(), hasTouch)
    const grid = page.getByRole('grid').first()
    await expect(grid).toBeVisible()
    await press(grid.getByRole('gridcell').filter({ hasText: /^15$/ }).first(), hasTouch)
    await press(page.getByRole('button', { name: 'Apply' }), hasTouch)
    await expect(grid).toBeHidden()
    await expect(field.getByRole('button').first()).toContainText('15')
    judge(findings, 'touch date-picker', info)
  })

  test('input takes typed text', async ({ page, hasTouch }, info) => {
    const findings = await example(page, 'input/default')
    const field = page.getByRole('textbox', { name: 'Project name' })
    await press(field, hasTouch)
    await page.keyboard.type('acme-store')
    await expect(field).toHaveValue('acme-store')
    judge(findings, 'touch input', info)
  })

  test('carousel moves to the next slide', async ({ page, hasTouch, browserName }, info) => {
    const findings = await example(page, 'carousel/default')
    const track = page.locator('[data-example] .snap-x').first()
    const before = await track.evaluate((el) => el.scrollLeft)
    if (hasTouch && browserName === 'chromium') {
      const box = (await track.boundingBox())!
      const y = box.y + box.height / 2
      const client = await page.context().newCDPSession(page)
      const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', x: number) =>
        client.send('Input.dispatchTouchEvent', {
          type,
          touchPoints: type === 'touchEnd' ? [] : [{ x, y }]
        })
      await touch('touchStart', box.x + box.width * 0.8)
      for (let step = 1; step <= 8; step++)
        await touch('touchMove', box.x + box.width * (0.8 - step * 0.075))
      await touch('touchEnd', box.x + box.width * 0.2)
    } else {
      await press(page.getByRole('button', { name: /next/i }).first(), hasTouch)
    }
    await expect.poll(() => track.evaluate((el) => el.scrollLeft)).toBeGreaterThan(before)
    judge(findings, 'touch carousel', info)
  })
})
