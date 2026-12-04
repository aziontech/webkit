import { expect, type Page, test } from '@playwright/test'

import { DOCS, prepare, query, settle } from './lib'

const MODE = { theme: 'light', width: 1280 } as const

const PROPERTIES = [
  'display',
  'grid-template-columns',
  'flex-direction',
  'flex-wrap',
  'position',
  'visibility',
  'justify-content',
  'align-items',
  'padding-top',
  'padding-left',
  'margin-top',
  'column-gap',
  'row-gap',
  'font-size',
  'font-weight',
  'color',
  'background-color',
  'border-top-width',
  'border-top-left-radius',
  'opacity',
  'overflow-x',
  'text-align',
  'max-width'
]

type Styles = Record<string, string>

async function layout(page: Page): Promise<Styles> {
  await settle(page)
  return page.evaluate((properties) => {
    const out: Record<string, string> = {}
    const root = document.querySelector('main') ?? document.body
    const path = (el: Element): string => {
      const parts: string[] = []
      for (let node: Element | null = el; node && node !== root; node = node.parentElement) {
        const parent: Element | null = node.parentElement
        const index = parent ? Array.from(parent.children).indexOf(node) : 0
        parts.unshift(`${node.tagName.toLowerCase()}:${index}`)
      }
      return parts.join('>')
    }
    for (const el of root.querySelectorAll('[class]')) {
      if (el.closest('iframe')) continue
      const style = getComputedStyle(el)
      out[
        `${path(el)} .${String(el.getAttribute('class')).trim().split(/\s+/).slice(0, 3).join('.')}`
      ] = properties.map((name) => style.getPropertyValue(name)).join(' | ')
    }
    return out
  }, PROPERTIES)
}

async function routeSheets(page: Page): Promise<string[]> {
  return page.evaluate(() =>
    Array.from(document.styleSheets).flatMap((sheet) => {
      if (sheet.disabled) return []
      for (const rule of Array.from(sheet.cssRules)) {
        const match =
          rule instanceof CSSStyleRule &&
          /^\[data-docs-route-sheet="(.*)"\]$/.exec(rule.selectorText)
        if (match) return [match[1] ?? '']
      }
      return []
    })
  )
}

async function fresh(page: Page, path: string): Promise<Styles> {
  const other = await page.context().newPage()
  await prepare(other, MODE)
  await other.goto(`${DOCS}${path}${query(MODE)}`)
  const styles = await layout(other)
  await other.close()
  return styles
}

function differences(expected: Styles, actual: Styles): string[] {
  return Object.keys(expected)
    .filter((key) => key in actual && actual[key] !== expected[key])
    .slice(0, 20)
    .map((key) => `${key}: ${actual[key]} (fresh load: ${expected[key]})`)
}

async function navigate(page: Page, go: () => Promise<unknown>, path: string) {
  await go()
  await page.waitForURL((url) => url.pathname === path)
  await page.mouse.move(0, 0)
  expect(
    await page.evaluate(() => (window as unknown as { __clientNav?: boolean }).__clientNav),
    `${path} was reached without a reload`
  ).toBe(true)
}

test('a page reached by client-side navigation lays out as on a fresh load', async ({ page }) => {
  test.slow()
  const index = '/components'
  const component = '/components/table'
  const expectedIndex = await fresh(page, index)
  const expectedComponent = await fresh(page, component)

  await prepare(page, MODE)
  await page.goto(`${DOCS}${index}${query(MODE)}`)
  await settle(page)
  await page.evaluate(() => ((window as unknown as { __clientNav?: boolean }).__clientNav = true))

  expect(await routeSheets(page), 'a fresh component index loads only its full sheet').toEqual([
    'full'
  ])

  await navigate(page, () => page.locator(`main a[href="${component}"]`).first().click(), component)
  expect(
    await routeSheets(page),
    'the component page enables its own example sheet and drops the index sheet (R1-N6-5)'
  ).toEqual(['examples/table'])
  expect(
    differences(expectedComponent, await layout(page)),
    'the component page, opened from the component index, uses its own stylesheet last (R1-N6-5)'
  ).toEqual([])

  await navigate(page, () => page.goBack(), index)
  expect(
    await routeSheets(page),
    'back on the index, the component page sheet no longer applies (R1-N6-5)'
  ).toEqual(['full'])
  expect(
    differences(expectedIndex, await layout(page)),
    'the component index, reached back from a component page, is not restyled by that page’s stylesheet (R1-N6-5)'
  ).toEqual([])
})
