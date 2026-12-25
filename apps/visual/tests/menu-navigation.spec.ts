import { expect, type Page, test } from '@playwright/test'

import { DEMOS, DOCS, prepare, settle } from './lib'

const PHONE = { theme: 'light', width: 390 } as const
const DESKTOP = { theme: 'light', width: 1280 } as const
const CHAT = 'Purge the cache on deploy'

async function openChats(page: Page, phone: boolean) {
  await prepare(page, phone ? PHONE : DESKTOP)
  await page.goto(`${DEMOS}/console/resources`)
  await settle(page)
  if (!phone) {
    await page.getByRole('button', { name: 'AI', exact: true }).click()
    return page.locator('body')
  }
  await page.locator('header').getByRole('button').first().click()
  const menu = page.getByRole('dialog')
  await menu.getByRole('button', { name: 'Menu', exact: true }).click()
  await menu.getByRole('button', { name: 'AI', exact: true }).click()
  return menu
}

for (const phone of [false, true]) {
  const device = phone ? 'phone' : 'desktop'

  test(`the AI menu opens a chat, a new chat and a new project from another page, ${device}`, async ({
    page
  }) => {
    test.slow()
    await (await openChats(page, phone)).getByText(CHAT).first().click()
    await expect(page).toHaveURL(/\/console\/assistant\/c\/h2$/)
    await (
      await openChats(page, phone)
    )
      .getByRole('button', { name: 'New chat', exact: true })
      .first()
      .click()
    await expect(page).toHaveURL(/\/console\/assistant$/)
    await (await openChats(page, phone)).getByRole('button', { name: 'New project' }).click()
    await expect(page.getByRole('dialog', { name: 'New project' })).toBeVisible()
  })
}

test('a demo opens a page whose files a new version replaced', async ({ page }) => {
  const menu = await openChats(page, true)
  let gone = true
  await page.route(/\/assets\/.*\.js$/, (route) => (gone ? route.abort() : route.continue()))
  page.on('request', (request) => {
    if (request.isNavigationRequest()) gone = false
  })
  await menu.getByText(CHAT).first().click()
  await expect(page).toHaveURL(/\/console\/assistant\/c\/h2$/)
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('the docs open a page whose files a new version replaced', async ({ page }) => {
  await prepare(page, DESKTOP)
  await page.goto(`${DOCS}/components`)
  await settle(page)
  let gone = true
  page.on('request', (request) => {
    if (request.isNavigationRequest()) gone = false
  })
  await page.route(/\/_app\/.*\.js$/, (route) => (gone ? route.abort() : route.continue()))
  await page.locator('main a[href="/components/accordion"]').first().click()
  await expect(page).toHaveURL(/\/components\/accordion$/)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Accordion')
  expect(gone, 'the browser loaded the page again').toBe(false)
})
