import { expect, type Page, test } from '@playwright/test'

import { findShortEmptyStates } from './empty-fill'
import { DEMOS, DOCS, label, type Mode, prepare, probedBlocks, query, settle } from './lib'

const MODE: Mode = { theme: 'light', width: 1280 }

const CENTRED_ON_PURPOSE: Record<string, string> = {
  'account/account-users/only-owner': 'the list has a row; the nudge below it keeps its height',
  'detail/detail-domains-card/empty': 'a card placed inside a detail page, not a page of its own',
  'detail/detail-version/not-found': 'a whole-page state, centred in the page',
  'view/view-query-editor/no-tables': 'centred in the editor pane on purpose',
  'view/view-query-editor/templates': 'the results pane of the editor, behind the templates drawer',
  'view/view-rule-list/no-match':
    'two phases stack their no-match tables inside Accordion panels that do not grow'
}

const DEMO_LISTS = [
  '/app/workloads',
  '/app/applications',
  '/app/functions',
  '/app/domains',
  '/app/storage',
  '/app/storage/acme-assets',
  '/app/dns',
  '/app/deployments',
  '/app/network-lists',
  '/app/marketplace',
  '/app/account/users',
  '/app/account/teams',
  '/app/account/tokens',
  '/app/account/activity',
  '/app/account/deployment-settings',
  '/app/applications/storefront/deployments',
  '/app/applications/storefront/versions'
]

async function expectFilledEmptyStates(page: Page) {
  const states = await page.evaluate(findShortEmptyStates)
  expect(
    states.map(
      (state) => `${state.state}: ${state.height}px tall, ${state.gap}px short of the page bottom`
    ),
    'an empty, no-match or error state stops short of the page bottom: give every wrapper from the page root down to its card flex-1 (skills/azion-ui-lists, an empty table fills the page)'
  ).toEqual([])
}

for (const block of probedBlocks().filter((item) => !item.id.startsWith('page/'))) {
  for (const state of block.states) {
    const key = `${block.id}/${state.slug}`
    if (CENTRED_ON_PURPOSE[key]) continue
    test(`empty fill block ${key} ${label(MODE)}`, async ({ page }) => {
      await prepare(page, MODE)
      await page.goto(`${DOCS}/frame/block/${key}${query(MODE)}`)
      await page.locator('[data-source] > *').first().waitFor({ state: 'attached' })
      await settle(page)
      await expectFilledEmptyStates(page)
    })
  }
}

for (const path of DEMO_LISTS) {
  test(`empty fill demo ${path} no match ${label(MODE)}`, async ({ page }) => {
    await prepare(page, MODE)
    await page.goto(`${DEMOS}${path}${query(MODE)}`)
    await page.locator('main').waitFor()
    await settle(page)
    const filter = page
      .locator('main input[placeholder^="Filter"], main input[placeholder^="Search"]')
      .first()
    await filter.click()
    await page.keyboard.type('zzqqxxkk')
    await page.keyboard.press('Enter')
    await page.keyboard.press('Escape')
    await settle(page)
    await expectFilledEmptyStates(page)
  })
}
