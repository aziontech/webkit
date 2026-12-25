import { nextTick } from 'vue'

import type { RenderUpdatesState, UpdateCase } from './render-updates-state'

export type ListScenario =
  | 'table-1k-select-one'
  | 'item-list-1k-update-one'
  | 'timeline-1k-update-one'
  | 'timeline-1k-update-event'
  | 'tabs-200-slots-switch'
  | 'dropdown-menu-1k-move'
  | 'dropdown-menu-1k-items-move'
  | 'context-menu-1k-move'
  | 'dropdown-menu-1k-reposition'
  | 'context-menu-1k-reposition'
  | 'navigation-menu-200-hover'
  | 'navigation-menu-200-active'
  | 'log-viewer-1k-update-one'
  | 'transfer-list-1k-select-one'
  | 'bar-list-1k-update-one'
  | 'spark-chart-100-update-one'
  | 'chart-1k-active'
  | 'map-chart-1k-active'
  | 'doc-table-of-contents-1k-active'
  | 'doc-table-of-contents-1k-hover'

let before: string | null = null

const settle = async () => {
  await nextTick()
  await new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
}

const keyDown = (key: string) =>
  document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))

const focusedText = () => document.activeElement?.textContent?.trim() ?? null

const moveDown: Pick<UpdateCase, 'change' | 'changed'> = {
  change: () => {
    before = focusedText()
    keyDown('ArrowDown')
  },
  changed: () => focusedText() !== before
}

const hoverLink = (index: number): void => {
  document
    .querySelectorAll('[data-slot="navigation-menu-link"]')
    .item(index)
    ?.dispatchEvent(new PointerEvent('pointerenter'))
}

const selectorPlace = () =>
  document.querySelector<HTMLElement>('[data-testid="navigation-menu-list__selector"]')?.style
    .translate ?? null

const hoverHeading = (index: number): void => {
  document
    .querySelectorAll('[data-slot="doc-table-of-contents"] li[data-depth]')
    .item(index)
    ?.dispatchEvent(new PointerEvent('pointerenter'))
}

const highlightPlace = () =>
  document.querySelector<HTMLElement>('[data-testid="doc-table-of-contents__highlight"]')?.style
    .translate ?? null

const reposition = (): void => {
  window.dispatchEvent(new Event('resize'))
}

const openMenu = async (state: RenderUpdatesState) => {
  state.open = true
  await settle()
  document.querySelector<HTMLElement>('[role="menuitem"]')?.focus()
}

export const LIST_CASES: Record<ListScenario, UpdateCase> = {
  'table-1k-select-one': {
    view: 'table',
    lists: true,
    open: () => {},
    state: { selectedKeys: ['i1'] },
    change: (state) => (state.selectedKeys = ['i1', 'i500'])
  },
  'item-list-1k-update-one': {
    view: 'item-list',
    lists: true,
    open: () => {},
    change: (state) => (state.value = 'i500')
  },
  'timeline-1k-update-one': {
    view: 'timeline',
    lists: true,
    open: () => {},
    change: (state) => (state.value = 'e5.50')
  },
  'timeline-1k-update-event': {
    view: 'timeline-events',
    lists: true,
    open: () => {},
    change: (state) => (state.value = 'e5.50'),
    changed: () => document.querySelectorAll('[data-severity="danger"]').length === 1
  },
  'tabs-200-slots-switch': {
    view: 'tabs-slots',
    lists: true,
    state: { value: 't1' },
    open: () => {},
    change: (state) => (state.value = 't100'),
    changed: () =>
      document.querySelector('[role="tab"][aria-selected="true"]')?.textContent?.trim() ===
      'Tab 100'
  },
  'dropdown-menu-1k-move': {
    view: 'dropdown-menu',
    lists: true,
    open: openMenu,
    ...moveDown
  },
  'dropdown-menu-1k-items-move': {
    view: 'dropdown-menu-items',
    lists: true,
    open: openMenu,
    ...moveDown
  },
  'context-menu-1k-move': {
    view: 'context-menu',
    lists: true,
    open: openMenu,
    ...moveDown
  },
  'dropdown-menu-1k-reposition': {
    view: 'dropdown-menu',
    lists: true,
    open: openMenu,
    change: reposition
  },
  'context-menu-1k-reposition': {
    view: 'context-menu',
    lists: true,
    open: openMenu,
    change: reposition
  },
  'navigation-menu-200-hover': {
    view: 'navigation-menu',
    lists: true,
    open: () => {
      hoverLink(1)
    },
    change: () => {
      before = selectorPlace()
      hoverLink(100)
    },
    changed: () => selectorPlace() !== before
  },
  'navigation-menu-200-active': {
    view: 'navigation-menu-active',
    lists: true,
    state: { value: 'i1' },
    open: () => {},
    change: (state) => (state.value = 'i100'),
    changed: () => document.querySelector('[aria-current="page"]')?.getAttribute('href') === '/i100'
  },
  'log-viewer-1k-update-one': {
    view: 'log-viewer',
    lists: true,
    open: () => {},
    change: (state) => (state.value = 'l20')
  },
  'transfer-list-1k-select-one': {
    view: 'transfer-list',
    lists: true,
    change: () => document.querySelectorAll<HTMLElement>('[role="option"]')[20]?.click(),
    changed: () =>
      document.querySelectorAll('[role="option"]')[20]?.getAttribute('aria-selected') === 'true'
  },
  'bar-list-1k-update-one': {
    view: 'bar-list',
    lists: true,
    open: () => {},
    change: (state) => (state.value = 'b500')
  },
  'spark-chart-100-update-one': {
    view: 'spark-chart',
    lists: true,
    open: () => {},
    change: (state) => (state.value = 's50')
  },
  'chart-1k-active': {
    view: 'chart',
    lists: true,
    open: () => {},
    state: { activeIndex: 10 },
    change: (state) => (state.activeIndex = 500)
  },
  'map-chart-1k-active': {
    view: 'map-chart',
    lists: true,
    open: () => {},
    state: { selectedKey: 'p1' },
    change: (state) => (state.selectedKey = 'p500')
  },
  'doc-table-of-contents-1k-active': {
    view: 'doc-table-of-contents',
    lists: true,
    open: () => {},
    state: { selectedKey: 'h1' },
    change: (state) => (state.selectedKey = 'h500')
  },
  'doc-table-of-contents-1k-hover': {
    view: 'doc-table-of-contents',
    lists: true,
    state: { selectedKey: 'h1' },
    open: () => hoverHeading(1),
    change: () => {
      before = highlightPlace()
      hoverHeading(500)
    },
    changed: () => highlightPlace() !== before
  }
}
