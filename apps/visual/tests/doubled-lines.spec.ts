import { test } from '@playwright/test'

import { renderAll } from './audit-probe'
import { DOCS, foundationPages, label, type Mode, prepare, query, settle } from './lib'
import { expectOneHairline } from './probe-checks'

const WIDTHS = [390, 1280]

const pages: { name: string; path: string; modes: Mode[] }[] = [
  {
    name: 'docs home',
    path: '/',
    modes: [
      ...WIDTHS.map((width) => ({ theme: 'dark' as const, width })),
      { theme: 'light', width: 1280, dir: 'rtl' }
    ]
  },
  ...['/foundations', ...foundationPages()].map((path) => ({
    name: `docs ${path}`,
    path,
    modes: WIDTHS.map((width) => ({ theme: 'light' as const, width }))
  }))
]

for (const { name, path, modes } of pages) {
  for (const mode of modes) {
    test(`one hairline ${name} ${label(mode)}`, async ({ page }) => {
      await prepare(page, mode)
      await page.goto(`${DOCS}${path}${query(mode)}`)
      await settle(page)
      await renderAll(page)
      await expectOneHairline(page)
    })
  }
}
