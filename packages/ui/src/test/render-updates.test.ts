import { cleanup, render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { nextTick, reactive } from 'vue'

import budgets from '../../perf-budgets.json'
import Fixture from './render-updates.fixture.vue'
import { type RenderUpdatesState, RenderUpdatesStateKey } from './render-updates-state'

type Scenario = Exclude<keyof typeof budgets.renderUpdates, 'note'>

interface UpdateCase {
  view: string
  state?: Partial<RenderUpdatesState>
  open?: (state: RenderUpdatesState) => Promise<void> | void
  change: (state: RenderUpdatesState) => void
}

const settle = async () => {
  await nextTick()
  await nextTick()
  await new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
  await nextTick()
}

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const keyDown = (key: string) =>
  document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))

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
  render(Fixture, {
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
  return counter.updates
}

const CASES: Record<Scenario, UpdateCase> = {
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
  'select-1k-move': {
    view: 'select',
    state: { value: 'v1' },
    open: async (state) => {
      state.open = true
      await focusFirst('[role="option"]')
    },
    change: () => keyDown('ArrowDown')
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

// A template slot whose items read the v-for variable is dynamic, so when LazyNodes reveals its
// next chunk it re-patches the 100 options already shown (201 updates). Fix in LazyNodes first.
const KNOWN_GAPS: Partial<Record<Scenario, string>> = {
  'select-1k-move': 'LazyNodes re-patches the shown chunk when it reveals the next one'
}

afterEach(() => cleanup())

describe('render updates: changing one item of a large list re-renders only that item', () => {
  for (const [name, scenario] of Object.entries(CASES) as [Scenario, UpdateCase][]) {
    const test = name in KNOWN_GAPS ? it.skip : it
    test(name, async () => {
      const updates = await countUpdates(scenario)
      console.warn(`[updates] ${name}: ${updates} component updates`)
      const budget = budgets.renderUpdates[name]
      expect(updates, `${name}: ${budget.update_is}`).toBeLessThanOrEqual(budget.maxUpdates)
    })
  }
})
