import './reflow.css'

import { cleanup, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page, server, userEvent } from 'vitest/browser'
import type { Component } from 'vue'
import { h } from 'vue'

import SplitPanelSide from '../../examples/app-layout/split-panel-side.vue'
import Frame from '../../examples/browser-frame/default.vue'
import DraggableCards from '../../examples/chart-card/draggable.vue'
import ResizableCard from '../../examples/chart-card/resizable.vue'
import EditingBoard from '../../examples/dashboard-grid/editing.vue'
import Grid from '../../examples/data-grid/default.vue'
import MovableColumns from '../../examples/data-table/movable-columns.vue'
import ReorderableRows from '../../examples/data-table/reorderable-rows.vue'
import ResizableColumns from '../../examples/data-table/resizable-columns.vue'
import Arrange from '../../examples/flow-diagram/arrange.vue'
import Panes from '../../examples/resizable/default.vue'
import StackedPanes from '../../examples/resizable/vertical.vue'
import Rail from '../../examples/sidebar/resizable.vue'
import TraceZoom from '../../examples/trace/zoom.vue'
import ConfigProvider from '../components/layout/config-provider/config-provider.vue'
import { expectNoA11yViolations } from './axe'
import { LOCALES } from './locales'

interface Case {
  view: Component
  handle: string
  /** The step a click picks, by the name of its row. */
  step: string
  /** What the drag changes, read from the page. */
  value: (handle: HTMLElement) => string
  /** The menu closes with the step instead of waiting for the next one. */
  closes?: boolean
  /** Where focus returns when it is not the handle. */
  returnsTo?: string
  /** Space on the handle opens the same menu. */
  space?: boolean
  /** How far a real drag goes. */
  drag?: { x: number; y: number }
}

const textOf = (selector: string) => () =>
  [...document.querySelectorAll(selector)].map((el) => el.textContent?.trim()).join('|')
const namesOf = (selector: string) => () =>
  [...document.querySelectorAll(selector)].map((el) => el.getAttribute('aria-label')).join('|')
const now = (handle: HTMLElement) => handle.getAttribute('aria-valuenow') ?? ''
const boxOf = (selector: string) => () => {
  const box = document.querySelector(selector)?.getBoundingClientRect()
  return box ? [box.left, box.top, box.width, box.height].map(Math.round).join(',') : ''
}
const right = { x: 60, y: 0 }

