import { type Component, defineComponent, h, nextTick, provide, reactive } from 'vue'

import Fixture from './render-updates.fixture.vue'
import ListsFixture from './render-updates-lists.fixture.vue'
import { type RenderUpdatesState, RenderUpdatesStateKey } from './render-updates-state'

export interface FixtureCase {
  mount: () => Component
  update: () => Promise<void>
  ready?: () => Promise<void>
}

export type FixtureScenario =
  | 'navigation-menu-200-active'
  | 'sidebar-menu-1k-active'
  | 'timeline-1k-update'
  | 'timeline-1k-update-event'
  | 'spark-chart-100-update'
  | 'doc-table-of-contents-1k-active'
  | 'doc-table-of-contents-1k-hover'
  | 'table-1k-select'
  | 'dropdown-menu-1k-move'
  | 'context-menu-1k-move'

interface FixtureSpec {
  view: string
  lists: boolean
  state?: Partial<RenderUpdatesState>
  step?: (state: RenderUpdatesState, index: number) => void
  open?: boolean
}

const STEPS = 20

const keyDown = (key: string) =>
  document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))

const hoverHeading = (index: number) =>
  document
    .querySelectorAll('[data-slot="doc-table-of-contents"] li[data-depth]')
    .item(index)
    ?.dispatchEvent(new PointerEvent('pointerenter'))

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)))

const SPECS: Record<FixtureScenario, FixtureSpec> = {
  'navigation-menu-200-active': {
    view: 'navigation-menu-active',
    lists: true,
    state: { value: 'i0' },
    step: (state, i) => (state.value = `i${i * 9}`)
  },
  'sidebar-menu-1k-active': {
    view: 'sidebar-menu',
    lists: false,
    state: { selectedKey: 'g0-i0' },
    step: (state, i) => (state.selectedKey = `g${i % 10}-i${i * 4}`)
  },
  'timeline-1k-update': {
    view: 'timeline',
    lists: true,
    step: (state, i) => (state.value = `e${i % 10}.${i * 4}`)
  },
  'timeline-1k-update-event': {
    view: 'timeline-events',
    lists: true,
    step: (state, i) => (state.value = `e${i % 10}.${i * 4}`)
  },
  'spark-chart-100-update': {
    view: 'spark-chart',
    lists: true,
    step: (state, i) => (state.value = `s${i * 4}`)
  },
  'doc-table-of-contents-1k-active': {
    view: 'doc-table-of-contents',
    lists: true,
    state: { selectedKey: 'h0' },
    step: (state, i) => (state.selectedKey = `h${i * 40}`)
  },
  'doc-table-of-contents-1k-hover': {
    view: 'doc-table-of-contents',
    lists: true,
    state: { selectedKey: 'h0' },
    step: (_, i) => hoverHeading(i * 40)
  },
  'table-1k-select': {
    view: 'table',
    lists: true,
    state: { selectedKeys: ['i1'] },
    step: (state, i) => (state.selectedKeys = ['i1', `i${i * 40}`])
  },
  'dropdown-menu-1k-move': { view: 'dropdown-menu', lists: true, open: true },
  'context-menu-1k-move': { view: 'context-menu', lists: true, open: true }
}

const openMenu = async (state: RenderUpdatesState) => {
  state.open = true
  await nextTick()
  await frame()
  document.querySelector<HTMLElement>('[role="menuitem"]')?.focus()
}

export function fixtureCase(name: FixtureScenario): FixtureCase {
  const spec = SPECS[name]
  const state = reactive<RenderUpdatesState>({
    selectedKey: '',
    selectedKeys: [],
    activeIndex: null,
    open: false,
    value: '',
    ...spec.state
  })
  const fixture = spec.lists ? ListsFixture : Fixture
  return {
    mount: () =>
      defineComponent({
        setup() {
          provide(RenderUpdatesStateKey, state)
          return () => h(fixture, { scenario: spec.view })
        }
      }),
    ready: spec.open ? () => openMenu(state) : undefined,
    update: async () => {
      for (let i = 1; i <= STEPS; i++) {
        if (spec.step) spec.step(state, i)
        else keyDown('ArrowDown')
        await nextTick()
      }
    }
  }
}
