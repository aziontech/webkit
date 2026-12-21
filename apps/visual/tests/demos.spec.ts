import { expect, type Page, test } from '@playwright/test'

import { DEMOS, label, type Mode, prepare, query, settle, shot } from './lib'
import { expectNoIdleArrow } from './probe-checks'

const FIRST = '1020655'
const TICKET = '4812'
const CUSTOMER = 'cus_1042'

const ROUTES = [
  { name: 'home', path: '/console' },
  { name: 'project', path: '/console/projects/4410203040' },
  { name: 'resources', path: '/console/resources' },
  { name: 'resource-create', path: '/console/resources/new' },
  { name: 'resource-detail', path: `/console/resources/${FIRST}` },
  { name: 'resource-edit', path: `/console/resources/${FIRST}/settings` },
  { name: 'resource-delete', path: `/console/resources/${FIRST}/delete` },
  { name: 'resource-deploy', path: `/console/resources/${FIRST}/deploy` },
  { name: 'settings', path: '/console/settings' },
  { name: 'onboarding', path: '/console/onboarding' },
  { name: 'onboarding-plan', path: '/console/onboarding/plan' },
  { name: 'onboarding-profile', path: '/console/onboarding/profile' },
  { name: 'assistant', path: '/console/assistant' },
  { name: 'workload', path: '/console/workloads/storefront' },
  { name: 'api-keys', path: '/console/settings/api-keys' },
  { name: 'support', path: '/console/support' },
  { name: 'support-ticket-create', path: '/console/support/tickets/new' },
  { name: 'support-ticket', path: `/console/support/tickets/${TICKET}` },
  { name: 'support-customer', path: `/console/support/customers/${CUSTOMER}` },
  { name: 'support-canned-responses', path: '/console/support/settings/canned-responses' }
]

const MODES: Mode[] = [
  { theme: 'light', width: 1280 },
  { theme: 'dark', width: 1280 },
  { theme: 'dark', width: 390 }
]

const LOCALIZED: Mode = { theme: 'light', width: 1280, dir: 'rtl', locale: 'pt-BR' }

for (const route of ROUTES) {
  for (const mode of [...MODES, ...(route.name.startsWith('resource') ? [LOCALIZED] : [])]) {
    test(`demo ${route.name} ${label(mode)}`, { tag: '@screenshot' }, async ({ page }) => {
      const errors: string[] = []
      page.on('pageerror', (error) => errors.push(error.message))
      await prepare(page, mode)
      await page.goto(`${DEMOS}${route.path}${query(mode)}`)
      await settle(page)
      await expectNoIdleArrow(page)
      await expect(page).toHaveScreenshot(shot(`demos/${route.name}--${label(mode)}.png`))
      expect(errors).toEqual([])
    })
  }
}

const toastTitle = (page: Page, text: string) =>
  page.getByTestId('toast-title').filter({ hasText: text })

