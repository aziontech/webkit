import { expect, type Page, test } from '@playwright/test'

import { DEMOS, prepare } from './lib'

const visit = (page: Page, path: string) =>
  page.evaluate((to) => {
    const link = document.createElement('a')
    link.href = to
    document.querySelector('main')?.append(link)
    link.click()
    link.remove()
  }, path)

test.describe('demo records', () => {
  test.beforeEach(async ({ page }) => {
    await prepare(page, { theme: 'light', width: 1280 })
  })

  test('a move between two settings pages opens the second record', async ({ page }) => {
    await page.goto(`${DEMOS}/console/resources/1020655/settings`)
    const name = page.getByRole('textbox', { name: 'Name', exact: true })
    await expect(name).toHaveValue('resource-01')
    await visit(page, '/console/resources/1170472732/settings')
    await expect(name).toHaveValue('web-app')
    await expect(page.getByRole('heading', { level: 1, name: 'web-app' })).toBeAttached()
  })

  test('a cloned variable is still there after another page', async ({ page }) => {
    await page.goto(`${DEMOS}/console/variables`)
    await page.locator('tbody [aria-haspopup="menu"]').first().click()
    await page.getByRole('menuitem', { name: /clone/i }).click()
    const copy = page.locator('tbody').getByText(/_COPY$/)
    await expect(copy).toBeVisible()
    await visit(page, '/console/domains')
    await expect(page.getByRole('heading', { level: 1, name: 'Domains' })).toBeVisible()
    await visit(page, '/console/variables')
    await expect(copy).toBeVisible()
  })
})
