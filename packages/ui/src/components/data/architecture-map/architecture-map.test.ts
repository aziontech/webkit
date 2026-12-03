import '../../../test/reflow.css'

import { userEvent } from '@testing-library/user-event'
import { fireEvent, render } from '@testing-library/vue'
import { describe, expect, it, vi } from 'vitest'

import AttackPathExample from '../../../../examples/architecture-map/attack-path.vue'
import DefaultExample from '../../../../examples/architecture-map/default.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import ArchitectureMap from './architecture-map.vue'
import { buildMapTree } from './lib/map-tree'
import type { ArchitectureMapEdge, ArchitectureMapGroup, ArchitectureMapNode } from './types'

const groups: ArchitectureMapGroup[] = [
  { id: 'azion', title: 'Azion', type: 'azion' },
  { id: 'cloud', title: 'Cloud', type: 'cloud' }
]
const nodes: ArchitectureMapNode[] = [
  { id: 'users', title: 'Customers', type: 'user' },
  { id: 'attackers', title: 'Attackers', type: 'attacker' },
  { id: 'waf', title: 'WAF', group: 'azion' },
  { id: 'app', title: 'Store', group: 'cloud', count: 3 },
  { id: 'test', title: 'Test server', group: 'cloud', status: 'Critical', severity: 'danger' }
]
const edges: ArchitectureMapEdge[] = [
  { from: 'users', to: 'waf' },
  { from: 'waf', to: 'app' },
  { from: 'attackers', to: 'test', severity: 'danger' }
]

const mount = (props: Record<string, unknown> = {}) =>
  render(ArchitectureMap, { props: { nodes, groups, edges, ...props } })

const node = (view: ReturnType<typeof mount>, name: string): HTMLElement =>
  view.getByRole('button', { name: new RegExp(`^${name}`) })

const faded = (view: ReturnType<typeof mount>, name: string): boolean =>
  Boolean(node(view, name).closest('[data-map-id]')?.hasAttribute('data-faded'))