const CASES: Record<string, Case> = {
  'DataTable row order': {
    view: ReorderableRows,
    handle: '[data-reorder-handle]',
    step: 'down',
    value: textOf('tbody tr'),
    closes: true
  },
  'DataTable column order': {
    view: MovableColumns,
    handle: '[data-testid="table-head-cell__grip"]',
    step: 'right',
    value: textOf('th'),
    closes: true
  },
  'DataTable column width': {
    view: ResizableColumns,
    handle: '[data-slot="table-resize-handle"]',
    step: 'wider',
    value: boxOf('th'),
    returnsTo: '[data-testid="table-head-cell__resize"]',
    drag: right
  },
  'DataGrid column width': {
    view: Grid,
    handle: '[data-testid^="data-grid__resize-"]',
    step: 'wider',
    value: now,
    space: true,
    drag: right
  },
  'Resizable panel width': {
    view: Panes,
    handle: '[role="separator"]',
    step: 'wider',
    value: now,
    space: true,
    drag: { x: -60, y: 0 }
  },
  'Resizable panel height': {
    view: StackedPanes,
    handle: '[role="separator"]',
    step: 'taller',
    value: now,
    space: true,
    drag: { x: 0, y: -30 }
  },
  'AppLayout split panel size': {
    view: SplitPanelSide,
    handle: '[data-testid="app-layout__split-separator"]',
    step: 'wider',
    value: now,
    space: true,
    drag: { x: -40, y: 0 }
  },
  'Sidebar width': {
    view: Rail,
    handle: '[data-testid="sidebar__handle"]',
    step: 'wider',
    value: now,
    space: true,
    drag: right
  },
  'ChartCard order': {
    view: DraggableCards,
    handle: '[data-testid="chart-card-drag-handle"]',
    step: 'later',
    value: textOf('[data-testid="chart-card-title"]'),
    closes: true
  },
  'DashboardGrid order': {
    view: EditingBoard,
    handle: '[data-testid="chart-card-drag-handle"]',
    step: 'later',
    value: namesOf('[data-testid="chart-card-drag-handle"]'),
    closes: true
  },
  'ChartCard size': {
    view: ResizableCard,
    handle: '[role="separator"]',
    step: 'taller',
    value: (handle) => handle.getAttribute('aria-valuetext') ?? '',
    space: true,
    drag: { x: 0, y: 60 }
  },
  'BrowserFrame width': {
    view: Frame,
    handle: '[data-testid="browser-frame__width-handle"]',
    step: 'narrower',
    value: now,
    space: true,
    drag: { x: -40, y: 0 }
  },
  'BrowserFrame corner': {
    view: Frame,
    handle: '[data-testid="browser-frame__corner-handle"]',
    step: 'shorter',
    value: boxOf('[data-testid="browser-frame__viewport"]'),
    returnsTo: '[data-testid="browser-frame__width-handle"]',
    drag: { x: -40, y: -40 }
  },
  'FlowDiagram node position': {
    view: Arrange,
    handle: '[data-testid="flow-diagram__move"]',
    step: 'down',
    value: () =>
      document.querySelector<HTMLElement>('[data-slot="flow-diagram-node"]')?.style.translate ?? '',
    drag: { x: 0, y: 60 }
  },
  'Trace time window': {
    view: TraceZoom,
    handle: '[data-testid="trace__track"]',
    step: 'zoom-in',
    value: () =>
      document.querySelector('[data-testid="trace__window"]')?.getAttribute('style') ?? '',
    returnsTo: '[data-testid="trace__thumb"]',
    drag: right
  }
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 80))
const menu = () =>
  [...document.querySelectorAll<HTMLElement>('[role="menu"]')].find((el) => el.checkVisibility()) ??
  null
const opened = () =>
  waitFor(
    () => {
      const el = menu()
      if (!el) throw new Error('the menu is closed')
      return el
    },
    { timeout: 5000 }
  )
const row = (el: HTMLElement, step: string) =>
  el.querySelector<HTMLElement>(`[role="menuitem"][data-testid$="__${step}"]`)!

const mount = async (item: Case, dir = 'ltr', locale?: string) => {
  await page.viewport(1280, 900)
  render(() =>
    h(
      ConfigProvider,
      locale ? { locale, messages: LOCALES[locale], dir: dir as 'ltr' | 'rtl' } : {},
      { default: () => h('div', { dir, style: 'width: 1200px' }, [h(item.view)]) }
    )
  )
  await waitFor(() => expect(document.querySelector(item.handle)).not.toBeNull(), { timeout: 5000 })
  await settle()
  return document.querySelector<HTMLElement>(item.handle)!
}

const names = Object.entries(CASES).map(([name, item]) => ({ name, ...item }))

