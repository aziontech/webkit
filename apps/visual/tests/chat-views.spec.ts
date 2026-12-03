import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'

import { expect, type Locator, type Page, test } from '@playwright/test'

import { DEMOS, DOCS, label, type Mode, prepare, query, settle } from './lib'

const AXE = readFileSync(
  createRequire(new URL('../../../packages/ui/package.json', import.meta.url)).resolve(
    'axe-core/axe.min.js'
  ),
  'utf8'
)

const MODES: Mode[] = [
  { theme: 'light', width: 390 },
  { theme: 'dark', width: 390 },
  { theme: 'light', width: 1280 },
  { theme: 'dark', width: 1280 }
]

const ANSWER = { timeout: 20_000 }

function watchErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  return errors
}

async function expectNoAxeViolations(page: Page, scope: Locator) {
  await page.evaluate(AXE)
  const violations = await scope.evaluate(async (element) => {
    const axe = (
      window as unknown as {
        axe: {
          run: (
            context: Element,
            options: object
          ) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }>
        }
      }
    ).axe
    const result = await axe.run(element, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }
    })
    return result.violations.map(
      (violation) =>
        `${violation.id}: ${violation.nodes.map((node) => node.target.join(' ')).join(', ')}`
    )
  })
  expect(violations).toEqual([])
}

const metricsView = (page: Page) => page.getByRole('group', { name: 'shop.example.com, last hour' })

const metricsRow = (page: Page) =>
  page.getByTestId('tool-call').filter({ hasText: 'Reading the traffic of shop.example.com' })

async function expectTilesUnderTheRow(page: Page) {
  const view = metricsView(page)
  await expect(view).toBeVisible(ANSWER)
  await expect(page.getByText('is healthy').first()).toBeVisible(ANSWER)
  await expect(view.getByTestId('stat-tile')).toHaveCount(4)
  await expect(view.getByTestId('stat-tile__loading')).toHaveCount(0)
  for (const name of ['Requests', 'Cache hit ratio', 'Error rate', 'Latency p95'])
    await expect(view.getByText(name, { exact: true })).toBeVisible()
  await expect(metricsRow(page)).toHaveCount(1)
  const follows = await metricsRow(page).evaluate(
    (row, group) => Boolean(group && row.compareDocumentPosition(group) & 4),
    await view.elementHandle()
  )
  expect(follows, 'the tiles come after the get_metrics row').toBe(true)
}

async function expectLoadingThenTiles(page: Page) {
  const view = metricsView(page)
  await expect(view.getByTestId('stat-tile__loading')).toHaveCount(4, ANSWER)
  await expect(view.getByTestId('stat-tile__loading')).toHaveCount(0, ANSWER)
  await expectTilesUnderTheRow(page)
}

async function watchStructured(page: Page) {
  await page.addInitScript(() => {
    const seen = { busy: false, partial: false, json: false, list: false }
    ;(window as unknown as { structuredSeen: typeof seen }).structuredSeen = seen
    const look = () => {
      const list = document.querySelector('dl[aria-label="acme-store diagnosis"]')
      if (list) seen.list = true
      const busy = list?.closest('[aria-busy="true"]')
      if (busy) {
        seen.busy = true
        const pending = list?.querySelectorAll('[data-testid="skeleton"]').length ?? 0
        const items = list?.querySelectorAll('dd').length ?? 0
        if (pending > 0 && pending < items) seen.partial = true
      }
      const texts = [...document.querySelectorAll('[data-testid="code-block"]')].map(
        (block) => block.textContent ?? ''
      )
      if (
        texts.some((text) => text.includes('"cause"')) ||
        /"workload"\s*:/.test(document.body?.innerText ?? '')
      )
        seen.json = true
    }
    new MutationObserver(look).observe(document, {
      subtree: true,
      childList: true,
      attributes: true,
      characterData: true
    })
  })
}

