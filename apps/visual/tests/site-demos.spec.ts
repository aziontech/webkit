import { expect, test } from '@playwright/test'

import { DEMOS, label, type Mode, prepare, query, settle, shot } from './lib'

const ROUTES = [
  { name: 'site-home', path: '/site', heading: 'globally, with no ops' },
  { name: 'site-pricing', path: '/site/pricing', heading: 'Plans that grow with your traffic' },
  {
    name: 'site-product',
    path: '/site/products/sql-database',
    heading: 'Relational data, next to every user'
  },
  { name: 'site-blog', path: '/site/blog', heading: 'News, guides and engineering notes' },
  { name: 'site-contact', path: '/site/contact', heading: 'Talk to our sales team' }
]

const MODES: Mode[] = [
  { theme: 'light', width: 1280 },
  { theme: 'dark', width: 1280 },
  { theme: 'dark', width: 390 }
]

for (const route of ROUTES) {
  for (const mode of MODES) {
    test(`site demo ${route.name} ${label(mode)}`, { tag: '@screenshot' }, async ({ page }) => {
      const errors: string[] = []
      page.on('pageerror', (error) => errors.push(error.message))
      await prepare(page, mode)
      await page.goto(`${DEMOS}${route.path}${query(mode)}`)
      await settle(page)
      await expect(page.getByRole('heading', { level: 1 })).toContainText(route.heading)
      await expect(page.getByRole('main')).toHaveCount(1)
      await expect(page).toHaveScreenshot(shot(`demos/${route.name}--${label(mode)}.png`))
      expect(errors).toEqual([])
    })
  }
}

test.describe('site demo journeys', () => {
  test.beforeEach(async ({ page }) => {
    await prepare(page, { theme: 'dark', width: 1280 })
  })

  test('home → pricing from the site bar', async ({ page }) => {
    await page.goto(`${DEMOS}/site`)
    await settle(page)
    await page.getByRole('banner').getByRole('link', { name: 'Pricing', exact: true }).click()
    await expect(page).toHaveURL(/\/site\/pricing$/)
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      'Plans that grow with your traffic'
    )
  })

  test('the azion.com home draws its hero under the site bar', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.goto(`${DEMOS}/site/azion`)
    await settle(page)
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      'Invisible infrastructure for the speed of AI'
    )
    await expect(page.locator('[data-nav-overlay]')).toHaveCount(1)
    await page.goto(`${DEMOS}/site`)
    await settle(page)
    await expect(page.locator('[data-nav-overlay]')).toHaveCount(0)
    expect(errors).toEqual([])
  })

  test('product page follows the product pattern', async ({ page }) => {
    await page.goto(`${DEMOS}/site/products/sql-database`)
    await settle(page)
    await expect(
      page.getByRole('heading', { level: 2, name: 'What teams use SQL Database for' })
    ).toBeVisible()
    await expect(
      page.getByRole('heading', { level: 2, name: 'Frequently asked questions' })
    ).toBeVisible()
  })

  test('blog → subscribe to the newsletter', async ({ page }) => {
    await page.goto(`${DEMOS}/site/blog`)
    await settle(page)
    await page.getByPlaceholder('Your email').fill('jane.doe@example.com')
    await page.getByRole('button', { name: 'Subscribe' }).click()
    await expect(page.getByText('Thanks for subscribing to the Azion newsletter')).toBeVisible()
  })

  test('pricing → the Enterprise plan leads to the contact page', async ({ page }) => {
    await page.goto(`${DEMOS}/site/pricing`)
    await settle(page)
    await page.getByRole('main').getByRole('link', { name: 'Talk to sales' }).first().click()
    await expect(page).toHaveURL(/\/site\/contact$/)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Talk to our sales team')
  })

  test('home → contact from the site bar', async ({ page }) => {
    await page.goto(`${DEMOS}/site`)
    await settle(page)
    await page.getByRole('banner').getByRole('link', { name: 'Contact', exact: true }).click()
    await expect(page).toHaveURL(/\/site\/contact$/)
    await expect(page.getByRole('button', { name: 'Contact sales' })).toBeVisible()
  })

  test('home → a product page from the footer', async ({ page }) => {
    await page.goto(`${DEMOS}/site`)
    await settle(page)
    await page
      .getByRole('contentinfo')
      .getByRole('link', { name: 'SQL Database', exact: true })
      .click()
    await expect(page).toHaveURL(/\/site\/products\/sql-database$/)
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      'Relational data, next to every user'
    )
  })

  test('contact → an empty form asks for the required fields and sends nothing', async ({
    page
  }) => {
    await page.goto(`${DEMOS}/site/contact`)
    await settle(page)
    await page.getByRole('button', { name: 'Contact sales' }).click()
    await expect(page.getByText('This field is required.').first()).toBeVisible()
    await expect(page.getByText('Thanks, we received your request.')).toHaveCount(0)
  })
})
