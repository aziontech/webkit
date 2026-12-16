import { expect, type Page, test } from '@playwright/test'

import { findShortEmptyStates } from './empty-fill'
import { DEMOS, DOCS, label, type Mode, prepare, probedBlocks, query, settle } from './lib'

const MODE: Mode = { theme: 'light', width: 1280 }

const CENTRED_ON_PURPOSE: Record<string, string> = {
  'account/account-users/only-owner': 'the list has a row; the nudge below it keeps its height',
  'detail/detail-domains-card/empty': 'a card placed inside a detail page, not a page of its own',
  'detail/detail-domains-card/error': 'a card placed inside a detail page, not a page of its own',
  'detail/detail-version/not-found': 'a whole-page state, centred in the page',
  'view/view-query-editor/no-tables': 'centred in the editor pane on purpose',
  'view/view-query-editor/tables-unavailable':
    'the no-tables state of the editor pane, centred in it on purpose',
  'view/view-query-editor/templates': 'the results pane of the editor, behind the templates drawer',
  'view/view-rule-list/no-match':
    'two phases stack their no-match tables inside Accordion panels that do not grow'
}

const DEMO_LISTS = [
  '/console/resources',
  '/console/workloads',
  '/console/applications',
  '/console/variables',
  '/console/connectors',
  '/console/custom-pages',
  '/console/object-storage',
  '/console/object-storage/web-app-assets',
  '/console/sql-database',
  '/console/waf-rules',
  '/console/certificate-manager',
  '/console/deployments',
  '/console/network-lists',
  '/console/marketplace',
  '/console/settings/users',
  '/console/settings/teams',
  '/console/settings/tokens',
  '/console/settings/sessions',
  '/console/settings/activity',
  '/console/settings/build-deployment'
]

async function expectFilledEmptyStates(page: Page) {
  const states = await page.evaluate(findShortEmptyStates)
  expect(
    states.map(
      (state) => `${state.state}: ${state.height}px tall, ${state.gap}px short of the page bottom`
    ),
    'an empty, no-match or error state stops short of the page bottom: give every wrapper from the page root down to its card flex-1 (skills/azion-ui-lists, An empty table fills the page)'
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

const FIXTURE = (type: string) => `
<style>body { margin: 0 }</style>
<main style="height: 100vh; font: 16px/1.5 sans-serif">
  <section data-slot="card" style="width: 1000px; height: 300px">
    <div data-testid="list-state" data-slot="list-state" data-type="${type}" style="height: 40px">State</div>
  </section>
</main>`

test('empty fill reports only an empty, no-match or error list state', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  for (const type of ['load-more', 'loading']) {
    await page.setContent(FIXTURE(type))
    expect(await page.evaluate(findShortEmptyStates), type).toEqual([])
  }
  for (const type of ['empty', 'no-match', 'error']) {
    await page.setContent(FIXTURE(type))
    expect(
      (await page.evaluate(findShortEmptyStates)).map((state) => state.state),
      type
    ).toEqual(['list-state'])
  }
})
