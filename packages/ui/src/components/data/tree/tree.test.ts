import '../../../test/reflow.css'

import userEvent from '@testing-library/user-event'
import { fireEvent, render, waitFor } from '@testing-library/vue'
import { describe, expect, it, vi } from 'vitest'
import { userEvent as browserUser } from 'vitest/browser'
import { defineComponent, h, nextTick, ref } from 'vue'

import CustomItemExample from '../../../../examples/tree/custom-item.vue'
import PatternTreeDefault from '../../../../examples/tree/default.vue'
import EmptyExample from '../../../../examples/tree/empty.vue'
import ErrorExample from '../../../../examples/tree/error.vue'
import LazyChildren from '../../../../examples/tree/lazy-children.vue'
import LoadMoreExample from '../../../../examples/tree/load-more.vue'
import LoadingExample from '../../../../examples/tree/loading.vue'
import MultiSelect from '../../../../examples/tree/multi-select.vue'
import NoMatchExample from '../../../../examples/tree/no-match.vue'
import RenameExample from '../../../../examples/tree/rename.vue'
import SelectableExample from '../../../../examples/tree/selectable.vue'
import SizesExample from '../../../../examples/tree/sizes.vue'
import { announced } from '../../../test/announcer'
import { expectNoA11yViolations } from '../../../test/axe'
import { describeTreePattern } from '../../../test/patterns'
import Tree, { type TreeItem } from './tree.vue'

const LOGO: TreeItem = { id: 'assets/img/logo.svg', label: 'logo.svg', description: '4.2 KB' }
const IMG: TreeItem = { id: 'assets/img', label: 'img', icon: 'az az-folder', children: [LOGO] }
const HERO: TreeItem = { id: 'assets/hero.webp', label: 'hero.webp', description: '182 KB' }
const ASSETS: TreeItem = {
  id: 'assets',
  label: 'assets',
  icon: 'az az-folder',
  children: [IMG, HERO]
}
const INDEX: TreeItem = { id: 'src/index.js', label: 'index.js' }
const SRC: TreeItem = { id: 'src', label: 'src', icon: 'az az-folder', children: [INDEX] }
const LOCKED: TreeItem = { id: 'locked.txt', label: 'locked.txt', disabled: true }
const CONFIG: TreeItem = { id: 'azion.config.js', label: 'azion.config.js', description: '612 B' }
const ITEMS: TreeItem[] = [ASSETS, SRC, LOCKED, CONFIG]

const mount = (props: Record<string, unknown> = {}, options: Record<string, unknown> = {}) =>
  render(Tree, { props: { ariaLabel: 'Bucket objects', items: ITEMS, ...props }, ...options })

const node = (container: Element, id: string) => {
  const found = container.querySelector<HTMLElement>(`[role="treeitem"][data-item-id="${id}"]`)
  if (!found) throw new Error(`treeitem ${id} not rendered`)
  return found
}

const rowOf = (container: Element, id: string) =>
  container.querySelector<HTMLElement>(`[data-slot="tree-row"][data-item-id="${id}"]`)!

const ownedGroup = (treeitem: HTMLElement) =>
  document.getElementById(treeitem.getAttribute('aria-owns') ?? '')

const gridRow = (container: Element, id: string) => {
  const found = container.querySelector<HTMLElement>(`[role="row"][data-item-id="${id}"]`)
  if (!found) throw new Error(`row ${id} not rendered`)
  return found
}

const tabStops = (container: Element) =>
  Array.from(container.querySelectorAll<HTMLElement>('[role="treeitem"][tabindex="0"]')).map(
    (el) => el.dataset['itemId']
  )

const Harness = defineComponent({
  props: { initialExpanded: { type: Array, default: () => [] } },
  setup(props) {
    const expanded = ref<string[]>([...(props.initialExpanded as string[])])
    const selected = ref('')
    return () => [
      h(Tree, {
        ariaLabel: 'Bucket objects',
        items: ITEMS,
        selectable: true,
        openKeys: expanded.value,
        'onUpdate:openKeys': (value: string[]) => (expanded.value = value),
        selectedKey: selected.value,
        'onUpdate:selectedKey': (value: string) => (selected.value = value)
      }),
      h('output', { 'data-testid': 'state' }, `${expanded.value.join(',')}|${selected.value}`),
      h('button', { type: 'button', onClick: () => (expanded.value = []) }, 'Collapse all')
    ]
  }
})