describe.skipIf(server.browser !== 'chromium')('every drag can be done with single clicks', () => {
  afterEach(() => {
    cleanup()
    localStorage.clear()
  })

  it.each(names)('$name: a click opens the steps and a click picks one', async (item) => {
    const handle = await mount(item)
    const before = item.value(handle)
    await userEvent.click(handle)
    const steps = await opened()
    expect(steps.getAttribute('aria-label')).toBeTruthy()
    await expectNoA11yViolations(steps)
    await userEvent.click(row(steps, item.step))
    await waitFor(() => expect(item.value(handle)).not.toBe(before))
    await settle()
    if (item.closes) {
      expect(menu()).toBeNull()
      return
    }
    expect(menu(), 'the next step takes one more click, not two').not.toBeNull()
    const once = item.value(handle)
    await userEvent.click(row(steps, item.step))
    await waitFor(() => expect(item.value(handle)).not.toBe(once))
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(menu()).toBeNull())
    const home = item.returnsTo ? document.querySelector(item.returnsTo) : handle
    expect(document.activeElement).toBe(home)
  })

  it.each(names.filter((item) => item.drag))(
    '$name: a drag still works and opens nothing',
    async (item) => {
      const handle = await mount(item)
      const before = item.value(handle)
      const box = handle.getBoundingClientRect()
      const from = { x: Math.floor(box.width / 2), y: Math.floor(box.height / 2) }
      await userEvent.dragAndDrop(handle, handle, {
        sourcePosition: from,
        targetPosition: { x: from.x + item.drag!.x, y: from.y + item.drag!.y },
        force: true,
        steps: 8
      })
      await waitFor(() => expect(item.value(handle)).not.toBe(before))
      await settle()
      expect(menu()).toBeNull()
    }
  )

  it.each(names.filter((item) => item.space))(
    '$name: Space on the handle opens the same steps',
    async (item) => {
      const handle = await mount(item)
      handle.focus()
      await userEvent.keyboard(' ')
      const steps = await opened()
      await waitFor(() => expect(steps.contains(document.activeElement)).toBe(true))
      expect(row(steps, item.step)).toBeTruthy()
    }
  )

  it.each(names)('$name: works right to left in another language', async (item) => {
    const handle = await mount(item, 'rtl', 'pt-BR')
    const before = item.value(handle)
    await userEvent.click(handle)
    const steps = await opened()
    expect(steps.textContent).not.toMatch(/Wider|Move |Taller|Zoom in/)
    const target =
      item.step === 'right'
        ? row(steps, 'left')
        : (row(steps, item.step) ?? steps.firstElementChild)
    await userEvent.click(target)
    await waitFor(() => expect(item.value(handle)).not.toBe(before))
  })

  it.each(['ltr', 'rtl'])(
    'DataTable column width: the header has one tab stop and the arrows reach every column (%s)',
    async (dir) => {
      await mount(CASES['DataTable column width']!, dir)
      const buttons = [
        ...document.querySelectorAll<HTMLElement>('[data-testid="table-head-cell__resize"]')
      ].filter((button) => button.checkVisibility())
      const stops = () => buttons.filter((button) => button.tabIndex === 0)
      const [next, previous] =
        dir === 'rtl' ? ['{ArrowLeft}', '{ArrowRight}'] : ['{ArrowRight}', '{ArrowLeft}']
      expect(buttons.length).toBeGreaterThan(2)
      expect(stops()).toEqual([buttons[0]])
      const headerCell = buttons[0]!.closest('th')!
      expect(headerCell).toHaveAccessibleName('Name')
      expect(buttons[0]).toHaveAccessibleName('Column width Name')
      expect(buttons[0]).toHaveAttribute(
        'aria-description',
        'Press Arrow Left or Arrow Right for another column.'
      )

      buttons[0]!.focus()
      await userEvent.keyboard(next!)
      expect(document.activeElement).toBe(buttons[1])
      await waitFor(() => expect(stops()).toEqual([buttons[1]]))
      await userEvent.keyboard('{End}')
      expect(document.activeElement).toBe(buttons.at(-1))
      await userEvent.keyboard('{Home}')
      await userEvent.keyboard(previous!)
      expect(document.activeElement).toBe(buttons[0])

      const width = headerCell.offsetWidth
      await userEvent.keyboard('{Enter}')
      await opened()
      await userEvent.keyboard('{Enter}')
      await waitFor(() => expect(headerCell.offsetWidth).toBeGreaterThan(width))
      await userEvent.keyboard('{Escape}')
      await waitFor(() => expect(document.activeElement).toBe(buttons[0]))
    }
  )

  it('Sidebar width: a double click still collapses the rail', async () => {
    const handle = await mount(CASES['Sidebar width']!)
    await userEvent.dblClick(handle)
    await waitFor(() =>
      expect(document.querySelector('[data-testid="sidebar"]')).toHaveAttribute(
        'data-state',
        'closed'
      )
    )
    expect(menu()).toBeNull()
  })
})
