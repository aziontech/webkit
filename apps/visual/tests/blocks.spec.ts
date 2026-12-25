import { expect, test } from '@playwright/test'

import {
  advance,
  blocks,
  DOCS,
  label,
  type Mode,
  pendingBaseline,
  prepare,
  query,
  settle,
  shot,
  unusedBaselines
} from './lib'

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

const DOCS_PAGES = /^shell\/shell-docs$/

const DOCS_MODES: Mode[] = [
  { theme: 'light', width: 1440 },
  { theme: 'dark', width: 1440 },
  { theme: 'light', width: 390 },
  { theme: 'dark', width: 390 }
]

const THUMBNAIL_MODES: Mode[] = [
  { theme: 'light', width: 1280 },
  { theme: 'dark', width: 1280 }
]

const STATE_MODES: Mode[] = [
  { theme: 'light', width: 1280 },
  { theme: 'dark', width: 390 }
]

const TIMED = new Set(['streaming'])

const shots = new Set<string>()
const HALF_PIXEL_ROWS: Record<string, number> = { 'ai/ai-chat/media': 300 }

for (const block of blocks()) {
  const docsPages = DOCS_PAGES.test(block.id)
  const everyState = ALL_STATES.test(block.id) || docsPages
  const states = everyState ? block.states : block.states.filter((state) => state.visual)
  const modesOf = (index: number) => {
    if (docsPages) return index === 0 ? [...THUMBNAIL_MODES, ...DOCS_MODES] : DOCS_MODES
    if (everyState) return EVERY_STATE
    return index === 0 ? PRIMARY : STATE_MODES
  }
  for (const [index, state] of states.entries()) {
    const slotViews = everyState && SLOT_VIEWS.has(state.slug)
    const modes = modesOf(index)
    for (const mode of slotViews ? [...modes, ...SLOT_VIEW_MODES] : modes) {
      const path = `blocks/${block.id}/${state.slug}--${label(mode)}.png`
      shots.add(path)
      test(
        `block ${block.id} ${state.slug} ${label(mode)}`,
        { tag: '@screenshot' },
        async ({ page }) => {
          test.fixme(
            index > 0 && !ALL_STATES.test(block.id) && pendingBaseline(path),
            `baseline pending: run /baselines-regenerate on a pushed branch to record ${path}`
          )
          const timed = TIMED.has(state.slug)
          await prepare(page, mode, { freeze: timed })
          await page.goto(`${DOCS}/frame/block/${block.id}/${state.slug}${query(mode)}`)
          if (timed) await advance(page, 1500)
          else await settle(page)
          await expect(page).toHaveScreenshot(shot(path), {
            maxDiffPixels: HALF_PIXEL_ROWS[`${block.id}/${state.slug}`] ?? 100
          })
        }
      )
    }
  }
}

for (const mode of DOCS_MODES) {
  const path = `blocks/shell/shell-docs/landing-agent-card--${label(mode)}.png`
  shots.add(path)
  test(
    `block shell/shell-docs landing agent card ${label(mode)}`,
    { tag: '@screenshot' },
    async ({ page }) => {
      await prepare(page, mode)
      await page.goto(`${DOCS}/frame/block/shell/shell-docs/landing${query(mode)}`)
      await settle(page)
      await page.getByTestId('doc-agent-card').scrollIntoViewIfNeeded()
      await settle(page)
      await expect(page).toHaveScreenshot(shot(path))
    }
  )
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

for (const block of blocks().filter((item) => item.id in OPEN_OVERLAY)) {
  const state = block.states[0]
  for (const mode of THUMBNAIL_MODES) {
    const path = `blocks/${block.id}/${state.slug}-open--${label(mode)}.png`
    shots.add(path)
    test(
      `block ${block.id} ${state.slug} open ${label(mode)}`,
      { tag: '@screenshot' },
      async ({ page }) => {
        await prepare(page, mode)
        await page.goto(`${DOCS}/frame/block/${block.id}/${state.slug}${query(mode)}`)
        await settle(page)
        await page
          .getByRole('button', { name: new RegExp(`^${OPEN_OVERLAY[block.id]}$`, 'i') })
          .click()
        await expect(
          page.getByRole('dialog').or(page.getByRole('alertdialog')).first()
        ).toBeVisible()
        await settle(page)
        await expect(page).toHaveScreenshot(shot(path))
      }
    )
  }
}

test('every committed block baseline is compared by a shot', () => {
  expect(unusedBaselines('blocks', shots)).toEqual([])
})
