import { expect, test } from '@playwright/test'

import { findOffScaleHeights } from './box-heights'

const FIXTURE = (body: string) => `
<style>
  * { box-sizing: border-box }
  body { margin: 0; font: 14px/20px sans-serif }
  .control { border: 1px solid #999; padding: 0 12px; background: none }
  .bar { display: flex; align-items: center; border-bottom: 1px solid #999; width: 400px }
</style>
${body}`

const button = (height: number) =>
  `<button data-testid="button" class="control" style="height: ${height}px">Save</button>`

const cases: { name: string; body: string; found: string[] }[] = [
  { name: 'controls on the scale', body: [28, 32, 40].map(button).join(''), found: [] },
  { name: 'a control off the scale', body: button(34), found: ['control button 34'] },
  {
    name: 'a frame whose border adds to its control',
    body: `<div data-testid="field" class="control" style="display: inline-flex; padding: 0"><button style="height: 32px; border: 0">Pick</button></div>`,
    found: ['control field 34']
  },
  {
    name: 'a bar on the scale',
    body: `<div class="bar" style="height: 48px">${button(32)}</div>`,
    found: []
  },
  {
    name: 'a bar whose padding and border miss the scale',
    body: `<div data-testid="toolbar" class="bar" style="padding: 8px 0">${button(32)}</div>`,
    found: ['bar toolbar 49']
  },
  {
    name: 'a header with a second line of text grows',
    body: `<div class="bar" style="padding: 12px 0"><div><h2 style="margin: 0; font: inherit">Domains</h2><span>Every host of the account</span></div></div>`,
    found: []
  }
]

for (const { name, body, found } of cases) {
  test(`height scale detector: ${name}`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 400 })
    await page.setContent(FIXTURE(body))
    const boxes = await page.evaluate(findOffScaleHeights)
    expect(boxes.map(({ type, box, height }) => `${type} ${box} ${height}`)).toEqual(found)
  })
}
