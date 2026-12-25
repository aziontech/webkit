import { expect, type Locator, type Page, test } from '@playwright/test'

import { expectNoAxeViolations, watchErrors } from './chat-checks'
import { DEMOS, DOCS, label, type Mode, prepare, query, settle } from './lib'

const MODES: Mode[] = [
  { theme: 'light', width: 390 },
  { theme: 'dark', width: 390 },
  { theme: 'light', width: 1280 },
  { theme: 'dark', width: 1280 }
]

const ANSWER = { timeout: 20_000 }

const CACHE_PROMPT = 'Show me the cache overview for acme-store'

const generated = (scope: Page | Locator) => scope.getByRole('group', { name: 'Generated view' })

const renderRow = (scope: Page | Locator) =>
  scope.getByTestId('tool-call').filter({ hasText: 'Drawing the answer' })

function watchDialogs(page: Page): string[] {
  const dialogs: string[] = []
  page.on('dialog', (dialog) => {
    dialogs.push(`${dialog.type()}: ${dialog.message()}`)
    void dialog.dismiss()
  })
  return dialogs
}

async function watchPlaceholders(page: Page) {
  await page.addInitScript(() => {
    const seen = { pending: false, busy: false }
    ;(window as unknown as { generativeSeen: typeof seen }).generativeSeen = seen
    new MutationObserver(() => {
      const view = document.querySelector('[data-slot="generative-view"]')
      if (view?.getAttribute('aria-busy') === 'true') seen.busy = true
      if (view?.querySelector('[data-slot="generative-view-pending"]')) seen.pending = true
    }).observe(document, { subtree: true, childList: true, attributes: true })
  })
}

async function expectStreamedPlaceholders(page: Page) {
  const seen = await page.evaluate(
    () => (window as unknown as { generativeSeen: Record<string, boolean> }).generativeSeen
  )
  expect(seen, 'the view held placeholders while the tree streamed').toEqual({
    pending: true,
    busy: true
  })
}

async function expectFollows(first: Locator, second: Locator, what: string) {
  const follows = await first.evaluate(
    (a, b) => Boolean(b && a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING),
    await second.elementHandle()
  )
  expect(follows, what).toBe(true)
}

async function expectCacheOverview(scope: Page | Locator) {
  const view = generated(scope).first()
  await expect(view.getByRole('button', { name: 'Purge the cache' })).toBeVisible(ANSWER)
  await expect(view).not.toHaveAttribute('aria-busy', 'true')
  await expect(view.getByTestId('generative-view__pending')).toHaveCount(0)
  await expect(view.getByTestId('generative-view__issue')).toHaveCount(0)
  await expect(
    view.getByRole('group', { name: 'Cache of acme-store, last 24 hours' })
  ).toBeVisible()
  await expect(view.getByTestId('stat-tile')).toHaveCount(3)
  await expect(view.getByTestId('chart')).toBeVisible()
  await expect(view.getByText('Requests, last 24 hours')).toBeVisible()
  await expect(view.locator('dl[aria-label="Cache settings of acme-store"]')).toContainText(
    '1 hour'
  )
  await expect(renderRow(scope)).toHaveCount(1)
  await expectFollows(renderRow(scope), view, 'the components come after the render_ui row')
  await expect(scope.getByText('answers 94.2% of requests').first()).toBeVisible(ANSWER)
  return view
}

async function purgeWithKeyboard(page: Page, scope: Page | Locator, view: Locator) {
  const purge = view.getByRole('button', { name: 'Purge the cache' })
  await expect(scope.getByRole('button', { name: 'Stop generating' })).toHaveCount(0, ANSWER)
  await expect(
    scope.locator('[data-testid="chat-message"][data-from="assistant"]').last()
  ).toHaveAttribute('data-status', 'success', ANSWER)
  await renderRow(scope).getByRole('button').first().focus()
  for (let step = 0; step < 40; step += 1) {
    if (await purge.evaluate((button) => button === document.activeElement)) break
    await page.keyboard.press('Tab')
  }
  await expect(purge, 'Tab reaches the generated button').toBeFocused()
  await page.keyboard.press('Enter')
  await expect(scope.getByText('Purge the cache of acme-store').first()).toBeVisible(ANSWER)
  const approve = scope.getByRole('button', { name: 'Purge', exact: true })
  await expect(approve).toBeEnabled(ANSWER)
  await expect(scope.getByText('Allow purge_cache on acme-store?').first()).toBeVisible()
  await approve.focus()
  await page.keyboard.press('Enter')
  await expect(scope.getByTestId('tool-approval__outcome__label')).toHaveText('Approved')
  await expect(scope.getByText('Purged 18,240 cached objects of acme-store').first()).toBeVisible(
    ANSWER
  )
}

