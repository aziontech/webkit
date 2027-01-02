import { expect, test } from '@playwright/test'

import { DEMOS, label, type Mode, prepare, query, settle, shot, skipPendingBaseline } from './lib'

const outline = (page: import('@playwright/test').Page) =>
  page.getByRole('navigation', { name: 'On this page' })

test.describe('demo docs area', () => {
  test.beforeEach(async ({ page }) => {
    await prepare(page, { theme: 'dark', width: 1440 })
  })

  test('home → guide from the rail, with the guide outline', async ({ page }) => {
    await page.goto(`${DEMOS}/docs`)
    await expect(
      page.getByRole('heading', { level: 1, name: 'Welcome to Azion Docs' })
    ).toBeVisible()
    await expect(outline(page)).toHaveCount(0)
    await page
      .getByRole('navigation', { name: 'Documentation' })
      .getByRole('link', { name: 'First deploy', exact: true })
      .click()
    await expect(page).toHaveURL(/\/docs\/get-started\/first-deploy$/)
    await expect(
      page.getByRole('heading', { level: 1, name: 'First deploy in a few minutes' })
    ).toBeVisible()
    await expect(outline(page).getByRole('link', { name: 'Deploy with Azion CLI' })).toBeVisible()
  })

  test('the pager walks the guide and its neighbours in the docs tree', async ({ page }) => {
    await page.goto(`${DEMOS}/docs/get-started/first-deploy`)
    await page.getByRole('link', { name: /Previous.*Create an account/ }).click()
    await expect(page).toHaveURL(/\/docs\/get-started\/create-an-account$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Create an account' })).toBeVisible()
    await expect(outline(page).getByRole('link', { name: 'Related pages' })).toBeVisible()
    await page.getByRole('link', { name: /Next.*First deploy in a few minutes/ }).click()
    await expect(page).toHaveURL(/\/docs\/get-started\/first-deploy$/)
  })

  test('the release notes list each release in the outline', async ({ page }) => {
    await page.goto(`${DEMOS}/docs/release-notes`)
    await expect(page.getByRole('heading', { level: 1, name: 'Release notes' })).toBeVisible()
    await expect(outline(page).getByRole('link', { name: 'Request rules in API v4' })).toBeVisible()
    await expect(outline(page).getByRole('link', { name: 'Azion CLI 4.2' })).toBeVisible()
  })

  test('search finds a page and a section', async ({ page }) => {
    await page.goto(`${DEMOS}/docs`)
    await page.getByRole('button', { name: 'Search docs' }).click()
    const palette = page.getByRole('dialog')
    await palette.getByRole('combobox').fill('claude')
    await palette.getByRole('option', { name: 'Claude Code' }).first().click()
    await expect(page).toHaveURL(/\/docs\/agent-setup\/claude-code$/)
    await page.keyboard.press('Control+k')
    await palette.getByRole('combobox').fill('rule structure')
    await palette.getByRole('option', { name: /Rule structure/ }).click()
    await expect(page).toHaveURL(/\/docs\/applications#rule-structure$/)
    await expect(page.getByRole('heading', { level: 2, name: 'Rule structure' })).toBeInViewport()
  })

  test('a section link, a direct section address and Back land where they point', async ({
    page
  }) => {
    const section = page.locator('#deploy-a-template')
    const header = page.getByRole('banner').first()
    const expectBelowHeader = async (target: typeof section) => {
      await expect
        .poll(async () => {
          const bar = await header.boundingBox()
          const box = await target.boundingBox()
          return bar && box ? Math.round(box.y - (bar.y + bar.height)) : -1
        })
        .toBeGreaterThanOrEqual(0)
      await expect(target).toBeInViewport()
    }
    await page.goto(`${DEMOS}/docs/get-started/first-deploy`)
    await page.locator('main a[href="#deploy-a-template"]').first().click()
    await expect(page).toHaveURL(/#deploy-a-template$/)
    await settle(page)
    await expectBelowHeader(section)
    const place = await page.evaluate(() => globalThis.scrollY)
    expect(place).toBeGreaterThan(0)
    await page
      .getByRole('navigation', { name: 'Documentation' })
      .getByRole('link', { name: 'Create an account', exact: true })
      .click()
    await expect(page).toHaveURL(/\/create-an-account$/)
    await expect.poll(() => page.evaluate(() => globalThis.scrollY)).toBe(0)
    await page.goBack()
    await expect.poll(() => page.evaluate(() => globalThis.scrollY)).toBe(place)
    await page.goto(`${DEMOS}/docs/applications#rule-structure`)
    await expectBelowHeader(page.locator('#rule-structure'))
  })

  test('every other docs page renders from the docs tree', async ({ page }) => {
    await page.goto(`${DEMOS}/docs/templates/hono`)
    await expect(page.getByRole('heading', { level: 1, name: 'Hono' })).toBeVisible()
    await page.getByRole('link', { name: 'Templates', exact: true }).first().click()
    await expect(page).toHaveURL(/\/docs\/templates$/)
    await expect(page.getByRole('heading', { level: 2, name: 'In this section' })).toBeVisible()
  })

  test('an address outside the docs tree stays in the docs layout', async ({ page }) => {
    await page.goto(`${DEMOS}/docs/no-such-page`)
    await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Search docs' })).toBeVisible()
  })
})

const DOCS_SCREENS = [
  { name: 'home', path: '/docs' },
  { name: 'guide', path: '/docs/get-started/first-deploy' },
  { name: 'reference', path: '/docs/applications' },
  { name: 'release-notes', path: '/docs/release-notes' },
  { name: 'not-found', path: '/docs/no-such-page' }
]

const DOCS_MODES: Mode[] = [
  { theme: 'light', width: 1440 },
  { theme: 'dark', width: 1440 },
  { theme: 'light', width: 390 },
  { theme: 'dark', width: 390 }
]

for (const screen of DOCS_SCREENS) {
  for (const mode of DOCS_MODES) {
    test(`demo docs ${screen.name} ${label(mode)}`, { tag: '@screenshot' }, async ({ page }) => {
      const path = `demos/docs/${screen.name}--${label(mode)}.png`
      skipPendingBaseline(path)
      await prepare(page, mode)
      await page.goto(`${DEMOS}${screen.path}${query(mode)}`)
      await settle(page)
      await expect(page).toHaveScreenshot(shot(path))
    })
  }
}
