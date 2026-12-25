import { expect, type Page, test } from '@playwright/test'

import {
  DOCS,
  label,
  type Mode,
  prepare,
  probedBlocks,
  probedExampleGroups,
  query,
  settle,
  stem
} from './lib'
import {
  composesTexture,
  expectAlignedStarts,
  expectFilledEmptyStates,
  expectHeightScale,
  expectNoGraphicOnTexture,
  expectNoIdleArrow,
  expectOneHairline,
  expectOneHeight,
  expectOneOutline,
  expectRegionGap,
  expectTagCase,
  expectTextOffLines,
  fillsEmptyState
} from './probe-checks'

const WIDTHS = [390, 1280]

const EMPTY_FILL_WIDTH = 1280

const soft = expect.configure({ soft: true })

type Check = { name: string; run: (page: Page) => Promise<void> }

const SHARED: Check[] = [
  { name: 'one hairline', run: (page) => expectOneHairline(page, soft) },
  { name: 'height scale', run: (page) => expectHeightScale(page, soft) },
  { name: 'tag case', run: (page) => expectTagCase(page, soft) },
  { name: 'one height per toolbar', run: (page) => expectOneHeight(page, soft) },
  { name: 'one outline per row', run: (page) => expectOneOutline(page, soft) },
  { name: 'idle scroll arrow', run: (page) => expectNoIdleArrow(page, soft) }
]

const LAST: Check[] = [
  { name: 'one start line', run: (page) => expectAlignedStarts(page, soft) },
  { name: 'region gap', run: (page) => expectRegionGap(page, soft) },
  { name: 'text on line', run: (page) => expectTextOffLines(page, soft) }
]

const TEXTURE: Check = {
  name: 'texture backdrop',
  run: (page) => expectNoGraphicOnTexture(page, soft)
}

const EMPTY_FILL: Check = {
  name: 'empty fill',
  run: (page) => expectFilledEmptyStates(page, soft)
}

const details = (checks: Check[]) => ({
  annotation: { type: 'checks', description: checks.map((check) => check.name).join(', ') }
})

async function runChecks(page: Page, checks: Check[]) {
  for (const check of checks) await test.step(check.name, () => check.run(page))
}

test.describe.configure({ timeout: 120_000 })

for (const group of probedExampleGroups()) {
  const [first] = group.examples
  if (!first) continue
  const textured = composesTexture(group.dir, first.file)
  const checks = [...SHARED, ...(textured ? [TEXTURE] : []), ...LAST]
  for (const width of WIDTHS) {
    const mode: Mode = { theme: 'light', width }
    test(
      `probes example ${group.dir}/${stem(first.file)} ${label(mode)}`,
      details(checks),
      async ({ page }) => {
        await prepare(page, mode)
        await page.goto(`${DOCS}/frame/example/${group.dir}/${stem(first.file)}${query(mode)}`)
        await page.locator('[data-example][data-ready]').waitFor()
        await settle(page)
        await runChecks(page, checks)
      }
    )
  }
}

for (const block of probedBlocks()) {
  const [state] = block.states
  if (!state) continue
  for (const width of WIDTHS) {
    const mode: Mode = { theme: 'light', width }
    const fills = width === EMPTY_FILL_WIDTH && fillsEmptyState(block.id, state.slug)
    const checks = [...SHARED, TEXTURE, ...(fills ? [EMPTY_FILL] : []), ...LAST]
    test(
      `probes block ${block.id} ${state.slug} ${label(mode)}`,
      details(checks),
      async ({ page }) => {
        await prepare(page, mode)
        await page.goto(`${DOCS}/frame/block/${block.id}/${state.slug}${query(mode)}`)
        if (fills) await page.locator('[data-source] > *').first().waitFor({ state: 'attached' })
        await settle(page)
        await runChecks(page, checks)
      }
    )
  }
}
