import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { expect, test } from '@playwright/test'

import { advance, blocks, DOCS, label, type Mode, prepare, query, settle, shot } from './lib'

const BASELINES = fileURLToPath(new URL('../baselines/', import.meta.url))

const PRIMARY: Mode[] = [
  { theme: 'light', width: 1280 },
  { theme: 'dark', width: 1280 },
  { theme: 'dark', width: 390 }
]

const EVERY_STATE: Mode[] = [
  { theme: 'light', width: 1280 },
  { theme: 'dark', width: 1280 },
  { theme: 'light', width: 320 },
  { theme: 'dark', width: 320 },
  { theme: 'dark', width: 1280, dir: 'rtl' }
]

const ALL_STATES = /^ai\//

const SLOT_VIEWS = new Set(['tool-views'])

const SLOT_VIEW_MODES: Mode[] = [
  { theme: 'light', width: 390 },
  { theme: 'dark', width: 390 }
]

const DOCS_PAGES = /^shell\/docs$/

const DOCS_MODES: Mode[] = [
  { theme: 'light', width: 1440 },
  { theme: 'dark', width: 1440 },
  { theme: 'light', width: 390 },
  { theme: 'dark', width: 390 }
]

const STATE_MODES: Mode[] = [
  { theme: 'light', width: 1280 },
  { theme: 'dark', width: 390 }
]

const TIMED = new Set(['streaming'])

const pendingBaseline = (path: string) =>
  !existsSync(`${BASELINES}${path}`) && test.info().config.updateSnapshots !== 'all'

for (const block of blocks()) {
  const docsPages = DOCS_PAGES.test(block.id)
  const everyState = ALL_STATES.test(block.id) || docsPages
  const states = everyState ? block.states : block.states.filter((state) => state.visual)
  const blockModes = docsPages ? DOCS_MODES : everyState ? EVERY_STATE : PRIMARY
  for (const [index, state] of states.entries()) {
    const slotViews = everyState && SLOT_VIEWS.has(state.slug)
    const modes = everyState || index === 0 ? blockModes : STATE_MODES
    for (const mode of slotViews ? [...modes, ...SLOT_VIEW_MODES] : modes) {
      test(`block ${block.id} ${state.slug} ${label(mode)}`, async ({ page }) => {
        const path = `blocks/${block.id}/${state.slug}--${label(mode)}.png`
        test.fixme(
          index > 0 && !everyState && pendingBaseline(path),
          `baseline pending: run /baselines-regenerate on a pushed branch to record ${path}`
        )
        const timed = TIMED.has(state.slug)
        await prepare(page, mode, { freeze: timed })
        await page.goto(`${DOCS}/frame/block/${block.id}/${state.slug}${query(mode)}`)
        if (timed) await advance(page, 1500)
        else await settle(page)
        await expect(page).toHaveScreenshot(shot(path))
      })
    }
  }
}

for (const mode of DOCS_MODES) {
  test(`block shell/shell-docs landing agent card ${label(mode)}`, async ({ page }) => {
    await prepare(page, mode)
    await page.goto(`${DOCS}/frame/block/shell/shell-docs/landing${query(mode)}`)
    await settle(page)
    await page.getByTestId('doc-agent-card').scrollIntoViewIfNeeded()
    await settle(page)
    await expect(page).toHaveScreenshot(
      shot(`blocks/shell/shell-docs/landing-agent-card--${label(mode)}.png`)
    )
  })
}

// Overlay blocks whose primary state is their closed trigger: the docs thumbnail is cut from the
// overlay open (R2-B-3, `generate-block-thumbnails.mjs` prefers an `-open` shot).
const OPEN_OVERLAY: Record<string, string> = {
  'account/account-change-plan-drawer': 'Change plan',
  'create/create-deploy-drawer': 'Deploy',
  'create/create-drawer': 'Add domain',
  'edit/edit-delete-dialog': 'Delete resource',
  'edit/edit-rule-builder': 'Add rule'
}

const THUMBNAIL_MODES: Mode[] = [
  { theme: 'light', width: 1280 },
  { theme: 'dark', width: 1280 }
]

for (const block of blocks().filter((item) => item.id in OPEN_OVERLAY)) {
  const state = block.states[0]
  for (const mode of THUMBNAIL_MODES) {
    test(`block ${block.id} ${state.slug} open ${label(mode)}`, async ({ page }) => {
      await prepare(page, mode)
      await page.goto(`${DOCS}/frame/block/${block.id}/${state.slug}${query(mode)}`)
      await settle(page)
      await page
        .getByRole('button', { name: new RegExp(`^${OPEN_OVERLAY[block.id]}$`, 'i') })
        .click()
      await expect(page.getByRole('dialog').or(page.getByRole('alertdialog')).first()).toBeVisible()
      await settle(page)
      await expect(page).toHaveScreenshot(
        shot(`blocks/${block.id}/${state.slug}-open--${label(mode)}.png`)
      )
    })
  }
}