test.describe('demo flows', () => {
  test.beforeEach(async ({ page }) => {
    await prepare(page, { theme: 'dark', width: 1280 })
  })

  test('list → create → detail', async ({ page }) => {
    await page.goto(`${DEMOS}/console/resources`)
    await page.getByRole('link', { name: 'Create resource' }).first().click()
    await expect(page).toHaveURL(/\/resources\/new$/)
    await page.getByRole('textbox', { name: 'Name', exact: true }).fill('shop-api')
    await page.getByRole('textbox', { name: 'Domain name', exact: true }).fill('shop.example.com')
    await page.getByRole('button', { name: 'Save', exact: true }).click()
    await expect(page).toHaveURL(/\/resources\/\d+$/)
    await expect(toastTitle(page, 'shop-api created.')).toBeVisible()
    await expect(page.getByRole('heading', { level: 1, name: 'shop-api' })).toBeVisible()
    await expect(page.getByText('Not deployed yet')).toBeVisible()
    const created = page.getByTestId('resource-detail__created')
    await expect(created).toContainText('Amy Chen')
    await expect(created.getByRole('time')).toHaveText('just now')
  })

  test('detail → edit → save', async ({ page }) => {
    await page.goto(`${DEMOS}/console/resources/${FIRST}/settings`)
    const name = page.getByRole('textbox', { name: 'Name', exact: true })
    await name.fill('resource-01-renamed')
    await page.getByRole('button', { name: 'Save', exact: true }).click()
    await expect(page).toHaveURL(new RegExp(`/resources/${FIRST}$`))
    await expect(toastTitle(page, 'resource-01-renamed saved.')).toBeVisible()
  })

  test('list → delete with confirmation', async ({ page }) => {
    await page.goto(`${DEMOS}/console/resources/${FIRST}/delete`)
    const dialog = page.getByRole('alertdialog', { name: 'Delete resource' })
    await expect(dialog).toBeVisible()
    await expect(
      dialog.getByRole('textbox', { name: 'Type resource-01 to confirm.' })
    ).toBeVisible()
    await expect(dialog.getByRole('button', { name: /^Copy/ })).toHaveCount(1)
    await dialog.getByRole('textbox').fill('resource-01')
    await dialog.getByRole('button', { name: 'Delete resource' }).click()
    await expect(page).toHaveURL(/\/resources$/)
    await expect(toastTitle(page, 'resource-01 deleted.')).toBeVisible()
    await expect(page.getByRole('link', { name: 'resource-01', exact: true })).toHaveCount(0)
  })

  test('detail and edit are headed by the resource name', async ({ page }) => {
    await page.goto(`${DEMOS}/console/resources/${FIRST}`)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('resource-01')
    await page.goto(`${DEMOS}/console/resources/${FIRST}/settings`)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('resource-01')
  })

  test('edit saves with Control+S', async ({ page }) => {
    await page.goto(`${DEMOS}/console/resources/${FIRST}/settings`)
    await page.getByRole('textbox', { name: 'Name', exact: true }).fill('resource-01-keyboard')
    await page.keyboard.press('Control+S')
    await expect(page).toHaveURL(new RegExp(`/resources/${FIRST}$`))
    await expect(toastTitle(page, 'resource-01-keyboard saved.')).toBeVisible()
  })

  test('the row menu opens the same delete dialog over the list and deletes', async ({ page }) => {
    await page.goto(`${DEMOS}/console/resources`)
    await page.locator('[data-testid="table-cell-actions"]').first().getByRole('button').click()
    await page.getByRole('menuitem', { name: 'Delete' }).click()
    await expect(page).toHaveURL(/\/console\/resources$/)
    const dialog = page.getByRole('alertdialog', { name: 'Delete resource' })
    await expect(
      dialog.getByRole('textbox', { name: 'Type resource-01 to confirm.' })
    ).toBeVisible()
    await dialog.getByRole('textbox').fill('resource-01')
    await dialog.getByRole('button', { name: 'Delete resource' }).click()
    await expect(dialog).toBeHidden()
    await expect(toastTitle(page, 'resource-01 deleted.')).toBeVisible()
    await expect(page.getByRole('link', { name: 'resource-01', exact: true })).toHaveCount(0)
    await expect(page.getByRole('link', { name: 'resource-02', exact: true })).toBeFocused()
  })

  test('focus lands on a row after the delete dialog closes', async ({ page }) => {
    await page.goto(`${DEMOS}/console/resources/${FIRST}/delete`)
    await expect(page.getByRole('alertdialog', { name: 'Delete resource' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page).toHaveURL(/\/resources$/)
    await expect(page.getByRole('link', { name: 'resource-01', exact: true })).toBeFocused()

    await page.goto(`${DEMOS}/console/resources/${FIRST}/delete`)
    const dialog = page.getByRole('alertdialog', { name: 'Delete resource' })
    await dialog.getByRole('textbox').fill('resource-01')
    await dialog.getByRole('button', { name: 'Delete resource' }).click()
    await expect(page).toHaveURL(/\/resources$/)
    await expect(page.getByRole('link', { name: 'resource-02', exact: true })).toBeFocused()
  })

  test('Clone adds a copy of the row', async ({ page }) => {
    await page.goto(`${DEMOS}/console/resources`)
    await page.locator('[data-testid="table-cell-actions"]').first().getByRole('button').click()
    await page.getByRole('menuitem', { name: 'Clone' }).click()
    await expect(page.getByRole('link', { name: 'resource-01-copy', exact: true })).toBeVisible()
  })

  test('the account menu and the create page avatar lead to Account settings', async ({ page }) => {
    await page.goto(`${DEMOS}/console/resources`)
    await page
      .getByRole('button', { name: /account menu/i })
      .first()
      .click()
    await page.getByRole('menuitem', { name: 'Account settings' }).click()
    await expect(page).toHaveURL(/\/console\/settings$/)
    await expect(page.getByRole('heading', { level: 1, name: 'General' })).toBeVisible()
    await page.goto(`${DEMOS}/console/resources/new`)
    await page.getByRole('button', { name: 'Account settings' }).click()
    await expect(page).toHaveURL(/\/settings$/)
  })

  test('the sidebar lists only rows that lead to a page', async ({ page }) => {
    await page.goto(`${DEMOS}/console/resources`)
    await expect(page.getByRole('link', { name: 'Resources' }).first()).toBeVisible()
    await expect(page.getByRole('button', { name: /Projects/ })).toHaveCount(0)
    await expect(page.locator('nav').getByText('Soon', { exact: true })).toHaveCount(0)
  })

  test('leaving the account settings with unsaved edits asks first', async ({ page }) => {
    await page.goto(`${DEMOS}/console/settings`)
    const organization = page.getByRole('textbox', { name: 'Organization name' })
    await expect(organization).toHaveValue('Acme Inc.')
    await organization.fill('Acme Labs')
    await page
      .getByRole('button', { name: /account menu/i })
      .first()
      .click()
    await page.getByRole('menuitem', { name: 'Credentials' }).click()
    await expect(page.getByRole('alertdialog', { name: 'Unsaved changes' })).toBeVisible()
    await page.getByRole('button', { name: 'Keep editing' }).click()
    await expect(page).toHaveURL(/\/console\/settings$/)
    await expect(organization).toHaveValue('Acme Labs')
  })

  test('the account settings hold no personal name or email: they stay on Profile', async ({
    page
  }) => {
    await page.goto(`${DEMOS}/console/settings`)
    await expect(page.getByRole('heading', { level: 1, name: 'General' })).toBeVisible()
    await expect(page).toHaveTitle(/^General - Account settings/)
    await expect(page.locator('#full-name')).toHaveCount(0)
    await expect(page.locator('#email')).toHaveCount(0)
    await expect(page.getByRole('textbox', { name: 'Email', exact: true })).toHaveCount(0)
  })

  test('each plan card prints its description once', async ({ page }) => {
    await page.goto(`${DEMOS}/console/onboarding/plan`)
    await expect(
      page.getByText('Start free for personal projects and experimentation')
    ).toHaveCount(1)
  })

  test('an unknown address shows a not-found page and keeps the URL', async ({ page }) => {
    await page.goto(`${DEMOS}/nope-404`)
    await expect(page).toHaveURL(/\/nope-404$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible()
  })

  test('a customer link from the block sample opens, and an unknown one is titled', async ({
    page
  }) => {
    await page.goto(`${DEMOS}/console/support/customers/cus_1042`)
    await expect(page.getByRole('heading', { level: 1, name: 'Alex Morgan' })).toBeVisible()
    await page.goto(`${DEMOS}/console/support/customers/nobody`)
    await expect(page.getByRole('heading', { level: 1, name: 'Customer not found' })).toBeVisible()
  })

  test('in right to left a phone page is no wider than the screen', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    for (const path of [
      '/console/settings',
      '/console/resources/new',
      '/console/support/tickets/new'
    ]) {
      await page.goto(`${DEMOS}${path}?dir=rtl`)
      await expect(page.locator('main, form').first()).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        390
      )
    }
  })

  test('on a phone the list shows each row status', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(`${DEMOS}/console/resources`)
    await expect(page.getByRole('columnheader', { name: 'Status' })).toBeVisible()
    await expect(page.getByRole('cell', { name: 'Inactive', exact: true }).first()).toBeVisible()
  })

  for (const width of [390, 1280]) {
    test(`the demo controls cover no control at ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: width < 600 ? 844 : 900 })
      await page.goto(`${DEMOS}/console/settings`)
      await page.locator('main').getByRole('switch').first().click()
      const bar = await page.locator('[data-demo-bar]').boundingBox()
      const covered = await page.evaluate((top) => {
        const painted = (el: Element) => {
          const box = el.getBoundingClientRect()
          let { left, right, top: start, bottom } = box
          for (let node: Element | null = el; node?.parentElement; node = node.parentElement) {
            if (getComputedStyle(node).position === 'fixed') break
            const parent = node.parentElement
            const style = getComputedStyle(parent)
            if (style.overflowX === 'visible' && style.overflowY === 'visible') continue
            const clip = parent.getBoundingClientRect()
            left = Math.max(left, clip.left)
            right = Math.min(right, clip.right)
            start = Math.max(start, clip.top)
            bottom = Math.min(bottom, clip.bottom)
          }
          return {
            left: box.left,
            top: box.top,
            width: right - left,
            height: bottom - start,
            bottom
          }
        }
        const controls = [
          ...document.querySelectorAll('main button, main a, main input, nav button')
        ]
        return controls
          .filter((el) => !el.closest('[data-demo-bar]'))
          .map(painted)
          .filter(
            (box) => box.width > 0 && box.height > 0 && box.bottom > top && box.top < innerHeight
          )
          .map((box) => `${box.left},${box.top}`)
      }, bar?.y ?? 0)
      expect(covered).toEqual([])
    })
  }

  test('deploy → toast with Edit and Redeploy', async ({ page }) => {
    await page.goto(`${DEMOS}/console/resources/${FIRST}/deploy`)
    await page.getByRole('button', { name: 'Deploy', exact: true }).first().click()
    await expect(toastTitle(page, 'Deploying resource-01…')).toBeVisible()
    await page.getByRole('link', { name: 'Resources', exact: true }).first().click()
    await expect(page).toHaveURL(/\/resources$/)
    await expect(toastTitle(page, 'resource-01 is live.')).toBeVisible({ timeout: 15_000 })
    const toast = page.locator('[data-severity="success"]', { hasText: 'resource-01 is live.' })
    await expect(toast.getByRole('button', { name: 'Redeploy' })).toBeVisible()
    await toast.getByRole('button', { name: 'Edit' }).click()
    await expect(page).toHaveURL(new RegExp(`/resources/${FIRST}/settings$`))
  })

  test('inbox → ticket → send reply', async ({ page }) => {
    await page.goto(`${DEMOS}/console/support`)
    await page.getByRole('link', { name: 'Custom domain returns a certificate error' }).click()
    await expect(page).toHaveURL(new RegExp(`/support/tickets/${TICKET}$`))
    await expect(page.getByRole('heading', { level: 1, name: /certificate error/ })).toBeVisible()
    await page.getByRole('textbox', { name: 'Reply to the customer' }).click()
    await page.keyboard.type('A hard refresh picks up the new certificate.')
    await page.getByRole('button', { name: 'Send', exact: true }).first().click()
    await expect(toastTitle(page, 'Reply sent.')).toBeVisible()
    await expect(
      page.getByText('A hard refresh picks up the new certificate.').first()
    ).toBeVisible()
  })

  test('ticket → Delete ticket asks first and keeps the ticket on Cancel', async ({ page }) => {
    await page.goto(`${DEMOS}/console/support/tickets/${TICKET}`)
    await page.getByRole('button', { name: 'More ticket actions' }).click()
    await page.getByRole('menuitem', { name: 'Delete ticket' }).click()
    const dialog = page.getByRole('alertdialog', { name: `Delete ticket #${TICKET}?` })
    await expect(dialog).toBeVisible()
    await dialog.getByRole('button', { name: 'Cancel' }).click()
    await expect(page).toHaveURL(new RegExp(`/support/tickets/${TICKET}$`))
    await page.getByRole('button', { name: 'More ticket actions' }).click()
    await page.getByRole('menuitem', { name: 'Delete ticket' }).click()
    await dialog.getByRole('button', { name: 'Delete ticket' }).click()
    await expect(page).toHaveURL(/\/support$/)
    await expect(toastTitle(page, `Ticket #${TICKET} deleted.`)).toBeVisible()
  })

  test('onboarding → plan', async ({ page }) => {
    await page.goto(`${DEMOS}/console/onboarding`)
    await page.getByRole('button', { name: 'Continue', exact: true }).click()
    await expect(page).toHaveURL(/\/onboarding$/)
    await page.getByRole('textbox').nth(0).fill('Alex Doe')
    await page.getByRole('textbox').nth(1).fill('Acme')
    await page.getByRole('button', { name: 'Continue', exact: true }).click()
    await expect(page).toHaveURL(/\/onboarding\/plan$/)
  })

  test('an empty Create focuses the first invalid field', async ({ page }) => {
    await page.goto(`${DEMOS}/console/resources/new`)
    await page.getByRole('button', { name: 'Save', exact: true }).click()
    await expect(page.getByText('This field is required.')).toHaveCount(2)
    await expect(page.getByRole('textbox', { name: 'Name', exact: true })).toBeFocused()
  })

  test('arrow keys move between table rows and Enter opens one', async ({ page }) => {
    await page.goto(`${DEMOS}/console/resources`)
    const rows = page.locator('[data-focus-row]')
    await expect(rows.first()).toHaveAttribute('tabindex', '0')
    await expect(rows.nth(1)).toHaveAttribute('tabindex', '-1')
    await rows.first().focus()
    await page.keyboard.press('ArrowDown')
    await expect(rows.nth(1)).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/resources\/\d+$/)
  })

  test('a Documentation button says it opens a new tab', async ({ page }) => {
    await page.goto(`${DEMOS}/console/resources`)
    await expect(
      page.getByRole('link', { name: 'Documentation (opens in a new tab)' }).first()
    ).toBeVisible()
  })

  test('System stays selected in the account menu', async ({ page }) => {
    await page.goto(`${DEMOS}/console/resources`)
    const menu = page.getByRole('button', { name: /account menu/i }).first()
    await menu.click()
    const system = page
      .getByRole('radiogroup', { name: 'Theme' })
      .getByRole('radio', { name: 'System' })
    await system.click()
    await menu.click()
    await expect(system).toBeHidden()
    await menu.click()
    await expect(system).toBeChecked()
  })

  test('one name per place: Agent, Credentials, General', async ({ page }) => {
    await page.goto(`${DEMOS}/console/assistant`)
    await expect(page.getByRole('heading', { level: 1, name: 'Agent' })).toBeAttached()
    await expect(page).toHaveTitle(/^Agent/)
    await page.goto(`${DEMOS}/console/settings/api-keys`)
    await expect(page).toHaveURL(/\/console\/settings\/credentials$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Credentials' })).toBeVisible()
    await expect(page).toHaveTitle(/^Credentials/)
    await page.goto(`${DEMOS}/console/settings`)
    await expect(page.getByRole('heading', { level: 1, name: 'General' })).toBeVisible()
    await page.goto(`${DEMOS}/console/profile`)
    await expect(page).toHaveTitle(/^Profile/)
  })

  test('the sidebar Home never drops a signed-in user into onboarding', async ({ page }) => {
    await page.goto(`${DEMOS}/console/resources`)
    await expect(page.locator('nav a[href="/onboarding"]')).toHaveCount(0)
  })

  test('in right to left the author line keeps its own direction', async ({ page }) => {
    await page.goto(`${DEMOS}/console/resources/${FIRST}?dir=rtl`)
    const parts = page.getByTestId('resource-detail__created').locator('[dir="auto"]')
    await expect(parts).toHaveCount(2)
    expect(
      await parts.evaluateAll((els) => els.map((el) => getComputedStyle(el).direction))
    ).toEqual(['ltr', 'ltr'])
  })

  test('assistant answers a prompt', async ({ page }) => {
    await page.goto(`${DEMOS}/console/assistant`)
    await page.getByRole('textbox', { name: 'Prompt' }).fill('How do I purge one URL?')
    await page.keyboard.press('Enter')
    await expect(page.getByText('from the products menu').first()).toBeVisible({ timeout: 15_000 })
  })

  test('assistant asks before it deploys and reports the result', async ({ page }) => {
    await page.goto(`${DEMOS}/console/assistant`)
    await page.getByRole('textbox', { name: 'Prompt' }).fill('Deploy storefront to production')
    await page.keyboard.press('Enter')
    const deploy = page.getByRole('button', { name: 'Deploy', exact: true })
    await expect(deploy).toBeEnabled({ timeout: 15_000 })
    await deploy.click()
    await expect(page.getByTestId('tool-approval__outcome__label')).toHaveText('Approved')
    await expect(page.getByText('is live on production').first()).toBeVisible({ timeout: 15_000 })
  })

  test('assistant draws the metrics tool result as stat tiles', async ({ page }) => {
    await page.goto(`${DEMOS}/console/assistant`)
    await page.getByRole('button', { name: 'How is shop.example.com doing?' }).click()
    const view = page.getByRole('group', { name: 'shop.example.com, last hour' })
    await expect(view).toBeVisible({ timeout: 15_000 })
    await expect(page.getByText('is healthy').first()).toBeVisible({ timeout: 15_000 })
    await expect(view.getByTestId('stat-tile')).toHaveCount(4)
    await expect(view.getByTestId('stat-tile__loading')).toHaveCount(0)
    await expect(view.getByText('Cache hit ratio')).toBeVisible()
  })
})