describe('ArchitectureMap', () => {
  describe('layout', () => {
    it('orders the columns by the connections between groups', () => {
      const tree = buildMapTree(nodes, groups, edges, () => true)
      const ids = tree.columns.map((column) =>
        column.filter((item) => item.kind !== 'lane').map((item) => item.id)
      )
      expect(ids).toEqual([['users', 'attackers'], ['azion'], ['cloud']])
    })

    it('gives a connection that skips a column its own lane through it', () => {
      const tree = buildMapTree(nodes, groups, edges, () => true)
      expect(tree.columns[1].map((item) => item.kind)).toEqual(['group', 'lane'])
      expect(tree.edges.find((edge) => edge.from === 'users')?.lanes).toEqual([])
      expect(tree.edges.find((edge) => edge.from === 'attackers')?.lanes).toHaveLength(1)
    })

    it('moves the connections of a closed group to the group and keeps the worst severity', () => {
      const tree = buildMapTree(
        nodes,
        groups,
        [...edges, { from: 'attackers', to: 'app' }],
        (id) => id !== 'cloud'
      )
      const merged = tree.edges.filter((edge) => edge.from === 'attackers')
      expect(merged).toHaveLength(1)
      expect(merged[0]).toMatchObject({ to: 'cloud', severity: 'danger' })
    })

    it('keeps the column order when a connection closes a loop', () => {
      const tree = buildMapTree(nodes, groups, [...edges, { from: 'app', to: 'waf' }], () => true)
      const ids = tree.columns.map((column) =>
        column.filter((item) => item.kind !== 'lane').map((item) => item.id)
      )
      expect(ids).toEqual([['users', 'attackers'], ['azion'], ['cloud']])
    })

    it('draws every node when two groups name each other as parent', () => {
      const tree = buildMapTree(
        [{ id: 'x', title: 'X', group: 'a' }],
        [
          { id: 'a', title: 'A', group: 'b' },
          { id: 'b', title: 'B', group: 'a' }
        ],
        [],
        () => true
      )
      const ids = JSON.stringify(tree.columns)
      expect(ids).toContain('"id":"x"')
    })

    it('ignores connections to unknown ids and survives a loop', () => {
      const tree = buildMapTree(
        nodes,
        groups,
        [...edges, { from: 'app', to: 'users' }, { from: 'app', to: 'nowhere' }],
        () => true
      )
      expect(tree.edges).toHaveLength(4)
      expect(tree.columns.flat().filter((item) => item.kind !== 'lane')).toHaveLength(4)
    })
  })

  it('renders the default example', () => {
    const view = render(DefaultExample)
    expect(view.getByTestId('architecture-map')).toBeTruthy()
    expect(view.getAllByTestId('architecture-map__node').length).toBeGreaterThan(10)
  })

  it('lets a consumer data-testid win', () => {
    expect(mount({ 'data-testid': 'estate' }).getByTestId('estate')).toBeTruthy()
  })

  it('names what each node connects to', () => {
    expect(node(mount(), 'Customers').textContent).toContain('Connects to WAF')
  })

  it('selects a node, fades what is off its path, and clears on a second press', async () => {
    const view = mount()
    await fireEvent.click(node(view, 'Store'))
    expect(view.emitted('update:selectedKey')).toEqual([['app']])
    expect(node(view, 'Store').getAttribute('aria-pressed')).toBe('true')
    expect(faded(view, 'Customers')).toBe(false)
    expect(faded(view, 'Attackers')).toBe(true)
    await fireEvent.click(node(view, 'Store'))
    expect(view.emitted('update:selectedKey')[1]).toEqual([null])
    expect(faded(view, 'Attackers')).toBe(false)
  })

  it('selects a node from the keyboard', async () => {
    const view = mount()
    node(view, 'WAF').focus()
    await userEvent.keyboard('{Enter}')
    expect(view.emitted('update:selectedKey')).toEqual([['waf']])
  })

  it('lights the highlighted path', () => {
    const view = render(AttackPathExample)
    const faded = view
      .getAllByTestId('architecture-map__node')
      .filter((el) => el.hasAttribute('data-faded'))
    expect(faded.map((el) => el.getAttribute('data-map-id'))).toEqual([
      'users',
      'waf',
      'functions',
      'store'
    ])
  })

  it('keeps a highlighted path lit inside a closed group', async () => {
    const view = render(AttackPathExample)
    await fireEvent.click(view.getByRole('button', { name: 'Hide Amazon Web Services' }))
    const group = view
      .getAllByTestId('architecture-map__group')
      .find((el) => el.getAttribute('data-map-id') === 'aws')
    expect(group?.querySelector('[data-faded]')).toBeNull()
  })

  it('names the connection label and its risk', () => {
    const view = mount({ edges: [...edges, { from: 'waf', to: 'test', label: 'HTTPS' }] })
    expect(node(view, 'Attackers').textContent).toContain('Connects to Test server, at risk')
    expect(node(view, 'WAF').textContent).toContain('Store, Test server over HTTPS')
  })

  it('ignores a selected key that is no longer on the map', () => {
    const view = mount({ selectedKey: 'gone' })
    expect(view.container.querySelector('[data-faded]')).toBeNull()
  })

  it('closes a group to one card with its total and worst status', async () => {
    const view = mount()
    const button = view.getByRole('button', { name: 'Hide Cloud' })
    expect(button.getAttribute('aria-expanded')).toBe('true')
    await fireEvent.click(button)
    expect(view.emitted('update:openKeys')).toEqual([[['azion']]])
    expect(view.queryByRole('button', { name: /^Store/ })).toBeNull()
    expect(view.getByText('4 resources').parentElement?.textContent).toContain('Critical')
  })

  it.each(['ltr', 'rtl'])('joins the nodes it connects, column after column (%s)', async (dir) => {
    const box = document.createElement('div')
    box.dir = dir
    box.style.width = '1400px'
    document.body.append(box)
    const view = render(ArchitectureMap, { props: { nodes, groups, edges }, container: box })
    await vi.waitFor(() => expect(box.querySelectorAll('svg path[d]')).toHaveLength(3))
    const card = (name: string): DOMRect =>
      (node(view, name).closest('[data-map-id]') ?? node(view, name)).getBoundingClientRect()
    const start = card('Customers')
    const end = card('WAF')
    expect(start.left < end.left).toBe(dir === 'ltr')
    const line = box.querySelector<SVGPathElement>('svg path[d]')
    const from = line?.getPointAtLength(0).matrixTransform(line.getScreenCTM() ?? undefined)
    expect(Math.abs((from?.x ?? 0) - (dir === 'ltr' ? start.right : start.left))).toBeLessThan(1)
    expect(Math.abs((from?.y ?? 0) - (start.top + start.bottom) / 2)).toBeLessThan(1)
    view.unmount()
    box.remove()
  })

  it('draws the graph in a narrow box when the layout is graph, and switches back to the list', async () => {
    const box = document.createElement('div')
    box.style.width = '390px'
    document.body.append(box)
    const view = render(ArchitectureMap, { props: { nodes, groups, edges }, container: box })
    const map = view.getByTestId('architecture-map')
    await vi.waitFor(() => expect(map.querySelector('[data-ready]')).toBeTruthy())
    expect(box.querySelectorAll('svg path[d]')).toHaveLength(0)
    await userEvent.click(await view.findByRole('radio', { name: 'Graph' }))
    expect(view.emitted('update:layout')).toEqual([['graph']])
    expect(map.getAttribute('data-layout')).toBe('graph')
    await vi.waitFor(() => expect(box.querySelectorAll('svg path[d]')).toHaveLength(3))
    expect(view.getByRole('button', { name: 'Fit the map' })).toBeTruthy()
    await userEvent.click(view.getByRole('radio', { name: 'List' }))
    await vi.waitFor(() => expect(box.querySelectorAll('svg path[d]')).toHaveLength(0))
    view.unmount()
    box.remove()
  })

  it('draws Azion products on a tile, numbers a step and dashes a third-party call', async () => {
    const box = document.createElement('div')
    box.style.width = '1400px'
    document.body.append(box)
    const view = render(ArchitectureMap, {
      props: {
        nodes: nodes.map((entry) => (entry.id === 'waf' ? { ...entry, icon: 'az az-waf' } : entry)),
        groups,
        edges: [
          { from: 'users', to: 'waf', step: 1 },
          { from: 'waf', to: 'app', dashed: true },
          { from: 'attackers', to: 'test' }
        ]
      },
      container: box
    })
    expect(node(view, 'WAF').querySelector('[data-slot=architecture-map-azion-tile]')).toBeTruthy()
    expect(node(view, 'Store').querySelector('[data-slot=architecture-map-azion-tile]')).toBeNull()
    expect(node(view, 'Customers').textContent).toContain('WAF (step 1)')
    await vi.waitFor(() =>
      expect(view.getByTestId('architecture-map__label').textContent).toBe('1')
    )
    const dashed = [...box.querySelectorAll('svg path[d]')].filter((path) =>
      path.hasAttribute('stroke-dasharray')
    )
    expect(dashed).toHaveLength(1)
    view.unmount()
    box.remove()
  })

  it('renders the actions slot on nodes and group headers, and toggles a group with a chevron', async () => {
    const view = render(ArchitectureMap, {
      props: { nodes, groups, edges },
      slots: {
        actions:
          '<template #actions="{ item }"><button type="button">Add below {{ item.title }}</button></template>'
      }
    })
    expect(view.getByRole('button', { name: 'Add below Store' })).toBeTruthy()
    expect(view.getByRole('button', { name: 'Add below Cloud' })).toBeTruthy()
    const toggle = view.getByRole('button', { name: 'Hide Cloud' })
    expect(toggle.querySelector('.az-chevron-down')).toBeTruthy()
  })

  it('hides every control on a figure', () => {
    const view = mount({ showControls: false })
    expect(view.queryByTestId('architecture-map__controls')).toBeNull()
    expect(view.queryByRole('button', { name: 'Hide Cloud' })).toBeNull()
  })

  it('shows the loading, empty and failed states', async () => {
    expect(mount({ loading: true }).getByRole('status').textContent).toBe('Loading the map')
    const empty = mount({ nodes: [] })
    expect(await empty.findByText('Nothing on the map yet.')).toBeTruthy()
    const onRetry = vi.fn()
    const failed = mount({ error: 'The account is closed.', onRetry })
    expect(await failed.findByText('The account is closed.')).toBeTruthy()
    await fireEvent.click(await failed.findByRole('button', { name: 'Try again' }))
    expect(onRetry).toHaveBeenCalledOnce()
  })

  it('has no accessibility violations', async () => {
    await expectNoA11yViolations(mount().container)
  })
})
