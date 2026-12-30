import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { expect, type Page, test } from '@playwright/test'

import { type Area, findDeadClicks, type Part } from './dead-clicks'
import { DEMOS, prepare } from './lib'
import { expectAlignedStarts } from './probe-checks'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..')
const index = JSON.parse(readFileSync(join(ROOT, 'packages/ui/catalog/demos.json'), 'utf8')) as {
  routes: { path: string; url: string | null }[]
}
const PAGES = index.routes.flatMap((route) => (route.url ? [route.url] : []))
const WIDTHS = [390, 1280]
const LEVELS = ['AI', 'Build']
const PARTS: Record<string, number> = { '/console/create': 3 }

test.describe.configure({ timeout: 180_000 })

const lines = (dead: { control: string; reason: string }[]) =>
  dead.map(({ control, reason }) => `${control}: ${reason}`)

const openAt = (page: Page, path: string) => async () => {
  await page.goto(`${DEMOS}${path}`)
  await page.waitForLoadState('networkidle', { timeout: 10_000 }).catch(() => undefined)
}

async function expectLiveControls(page: Page, open: () => Promise<void>, area: Area, part?: Part) {
  const { clicked, dead } = await findDeadClicks(page, open, area, part)
  test.info().annotations.push({ type: 'clicks', description: `${clicked.length} clicked` })
  expect(lines(dead), 'a click on these controls changes nothing').toEqual([])
}

for (const path of PAGES) {
  for (const width of WIDTHS) {
    const of = PARTS[path] ?? 1
    for (let index = 0; index < of; index++) {
      const part = of > 1 ? ` part ${index + 1} of ${of}` : ''
      test(`every control of ${path} answers a click ${width}${part}`, async ({ page }) => {
        await prepare(page, { theme: 'light', width })
        const open = openAt(page, path)
        await open()
        await expectAlignedStarts(page, expect.configure({ soft: true }))
        await expectLiveControls(page, open, 'page', { index, of })
      })
    }
  }
}

for (const width of WIDTHS) {
  test(`every control of the console frame answers a click ${width}`, async ({ page }) => {
    await prepare(page, { theme: 'light', width })
    await expectLiveControls(page, openAt(page, '/console/resources'), 'shell')
  })
}

for (const level of LEVELS) {
  test(`every row of the ${level} menu on a phone answers a tap`, async ({ page }) => {
    await prepare(page, { theme: 'light', width: 390 })
    const open = async () => {
      await openAt(page, '/console/resources')()
      await page.locator('header').getByRole('button').first().click()
      const menu = page.getByRole('dialog')
      await menu.getByRole('button', { name: 'Menu', exact: true }).click()
      await menu.getByRole('button', { name: level, exact: true }).click()
    }
    await expectLiveControls(page, open, 'dialog')
  })
}

const STAGE = `<main>
  <button id="works" type="button">Save</button>
  <button type="button">Archive</button>
  <button type="button" disabled>Deploy</button>
  <div style="position: relative"><button id="under" type="button">Remove</button>
  <div style="position: absolute; inset: 0; background: white"></div></div>
  <p id="out"></p>
</main>
<script>
  for (const id of ['works', 'under'])
    document.getElementById(id).addEventListener('click', () => {
      document.getElementById('out').textContent += id
    })
</script>`

test('a button with no handler and a covered button are reported, a live one is not', async ({
  page
}) => {
  const { clicked, dead } = await findDeadClicks(page, () => page.setContent(STAGE))
  expect(clicked).toHaveLength(3)
  expect(dead.map(({ control }) => control)).toEqual(['button "Archive"', 'button "Remove"'])
})