async function expectDiagnosis(page: Page) {
  const list = page.locator('dl[aria-label="acme-store diagnosis"]')
  await expect(
    list.locator('dd').filter({ hasText: 'Keep the current cache settings' })
  ).toBeVisible(ANSWER)
  await expect(list.locator('xpath=ancestor::*[@aria-busy="true"]')).toHaveCount(0)
  await expect(list.getByTestId('skeleton')).toHaveCount(0)
  await expect(list.getByText('Healthy')).toBeVisible()
  const seen = await page.evaluate(
    () => (window as unknown as { structuredSeen: Record<string, boolean> }).structuredSeen
  )
  expect(seen, 'the list streamed in part by part, and the raw JSON never showed').toEqual({
    busy: true,
    partial: true,
    json: false,
    list: true
  })
  return list
}

for (const mode of MODES) {
  test.describe(`assistant answers with components ${label(mode)}`, () => {
    test.beforeEach(async ({ page }) => {
      await prepare(page, mode)
    })

    test('a suggestion draws get_metrics as stat tiles under its row', async ({ page }) => {
      const errors = watchErrors(page)
      await page.goto(`${DEMOS}/assistant${query(mode)}`)
      await page.getByRole('button', { name: 'How is shop.example.com doing?' }).click()
      await expectLoadingThenTiles(page)
      await expectNoAxeViolations(page, metricsView(page))
      expect(errors).toEqual([])
    })

    test('a typed prompt sent with Enter draws the same tiles', async ({ page }) => {
      const errors = watchErrors(page)
      await page.goto(`${DEMOS}/assistant${query(mode)}`)
      await page.getByRole('textbox', { name: 'Prompt' }).focus()
      await page.keyboard.type('How is shop.example.com doing?')
      await page.keyboard.press('Enter')
      await expectLoadingThenTiles(page)
      expect(errors).toEqual([])
    })

    test('a prompt the model answers in text draws no tiles', async ({ page }) => {
      const errors = watchErrors(page)
      await page.goto(`${DEMOS}/assistant${query(mode)}`)
      await page.getByRole('textbox', { name: 'Prompt' }).fill('How do I purge one URL?')
      await page.keyboard.press('Enter')
      await expect(page.getByText('from the products menu').first()).toBeVisible(ANSWER)
      await expect(page.getByTestId('stat-tile')).toHaveCount(0)
      await expect(metricsView(page)).toHaveCount(0)
      await expect(page.getByTestId('tool-call')).toHaveCount(0)
      expect(errors).toEqual([])
    })

    test('the deploy approval keeps only its row', async ({ page }) => {
      const errors = watchErrors(page)
      await page.goto(`${DEMOS}/assistant${query(mode)}`)
      await page.getByRole('textbox', { name: 'Prompt' }).fill('Deploy storefront to production')
      await page.keyboard.press('Enter')
      const deploy = page.getByRole('button', { name: 'Deploy', exact: true })
      await expect(deploy).toBeEnabled(ANSWER)
      await expect(page.getByTestId('stat-tile')).toHaveCount(0)
      await deploy.focus()
      await page.keyboard.press('Enter')
      await expect(page.getByTestId('tool-approval__outcome__label')).toHaveText('Approved')
      await expect(page.getByText('is live on production').first()).toBeVisible(ANSWER)
      await expect(page.getByTestId('tool-call')).toHaveCount(1)
      await expect(page.getByTestId('stat-tile')).toHaveCount(0)
      await expect(page.locator('dl[aria-label="acme-store diagnosis"]')).toHaveCount(0)
      expect(errors).toEqual([])
    })

    test('a structured answer streams into a key-value list, never as JSON', async ({ page }) => {
      const errors = watchErrors(page)
      await watchStructured(page)
      await page.goto(`${DEMOS}/assistant${query(mode)}`)
      await page.getByRole('button', { name: 'Diagnose acme-store' }).click()
      const list = await expectDiagnosis(page)
      await expect(page.getByTestId('code-block')).toHaveCount(0)
      await expectNoAxeViolations(page, list)
      expect(errors).toEqual([])
    })
  })
}

