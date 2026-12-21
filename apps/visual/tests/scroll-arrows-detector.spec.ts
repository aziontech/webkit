import { expect, test } from '@playwright/test'

import { findIdleScrollArrows } from './scroll-arrows'

const FIXTURE = (body: string) => `
<style>
  body { margin: 0; font: 14px/1.4 sans-serif }
  .row { display: flex; align-items: center; width: 300px }
  .strip { display: flex; flex: 1; min-width: 0; height: 32px; overflow-x: auto }
  .strip > * { flex: none; width: 120px }
  button { width: 28px; height: 28px }
</style>
<main>${body}</main>`

const arrow = (side: 'left' | 'right', attributes = '') =>
  `<button type="button" aria-label="${side}" ${attributes}><i class="az az-chevron-${side}">.</i></button>`

const STRIP = '<div class="strip"><a>One</a><a>Two</a><a>Three</a><a>Four</a></div>'

const cases: { name: string; body: string; found: number }[] = [
  {
    name: 'a disabled previous arrow beside a strip at its start',
    body: `<div class="row">${arrow('left', 'disabled')}${STRIP}${arrow('right')}</div>`,
    found: 1
  },
  {
    name: 'an aria-disabled arrow above a carousel track',
    body: `<section aria-roledescription="carousel"><div>${arrow('left', 'aria-disabled="true"')}${arrow('right')}</div>${STRIP}</section>`,
    found: 1
  },
  {
    name: 'only the arrow that can scroll',
    body: `<div class="row">${STRIP}${arrow('right')}</div>`,
    found: 0
  },
  {
    name: 'a hidden arrow that keeps its place',
    body: `<section aria-roledescription="carousel"><div>${arrow('left', 'aria-disabled="true" style="visibility: hidden"')}${arrow('right')}</div>${STRIP}</section>`,
    found: 0
  },
  {
    name: 'a pager under a scrolling table',
    body: `<div><div style="overflow-x: auto; height: 200px"><table><tr><td>Row</td></tr></table></div><div>${arrow('left', 'disabled')}1 of 3${arrow('right')}</div></div>`,
    found: 0
  }
]

for (const { name, body, found } of cases) {
  test(`idle scroll arrow: ${name}`, async ({ page }) => {
    await page.setContent(FIXTURE(body))
    expect(await page.evaluate(findIdleScrollArrows)).toHaveLength(found)
  })
}
