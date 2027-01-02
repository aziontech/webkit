import { expect, type Locator, type Page, test } from '@playwright/test'

import {
  type Interaction,
  STATE_SHOTS,
  type StateShot,
  WITHOUT_STATE_SHOTS
} from './example-states'
import {
  advance,
  DOCS,
  exampleGroups,
  label,
  type Mode,
  prepare,
  probedExampleGroups,
  query,
  shot,
  skipPendingBaseline,
  stem,
  unusedBaselines
} from './lib'

const MODES: Mode[] = [
  { theme: 'light', width: 1280 },
  { theme: 'dark', width: 1280 }
]
const INTERACTIVE = /^Components\/(Action|Input|Navigation|Overlay)\//
const MARGIN = 24
const PAST_EVERY_DELAY = 1500

async function focusByKeyboard(page: Page, target: Locator) {
  await page.keyboard.press('Tab')
  await target.focus()
  await expect(target).toBeFocused()
}

async function pointAt(page: Page, target: Locator) {
  await target.scrollIntoViewIfNeeded()
  const box = await target.boundingBox()
  if (!box) throw new Error('the target has no box')
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 3 })
}

const enter: Record<Interaction, (page: Page, target: Locator, item: StateShot) => Promise<void>> =
  {
    hover: pointAt,
    focus: focusByKeyboard,
    open: async (page, target, item) => {
      if (item.opens === 'hover') return pointAt(page, target)
      await target.click({ button: item.opens === 'right-click' ? 'right' : 'left' })
      await page.mouse.move(1279, 899)
    }
  }

async function around(target: Locator) {
  const box = await target.boundingBox()
  if (!box) throw new Error('the target has no box')
  const x = Math.max(0, Math.floor(box.x) - MARGIN)
  const y = Math.max(0, Math.floor(box.y) - MARGIN)
  return {
    x,
    y,
    width: Math.min(1280, Math.ceil(box.x + box.width) + MARGIN) - x,
    height: Math.min(900, Math.ceil(box.y + box.height) + MARGIN) - y
  }
}

const groups = exampleGroups()
const reached = new Set(probedExampleGroups().map((group) => group.dir))
const exampleOf = (item: StateShot) =>
  item.example ?? stem(groups.find((group) => group.dir === item.dir)?.examples[0]?.file ?? '')
const shots = new Set<string>()

for (const item of STATE_SHOTS) {
  const example = exampleOf(item)
  for (const state of item.states) {
    for (const mode of MODES) {
      const path = `states/${item.dir}/${example}-${state}--${label(mode)}.png`
      shots.add(path)
      if (!reached.has(item.dir)) continue
      test(
        `state ${item.dir}/${example} ${state} ${label(mode)}`,
        { tag: '@screenshot' },
        async ({ page }) => {
          skipPendingBaseline(path)
          await prepare(page, mode, { freeze: true })
          await page.goto(`${DOCS}/frame/example/${item.dir}/${example}${query(mode)}`)
          await advance(page, PAST_EVERY_DELAY)
          const target = page
            .locator('[data-example]')
            .locator(item.target)
            .nth(item.nth ?? 0)
          await enter[state](page, target, item)
          await advance(page, PAST_EVERY_DELAY)
          await expect(page).toHaveScreenshot(
            shot(path),
            state === 'open' ? {} : { clip: await around(target) }
          )
        }
      )
    }
  }
}

test('every interactive component has its hover, focus and open images', () => {
  const listed = new Set([
    ...STATE_SHOTS.map((item) => item.dir),
    ...Object.keys(WITHOUT_STATE_SHOTS)
  ])
  const missing = groups
    .filter((group) => INTERACTIVE.test(group.title) && !listed.has(group.dir))
    .map((group) => group.dir)
  expect(missing, 'add each to STATE_SHOTS in example-states.ts').toEqual([])
  const known = new Set(
    groups.flatMap((group) => group.examples.map(({ file }) => `${group.dir}/${stem(file)}`))
  )
  expect(STATE_SHOTS.filter((item) => !known.has(`${item.dir}/${exampleOf(item)}`))).toEqual([])
})

test('every committed state baseline is compared by a shot', () => {
  expect(unusedBaselines('states', shots)).toEqual([])
})
