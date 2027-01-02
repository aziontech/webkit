import './reflow.css'

import { render } from '@testing-library/vue'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { commands, page, server } from 'vitest/browser'
import { defineComponent, h, nextTick } from 'vue'

import DataGridDefault from '../../examples/data-grid/default.vue'
import DataTableFixed from '../../examples/data-table/fixed-layout-with-column-sizes.vue'
import CodeBlock from '../components/code/code-block/code-block.vue'
import PropertyFilter from '../components/data/property-filter/property-filter.vue'
import Table from '../components/data/table'
import Tabs from '../components/navigation/tabs'

const NAMES = ['Overview', 'Metrics', 'Logs', 'Settings', 'Security', 'Domains', 'Billing', 'Usage']

const frame = () => new Promise((done) => requestAnimationFrame(() => done(null)))
const settle = async () => {
  await nextTick()
  for (let step = 0; step < 4; step++) await frame()
}
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

const TabStrip = defineComponent({
  setup: () => () =>
    h(Tabs, { defaultValue: 'Overview' }, () =>
      h(Tabs.List, null, () => NAMES.map((name) => h(Tabs.Trigger, { value: name, label: name })))
    )
})

const CodeTabs = defineComponent({
  setup: () => () =>
    h(CodeBlock, {
      tabs: NAMES.map((name) => ({
        label: name,
        value: name,
        language: 'bash',
        code: 'npx azion'
      })),
      defaultValue: 'Overview'
    })
})

const Filters = defineComponent({
  setup: () => () =>
    h(PropertyFilter, {
      properties: NAMES.map((name) => ({ key: name, label: name })),
      query: {
        operation: 'and',
        tokens: NAMES.map((name) => ({
          propertyKey: name,
          operator: '=' as const,
          value: 'production'
        }))
      }
    })
})

const wideTable = (props: Record<string, unknown> = {}) =>
  defineComponent({
    setup: () => () =>
      h(Table, { bordered: true, ...props }, () => [
        h(Table.Header, null, () =>
          h(Table.Row, null, () => NAMES.map((name) => h(Table.HeadCell, null, () => name)))
        ),
        h(Table.Body, null, () =>
          Array.from({ length: 8 }, (_, row) =>
            h(Table.Row, { key: row }, () =>
              NAMES.map((name) =>
                h(Table.Cell, null, () => `${name.toLowerCase()}-${row}.example.com`)
              )
            )
          )
        )
      ])
  })

const sidewaysScroller = (root: Element): HTMLElement => {
  const found = [root, ...root.querySelectorAll('*')].find(
    (el): el is HTMLElement =>
      el instanceof HTMLElement &&
      el.scrollWidth > el.clientWidth + 8 &&
      /auto|scroll/.test(getComputedStyle(el).overflowX)
  )
  if (!found) throw new Error('Nothing scrolls sideways')
  return found
}

const mountPage = async (component: object, dir = 'ltr') => {
  const { container } = render({
    render: () => h('div', { dir, style: 'padding: 200px 16px 2000px' }, [h(component)])
  })
  await settle()
  await wait(150)
  return sidewaysScroller(container)
}

const toPage = (x: number, y: number): [number, number] => {
  const host = window.frameElement
  if (!host) return [x, y]
  const box = host.getBoundingClientRect()
  return [box.left + (x * box.width) / innerWidth, box.top + (y * box.height) / innerHeight]
}

const drag = async (el: HTMLElement, by: { x?: number; y?: number }, whileHeld?: () => unknown) => {
  const box = el.getBoundingClientRect()
  const x = box.left + box.width / 2 - (by.x ?? 0) / 2
  const y = Math.min(box.top + box.height / 2, innerHeight - 20)
  await commands.touchPoint('touchStart', ...toPage(x, y))
  for (let step = 1; step <= 12; step++) {
    const part = step / 12
    await commands.touchPoint(
      'touchMove',
      ...toPage(x + (by.x ?? 0) * part, y + (by.y ?? 0) * part)
    )
    await frame()
  }
  await wait(300)
  await whileHeld?.()
  await commands.touchPoint('touchEnd')
  await wait(200)
}

