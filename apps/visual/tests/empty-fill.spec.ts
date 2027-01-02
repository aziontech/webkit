import { expect, test } from '@playwright/test'

import { findShortEmptyStates } from './empty-fill'
import { DEMOS, DOCS, label, type Mode, prepare, probedBlocks, query, settle } from './lib'
import { expectFilledEmptyStates, fillsEmptyState } from './probe-checks'

const MODE: Mode = { theme: 'light', width: 1280 }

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

for (const block of probedBlocks()) {
  for (const state of block.states.slice(1)) {
    if (!fillsEmptyState(block.id, state.slug)) continue
    const key = `${block.id}/${state.slug}`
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
