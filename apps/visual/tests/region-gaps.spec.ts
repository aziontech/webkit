import { test } from '@playwright/test'

import { renderAll } from './audit-probe'
import { DOCS, foundationPages, label, type Mode, prepare, query, settle } from './lib'
import { expectRegionGap } from './probe-checks'

const WIDTHS = [390, 1280]

const pages: { name: string; path: string }[] = [
  { name: 'docs home', path: '/' },
  ...['/foundations', ...foundationPages()].map((path) => ({ name: `docs ${path}`, path }))
]

for (const { name, path } of pages) {
  for (const width of WIDTHS) {
    const mode: Mode = { theme: 'light', width }
    test(`region gap ${name} ${label(mode)}`, async ({ page }) => {
      await prepare(page, mode)
      await page.goto(`${DOCS}${path}${query(mode)}`)
      await settle(page)
      await renderAll(page)
      await expectRegionGap(page)
    })
  }
}