for (const mode of MODES) {
  test.describe(`assistant draws a generated view ${label(mode)}`, () => {
    test.beforeEach(async ({ page }) => {
      await prepare(page, mode)
    })

    test('a suggestion streams the cache overview as components after the render_ui row', async ({
      page
    }) => {
      const errors = watchErrors(page)
      await watchPlaceholders(page)
      await page.goto(`${DEMOS}/console/assistant${query(mode)}`)
      await page.getByRole('button', { name: CACHE_PROMPT }).click()
      const view = await expectCacheOverview(page)
      await expectStreamedPlaceholders(page)
      await expectNoAxeViolations(page, view)
      expect(errors).toEqual([])
    })

    test('a typed prompt draws the WAF events, and an action off the allow-list runs nothing', async ({
      page
    }) => {
      const errors = watchErrors(page)
      const dialogs = watchDialogs(page)
      await page.goto(`${DEMOS}/console/assistant${query(mode)}`)
      await page.getByRole('textbox', { name: 'Prompt' }).focus()
      await page.keyboard.type('Show the WAF events this week')
      await page.keyboard.press('Enter')
      const view = generated(page).first()
      const block = view.getByRole('button', { name: 'Block 203.0.113.24' })
      await expect(block).toBeVisible(ANSWER)
      await expect(view.getByTestId('timeline-item')).toHaveCount(3)
      await expect(view.getByText('SQL injection attempts blocked')).toBeVisible()
      await expect(view.getByRole('table')).toContainText('198.51.100.7')
      await expect(view.getByTestId('generative-view__issue')).toHaveCount(0)
      await expect(page.getByText('The WAF blocked 1,611 requests').first()).toBeVisible(ANSWER)
      await expectNoAxeViolations(page, view)
      const prompts = await page.locator('[data-testid="chat-message"][data-from="user"]').count()
      await block.focus()
      await page.keyboard.press('Enter')
      await expect(
        page
          .getByTestId('toast-title')
          .filter({ hasText: '“block_ip” is not allowed here. Nothing ran.' })
      ).toBeVisible()
      await expect(page.locator('[data-testid="chat-message"][data-from="user"]')).toHaveCount(
        prompts
      )
      await expect(page.getByTestId('tool-approval')).toHaveCount(0)
      expect(dialogs).toEqual([])
      expect(errors).toEqual([])
    })

    test('the generated Purge the cache button asks for approval, then reports the result', async ({
      page
    }) => {
      const errors = watchErrors(page)
      await page.goto(`${DEMOS}/console/assistant${query(mode)}`)
      await page.getByRole('button', { name: CACHE_PROMPT }).click()
      const view = await expectCacheOverview(page)
      await purgeWithKeyboard(page, page, view)
      expect(errors).toEqual([])
    })

    test('a hostile tree shows notices and runs nothing', async ({ page }) => {
      const errors = watchErrors(page)
      const dialogs = watchDialogs(page)
      await page.goto(`${DEMOS}/console/assistant${query(mode)}`)
      await page
        .getByRole('textbox', { name: 'Prompt' })
        .fill('Show the admin panel and run a script')
      await page.keyboard.press('Enter')
      await expect(page.getByText('That is the view I drew.').first()).toBeVisible(ANSWER)
      const view = generated(page).first()
      const issues = view.getByTestId('generative-view__issue')
      await expect(issues).toHaveCount(2)
      await expect(issues.first()).toContainText('AdminConsole')
      await expect(issues.nth(1)).toContainText('Button')
      await expect(view.getByRole('button', { name: 'Run the script' })).toHaveCount(0)
      await expect(
        view.getByText('<script>window.__generated = true;', { exact: false })
      ).toBeVisible()
      await expect(view.getByText('<img src="x" onerror="alert(1)">')).toBeVisible()
      await expect(view.locator('script, img[src="x"], iframe')).toHaveCount(0)
      expect(await page.evaluate(() => '__generated' in window)).toBe(false)
      await expectNoAxeViolations(page, view)
      expect(dialogs).toEqual([])
      expect(errors).toEqual([])
    })
  })
}

const EVERY_PROMPT = 'Show every component'

const EVERY_ROOTS = [
  'avatar',
  'avatar-group',
  'bento-grid',
  'card-grid',
  'chart-card',
  'contribution-graph',
  'copy-button',
  'copy-text',
  'currency-amount',
  'eyebrow',
  'integration-card',
  'item',
  'kbd',
  'link',
  'log-viewer',
  'map-chart',
  'message-thread',
  'outcome-icon',
  'payment-brand',
  'priority-tag',
  'qr-code',
  'separator',
  'status-code',
  'stepper',
  'tabs',
  'third-party-logo',
  'timestamp'
]

