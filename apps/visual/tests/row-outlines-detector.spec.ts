import { expect, test } from '@playwright/test'

import { findMixedRowOutlines } from './row-outlines'

const FIXTURE = (row: string) => `
<style>
  :root { --border-default: #d1d1d1; --border-input: #d1d1d1; --border-muted: #e0e0e0 }
  body { margin: 0; font: 14px/1.4 sans-serif }
  .row { display: flex; align-items: center; gap: 8px; padding: 16px }
  .control { box-sizing: border-box; height: 28px; padding: 0 8px; border-radius: 4px; background: none; font: inherit }
  .outline { border: 1px solid var(--border-default); transition: border-color 150ms }
  .group { display: inline-flex; align-items: center; height: 28px; box-sizing: border-box; border: 1px solid var(--group, var(--border-muted)); border-radius: 4px; transition: border-color 150ms }
  .group > * { border: 0; background: none; height: 100%; font: inherit }
</style>
<main class="row">${row}</main>`

const OUTLINE_BUTTON = '<button type="button" class="control outline">View code</button>'

const cases: { name: string; row: string; found: number }[] = [
  {
    name: 'an install chip beside an outline button',
    row: `<div class="group" data-slot="input-group" data-testid="install-chip">
        <button type="button" role="combobox" aria-label="Package manager" aria-expanded="false">npm</button>
        <span data-slot="input-group-addon">i @aziontech/ui</span>
        <button type="button" aria-label="Copy">Copy</button>
      </div>${OUTLINE_BUTTON}`,
    found: 1
  },
  {
    name: 'a read-only value and a copy button beside an outline button',
    row: `<div class="group" data-testid="token-chip">
        <input readonly aria-label="Token" value="azn_example">
      </div>${OUTLINE_BUTTON}`,
    found: 1
  },
  {
    name: 'an install chip with a disabled copy button beside an outline button',
    row: `<div class="group" data-slot="input-group">
        <button type="button" role="combobox" aria-label="Package manager" aria-expanded="false">npm</button>
        <button type="button" aria-label="Copy" disabled>Copy</button>
      </div>${OUTLINE_BUTTON}`,
    found: 1
  },
  {
    name: 'a taller picker beside a smaller outline button',
    row: `<div class="group" style="height: 32px">
        <button type="button" role="combobox" aria-label="Period" aria-expanded="false">7 days</button>
      </div>${OUTLINE_BUTTON}`,
    found: 1
  },
  {
    name: 'a picker that holds outlined chips beside an outline button',
    row: `<div class="group">
        <span style="display: inline-flex; align-items: center; height: 22px; border: 1px solid var(--border-default)">npm<button type="button" aria-label="Remove npm" style="border: 0; background: none">x</button></span>
        <button type="button" aria-label="Tags">Add</button>
      </div>${OUTLINE_BUTTON}`,
    found: 1
  },
  {
    name: 'a fully disabled picker beside an outline button',
    row: `<div class="group" data-disabled>
        <button type="button" role="combobox" aria-label="Period" aria-expanded="false" disabled>7 days</button>
      </div>${OUTLINE_BUTTON}`,
    found: 0
  },
  {
    name: 'a picker named by visible text beside an outline button',
    row: `<span id="rows-label">Rows per page</span>
      <div class="group" style="--group: var(--border-input)"><button type="button" role="combobox" aria-labelledby="rows-label" aria-expanded="false">25</button></div>${OUTLINE_BUTTON}`,
    found: 0
  },
  {
    name: 'two outline buttons',
    row: `<button type="button" class="control outline">Cancel</button>${OUTLINE_BUTTON}`,
    found: 0
  },
  {
    name: 'a labelled form field beside an outline button',
    row: `<div data-slot="field">
        <label for="region">Region</label>
        <div class="group" style="--group: var(--border-input)"><button id="region" type="button" role="combobox" aria-expanded="false">US East</button></div>
      </div>${OUTLINE_BUTTON}`,
    found: 0
  },
  {
    name: 'a text field group beside an outline button',
    row: `<div class="group" style="--group: var(--border-input)" data-slot="input-group">
        <span>https://</span><input aria-label="Host" value="">
      </div>${OUTLINE_BUTTON}`,
    found: 0
  },
  {
    name: 'the field form of a search trigger beside an outline button',
    row: `<button type="button" class="control" data-slot="search-trigger" data-collapsible="false" style="border: 1px solid var(--border-input)">Search</button>${OUTLINE_BUTTON}`,
    found: 0
  },
  {
    name: 'a search trigger drawn in the divider colour beside an outline button',
    row: `<button type="button" class="control" data-slot="search-trigger" data-collapsible="true" data-folded style="border: 1px solid var(--border-muted)">Search</button>${OUTLINE_BUTTON}`,
    found: 1
  },
  {
    name: 'a text field drawn in the divider colour beside an outline button',
    row: `<div class="group"><input aria-label="Host" value=""></div>${OUTLINE_BUTTON}`,
    found: 1
  },
  {
    name: 'an empty checkbox drawn in the mark colour beside an outline button',
    row: `<button type="button" role="checkbox" aria-checked="false" aria-label="All" style="box-sizing: border-box; width: 20px; height: 20px; padding: 0; background: none; border: 1px solid var(--border-mark)"></button>${OUTLINE_BUTTON}`,
    found: 0
  },
  {
    name: 'two controls far apart in one row',
    row: `<div class="group"><button type="button" role="combobox" aria-label="Period" aria-expanded="false">7 days</button></div>
      <span style="width: 200px"></span>${OUTLINE_BUTTON}`,
    found: 0
  }
]

for (const { name, row, found } of cases) {
  test(`row outlines detector: ${name}`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 400 })
    await page.setContent(FIXTURE(row))
    const findings = await page.evaluate(findMixedRowOutlines)
    expect(findings, JSON.stringify(findings)).toHaveLength(found)
    if (found)
      expect([findings[0]?.firstBorder, findings[0]?.secondBorder]).toEqual([
        '--border-muted',
        '--border-default'
      ])
    expect(await page.locator('style[data-row-outlines]').count()).toBe(0)
  })
}