describe('Tree', () => {
  it('renders the fallback data-testid and lets a consumer override it', () => {
    const fallback = mount()
    expect(fallback.getByTestId('tree')).toBeTruthy()
    expect(fallback.getAllByTestId('tree__item')).toHaveLength(ITEMS.length)
    expect(fallback.getAllByTestId('tree__toggle')).toHaveLength(2)
    fallback.unmount()
    const custom = mount({}, { attrs: { 'data-testid': 'objects' } })
    expect(custom.getByTestId('objects')).toBeTruthy()
    expect(custom.getAllByTestId('objects__item')).toHaveLength(ITEMS.length)
    expect(custom.queryByTestId('tree')).toBeNull()
  })

  it('isolates the direction of labels and sizes, so 4.2 KB keeps its order in right-to-left', () => {
    const { getAllByTestId } = mount({}, { attrs: { dir: 'rtl' } })
    const sizes = getAllByTestId('tree__description')
    expect(sizes.length).toBeGreaterThan(0)
    for (const size of sizes) expect(size.getAttribute('dir')).toBe('auto')
  })

  it('names the tree from the locale catalog when ariaLabel is empty', () => {
    const view = render(Tree, { props: { items: ITEMS } })
    expect(view.getByRole('tree', { name: 'Tree' })).toBeTruthy()
  })

  it('follows the tree pattern with level, set size and position on each node', () => {
    const view = mount()
    const tree = view.getByRole('tree', { name: 'Bucket objects' })
    const items = view.getAllByRole('treeitem')
    expect(tree.tagName).toBe('UL')
    expect(items).toHaveLength(4)
    items.forEach((item, index) => {
      expect(item.getAttribute('aria-level')).toBe('1')
      expect(item.getAttribute('aria-setsize')).toBe('4')
      expect(item.getAttribute('aria-posinset')).toBe(String(index + 1))
      expect(item.hasAttribute('aria-selected')).toBe(false)
    })
    expect(node(view.container, 'assets').getAttribute('aria-expanded')).toBe('false')
    expect(node(view.container, 'locked.txt').hasAttribute('aria-expanded')).toBe(false)
    expect(node(view.container, 'locked.txt').getAttribute('aria-disabled')).toBe('true')
    expect(view.getByRole('treeitem', { name: /assets/ })).toBe(node(view.container, 'assets'))
    expect(view.queryByRole('group')).toBeNull()
  })

  it('renders nested groups at least two levels deep', () => {
    const view = mount({ openKeys: ['assets', 'assets/img'] })
    expect(view.getAllByRole('group')).toHaveLength(2)
    const logo = node(view.container, LOGO.id)
    expect(logo.getAttribute('aria-level')).toBe('3')
    expect(logo.getAttribute('aria-setsize')).toBe('1')
    expect(logo.getAttribute('aria-posinset')).toBe('1')
    const hero = node(view.container, HERO.id)
    expect(hero.getAttribute('aria-level')).toBe('2')
    expect(hero.getAttribute('aria-posinset')).toBe('2')
    expect(node(view.container, 'assets').getAttribute('aria-expanded')).toBe('true')
    expect(ownedGroup(node(view.container, 'assets'))?.contains(logo)).toBe(true)
    expect(view.container.querySelector(`[data-item-id="${INDEX.id}"]`)).toBeNull()
  })

  it('draws the indent guide under the parent chevron and outside the nested rows', () => {
    const view = mount({ openKeys: ['assets'] })
    const chevron = node(view.container, 'assets')
      .querySelector<HTMLElement>('[data-slot="tree-toggle"]')!
      .getBoundingClientRect()
    const group = view.getByRole('group').getBoundingClientRect()
    const guideCenter = group.left + 0.5
    expect(Math.abs(guideCenter - (chevron.left + chevron.width / 2))).toBeLessThanOrEqual(1)
    const nestedRow = rowOf(view.container, HERO.id).getBoundingClientRect()
    expect(group.left + 1).toBeLessThanOrEqual(nestedRow.left)
  })

  it('ignores unknown and leaf ids in openKeys', () => {
    const view = mount({ openKeys: ['nope', CONFIG.id] })
    expect(view.queryByRole('group')).toBeNull()
    expect(node(view.container, CONFIG.id).hasAttribute('aria-expanded')).toBe(false)
  })

  it('keeps exactly one tab stop, on the first node by default', () => {
    const view = mount()
    expect(tabStops(view.container)).toEqual(['assets'])
  })

  it('moves focus with the arrow keys, Home and End', async () => {
    const view = mount({ openKeys: ['assets'] })
    node(view.container, 'assets').focus()
    await userEvent.keyboard('{ArrowDown}')
    expect(document.activeElement).toBe(node(view.container, IMG.id))
    expect(tabStops(view.container)).toEqual([IMG.id])
    await userEvent.keyboard('{ArrowDown}')
    expect(document.activeElement).toBe(node(view.container, HERO.id))
    await userEvent.keyboard('{ArrowUp}')
    expect(document.activeElement).toBe(node(view.container, IMG.id))
    await userEvent.keyboard('{End}')
    expect(document.activeElement).toBe(node(view.container, CONFIG.id))
    await userEvent.keyboard('{ArrowDown}')
    expect(document.activeElement).toBe(node(view.container, CONFIG.id))
    await userEvent.keyboard('{Home}')
    expect(document.activeElement).toBe(node(view.container, 'assets'))
    await userEvent.keyboard('{ArrowUp}')
    expect(document.activeElement).toBe(node(view.container, 'assets'))
  })

  it('expands, enters, leaves and collapses with ArrowRight and ArrowLeft', async () => {
    const view = mount()
    node(view.container, 'src').focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(view.emitted()['update:openKeys']?.[0]).toEqual([['src']])
    expect(node(view.container, 'src').getAttribute('aria-expanded')).toBe('true')
    expect(document.activeElement).toBe(node(view.container, 'src'))
    await userEvent.keyboard('{ArrowRight}')
    expect(document.activeElement).toBe(node(view.container, INDEX.id))
    await userEvent.keyboard('{ArrowRight}')
    expect(document.activeElement).toBe(node(view.container, INDEX.id))
    await userEvent.keyboard('{ArrowLeft}')
    expect(document.activeElement).toBe(node(view.container, 'src'))
    await userEvent.keyboard('{ArrowLeft}')
    expect(view.emitted()['update:openKeys']?.[1]).toEqual([[]])
    expect(node(view.container, 'src').getAttribute('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(node(view.container, 'src'))
    await userEvent.keyboard('{ArrowLeft}')
    expect(document.activeElement).toBe(node(view.container, 'src'))
    expect(view.emitted()['update:openKeys']).toHaveLength(2)
  })

  it('does not expand a disabled branch from the keyboard', async () => {
    const lockedDir: TreeItem = { id: 'vault', label: 'vault', disabled: true, children: [INDEX] }
    const view = mount({ items: [lockedDir, CONFIG] })
    node(view.container, 'vault').focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(view.emitted()['update:openKeys']).toBeUndefined()
    expect(node(view.container, 'vault').getAttribute('aria-expanded')).toBe('false')
  })

  it('leaves Alt with an arrow to the browser', async () => {
    const view = mount()
    node(view.container, 'src').focus()
    const event = new KeyboardEvent('keydown', {
      key: 'ArrowRight',
      altKey: true,
      bubbles: true,
      cancelable: true
    })
    node(view.container, 'src').dispatchEvent(event)
    expect(event.defaultPrevented).toBe(false)
    expect(view.emitted()['update:openKeys']).toBeUndefined()
  })

  it.each(['ctrlKey', 'metaKey'])('leaves an arrow pressed with %s to the browser', (modifier) => {
    const view = mount({ openKeys: ['src'] })
    node(view.container, 'src').focus()
    for (const key of ['ArrowLeft', 'ArrowDown']) {
      const event = new KeyboardEvent('keydown', {
        key,
        [modifier]: true,
        bubbles: true,
        cancelable: true
      })
      node(view.container, 'src').dispatchEvent(event)
      expect(event.defaultPrevented).toBe(false)
    }
    expect(view.emitted()['update:openKeys']).toBeUndefined()
    expect(document.activeElement).toBe(node(view.container, 'src'))
  })

  it('activates the focused node with Enter and Space', async () => {
    const view = mount()
    node(view.container, CONFIG.id).focus()
    await userEvent.keyboard('{Enter}')
    await userEvent.keyboard(' ')
    const clicks = view.emitted<unknown[]>()['item-click'] ?? []
    expect(clicks).toHaveLength(2)
    expect(clicks[0]?.[0]).toBeInstanceOf(KeyboardEvent)
    expect(clicks[0]?.[1]).toEqual(CONFIG)
    expect(clicks[1]?.[0]).toBeInstanceOf(KeyboardEvent)
  })

  it('emits item-click with the event first and the node second on a row click', async () => {
    const view = mount()
    await userEvent.click(view.getByText('azion.config.js'))
    const clicks = view.emitted<unknown[]>()['item-click'] ?? []
    expect(clicks).toHaveLength(1)
    expect(clicks[0]?.[0]).toBeInstanceOf(MouseEvent)
    expect(clicks[0]?.[1]).toEqual(CONFIG)
    expect(document.activeElement).toBe(node(view.container, CONFIG.id))
    expect(tabStops(view.container)).toEqual([CONFIG.id])
  })

  it('does not activate a disabled node, by click or by key', async () => {
    const view = mount({ selectable: true })
    await userEvent.click(view.getByText('locked.txt'))
    node(view.container, LOCKED.id).focus()
    await userEvent.keyboard('{Enter}')
    await userEvent.keyboard(' ')
    expect(view.emitted()['item-click']).toBeUndefined()
    expect(view.emitted()['update:selectedKey']).toBeUndefined()
    expect(node(view.container, LOCKED.id).getAttribute('aria-selected')).toBe('false')
  })

  it('toggles a parent from its chevron without emitting item-click', async () => {
    const view = mount()
    const toggle = rowOf(view.container, 'assets').querySelector<HTMLElement>(
      '[data-slot="tree-toggle"]'
    )
    expect(toggle?.getAttribute('aria-hidden')).toBe('true')
    expect(toggle?.getAttribute('tabindex')).toBe('-1')
    expect(toggle?.getAttribute('data-state')).toBe('closed')
    await userEvent.click(toggle as HTMLElement)
    expect(view.emitted()['update:openKeys']?.[0]).toEqual([['assets']])
    expect(toggle?.getAttribute('data-state')).toBe('open')
    expect(node(view.container, IMG.id)).toBeTruthy()
    await userEvent.click(toggle as HTMLElement)
    expect(view.emitted()['update:openKeys']?.[1]).toEqual([[]])
    expect(view.emitted()['item-click']).toBeUndefined()
  })

  it('selects on activation when selectable and marks the node aria-selected', async () => {
    const view = mount({ selectable: true })
    expect(node(view.container, 'src').getAttribute('aria-selected')).toBe('false')
    await userEvent.click(view.getByText('src'))
    expect(view.emitted()['update:selectedKey']).toEqual([['src']])
    expect(node(view.container, 'src').getAttribute('aria-selected')).toBe('true')
    expect(rowOf(view.container, 'src').hasAttribute('data-selected')).toBe(true)
    expect(view.emitted()['item-click']).toHaveLength(1)
    await userEvent.click(view.getByText('src'))
    expect(view.emitted()['update:selectedKey']).toHaveLength(1)
    expect(view.emitted()['item-click']).toHaveLength(2)
  })

  it('does not read or write the selection while not selectable', async () => {
    const view = mount({ selectedKey: 'src' })
    expect(node(view.container, 'src').hasAttribute('aria-selected')).toBe(false)
    await userEvent.click(view.getByText(CONFIG.label))
    expect(view.emitted()['update:selectedKey']).toBeUndefined()
  })

  it('round-trips v-model:openKeys and v-model:selectedKey', async () => {
    const view = render(Harness)
    const state = view.getByTestId('state')
    node(view.container, 'assets').focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(state.textContent).toBe('assets|')
    await userEvent.keyboard('{ArrowDown}')
    await userEvent.keyboard('{Enter}')
    expect(state.textContent).toBe(`assets|${IMG.id}`)
    expect(tabStops(view.container)).toEqual([IMG.id])
    await userEvent.click(view.getByRole('button', { name: 'Collapse all' }))
    expect(state.textContent).toBe(`|${IMG.id}`)
    expect(view.container.querySelector(`[data-item-id="${IMG.id}"]`)).toBeNull()
    expect(tabStops(view.container)).toEqual(['assets'])
  })

  it('moves the tab stop to the nearest visible ancestor when its node is collapsed away', async () => {
    const view = render(Harness, { props: { initialExpanded: ['assets', IMG.id] } })
    node(view.container, LOGO.id).focus()
    await nextTick()
    expect(tabStops(view.container)).toEqual([LOGO.id])
    await userEvent.click(view.getByRole('button', { name: 'Collapse all' }))
    expect(tabStops(view.container)).toEqual(['assets'])
  })

  it('passes the item scope and keeps actions clicks out of activation', async () => {
    const view = mount(
      { openKeys: ['assets'] },
      {
        slots: {
          item: (scope: { item: TreeItem; level: number; expanded: boolean }) =>
            h(
              'span',
              { 'data-testid': 'custom-label' },
              `${scope.item.label}:${scope.level}:${scope.expanded}`
            ),
          actions: (scope: { item: TreeItem; level: number }) =>
            h('button', { type: 'button', 'aria-label': `More ${scope.item.label} ${scope.level}` })
        }
      }
    )
    const labels = view.getAllByTestId('custom-label').map((el) => el.textContent)
    expect(labels).toContain('assets:1:true')
    expect(labels).toContain('img:2:false')
    expect(labels).toContain('hero.webp:2:false')
    expect(labels).toContain('src:1:false')
    const more = view.getByRole('button', { name: 'More hero.webp 2' })
    gridRow(view.container, 'assets').focus()
    await userEvent.click(more)
    expect(view.emitted()['item-click']).toBeUndefined()
    expect(view.getByRole('row', { name: 'hero.webp:2:false' })).toBe(
      gridRow(view.container, HERO.id)
    )
  })

  describe('with row actions (treegrid)', () => {
    const withActions = (props: Record<string, unknown> = {}) =>
      mount(props, {
        slots: {
          actions: (scope: { item: TreeItem }) => [
            h('button', { type: 'button', 'aria-label': `Rename ${scope.item.label}` }),
            h('button', { type: 'button', 'aria-label': `Delete ${scope.item.label}` })
          ]
        }
      })

    it('switches to a treegrid when the actions slot appears after mount', async () => {
      const shown = ref(false)
      const Host = defineComponent({
        setup: () => () =>
          h(
            Tree,
            { ariaLabel: 'Bucket objects', items: ITEMS },
            shown.value
              ? {
                  actions: (scope: { item: TreeItem }) =>
                    h('button', { type: 'button', 'aria-label': `Delete ${scope.item.label}` })
                }
              : {}
          )
      })
      const view = render(Host)
      expect(view.getByRole('tree', { name: 'Bucket objects' })).toBeTruthy()
      shown.value = true
      await nextTick()
      expect(view.getByRole('treegrid', { name: 'Bucket objects' })).toBeTruthy()
      expect(view.queryAllByRole('treeitem')).toHaveLength(0)
    })

    it('renders a treegrid of rows and gridcells, and a plain tree without actions', () => {
      const view = withActions({ openKeys: ['assets'] })
      const grid = view.getByRole('treegrid', { name: 'Bucket objects' })
      expect(view.queryByRole('tree')).toBeNull()
      expect(view.queryAllByRole('treeitem')).toHaveLength(0)
      const assets = gridRow(view.container, 'assets')
      expect(grid.contains(assets)).toBe(true)
      expect(assets.getAttribute('aria-level')).toBe('1')
      expect(assets.getAttribute('aria-expanded')).toBe('true')
      expect(gridRow(view.container, HERO.id).getAttribute('aria-level')).toBe('2')
      expect(view.getByRole('row', { name: /^hero\.webp/ })).toBe(gridRow(view.container, HERO.id))
      expect(assets.querySelectorAll('[role="gridcell"]')).toHaveLength(2)
      view.unmount()

      const plain = mount()
      expect(plain.getByRole('tree')).toBeTruthy()
      expect(plain.queryByRole('treegrid')).toBeNull()
    })

    it('keeps one tab stop and reaches the row buttons with the arrow keys', async () => {
      const view = withActions()
      await nextTick()
      const button = (name: string) => view.getByRole('button', { name })
      for (const control of view.getAllByRole('button', { name: /^(Rename|Delete) / })) {
        expect(control.getAttribute('tabindex')).toBe('-1')
      }
      const config = gridRow(view.container, CONFIG.id)
      config.focus()
      await userEvent.keyboard('{ArrowRight}')
      const label = config.querySelector('[role="gridcell"]')
      expect(document.activeElement).toBe(label)
      await userEvent.keyboard('{ArrowRight}')
      expect(document.activeElement).toBe(button('Rename azion.config.js'))
      await userEvent.keyboard('{ArrowRight}')
      expect(document.activeElement).toBe(button('Delete azion.config.js'))
      await userEvent.keyboard('{ArrowUp}')
      expect(document.activeElement).toBe(button('Delete locked.txt'))
      await userEvent.keyboard('{ArrowLeft}')
      expect(document.activeElement).toBe(button('Rename locked.txt'))
      await userEvent.keyboard('{Escape}')
      expect(document.activeElement).toBe(gridRow(view.container, LOCKED.id))
      await userEvent.tab()
      expect(view.container.contains(document.activeElement)).toBe(false)
    })

    it('leaves a key pressed with Alt in a cell, or an arrow with Ctrl or Meta, to the browser', () => {
      const view = withActions()
      const control = view.getByRole('button', { name: 'Delete azion.config.js' })
      control.focus()
      const presses = [
        { key: 'ArrowLeft', altKey: true },
        { key: 'ArrowLeft', metaKey: true },
        { key: 'ArrowUp', ctrlKey: true },
        { key: 'Escape', altKey: true }
      ]
      for (const press of presses) {
        const event = new KeyboardEvent('keydown', { ...press, bubbles: true, cancelable: true })
        control.dispatchEvent(event)
        expect(event.defaultPrevented).toBe(false)
        expect(document.activeElement).toBe(control)
      }
    })

    it.each(['ArrowDown', 'ArrowUp'])(
      'keeps %s on a row menu trigger for the menu, and Escape returns to the trigger',
      async (key) => {
        const view = render(CustomItemExample)
        await nextTick()
        const trigger = view.getByRole('button', { name: 'More actions for reports' })
        const row = trigger.closest('[role="row"]')
        trigger.focus()
        await userEvent.keyboard(`{${key}}`)
        await waitFor(() => expect(document.activeElement?.getAttribute('role')).toBe('menuitem'))
        expect(trigger.getAttribute('aria-expanded')).toBe('true')
        expect(row?.getAttribute('tabindex')).toBe('0')
        await userEvent.keyboard('{Escape}')
        await waitFor(() => expect(document.activeElement).toBe(trigger))
        expect(trigger.getAttribute('aria-expanded')).toBe('false')
      }
    )

    it('parks a control that appears in the actions slot after mount', async () => {
      const canEdit = ref(false)
      const view = mount(
        {},
        {
          slots: {
            actions: () => (canEdit.value ? [h('button', { type: 'button' }, 'Edit')] : [])
          }
        }
      )
      canEdit.value = true
      await waitFor(() => {
        const buttons = view.getAllByRole('button', { name: 'Edit' })
        expect(buttons.map((el) => el.getAttribute('tabindex'))).toEqual(ITEMS.map(() => '-1'))
      })
    })

    it('expands a collapsed parent row on ArrowRight before entering its cells', async () => {
      const view = withActions()
      const assets = gridRow(view.container, 'assets')
      assets.focus()
      await userEvent.keyboard('{ArrowRight}')
      expect(assets.getAttribute('aria-expanded')).toBe('true')
      expect(document.activeElement).toBe(assets)
      await userEvent.keyboard('{ArrowRight}')
      expect(document.activeElement).toBe(assets.querySelector('[role="gridcell"]'))
      await userEvent.keyboard('{ArrowLeft}')
      expect(document.activeElement).toBe(assets)
      await userEvent.keyboard('{ArrowLeft}')
      expect(assets.getAttribute('aria-expanded')).toBe('false')
    })

    it('activates a row by click and Enter, and a button click does not', async () => {
      const view = withActions({ selectable: true })
      await userEvent.click(rowOf(view.container, CONFIG.id))
      expect(view.emitted()['update:selectedKey']?.at(-1)).toEqual([CONFIG.id])
      await userEvent.click(view.getByRole('button', { name: 'Delete src' }))
      expect(view.emitted()['item-click']).toHaveLength(1)
    })

    it('has no axe violations nested, selected and with a loading lazy parent', async () => {
      const lazy: TreeItem = { id: 'remote', label: 'remote', lazy: true, loading: true }
      const view = withActions({
        items: [...ITEMS, lazy],
        selectable: 'multiple',
        selectedKeys: [LOGO.id],
        openKeys: ['assets', IMG.id, 'remote']
      })
      await nextTick()
      expect(view.getByTestId('tree__loading')).toBeTruthy()
      await expectNoA11yViolations(view.container)
    })
  })

  it('moves focus to the next visible node whose label starts with the typed text', async () => {
    const view = mount({ openKeys: ['assets'] })
    node(view.container, 'assets').focus()
    await userEvent.keyboard('h')
    expect(document.activeElement).toBe(node(view.container, HERO.id))
    await new Promise((resolve) => setTimeout(resolve, 600))
    await userEvent.keyboard('az')
    expect(document.activeElement).toBe(node(view.container, CONFIG.id))
  })

  it('renders the default label fallback with glyph, label and description', () => {
    const view = mount()
    const row = rowOf(view.container, CONFIG.id)
    expect(row.textContent).toContain('azion.config.js')
    expect(row.textContent).toContain('612 B')
    expect(rowOf(view.container, 'assets').querySelector('i.az-folder')).toBeTruthy()
    expect(view.container.querySelector('[data-slot="tree-actions"]')).toBeNull()
  })

  it('renders five skeleton rows and aria-busy while loading', () => {
    const view = mount({ loading: true })
    const root = view.getByTestId('tree')
    expect(root.getAttribute('aria-busy')).toBe('true')
    expect(root.hasAttribute('data-loading')).toBe(true)
    expect(view.getAllByTestId('skeleton')).toHaveLength(5)
    expect(view.queryByRole('tree')).toBeNull()
    expect(view.queryAllByRole('treeitem')).toHaveLength(0)
  })

  it('renders the empty state when items is empty, and the empty slot over it', async () => {
    const fallback = mount({
      items: [],
      emptyTitle: 'No objects',
      emptyDescription: 'Upload a file.'
    })
    expect(fallback.getByTestId('tree').hasAttribute('data-empty')).toBe(true)
    expect(await fallback.findByText('No objects')).toBeTruthy()
    expect(fallback.getByText('Upload a file.')).toBeTruthy()
    expect(fallback.queryByRole('tree')).toBeNull()
    fallback.unmount()
    const slotted = mount({ items: [] }, { slots: { empty: () => h('p', 'Nothing here') } })
    expect(slotted.getByText('Nothing here')).toBeTruthy()
    expect(slotted.queryByText('No items')).toBeNull()
  })

  describe('list state contract', () => {
    const spoken = () => document.querySelector('[data-azion-announcer]')?.textContent ?? ''

    it('marks the root with data-slot="tree"', () => {
      expect(mount().getByTestId('tree').getAttribute('data-slot')).toBe('tree')
    })

    it('shows a failed load in place of an empty tree and emits retry from Try again', async () => {
      const view = mount({ items: [], error: 'Could not load the objects.' })
      expect(await view.findByText('Could not load the objects.')).toBeTruthy()
      expect(view.queryByRole('tree')).toBeNull()
      expect(view.queryByText('No items')).toBeNull()
      await userEvent.click(view.getByTestId('tree__state__retry'))
      const retry = view.emitted('retry') as [MouseEvent][]
      expect(retry).toHaveLength(1)
      expect(retry[0]?.[0]).toBeInstanceOf(MouseEvent)
    })

    it('keeps the nodes and shows the failed state after the tree, outside it', () => {
      const view = mount({ error: 'Could not load more objects.' })
      const tree = view.getByRole('tree')
      const state = view.getByTestId('tree__state')
      expect(view.getAllByRole('treeitem')).toHaveLength(ITEMS.length)
      expect(tree.contains(state)).toBe(false)
      expect(tree.compareDocumentPosition(state) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    })

    it('shows the no-match text instead of the empty state while noMatch is set', async () => {
      const view = mount(
        { items: [], noMatch: 'No objects match “logo”.' },
        { slots: { empty: () => h('p', 'Nothing here') } }
      )
      expect(await view.findByText('No objects match “logo”.')).toBeTruthy()
      expect(view.getByTestId('tree__state').getAttribute('data-type')).toBe('no-match')
      expect(view.queryByText('Nothing here')).toBeNull()
      expect(view.queryByText('No items')).toBeNull()
    })

    it('renders Load more after the tree and emits load-more with the click', async () => {
      const view = mount({ moreRows: true })
      const tree = view.getByRole('tree')
      const button = view.getByTestId('tree__state__load-more')
      expect(tree.contains(button)).toBe(false)
      expect(tree.hasAttribute('aria-busy')).toBe(false)
      await userEvent.click(button)
      const loadMore = view.emitted('load-more') as [MouseEvent][]
      expect(loadMore).toHaveLength(1)
      expect(loadMore[0]?.[0]).toBeInstanceOf(MouseEvent)
    })

    it('marks the tree busy and does not emit load-more while loadingMore', async () => {
      const view = mount({ moreRows: true, loadingMore: true })
      expect(view.getByRole('tree').getAttribute('aria-busy')).toBe('true')
      await userEvent.click(view.getByTestId('tree__state__load-more'))
      expect(view.emitted('load-more')).toBeUndefined()
    })

    it('speaks through the shared announcer and writes no live region of its own', async () => {
      const view = mount({ loading: true })
      expect(spoken()).toBe('Loading')
      await view.rerender({ loading: false, items: [], noMatch: 'No objects match.' })
      await nextTick()
      expect(spoken()).toBe('No objects match.')
      expect(view.container.querySelector('[aria-live]')).toBeNull()
    })

    it('has no axe violations in the failed, no-match and load-more renders', async () => {
      const failed = mount({ items: [], error: 'Could not load the objects.' })
      await expectNoA11yViolations(failed.container)
      failed.unmount()
      const noMatch = mount({ items: [], noMatch: 'No objects match.' })
      await expectNoA11yViolations(noMatch.container)
      noMatch.unmount()
      const more = mount({ moreRows: true, error: '' })
      await expectNoA11yViolations(more.container)
    })
  })

  it('has no axe violations in the default, nested, selectable, loading and empty renders', async () => {
    const plain = mount()
    await expectNoA11yViolations(plain.container)
    plain.unmount()
    const nested = mount({ selectable: true, selectedKey: LOGO.id, openKeys: ['assets', IMG.id] })
    await expectNoA11yViolations(nested.container)
    nested.unmount()
    const loading = mount({ loading: true })
    await expectNoA11yViolations(loading.container)
    loading.unmount()
    const empty = mount({ items: [] })
    await expectNoA11yViolations(empty.container)
  })

  describe('lazy children, rename, double-click and multi-select', () => {
    it('treats a lazy node as a parent and renders a loading row while it loads', async () => {
      const lazy: TreeItem = { id: 'logs', label: 'logs', lazy: true, loading: true }
      const view = mount({ items: [lazy, CONFIG], openKeys: ['logs'] })
      const logs = node(view.container, 'logs')
      expect(logs.getAttribute('aria-expanded')).toBe('true')
      const group = ownedGroup(logs)!
      expect(group.getAttribute('role')).toBe('group')
      expect(group.getAttribute('aria-busy')).toBe('true')
      expect(view.getByTestId('tree__loading')).toBeTruthy()
      expect(view.getByTestId('tree__loading').textContent?.trim()).toBe('Loading')
      expect(view.getByTestId('tree__loading').querySelector('[role="status"]')).toBeNull()
      expect(announced()).toBe('Loading')
      await expectNoA11yViolations(view.container)
      await view.rerender({
        items: [
          { ...lazy, loading: false, children: [{ id: 'logs/a.log', label: 'a.log' }] },
          CONFIG
        ]
      })
      expect(view.queryByTestId('tree__loading')).toBeNull()
      expect(node(view.container, 'logs/a.log')).toBeTruthy()
    })

    it('steps over the hidden children of an open node that is loading again', async () => {
      const items = [{ ...ASSETS, lazy: true, loading: true }, SRC]
      const view = mount({ items, openKeys: ['assets'], selectable: 'multiple' })
      node(view.container, 'assets').focus()
      await userEvent.keyboard('{ArrowRight}')
      expect(document.activeElement).toBe(node(view.container, 'assets'))
      await userEvent.keyboard('{ArrowDown}')
      expect(document.activeElement).toBe(node(view.container, 'src'))
      await userEvent.keyboard('{ArrowUp}')
      expect(document.activeElement).toBe(node(view.container, 'assets'))
      await userEvent.keyboard('{Control>}a{/Control}')
      expect(view.emitted<unknown[]>()['update:selectedKeys']?.at(-1)).toEqual([['assets', 'src']])
    })

    it('emits update:openKeys when a collapsed lazy node is expanded with ArrowRight', async () => {
      const lazy: TreeItem = { id: 'logs', label: 'logs', lazy: true }
      const onExpanded = vi.fn()
      const view = mount({ items: [lazy], 'onUpdate:openKeys': onExpanded })
      node(view.container, 'logs').focus()
      await userEvent.keyboard('{ArrowRight}')
      expect(onExpanded).toHaveBeenCalledWith(['logs'])
    })

    it('renames in place with F2: Enter submits a trimmed label, Escape cancels', async () => {
      const onRename = vi.fn()
      const view = mount({ editable: true, onRename })
      node(view.container, 'azion.config.js').focus()
      await userEvent.keyboard('{F2}')
      const field = view.getByRole('textbox', { name: 'Rename azion.config.js' })
      expect(document.activeElement).toBe(field)
      expect(view.getByTestId('tree__rename')).toBe(field)
      await userEvent.clear(field)
      await userEvent.type(field, '  app.config.js  {Enter}')
      expect(onRename).toHaveBeenCalledTimes(1)
      const [event, payload] = onRename.mock.calls[0]
      expect(event).toBeInstanceOf(KeyboardEvent)
      expect(payload).toEqual({ item: CONFIG, label: 'app.config.js' })
      expect(view.queryByRole('textbox')).toBeNull()
      await nextTick()
      expect(document.activeElement).toBe(node(view.container, 'azion.config.js'))

      await userEvent.keyboard('{F2}')
      await userEvent.type(view.getByRole('textbox'), 'other{Escape}')
      expect(onRename).toHaveBeenCalledTimes(1)
      expect(view.queryByRole('textbox')).toBeNull()
    })

    it('keeps the rename open on Enter and Escape while an IME is composing', async () => {
      const onRename = vi.fn()
      const view = mount({ editable: true, onRename })
      node(view.container, 'azion.config.js').focus()
      await userEvent.keyboard('{F2}')
      const field = view.getByRole('textbox')
      await fireEvent.keyDown(field, { key: 'Enter', isComposing: true })
      await fireEvent.keyDown(field, { key: 'Escape', isComposing: true })
      await fireEvent.keyDown(field, { key: 'Enter', keyCode: 229 })
      expect(onRename).not.toHaveBeenCalled()
      expect(view.getByRole('textbox')).toBe(field)
    })

    it('submits a rename on blur, ignores an unchanged label, and needs editable', async () => {
      const onRename = vi.fn()
      const view = render(
        defineComponent({
          setup() {
            const tree = ref<{ startRename: (id: string) => void } | null>(null)
            return () => [
              h(Tree, { ref: tree, items: ITEMS, editable: true, ariaLabel: 'Files', onRename }),
              h('button', { type: 'button', onClick: () => tree.value?.startRename('src') }, 'Go')
            ]
          }
        })
      )
      await userEvent.click(view.getByRole('button', { name: 'Go' }))
      const field = view.getByRole('textbox', { name: 'Rename src' })
      await userEvent.type(field, '2')
      await userEvent.click(view.getByRole('button', { name: 'Go' }))
      expect(onRename).toHaveBeenCalledWith(expect.any(FocusEvent), { item: SRC, label: 'src2' })
      await userEvent.keyboard('{Enter}')
      expect(onRename).toHaveBeenCalledTimes(1)

      const plain = mount({ onRename })
      node(plain.container, 'src').focus()
      await userEvent.keyboard('{F2}')
      expect(plain.queryByRole('textbox')).toBeNull()
    })

    it('emits item-double-click on a row, but not on a disabled node or the chevron', async () => {
      const onDoubleClick = vi.fn()
      const view = mount({ 'onItem-double-click': onDoubleClick })
      await userEvent.dblClick(rowOf(view.container, 'azion.config.js'))
      expect(onDoubleClick).toHaveBeenCalledWith(expect.any(MouseEvent), CONFIG)
      await userEvent.dblClick(rowOf(view.container, 'locked.txt'))
      await userEvent.dblClick(view.getAllByTestId('tree__toggle')[0])
      expect(onDoubleClick).toHaveBeenCalledTimes(1)
    })

    const MultiHarness = defineComponent({
      setup() {
        const selectedKeys = ref<string[]>([])
        return () => [
          h(Tree, {
            ariaLabel: 'Bucket objects',
            items: ITEMS,
            selectable: 'multiple',
            openKeys: ['assets'],
            selectedKeys: selectedKeys.value,
            'onUpdate:selectedKeys': (value: string[]) => (selectedKeys.value = value)
          }),
          h('output', { 'data-testid': 'ids' }, selectedKeys.value.join(','))
        ]
      }
    })

    it('selects with click, Ctrl/Cmd+click, Shift+click, Space, Shift+Arrow and Ctrl+A', async () => {
      const user = userEvent.setup()
      const view = render(MultiHarness)
      const ids = () => view.getByTestId('ids').textContent
      expect(view.getByRole('tree').getAttribute('aria-multiselectable')).toBe('true')

      await user.click(rowOf(view.container, 'assets/img'))
      expect(ids()).toBe('assets/img')
      await user.keyboard('{Control>}')
      await user.click(rowOf(view.container, 'src'))
      await user.keyboard('{/Control}')
      expect(ids()).toBe('assets/img,src')
      expect(node(view.container, 'src').getAttribute('aria-selected')).toBe('true')

      await user.click(rowOf(view.container, 'assets'))
      await user.keyboard('{Shift>}')
      await user.click(rowOf(view.container, 'src'))
      await user.keyboard('{/Shift}')
      expect(ids()).toBe('assets,assets/img,assets/hero.webp,src')

      await user.keyboard(' ')
      expect(ids()).toBe('assets,assets/img,assets/hero.webp')
      await user.keyboard('{Shift>}{ArrowDown}{ArrowDown}{/Shift}')
      expect(ids()).toBe('assets,assets/img,assets/hero.webp,azion.config.js')

      await user.keyboard('{Control>}a{/Control}')
      expect(ids()).toBe('assets,assets/img,assets/hero.webp,src,azion.config.js')
      await expectNoA11yViolations(view.container)
    })

    it('does not select the label text on a Shift+click or Ctrl+click range', async () => {
      const view = render(MultiSelect)
      const row = (id: string) =>
        view.container.querySelector<HTMLElement>(
          `[data-item-id="${id}"] [data-slot="tree-row"], [data-item-id="${id}"][data-slot="tree-row"]`
        )!
      window.getSelection()?.removeAllRanges()
      await browserUser.click(row('assets/hero.webp'))
      await browserUser.click(row('reports/2026-10.csv'), { modifiers: ['Shift'] })
      expect(String(window.getSelection())).toBe('')
      await browserUser.click(row('index.html'), { modifiers: ['ControlOrMeta'] })
      expect(String(window.getSelection())).toBe('')
      expect(
        view.container.querySelectorAll('[role="treeitem"][aria-selected="true"]')
      ).toHaveLength(6)
    })

    it('draws the focus indicator inside the row, so it never covers a neighbour', async () => {
      const view = render(MultiSelect)
      const first = view.container.querySelector<HTMLElement>(
        '[data-item-id="assets/hero.webp"][data-slot="tree-row"]'
      )!
      const second = view.container.querySelector<HTMLElement>(
        '[data-item-id="assets/logo.svg"][data-slot="tree-row"]'
      )!
      await browserUser.click(second)
      await browserUser.keyboard('{ArrowUp}')
      const ring = getComputedStyle(first, '::after')
      expect(ring.opacity).toBe('1')
      expect(ring.borderTopWidth).toBe('1px')
      expect(getComputedStyle(first).boxShadow).toBe('none')
      const gap = second.getBoundingClientRect().top - first.getBoundingClientRect().bottom
      const inset = parseFloat(getComputedStyle(first).borderBottomWidth)
      expect(gap + 2 * inset).toBeGreaterThanOrEqual(2)
    })

    it('handles multi-select over 1k visible nodes', async () => {
      const big: TreeItem[] = Array.from({ length: 1200 }, (_, i) => ({
        id: `n${i}`,
        label: `file-${i}.txt`
      }))
      const user = userEvent.setup()
      const onIds = vi.fn()
      const view = mount({ items: big, selectable: 'multiple', 'onUpdate:selectedKeys': onIds })
      await user.click(rowOf(view.container, 'n0'))
      view.container.querySelector('[data-chunk="11"]')!.scrollIntoView()
      await vi.waitFor(() => node(view.container, 'n1199'))
      await user.keyboard('{Shift>}')
      await user.click(rowOf(view.container, 'n1199'))
      await user.keyboard('{/Shift}')
      expect(onIds.mock.calls.at(-1)?.[0]).toHaveLength(1200)
    })
  })

  describe('large trees', () => {
    const FOLDERS: TreeItem[] = Array.from({ length: 20 }, (_, f) => ({
      id: `f${f}`,
      label: `folder-${f}`,
      icon: 'az az-folder',
      children: Array.from({ length: 49 }, (_, c) => ({
        id: `f${f}/c${c}`,
        label: `file-${c}.txt`,
        description: `${c} KB`
      }))
    }))
    const OPEN = FOLDERS.map((folder) => folder.id)
    const treeitems = (container: Element) =>
      Array.from(container.querySelectorAll<HTMLElement>('[role="treeitem"]'))

    it('renders the rows near the viewport of 1,000 expanded nodes and holds the rest in sized placeholders', () => {
      const view = mount({ items: FOLDERS, openKeys: OPEN })
      const rows = treeitems(view.container)
      expect(rows).toHaveLength(100)
      expect(view.container.querySelectorAll('[role="group"]')).toHaveLength(0)
      const placeholders = view.container.querySelectorAll('[data-chunk]')
      expect(placeholders).toHaveLength(9)
      expect(placeholders[0]!.getAttribute('aria-hidden')).toBe('true')
    })

    it('keeps the level, position and set size of every rendered node, so the full tree is announced', () => {
      const view = mount({ items: FOLDERS, openKeys: OPEN })
      const first = node(view.container, 'f0')
      expect([first.getAttribute('aria-level'), first.getAttribute('aria-setsize')]).toEqual([
        '1',
        '20'
      ])
      const child = node(view.container, 'f1/c3')
      expect([
        child.getAttribute('aria-level'),
        child.getAttribute('aria-posinset'),
        child.getAttribute('aria-setsize')
      ]).toEqual(['2', '4', '49'])
    })

    it('mounts the next rows when End or ArrowDown leaves the rendered ones', async () => {
      const user = userEvent.setup()
      const view = mount({ items: FOLDERS, openKeys: OPEN })
      node(view.container, 'f0').focus()
      await user.keyboard('{End}')
      await vi.waitFor(() =>
        expect(document.activeElement?.getAttribute('data-item-id')).toBe('f19/c48')
      )
      node(view.container, 'f1/c48').focus()
      await user.keyboard('{ArrowDown}')
      await vi.waitFor(() =>
        expect(document.activeElement?.getAttribute('data-item-id')).toBe('f2')
      )
      expect(tabStops(view.container)).toEqual(['f2'])
    })

    it('renders the selected node deep in the tree, so it holds the one tab stop', () => {
      const view = mount({
        items: FOLDERS,
        openKeys: OPEN,
        selectable: true,
        selectedKey: 'f15/c10'
      })
      expect(tabStops(view.container)).toEqual(['f15/c10'])
      expect(node(view.container, 'f15/c10').getAttribute('aria-selected')).toBe('true')
    })

    it('collapses and expands from the keyboard, and keeps focus on the parent', async () => {
      const user = userEvent.setup()
      const onOpen = vi.fn()
      const view = mount({ items: FOLDERS, openKeys: OPEN, 'onUpdate:openKeys': onOpen })
      node(view.container, 'f0').focus()
      await user.keyboard('{ArrowLeft}')
      expect(onOpen.mock.calls.at(-1)?.[0]).not.toContain('f0')
      await view.rerender({ openKeys: onOpen.mock.calls.at(-1)?.[0] })
      expect(node(view.container, 'f0').getAttribute('aria-expanded')).toBe('false')
      expect(document.activeElement).toBe(node(view.container, 'f0'))
    })

    it('has no axe violations, as a tree and as a treegrid with row actions', async () => {
      const view = mount({ items: FOLDERS, openKeys: OPEN, selectable: 'multiple' })
      await expectNoA11yViolations(view.container)
      view.unmount()
      const grid = mount(
        { items: FOLDERS, openKeys: OPEN },
        { slots: { actions: '<button type="button">Rename</button>' } }
      )
      expect(grid.container.querySelectorAll('[role="row"]')).toHaveLength(100)
      await expectNoA11yViolations(grid.container)
    })

    it('stays nested when it holds 300 nodes or fewer', () => {
      const small = FOLDERS.slice(0, 6)
      const view = mount({ items: small, openKeys: small.map((folder) => folder.id) })
      expect(treeitems(view.container)).toHaveLength(300)
      expect(view.container.querySelectorAll('[role="group"]')).toHaveLength(6)
      expect(view.container.querySelectorAll('[data-chunk]')).toHaveLength(0)
    })
  })

  describe('feature examples', () => {
    it('replaces the tree with the no-match text in the NoMatch example', async () => {
      const view = render(NoMatchExample)
      expect(await view.findByText('No folders match “logs”.')).toBeTruthy()
      expect(view.getByTestId('tree__state').getAttribute('data-type')).toBe('no-match')
      expect(view.queryByRole('tree')).toBeNull()
      await expectNoA11yViolations(view.container)
      await userEvent.clear(view.getByRole('textbox', { name: 'Filter folders' }))
      expect(await view.findByRole('tree')).toBeTruthy()
    })

    it('loads the next page through a failed one in the LoadMore example', async () => {
      const view = render(LoadMoreExample)
      await userEvent.click(view.getByTestId('tree__state__load-more'))
      await vi.waitFor(
        () => expect(view.getByTestId('tree__state').getAttribute('data-type')).toBe('error'),
        { timeout: 3000 }
      )
      await vi.waitFor(() =>
        expect(view.getByTestId('tree__state').textContent).toContain(
          'Could not load more folders.'
        )
      )
      await expectNoA11yViolations(view.container)
      await userEvent.click(view.getByRole('button', { name: /Try again/ }))
      await vi.waitFor(() => expect(rowOf(view.container, 'styles')).toBeTruthy(), {
        timeout: 3000
      })
      expect(view.queryByTestId('tree__state__load-more')).toBeNull()
    })

    it('renders Skeleton rows and aria-busy in the Loading example', () => {
      const view = render(LoadingExample)
      expect(view.getByTestId('tree').getAttribute('aria-busy')).toBe('true')
      expect(view.queryByRole('tree')).toBeNull()
    })

    it('renders the empty title and description in the Empty example', async () => {
      const view = render(EmptyExample)
      const state = view.getByTestId('tree__state')
      expect(state.getAttribute('data-type')).toBe('empty')
      await vi.waitFor(() => expect(state.textContent).toContain('No objects yet'))
      expect(state.textContent).toContain('Objects added to this bucket appear here.')
      await expectNoA11yViolations(view.container)
    })

    it('renders the failed state with Try again in the Error example', async () => {
      const view = render(ErrorExample)
      const state = view.getByTestId('tree__state')
      expect(state.getAttribute('data-type')).toBe('error')
      await vi.waitFor(() =>
        expect(state.textContent).toContain('The storage service did not answer.')
      )
      await expectNoA11yViolations(view.container)
      await userEvent.click(view.getByRole('button', { name: /Try again/ }))
      expect(view.getByTestId('tree').getAttribute('aria-busy')).toBe('true')
    })

    it('marks the activated node selected in the Selectable example', async () => {
      const view = render(SelectableExample)
      expect(node(view.container, 'assets/images/hero.webp').getAttribute('aria-selected')).toBe(
        'true'
      )
      await userEvent.click(rowOf(view.container, 'index.html'))
      await vi.waitFor(() => expect(view.container.textContent).toContain('Selected: index.html'))
      expect(node(view.container, 'index.html').getAttribute('aria-selected')).toBe('true')
    })

    it('opens the row menu from the ellipsis in the CustomItem example and reports the picked action', async () => {
      const view = render(CustomItemExample)
      await userEvent.click(view.getByRole('button', { name: 'More actions for styles.css' }))
      const download = await vi.waitFor(() => {
        const item = Array.from(
          document.body.querySelectorAll<HTMLElement>('[role="menuitem"]')
        ).find((el) => el.textContent?.includes('Download'))
        if (!item) throw new Error('menu not open')
        return item
      })
      await userEvent.click(download)
      expect(view.container.textContent).toContain('Last action: Downloaded styles.css')
    })

    it('renames through the Rename example: the pencil and F2 open the field, Enter applies the label, Escape cancels', async () => {
      const view = render(RenameExample)
      await userEvent.click(view.getByRole('button', { name: 'Rename package.json' }))
      const field = view.getByRole('textbox', { name: 'Rename package.json' })
      expect(document.activeElement).toBe(field)
      await userEvent.clear(field)
      await userEvent.type(field, 'manifest.json{Enter}')
      expect(view.queryByRole('textbox')).toBeNull()
      expect(rowOf(view.container, 'package.json').textContent).toContain('manifest.json')
      expect(view.getByRole('button', { name: 'Rename manifest.json' })).toBeTruthy()

      rowOf(view.container, 'README.md').focus()
      await userEvent.keyboard('{F2}')
      await userEvent.type(view.getByRole('textbox', { name: 'Rename README.md' }), 'x{Escape}')
      expect(view.queryByRole('textbox')).toBeNull()
      expect(rowOf(view.container, 'README.md').textContent).toContain('README.md')
      expect(rowOf(view.container, 'README.md').textContent).not.toContain('README.mdx')
    })

    it('emits rename with the item and the new label from a row-action pencil', async () => {
      const onRename = vi.fn()
      const view = render(
        defineComponent({
          setup() {
            const treeEl = ref<{ startRename: (id: string) => void } | null>(null)
            return () =>
              h(
                Tree,
                { ref: treeEl, items: ITEMS, editable: true, ariaLabel: 'Files', onRename },
                {
                  actions: (scope: { item: TreeItem }) =>
                    h('button', {
                      type: 'button',
                      'aria-label': `Rename ${scope.item.label}`,
                      onClick: () => treeEl.value?.startRename(scope.item.id)
                    })
                }
              )
          }
        })
      )
      await userEvent.click(view.getByRole('button', { name: 'Rename azion.config.js' }))
      const field = view.getByRole('textbox', { name: 'Rename azion.config.js' })
      expect(document.activeElement).toBe(field)
      await userEvent.clear(field)
      await userEvent.type(field, 'app.config.js{Enter}')
      expect(onRename).toHaveBeenCalledTimes(1)
      expect(onRename.mock.calls[0][0]).toBeInstanceOf(KeyboardEvent)
      expect(onRename.mock.calls[0][1]).toEqual({ item: CONFIG, label: 'app.config.js' })

      await userEvent.click(view.getByRole('button', { name: 'Rename azion.config.js' }))
      await userEvent.type(view.getByRole('textbox'), 'x{Escape}')
      expect(onRename).toHaveBeenCalledTimes(1)
      expect(view.queryByRole('textbox')).toBeNull()
    })

    it.each([
      ['LazyChildren', LazyChildren],
      ['Rename', RenameExample],
      ['MultiSelect', MultiSelect]
    ])('renders the %s example without axe violations', async (_, example) => {
      const view = render(example)
      expect(view.queryByRole('tree') ?? view.getByRole('treegrid')).toBeTruthy()
      await expectNoA11yViolations(view.container)
    })
  })

  describe('size', () => {
    it('defaults to medium and mirrors the size on data-size', () => {
      const view = mount()
      expect(view.getByTestId('tree').dataset['size']).toBe('medium')
    })

    it.each([
      ['small', 24],
      ['medium', 32],
      ['large', 40]
    ] as const)('renders %s rows %ipx tall', (size, height) => {
      const view = render(SizesExample)
      const tree = view.getByRole('tree', { name: `Bucket objects, ${size}` })
      const root = tree.closest<HTMLElement>('[data-testid="tree"]')!
      expect(root.dataset['size']).toBe(size)
      const rows = Array.from(tree.querySelectorAll<HTMLElement>('[data-slot="tree-row"]'))
      expect(rows.length).toBeGreaterThan(0)
      for (const row of rows) expect(row.getBoundingClientRect().height).toBe(height)
    })

    it('steps the indentation so each guide sits under its parent chevron', () => {
      const view = render(SizesExample)
      for (const size of ['small', 'medium', 'large']) {
        const tree = view.getByRole('tree', { name: `Bucket objects, ${size}` })
        const chevron = tree.querySelector<HTMLElement>('[data-slot="tree-toggle"]')!
        const group = tree.querySelector<HTMLElement>('[role="group"]')!
        const box = chevron.getBoundingClientRect()
        const guide = group.getBoundingClientRect().left
        expect(Math.abs(guide + 0.5 - (box.left + box.width / 2))).toBeLessThanOrEqual(1)
      }
    })

    it('has no a11y violations at any size', async () => {
      const view = render(SizesExample)
      await expectNoA11yViolations(view.container)
    })
  })

  it('opens a folder from a row click only when the tree has no selection', async () => {
    const plain = mount()
    await userEvent.click(rowOf(plain.container, 'assets'))
    expect(node(plain.container, 'assets').getAttribute('aria-expanded')).toBe('true')
    expect(plain.emitted('item-click')).toHaveLength(1)
    await userEvent.click(rowOf(plain.container, 'assets'))
    expect(node(plain.container, 'assets').getAttribute('aria-expanded')).toBe('false')
    plain.unmount()

    const picking = mount({ selectable: true })
    await userEvent.click(rowOf(picking.container, 'assets'))
    expect(node(picking.container, 'assets').getAttribute('aria-expanded')).toBe('false')
  })
})

describeTreePattern(PatternTreeDefault)
