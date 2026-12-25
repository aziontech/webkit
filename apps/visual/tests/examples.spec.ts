import { expect, test } from '@playwright/test'

import {
  DOCS,
  exampleGroups,
  label,
  type Mode,
  prepare,
  query,
  settle,
  shot,
  stem,
  unusedBaselines
} from './lib'

const MODES: Mode[] = [
  { theme: 'light', width: 1280 },
  { theme: 'dark', width: 1280 },
  { theme: 'light', width: 390 }
]

const shots = new Set<string>()

for (const group of exampleGroups()) {
  const [first] = group.examples
  if (!first) continue
  for (const mode of MODES) {
    const path = `examples/${group.dir}/${stem(first.file)}--${label(mode)}.png`
    shots.add(path)
    test(
      `example ${group.dir}/${stem(first.file)} ${label(mode)}`,
      { tag: '@screenshot' },
      async ({ page }) => {
        await prepare(page, mode)
        await page.goto(`${DOCS}/frame/example/${group.dir}/${stem(first.file)}${query(mode)}`)
        await page.locator('[data-example][data-ready]').waitFor()
        await settle(page)
        await expect(page).toHaveScreenshot(shot(path))
      }
    )
  }
}

test('every committed example baseline is compared by a shot', () => {
  expect(unusedBaselines('examples', shots)).toEqual([])
})