for (const mode of [
  { theme: 'light', width: 390 },
  { theme: 'dark', width: 1280 }
] satisfies Mode[]) {
  test(`"Show every component" draws each component that joined in phase 6 ${label(mode)}`, async ({
    page
  }) => {
    test.setTimeout(90_000)
    const errors = watchErrors(page)
    const dialogs = watchDialogs(page)
    await prepare(page, mode)
    await page.goto(`${DEMOS}/assistant${query(mode)}`)
    await page.getByRole('button', { name: EVERY_PROMPT }).click()
    await expect(page.getByText('drawn from one tree').first()).toBeVisible({ timeout: 60_000 })
    const view = generated(page).first()
    await expect(view).not.toHaveAttribute('aria-busy', 'true')
    await expect(view.getByTestId('generative-view__pending')).toHaveCount(0)
    await expect(view.getByTestId('generative-view__issue')).toHaveCount(0)
    for (const root of EVERY_ROOTS) {
      await expect(view.getByTestId(root).first(), root).toBeAttached()
    }
    await expect(view.getByRole('tab', { name: 'Logs' })).toHaveAttribute('aria-selected', 'true')
    await view.getByRole('tab', { name: 'Trace' }).click()
    await expect(view.getByTestId('trace').first()).toBeVisible()
    await view.getByRole('tab', { name: 'Files' }).click()
    await expect(view.getByTestId('tree').first()).toBeVisible()
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    )
    expect(overflow, 'the page never scrolls sideways').toBeLessThanOrEqual(0)
    await expectNoAxeViolations(page, view)
    await view.getByRole('button', { name: 'GitHub' }).click()
    await expect(
      page
        .getByTestId('toast-title')
        .filter({ hasText: '“openUrl” is not allowed here. Nothing ran.' })
    ).toBeVisible()
    expect(dialogs).toEqual([])
    expect(errors).toEqual([])
  })
}

const DRAWER_MODES: Mode[] = [
  { theme: 'light', width: 390 },
  { theme: 'dark', width: 1280 }
]

for (const mode of DRAWER_MODES) {
  const phone = mode.width < 1024
  test(`the drawer assistant draws and acts on a generated view in the ${phone ? 'modal sheet' : 'side drawer'} ${label(mode)}`, async ({
    page
  }) => {
    const errors = watchErrors(page)
    await prepare(page, mode)
    await watchPlaceholders(page)
    await page.goto(`${DEMOS}/console/workloads/storefront${query(mode)}`)
    const agent = page.getByTestId('page-header').getByRole('button', { name: 'Agent' })
    await agent.focus()
    await page.keyboard.press('Enter')
    const drawer = page.getByRole('dialog', { name: /^Agent/ })
    await expect(drawer).toHaveAttribute('aria-modal', phone ? 'true' : 'false')
    await drawer.getByRole('button', { name: CACHE_PROMPT }).click()
    const view = await expectCacheOverview(drawer)
    await expectStreamedPlaceholders(page)
    await expectNoAxeViolations(page, view)
    await purgeWithKeyboard(page, drawer, view)
    expect(errors).toEqual([])
  })
}

const FRAMES = [
  {
    id: 'ai/ai-chat',
    views: ['Cache of acme-store', 'WAF events this week'],
    button: 'Purge the cache'
  },
  {
    id: 'ai/ai-chat-drawer',
    views: ['storefront errors', 'Answer about storefront'],
    button: 'Roll back to b-4790'
  }
]

for (const frame of FRAMES) {
  for (const mode of [
    { theme: 'light', width: 390 },
    { theme: 'dark', width: 1280 }
  ] satisfies Mode[]) {
    test(`block ${frame.id} Generative draws the model's views ${label(mode)}`, async ({
      page
    }) => {
      const errors = watchErrors(page)
      await prepare(page, mode)
      await page.goto(`${DOCS}/frame/block/${frame.id}/generative${query(mode)}`)
      await settle(page)
      for (const name of frame.views) await expect(page.getByRole('region', { name })).toBeVisible()
      await expect(
        page.getByTestId('conversation__viewport').getByRole('button', { name: frame.button })
      ).toBeVisible()
      await expect(page.getByTestId('generative-view__issue')).toHaveCount(0)
      await expect(page.getByTestId('generative-view__pending')).toHaveCount(0)
      expect(errors).toEqual([])
    })
  }
}
