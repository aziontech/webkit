import { cleanup, render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { type Component, h, nextTick, ref } from 'vue'

import budgets from '../../perf-budgets.json'
import Tracker from '../components/chart/tracker/tracker.vue'
import Trace from '../components/code/trace/trace.vue'
import Accordion, {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  type AccordionValue
} from '../components/content/accordion'
import CardList from '../components/data/card-list/card-list.vue'
import Tree from '../components/data/tree/tree.vue'
import MultiSelectRoot from '../components/input/multi-select'
import SelectRoot from '../components/input/select'
import SidebarMenu from '../components/navigation/sidebar-menu/sidebar-menu.vue'
import Tabs, { type TabsValue } from '../components/navigation/tabs'
import Command, {
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList
} from '../components/overlay/command'
import { hostable } from './hostable'

const MultiSelect = hostable(MultiSelectRoot)
const Select = hostable(SelectRoot)

type Scenario = Exclude<keyof typeof budgets.renderUpdates, 'note'>

interface UpdateCase {
  view: () => Component
  open?: () => Promise<void> | void
  change: () => Promise<void> | void
}

const settle = async () => {
  await nextTick()
  await nextTick()
  await new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
  await nextTick()
}

async function countUpdates(make: () => UpdateCase): Promise<number> {
  const counter = { updates: 0 }
  const c = make()
  render(c.view(), {
    global: {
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
    await c.open()
    await settle()
    await new Promise((resolve) => setTimeout(resolve, 400))
    await settle()
  }
  counter.updates = 0
  await c.change()
  await settle()
  return counter.updates
}

function check(name: Scenario, updates: number) {
  const budget = budgets.renderUpdates[name]
  console.warn(`[updates] ${name}: ${updates} component updates (budget ${budget.maxUpdates})`)
  expect(updates, name).toBeLessThanOrEqual(budget.maxUpdates)
}

const stable = (render: () => unknown) => ({ default: render, $stable: true }) as never

const keyDown = (key: string) =>
  document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))

function treeCase(): UpdateCase {
  const items = Array.from({ length: 20 }, (_, f) => ({
    id: `f${f}`,
    label: `folder-${f}`,
    children: Array.from({ length: 49 }, (_, c) => ({ id: `f${f}/c${c}`, label: `file-${c}` }))
  }))
  const selected = ref('f0/c1')
  return {
    view: () => ({
      render: () =>
        h(Tree, {
          items,
          selectable: true,
          openKeys: items.map((item) => item.id),
          selectedKey: selected.value,
          'onUpdate:selectedKey': (v: string) => (selected.value = v),
          ariaLabel: 'Objects'
        })
    }),
    change: () => {
      selected.value = 'f10/c20'
    }
  }
}

function trackerCase(): UpdateCase {
  const items = Array.from({ length: 1000 }, (_, i) => ({
    id: `d${i}`,
    severity: 'success' as const,
    label: `Day ${i}`
  }))
  const active = ref<number | null>(10)
  return {
    view: () => ({
      render: () =>
        h('div', { style: 'width:800px' }, [
          h(Tracker, {
            items,
            ariaLabel: 'Uptime',
            activeIndex: active.value,
            'onUpdate:activeIndex': (v: number | null) => (active.value = v)
          })
        ])
    }),
    change: () => {
      active.value = 500
    }
  }
}

function cardListCase(): UpdateCase {
  const items = Array.from({ length: 1000 }, (_, i) => ({ id: `c${i}`, name: `Card ${i}` }))
  const selected = ref<string[]>(['c1'])
  return {
    view: () => ({
      render: () =>
        h(
          CardList,
          {
            items,
            selectionMode: 'multiple',
            selectedKeys: selected.value,
            'onUpdate:selectedKeys': (v: string[]) => (selected.value = v)
          },
          {
            header: ({ item }: { item: { name: string } }) => item.name,
            $stable: true
          } as never
        )
    }),
    change: () => {
      selected.value = ['c1', 'c500']
    }
  }
}

function traceCase(): UpdateCase {
  const spans = Array.from({ length: 1000 }, (_, i) => ({
    id: `s${i}`,
    parentId: i === 0 ? undefined : `s${Math.floor((i - 1) / 4)}`,
    name: `span-${i}`,
    service: i % 3 ? 'Network' : 'Compute',
    start: i,
    duration: 10 + (i % 50)
  }))
  const selected = ref('s1')
  return {
    view: () => ({
      render: () =>
        h(Trace, {
          spans,
          selectedKey: selected.value,
          'onUpdate:selectedKey': (v: string) => (selected.value = v),
          style: 'width:900px'
        })
    }),
    change: () => {
      selected.value = 's500'
    }
  }
}

function sidebarMenuCase(): UpdateCase {
  const groups = Array.from({ length: 10 }, (_, g) => ({
    label: `Group ${g}`,
    items: Array.from({ length: 100 }, (_, i) => ({
      id: `g${g}-i${i}`,
      label: `Page ${g}.${i}`,
      href: `/page/${g}/${i}`
    }))
  }))
  const active = ref('g0-i1')
  return {
    view: () => ({ render: () => h(SidebarMenu, { groups, activeId: active.value }) }),
    change: () => {
      active.value = 'g5-i50'
    }
  }
}

function accordionCase(): UpdateCase {
  const open = ref<AccordionValue | undefined>('i1')
  return {
    view: () => ({
      render: () =>
        h(
          Accordion,
          {
            type: 'single',
            collapsible: true,
            modelValue: open.value,
            'onUpdate:modelValue': (v: AccordionValue | undefined) => (open.value = v)
          },
          stable(() =>
            Array.from({ length: 200 }, (_, i) =>
              h(
                AccordionItem,
                { key: i, value: `i${i}` },
                stable(() => [
                  h(
                    AccordionTrigger,
                    null,
                    stable(() => `Question ${i}`)
                  ),
                  h(
                    AccordionContent,
                    null,
                    stable(() => `Answer ${i}`)
                  )
                ])
              )
            )
          )
        )
    }),
    change: () => {
      open.value = 'i100'
    }
  }
}

function tabsCase(): UpdateCase {
  const active = ref('t1')
  return {
    view: () => ({
      render: () =>
        h(
          Tabs,
          {
            modelValue: active.value,
            'onUpdate:modelValue': (v: TabsValue | null | undefined) => (active.value = String(v))
          },
          stable(() => [
            h(
              Tabs.List,
              null,
              stable(() =>
                Array.from({ length: 200 }, (_, i) =>
                  h(Tabs.Trigger, { key: i, value: `t${i}`, label: `Tab ${i}` })
                )
              )
            )
          ])
        )
    }),
    change: () => {
      active.value = 't100'
    }
  }
}

function commandCase(): UpdateCase {
  const open = ref(false)
  return {
    view: () => ({
      render: () =>
        h(
          Command,
          {
            open: open.value,
            shortcut: '',
            'onUpdate:open': (value: boolean) => (open.value = value)
          },
          stable(() => [
            h(CommandInput, { placeholder: 'Search' }),
            h(
              CommandList,
              null,
              stable(() =>
                Array.from({ length: 20 }, (_, g) =>
                  h(
                    CommandGroup,
                    { key: g, label: `Group ${g}` },
                    stable(() =>
                      Array.from({ length: 50 }, (_, i) =>
                        h(
                          CommandItem,
                          { key: i, value: `g${g}-i${i}` },
                          stable(() => `Page ${g}.${i}`)
                        )
                      )
                    )
                  )
                )
              )
            )
          ])
        )
    }),
    open: () => {
      open.value = true
    },
    change: () => {
      document.querySelector<HTMLInputElement>('input')?.focus()
      keyDown('ArrowDown')
    }
  }
}

function selectCase(multiple: boolean): UpdateCase {
  const options = Array.from({ length: 1000 }, (_, i) => ({ value: `v${i}`, label: `Option ${i}` }))
  const open = ref(false)
  const value = ref<string | string[]>(multiple ? ['v1'] : 'v1')
  const Root = (multiple ? MultiSelect : Select) as typeof Select
  const Content = (multiple ? MultiSelect.Content : Select.Content) as typeof Select.Content
  const Trigger = (multiple ? MultiSelect.Trigger : Select.Trigger) as typeof Select.Trigger
  const Option = (multiple ? MultiSelect.Item : Select.Item) as typeof Select.Item
  return {
    view: () => ({
      render: () =>
        h(
          Root,
          {
            modelValue: value.value as string,
            'onUpdate:modelValue': (v: string) => (value.value = v),
            open: open.value,
            'onUpdate:open': (v: boolean) => (open.value = v)
          },
          stable(() => [
            h(Trigger),
            h(
              Content,
              null,
              stable(() =>
                options.map((o) =>
                  h(
                    Option,
                    { key: o.value, value: o.value },
                    stable(() => o.label)
                  )
                )
              )
            )
          ])
        )
    }),
    open: async () => {
      open.value = true
      await settle()
      document.querySelector<HTMLElement>('[role="option"]')?.focus()
    },
    change: () => {
      if (multiple) value.value = ['v1', 'v50']
      else keyDown('ArrowDown')
    }
  }
}

const CASES: Record<Scenario, () => UpdateCase> = {
  'tree-1k-select': treeCase,
  'tracker-1k-active': trackerCase,
  'card-list-1k-select-one': cardListCase,
  'trace-1k-select': traceCase,
  'sidebar-menu-1k-active': sidebarMenuCase,
  'accordion-200-open': accordionCase,
  'tabs-200-switch': tabsCase,
  'command-1k-move': commandCase,
  'select-1k-move': () => selectCase(false),
  'multi-select-1k-toggle-one': () => selectCase(true)
}

afterEach(() => cleanup())

describe('render updates: changing one item of a large list re-renders only that item', () => {
  for (const [name, make] of Object.entries(CASES) as [Scenario, () => UpdateCase][]) {
    it(name, async () => {
      check(name, await countUpdates(make))
    })
  }
})