const DRAWER_MODES: Mode[] = [
  { theme: 'light', width: 390 },
  { theme: 'dark', width: 1280 }
]

for (const mode of DRAWER_MODES) {
  test.describe(`drawer assistant answers with components ${label(mode)}`, () => {
    const phone = mode.width < 1024

    test.beforeEach(async ({ page }) => {
      await prepare(page, mode)
    })

    async function openDrawer(page: Page) {
      await page.goto(`${DEMOS}/workloads/storefront${query(mode)}`)
      const agent = page.getByTestId('page-header').getByRole('button', { name: 'Agent' })
      await expect(agent).toHaveAttribute('aria-expanded', 'false')
      await agent.focus()
      await page.keyboard.press('Enter')
      const drawer = page.getByRole('dialog', { name: /^AI assistant/ })
      await expect(drawer).toBeVisible()
      await expect(drawer).toHaveAttribute('aria-modal', phone ? 'true' : 'false')
      await expect(drawer.getByRole('textbox', { name: 'Prompt' })).toBeFocused()
      return { agent, drawer }
    }

    test(`get_metrics draws stat tiles in the ${phone ? 'modal sheet' : 'side drawer'}`, async ({
      page
    }) => {
      const errors = watchErrors(page)
      const { agent, drawer } = await openDrawer(page)
      if (!phone)
        await expect(page.getByRole('heading', { level: 1, name: 'storefront' })).toBeVisible()
      await drawer.getByRole('button', { name: 'How is shop.example.com doing?' }).click()
      await expectLoadingThenTiles(page)
      await expect(drawer.getByTestId('stat-tile')).toHaveCount(4)
      await expectNoAxeViolations(page, metricsView(page))
      await drawer.getByRole('textbox', { name: 'Prompt' }).focus()
      await page.keyboard.press('Escape')
      await expect(drawer).toBeHidden()
      await expect(agent).toBeFocused()
      expect(errors).toEqual([])
    })

    test(`a typed prompt streams a structured answer into the ${phone ? 'modal sheet' : 'side drawer'}`, async ({
      page
    }) => {
      const errors = watchErrors(page)
      await watchStructured(page)
      const { drawer } = await openDrawer(page)
      await page.keyboard.type('Diagnose acme-store')
      await page.keyboard.press('Enter')
      const list = await expectDiagnosis(page)
      await expect(drawer.locator('dl[aria-label="acme-store diagnosis"]')).toHaveCount(1)
      await expect(drawer.getByTestId('code-block')).toHaveCount(0)
      expect(errors).toEqual([])
      await expectNoAxeViolations(page, list)
    })
  })
}

const FRAMES = [
  { id: 'ai/ai-chat', tiles: 'acme-store this week', count: 3, list: 'Workload diagnosis' },
  { id: 'ai/ai-chat-drawer', tiles: 'Storefront, last hour', count: 3, list: 'Diagnosis' }
]

for (const frame of FRAMES) {
  for (const mode of [
    { theme: 'light', width: 390 },
    { theme: 'dark', width: 1280 }
  ] satisfies Mode[]) {
    test(`block ${frame.id} ToolViews draws its slot views ${label(mode)}`, async ({ page }) => {
      const errors = watchErrors(page)
      await prepare(page, mode)
      await page.goto(`${DOCS}/frame/block/${frame.id}/tool-views${query(mode)}`)
      await settle(page)
      const tiles = page.getByRole('group', { name: frame.tiles })
      await expect(tiles.getByTestId('stat-tile')).toHaveCount(frame.count)
      await expect(tiles).toBeVisible()
      await expect(page.locator(`dl[aria-label="${frame.list}"]`)).toBeVisible()
      await expect(page.getByTestId('code-block').filter({ hasText: /"cause"/ })).toHaveCount(0)
      expect(errors).toEqual([])
    })
  }
}
