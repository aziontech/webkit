import { expect, test } from '@playwright/test'

import { DEMOS, prepare } from './lib'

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
      .getByRole('link', { name: 'First deploy in a few minutes' })
      .click()
    await expect(page).toHaveURL(/\/docs\/guides\/first-deploy$/)
    await expect(
      page.getByRole('heading', { level: 1, name: 'First deploy in a few minutes' })
    ).toBeVisible()
    await expect(outline(page).getByRole('link', { name: 'Deploy with Azion CLI' })).toBeVisible()
  })

  test('the pager walks guide → API reference → changelog', async ({ page }) => {
    await page.goto(`${DEMOS}/docs/guides/first-deploy`)
    await page.getByRole('link', { name: /Next.*Request rules/ }).click()
    await expect(page).toHaveURL(/\/docs\/reference\/request-rules$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Request rules' })).toBeVisible()
    await expect(outline(page).getByRole('link', { name: 'Request body' })).toBeVisible()
    await page.getByRole('link', { name: /Next.*Changelog/ }).click()
    await expect(page).toHaveURL(/\/docs\/changelog$/)
  })

  test('the changelog lists each release in the outline', async ({ page }) => {
    await page.goto(`${DEMOS}/docs/changelog`)
    await expect(page.getByRole('heading', { level: 1, name: 'Changelog' })).toBeVisible()
    await expect(outline(page).getByRole('link', { name: 'Request rules in API v4' })).toBeVisible()
    await expect(outline(page).getByRole('link', { name: 'Azion CLI 4.2' })).toBeVisible()
  })

  test('search finds a page and a section', async ({ page }) => {
    await page.goto(`${DEMOS}/docs`)
    await page.getByRole('button', { name: 'Search docs' }).click()
    const palette = page.getByRole('dialog')
    await palette.getByRole('combobox').fill('changelog')
    await palette.getByRole('option', { name: 'Changelog' }).first().click()
    await expect(page).toHaveURL(/\/docs\/changelog$/)
    await page.keyboard.press('Control+k')
    await palette.getByRole('combobox').fill('request body')
    await palette.getByRole('option', { name: /Request body/ }).click()
    await expect(page).toHaveURL(/\/docs\/reference\/request-rules#request-body$/)
    await expect(page.getByRole('heading', { level: 2, name: 'Request body' })).toBeInViewport()
  })

  test('an address outside the four pages stays in the docs layout', async ({ page }) => {
    await page.goto(`${DEMOS}/docs/functions`)
    await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Search docs' })).toBeVisible()
  })
})
