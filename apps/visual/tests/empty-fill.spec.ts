import { expect, type Page, test } from '@playwright/test'

import { findShortEmptyStates } from './empty-fill'
import { DOCS, label, type Mode, prepare, probedBlocks, query, settle } from './lib'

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
