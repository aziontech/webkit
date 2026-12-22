import { cleanup, render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { nextTick, reactive } from 'vue'

import budgets from '../../perf-budgets.json'
import { parkPointerForTest } from './park-pointer'
import Fixture from './render-updates.fixture.vue'
import ListsFixture from './render-updates-lists.fixture.vue'
import { LIST_CASES, type ListScenario } from './render-updates-lists-cases'
import {
  type RenderUpdatesState,
  RenderUpdatesStateKey,
  type UpdateCase
} from './render-updates-state'

type Scenario = Exclude<keyof typeof budgets.renderUpdates, 'note'>
type CoreScenario = Exclude<Scenario, ListScenario>

const settle = async () => {
  await nextTick()
  await nextTick()
  await new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
  await nextTick()
}

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const keyDown = (key: string) =>
  document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))

const optionCount = () => document.querySelectorAll('[role="option"]').length
const tableRowCount = () => document.querySelectorAll('tbody tr[data-slot="table-row"]').length
const nodeCount = () => document.querySelectorAll('[data-slot="flow-diagram-node"]').length
let shownBefore = 0
let activeBefore: string | null = null

const focusFirst = async (selector: string) => {
  await settle()
  document.querySelector<HTMLElement>(selector)?.focus()
}

async function countUpdates(c: UpdateCase): Promise<number> {
  const counter = { updates: 0 }
  const state = reactive<RenderUpdatesState>({
    selectedKey: '',
    selectedKeys: [],
    activeIndex: null,
    open: false,
    value: '',
    ...c.state
  })
  render(c.lists ? ListsFixture : Fixture, {
    props: { scenario: c.view },
    global: {
      provide: { [RenderUpdatesStateKey as symbol]: state },
      mixins: [
        {
          beforeUpdate() {
            counter.updates += 1
          }
        }
      ]
    }
  })
  await settle()
  if (c.open) {
    await c.open(state)
    await settle()
    await pause(400)
    await settle()
  }
  counter.updates = 0
  c.change(state)
  await settle()
  for (let i = 0; c.changed && !c.changed() && i < 50; i++) await pause(20)
  await settle()
  if (c.changed) expect(c.changed(), 'the change took effect').toBe(true)
  return counter.updates
}

