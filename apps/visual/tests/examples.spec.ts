import { expect, test } from '@playwright/test'

import {
  DOCS,
  exampleGroups,
  label,
  type Mode,
  prepare,
  probedExampleGroups,
  query,
  settle,
  shot,
  skipPendingBaseline,
  stem,
  unusedBaselines
} from './lib'

const MODES: Mode[] = [
  { theme: 'light', width: 1280 },
  { theme: 'dark', width: 1280 },
  { theme: 'light', width: 390 }
]

const OTHER_EXAMPLES: Mode[] = [{ theme: 'light', width: 1280 }]

const reached = new Set(probedExampleGroups().map((group) => group.dir))
const shots = new Set<string>()

for (const group of exampleGroups()) {
  for (const [index, example] of group.examples.entries()) {
    const first = index === 0
    for (const mode of first ? MODES : OTHER_EXAMPLES) {
      const path = `examples/${group.dir}/${stem(example.file)}--${label(mode)}.png`
      shots.add(path)
      if (!first && !reached.has(group.dir)) continue
      test(
        `example ${group.dir}/${stem(example.file)} ${label(mode)}`,
        { tag: '@screenshot' },
        async ({ page }) => {
          if (!first) skipPendingBaseline(path)
          await prepare(page, mode)
          await page.goto(`${DOCS}/frame/example/${group.dir}/${stem(example.file)}${query(mode)}`)
          await page.locator('[data-example][data-ready]').waitFor()
          await settle(page)
          await expect(page).toHaveScreenshot(shot(path))
        }
      )
    }
  }
}

test('every committed example baseline is compared by a shot', () => {
  expect(unusedBaselines('examples', shots)).toEqual([])
})
