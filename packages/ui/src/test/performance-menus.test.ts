import { describe, it } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'

import DropdownMenu, {
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '../components/navigation/dropdown-menu'
import NavigationMenu from '../components/navigation/navigation-menu'
import Command, {
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList
} from '../components/overlay/command'
import {
  calibrateBudgets,
  type Case,
  check,
  measure,
  settle,
  typeInto
} from './performance-harness'
import { fixtureCase } from './performance-lists-cases'

calibrateBudgets()

function dropdownMenuCase(): Case {
  const n = 1000
  const Host = defineComponent({
    setup() {
      return () =>
        h(
          'div',
          null,
          Array.from({ length: n }, (_, i) =>
            h(DropdownMenu, { key: i }, () => [
              h(DropdownMenuTrigger, null, () => h('button', { type: 'button' }, `Row ${i}`)),
              h(DropdownMenuGroup, null, () => [
                h(DropdownMenuItem, { value: 'edit', label: 'Edit' }),
                h(DropdownMenuItem, { value: 'delete', label: 'Delete' })
              ])
            ])
          )
        )
    }
  })
  return {
    mount: () => Host,
    update: () => {
      for (let i = 0; i < 20; i++) {
        document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'e', metaKey: true }))
      }
    }
  }
}

function commandCase(composed: boolean): Case {
  const open = ref(false)
  const items = Array.from({ length: 1000 }, (_, n) => ({
    value: `g${Math.floor(n / 50)}-i${n % 50}`,
    label: `Page ${Math.floor(n / 50)}.${n % 50}`,
    group: `Group ${Math.floor(n / 50)}`
  }))
  return {
    mount: () =>
      defineComponent({
        setup: () => () =>
          h(
            Command,
            {
              open: open.value,
              shortcut: '',
              items: composed ? [] : items,
              'onUpdate:open': (value: boolean) => (open.value = value)
            },
            () => [
              h(CommandInput, { placeholder: 'Search' }),
              composed
                ? h(CommandList, null, () =>
                    Array.from({ length: 20 }, (_, g) =>
                      h(CommandGroup, { key: g, label: `Group ${g}` }, () =>
                        Array.from({ length: 50 }, (_, i) =>
                          h(CommandItem, { key: i, value: `g${g}-i${i}` }, () => `Page ${g}.${i}`)
                        )
                      )
                    )
                  )
                : h(CommandList)
            ]
          )
      }),
    update: async () => {
      open.value = true
      await settle()
      for (const query of ['p', 'pa', 'page 1', 'page 12']) {
        await typeInto('input', query)
        await settle()
      }
    }
  }
}

function navigationMenuHoverCase(): Case {
  const links = Array.from({ length: 200 }, (_, i) => `l${i}`)
  const hover = (index: number) => {
    const shown = document.querySelectorAll('[data-slot="navigation-menu-link"]')
    shown[index]?.dispatchEvent(new PointerEvent('pointerenter'))
  }
  return {
    mount: () => ({
      render: () =>
        h(NavigationMenu, { ariaLabel: 'Primary', orientation: 'vertical' }, () =>
          h(NavigationMenu.List, null, () =>
            links.map((id) =>
              h(NavigationMenu.Item, { key: id }, () =>
                h(NavigationMenu.Link, { href: `/${id}`, active: id === 'l0' }, () => id)
              )
            )
          )
        )
    }),
    update: async () => {
      for (let i = 1; i <= 20; i++) {
        hover(i * 9)
        await nextTick()
      }
    }
  }
}

describe('runtime budgets (perf-budgets.json)', { timeout: 60_000 }, () => {
  it('DropdownMenu x1k closed instances: mount and global events', async () => {
    check('dropdown-menu-1k', await measure(dropdownMenuCase))
  })
  it('Command with 1k items as data in 20 groups: open and type four queries', async () => {
    check('command-1k', await measure(() => commandCase(false)))
  })
  it('Command with 1k composed items in 20 groups: open and type four queries', async () => {
    check('command-1k-composed', await measure(() => commandCase(true)))
  })
  it('NavigationMenu with 200 links: hover 20 of them', async () => {
    check('navigation-menu-200-hover', await measure(navigationMenuHoverCase))
  })
  it('NavigationMenu with 200 links: move the current page by activeKey 20 times', async () => {
    check(
      'navigation-menu-200-active',
      await measure(() => fixtureCase('navigation-menu-200-active'))
    )
  })
  it('SidebarMenu with 1k rows in 10 groups: move the current page 20 times', async () => {
    check('sidebar-menu-1k-active', await measure(() => fixtureCase('sidebar-menu-1k-active')))
  })
  it('Timeline with 1k items in 10 groups: change one item 20 times', async () => {
    check('timeline-1k-update', await measure(() => fixtureCase('timeline-1k-update')))
  })
  it('Timeline with 1k event records in 10 groups: change one event 20 times', async () => {
    check('timeline-1k-update-event', await measure(() => fixtureCase('timeline-1k-update-event')))
  })
  it('SparkChart x100: change one chart 20 times', async () => {
    check('spark-chart-100-update', await measure(() => fixtureCase('spark-chart-100-update')))
  })
  it('DocTableOfContents with 1k headings: move the active heading 20 times', async () => {
    check(
      'doc-table-of-contents-1k-active',
      await measure(() => fixtureCase('doc-table-of-contents-1k-active'))
    )
  })
  it('DocTableOfContents with 1k headings: hover 20 of them', async () => {
    check(
      'doc-table-of-contents-1k-hover',
      await measure(() => fixtureCase('doc-table-of-contents-1k-hover'))
    )
  })
  it('Table with 1k composed rows memoized: select another row 20 times', async () => {
    check('table-1k-select', await measure(() => fixtureCase('table-1k-select')))
  })
  it('DropdownMenu with 1k composed items: open and move down 20 rows', async () => {
    check('dropdown-menu-1k-move', await measure(() => fixtureCase('dropdown-menu-1k-move')))
  })
  it('ContextMenu with 1k composed items: open and move down 20 rows', async () => {
    check('context-menu-1k-move', await measure(() => fixtureCase('context-menu-1k-move')))
  })
})