const CASES: Record<CoreScenario, UpdateCase> = {
  'tree-1k-select': {
    view: 'tree',
    state: { selectedKey: 'f0/c1' },
    change: (state) => (state.selectedKey = 'f10/c20')
  },
  'tracker-1k-active': {
    view: 'tracker',
    state: { activeIndex: 10 },
    change: (state) => (state.activeIndex = 500)
  },
  'card-list-1k-select-one': {
    view: 'card-list',
    state: { selectedKeys: ['c1'] },
    change: (state) => (state.selectedKeys = ['c1', 'c500'])
  },
  'trace-1k-select': {
    view: 'trace',
    state: { selectedKey: 's1' },
    open: () => {},
    change: (state) => (state.selectedKey = 's500')
  },
  'sidebar-menu-1k-active': {
    view: 'sidebar-menu',
    state: { selectedKey: 'g0-i1' },
    change: (state) => (state.selectedKey = 'g5-i50')
  },
  'accordion-200-open': {
    view: 'accordion',
    state: { value: 'i1' },
    change: (state) => (state.value = 'i100')
  },
  'tabs-200-switch': {
    view: 'tabs',
    state: { value: 't1' },
    change: (state) => (state.value = 't100')
  },
  'command-1k-move': {
    view: 'command',
    open: async (state) => {
      state.open = true
      await focusFirst('input')
    },
    change: () => keyDown('ArrowDown')
  },
  'command-1k-items-move': {
    view: 'command-items',
    open: async (state) => {
      state.open = true
      await focusFirst('input')
    },
    change: () => {
      activeBefore = document.querySelector('input')?.getAttribute('aria-activedescendant') ?? null
      keyDown('ArrowDown')
    },
    changed: () =>
      activeBefore !== null &&
      document.querySelector('input')?.getAttribute('aria-activedescendant') !== activeBefore
  },
  'select-1k-move': {
    view: 'select',
    state: { value: 'v1' },
    open: async (state) => {
      state.open = true
      await focusFirst('[role="option"]')
    },
    change: () => keyDown('ArrowDown'),
    changed: () => document.activeElement?.textContent?.trim() === 'Option 1'
  },
  'select-1k-reveal': {
    view: 'select',
    state: { value: 'v1' },
    open: async (state) => {
      state.open = true
      await settle()
      const list = document.querySelector<HTMLElement>('[role="listbox"]')
      if (list) Object.assign(list.style, { maxHeight: '240px', overflowY: 'auto' })
    },
    change: () => {
      shownBefore = optionCount()
      document.querySelector('[role="listbox"] [data-chunk]')?.scrollIntoView()
    },
    changed: () => shownBefore > 0 && optionCount() > shownBefore
  },
  'select-1k-reposition': {
    view: 'select',
    state: { value: 'v1' },
    open: async (state) => {
      state.open = true
      await settle()
    },
    change: () => window.dispatchEvent(new Event('resize'))
  },
  'data-table-500-select-one': {
    view: 'data-table',
    state: { selectedKeys: ['r1'] },
    change: (state) => (state.selectedKeys = ['r1', 'r3'])
  },
  'data-table-500-update-one': {
    view: 'data-table-live',
    state: { value: 'r1' },
    change: (state) => (state.value = 'r300')
  },
  'flow-diagram-200-update-one': {
    view: 'flow-diagram-live',
    state: { value: 'n1' },
    open: async () => {
      for (let i = 0; i < 100 && nodeCount() < 200; i++) await pause(20)
    },
    change: (state) => (state.value = 'n100')
  },
  'listing-table-1k-reveal': {
    view: 'listing-table',
    change: () => {
      shownBefore = tableRowCount()
      document.querySelector('tbody [data-chunk]')?.scrollIntoView()
    },
    changed: () => shownBefore > 0 && tableRowCount() > shownBefore
  },
  'flow-diagram-200-open': {
    view: 'flow-diagram',
    state: { selectedKeys: ['n1'] },
    open: async () => {
      for (let i = 0; i < 100 && nodeCount() < 200; i++) await pause(20)
    },
    change: (state) => (state.selectedKeys = ['n1', 'n100'])
  },
  'conversation-history-1k-select': {
    view: 'conversation-history',
    state: { selectedKey: 'c1' },
    change: (state) => (state.selectedKey = 'c500')
  },
  'combobox-1k-move': {
    view: 'combobox',
    open: async () => {
      const input = document.querySelector<HTMLInputElement>('[role="combobox"]')
      input?.focus()
      input?.dispatchEvent(new FocusEvent('focus'))
      await settle()
      keyDown('ArrowDown')
    },
    change: () => {
      activeBefore =
        document.querySelector('[role="combobox"]')?.getAttribute('aria-activedescendant') ?? null
      keyDown('ArrowDown')
    },
    changed: () =>
      activeBefore !== null &&
      document.querySelector('[role="combobox"]')?.getAttribute('aria-activedescendant') !==
        activeBefore
  },
  'multi-select-1k-toggle-one': {
    view: 'multi-select',
    state: { selectedKeys: ['v1'] },
    open: (state) => {
      state.open = true
    },
    change: (state) => (state.selectedKeys = ['v1', 'v50'])
  }
}

const KNOWN_GAPS: Partial<Record<Scenario, string>> = {}

afterEach(() => cleanup())

describe('render updates: changing one item of a large list re-renders only that item', () => {
  const all: Record<Scenario, UpdateCase> = { ...CASES, ...LIST_CASES }
  for (const [name, scenario] of Object.entries(all) as [Scenario, UpdateCase][]) {
    const test = name in KNOWN_GAPS ? it.skip : it
    test(name, async () => {
      await parkPointerForTest()
      const updates = await countUpdates(scenario)
      console.warn(`[updates] ${name}: ${updates} component updates`)
      const budget = budgets.renderUpdates[name]
      expect(updates, `${name}: ${budget.update_is}`).toBeLessThanOrEqual(budget.maxUpdates)
    })
  }
})