const STRIPS: [string, object][] = [
  ['Tabs', TabStrip],
  ['CodeBlock tabs', CodeTabs],
  ['PropertyFilter chips', Filters]
]
const TABLES: [string, object][] = [
  ['Table', wideTable()],
  ['DataTable', DataTableFixed],
  ['DataGrid', DataGridDefault]
]

describe.skipIf(server.browser !== 'chromium')('a finger on a sideways scroller (styled)', () => {
  beforeEach(async () => {
    await page.viewport(390, 700)
    await commands.emulateTouch(true)
  })
  afterEach(async () => {
    await commands.emulateTouch(false)
    window.scrollTo(0, 0)
  })

  it.each(
    STRIPS.flatMap(([name, strip]) => ['ltr', 'rtl'].map((dir) => [name, dir, strip] as const))
  )('nothing pulls the strip back while it is swiped (%s, %s)', async (_, dir, strip) => {
    const el = await mountPage(strip, dir)
    const sign = dir === 'rtl' ? -1 : 1
    const seen: number[] = []
    el.addEventListener('scroll', () => seen.push(sign * el.scrollLeft))
    let held = 0
    await drag(el, { x: sign * -200 }, () => {
      held = sign * el.scrollLeft
    })
    expect(held).toBeGreaterThan(100)
    expect(sign * el.scrollLeft).toBeGreaterThanOrEqual(held - 1)
    expect(seen).toEqual([...seen].sort((a, b) => a - b))
  })

  it.each(STRIPS)(
    'a pull past the start leaves the strip and the page still (%s)',
    async (_, strip) => {
      const el = await mountPage(strip)
      await drag(el, { x: 200 })
      expect(el.scrollLeft).toBe(0)
      expect(window.scrollX).toBe(0)
    }
  )

  it.each([...STRIPS, ...TABLES])(
    'a vertical swipe that starts on it scrolls the page (%s)',
    async (_, component) => {
      const el = await mountPage(component)
      await drag(el, { y: -160 })
      expect(window.scrollY).toBeGreaterThan(80)
    }
  )

  it.each(TABLES)('a sideways swipe scrolls the table alone (%s)', async (_, component) => {
    const el = await mountPage(component)
    await drag(el, { x: -200 })
    expect(el.scrollLeft).toBeGreaterThan(100)
    expect(window.scrollX).toBe(0)
  })
})

describe('the axes a table holds (styled)', () => {
  const axes = (el: Element) => {
    const style = getComputedStyle(el)
    return [style.overscrollBehaviorX, style.overscrollBehaviorY]
  }

  it.each(TABLES)(
    'holds the sideways axis and leaves the vertical one to the page (%s)',
    async (_, table) => {
      await page.viewport(390, 700)
      expect(axes(await mountPage(table))).toEqual(['none', 'auto'])
    }
  )

  it('holds the vertical axis of a table with its own height when the page stays still', async () => {
    await page.viewport(390, 700)
    const { container } = render(wideTable({ maxHeight: '200px' }))
    await settle()
    await wait(150)
    expect(axes(sidewaysScroller(container))).toEqual(['none', 'none'])
  })

  it('lets the page of a console shell scroll at the next gesture after content arrives below the table', async () => {
    await page.viewport(390, 700)
    const { container } = render(
      defineComponent({
        setup: () => () =>
          h('div', { 'data-shell': '', style: 'height: 500px; overflow-y: auto' }, [
            h(wideTable({ maxHeight: '200px' }))
          ])
      })
    )
    await settle()
    await wait(150)
    expect(axes(sidewaysScroller(container))).toEqual(['none', 'none'])
    const below = document.createElement('div')
    below.style.height = '2000px'
    container.querySelector('[data-shell]')?.append(below)
    const scroller = sidewaysScroller(container)
    scroller.dispatchEvent(new Event('touchstart'))
    await wait(50)
    expect(axes(scroller)).toEqual(['none', 'auto'])
  })

  it('holds nothing when every column fits', async () => {
    await page.viewport(1280, 900)
    const { container } = render(
      defineComponent({
        setup: () => () =>
          h(Table, null, () =>
            h(Table.Body, null, () => h(Table.Row, null, () => h(Table.Cell, null, () => 'Acme')))
          )
      })
    )
    await settle()
    for (const el of container.querySelectorAll('*'))
      if (/auto|scroll/.test(getComputedStyle(el).overflowX))
        expect(axes(el)).toEqual(['auto', 'auto'])
  })
})
