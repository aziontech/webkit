import '../../../test/reflow.css'

import userEvent from '@testing-library/user-event'
import { fireEvent, render, waitFor, within } from '@testing-library/vue'
import { describe, expect, it, vi } from 'vitest'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'

import AttackPathExample from '../../../../examples/flow-diagram/attack-path.vue'
import Composed from '../../../../examples/flow-diagram/composed.vue'
import Default from '../../../../examples/flow-diagram/default.vue'
import EditArchitecture from '../../../../examples/flow-diagram/edit-architecture.vue'
import EmptyExample from '../../../../examples/flow-diagram/empty.vue'
import ErrorExample from '../../../../examples/flow-diagram/error.vue'
import HighlightExample from '../../../../examples/flow-diagram/highlight.vue'
import LoadingExample from '../../../../examples/flow-diagram/loading.vue'
import RequestPath from '../../../../examples/flow-diagram/request-path.vue'
import Topology from '../../../../examples/flow-diagram/topology.vue'
import { announced } from '../../../test/announcer'
import { expectNoA11yViolations } from '../../../test/axe'
import FlowDiagramRoot from './flow-diagram.vue'
import FlowDiagramBind from './flow-diagram-bind/flow-diagram-bind.vue'
import FlowDiagram, { FlowDiagramNode } from './index'
import { buildMapTree } from './lib/map-tree'
import { rankColumns } from './lib/rank'
import type { FlowDiagramEdgeData, FlowDiagramGroupData, FlowDiagramNodeData } from './types'

const groups: FlowDiagramGroupData[] = [
  { id: 'azion', title: 'Azion', type: 'azion' },
  { id: 'cloud', title: 'Cloud', type: 'cloud' }
]
const mapNodes: FlowDiagramNodeData[] = [
  { id: 'users', title: 'Customers', type: 'user' },
  { id: 'attackers', title: 'Attackers', type: 'attacker' },
  { id: 'waf', title: 'WAF', group: 'azion' },
  { id: 'app', title: 'Store', group: 'cloud', count: 3 },
  { id: 'test', title: 'Test server', group: 'cloud', status: 'Critical', severity: 'danger' }
]
const mapEdges: FlowDiagramEdgeData[] = [
  { from: 'users', to: 'waf' },
  { from: 'waf', to: 'app' },
  { from: 'attackers', to: 'test', severity: 'danger' }
]

const mountMap = (props: Record<string, unknown> = {}, container?: HTMLElement) =>
  render(FlowDiagramRoot, {
    props: { nodes: mapNodes, groups, edges: mapEdges, showControls: true, ...props },
    ...(container ? { container } : {})
  })

const card = (view: ReturnType<typeof mountMap>, name: string): HTMLElement =>
  view.getByRole('button', { name: new RegExp(`^${name}`) }).closest('[data-map-id]') as HTMLElement

const sized = (width: string, dir = 'ltr'): HTMLElement => {
  const box = document.createElement('div')
  box.dir = dir
  box.style.width = width
  document.body.append(box)
  return box
}

const cards = (container: Element) =>
  Array.from(container.querySelectorAll<HTMLElement>('[data-testid="flow-diagram__node"]'))

const paths = (container: Element) => container.querySelectorAll('svg path')

describe('FlowDiagram', () => {
  it('ranks nodes into columns from the edges', () => {
    const columns = rankColumns(
      [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }],
      [
        { from: 'a', to: 'b' },
        { from: 'a', to: 'c' },
        { from: 'b', to: 'd' },
        { from: 'c', to: 'd' }
      ]
    )
    expect(columns.map((column) => column.map((node) => node.id))).toEqual([
      ['a'],
      ['b', 'c'],
      ['d']
    ])
    expect(rankColumns([{ id: 'a' }, { id: 'b' }], []).length).toBe(2)
  })

  it('says a field link opens a new tab, and marks no same-tab title link as external', async () => {
    const { container } = render(FlowDiagramRoot, {
      props: {
        nodes: [
          {
            id: 'app',
            title: 'acme-store',
            href: '#application',
            fields: [{ label: 'Docs', value: 'example.com/docs', href: 'https://example.com/docs' }]
          }
        ],
        edges: []
      }
    })
    await waitFor(() => expect(cards(container).length).toBe(1))
    const title = container.querySelector('[data-testid="flow-diagram__link"]') as HTMLElement
    expect(title.hasAttribute('target')).toBe(false)
    expect(title.querySelector('.az-external-link')).toBeNull()
    const field = container.querySelector('a[target="_blank"]') as HTMLAnchorElement
    expect(field.getAttribute('rel')).toBe('noopener noreferrer')
    expect(field.textContent).toContain('example.com/docs')
    expect(field.textContent).toContain('(opens in a new tab)')
    expect(field.querySelector('.az-external-link')).not.toBeNull()
    await expectNoA11yViolations(container)
  })

  it('renders the rich default from data, with labelled edges', async () => {
    const { container, getByRole } = render(() =>
      h('div', { style: 'width: 1400px' }, [h(Default)])
    )
    expect(getByRole('group', { name: 'Request path of shop.example.com' })).toBeTruthy()
    await waitFor(() => expect(cards(container).length).toBe(5))
    const edge = cards(container).find((card) => card.dataset['nodeKey'] === 'edge') as HTMLElement
    expect(within(edge).getByText('Healthy')).toBeTruthy()
    expect(within(edge).getByText('38 ms')).toBeTruthy()
    expect(within(edge).getByText('San Francisco, US')).toBeTruthy()
    expect(edge.querySelector('[data-testid="flow-diagram__link"]')?.getAttribute('href')).toBe(
      '#application'
    )
    await waitFor(() => expect(paths(container).length).toBe(5))
    expect(container.querySelectorAll('[data-testid="flow-diagram__edge-label"]').length).toBe(5)
    expect(container.querySelector('path[data-severity="danger"]')).toBeTruthy()
    const router = cards(container).find((card) => card.dataset['nodeKey'] === 'function')
    expect(router?.querySelector('[data-testid="flow-diagram__targets"]')?.textContent).toContain(
      'api.example.com over 840 ms'
    )
    await expectNoA11yViolations(container)
  })

  it('never cuts the value of a field: a copyable one scrolls on one line, any other wraps', async () => {
    const long = 'service-01-with-a-very-long-generated-name.preview.eu-west.example.com'
    const { container } = render(FlowDiagramRoot, {
      props: {
        nodes: [
          {
            id: 'a',
            title: 'Service',
            eyebrow: 'Project',
            fields: [
              { label: 'Domain', value: long, copyable: true },
              { label: 'Site', value: long, copyable: true, href: `https://${long}` },
              { label: 'Host', value: long }
            ]
          }
        ],
        openKeys: ['a'],
        ariaLabel: 'Project'
      },
      attrs: { style: 'width: 300px' }
    })
    await waitFor(() => expect(cards(container).length).toBe(1))
    const details = within(
      container.querySelector('[data-testid="flow-diagram__node-details"]') as HTMLElement
    )
    const [domain, site, host] = details.getAllByText(long) as [
      HTMLElement,
      HTMLElement,
      HTMLElement
    ]
    const scroller = (el: HTMLElement | null): boolean =>
      Boolean(el) && (el!.scrollWidth > el!.clientWidth + 1 || scroller(el!.parentElement))
    const lines = (el: HTMLElement) => Math.round(el.getBoundingClientRect().height / 16)
    for (const line of [domain, site]) {
      expect(scroller(line)).toBe(true)
      expect(lines(line)).toBe(1)
    }
    expect(lines(host)).toBeGreaterThan(1)
    expect(host.scrollWidth).toBeLessThanOrEqual(host.clientWidth + 1)
    expect(getComputedStyle(host).textOverflow).toBe('clip')
    expect(details.getAllByRole('button', { name: /^Copy Project (Domain|Site)$/ })).toHaveLength(2)
    await expectNoA11yViolations(container)
  })

  it('opens details through openKeys', async () => {
    const user = userEvent.setup()
    const { container } = render(Default)
    await waitFor(() => expect(cards(container).length).toBe(5))
    const toggle = container.querySelector<HTMLElement>(
      '[data-testid="flow-diagram__node-toggle"]'
    ) as HTMLElement
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    await user.click(toggle)
    expect(toggle.getAttribute('aria-expanded')).toBe('true')
    const details = container.querySelector('[data-testid="flow-diagram__node-details"]')
    expect(details?.getAttribute('data-state')).toBe('open')
  })

  it('composes parts by hand and draws connectors between them', async () => {
    const { container } = render(() => h('div', { style: 'width: 1400px' }, [h(Composed)]))
    expect(FlowDiagram.Node).toBe(FlowDiagramNode)
    expect(container.querySelectorAll('[data-slot="flow-diagram-node"]').length).toBe(5)
    expect(container.querySelector('[data-slot="flow-diagram-title"]')?.textContent).toContain(
      'production'
    )
    await waitFor(() => expect(paths(container).length).toBe(5))
    await expectNoA11yViolations(container)
  })

  it('keeps a wide request path in a row of equal boxes', async () => {
    const { container } = render(() => h('div', { style: 'width: 960px' }, [h(RequestPath)]))
    await waitFor(() => expect(cards(container).length).toBe(3))
    const map = container.querySelector('[data-slot="flow-diagram-map"]') as HTMLElement
    await waitFor(() => expect(map.hasAttribute('data-row')).toBe(true))
    const widths = cards(container).map((card) => Math.round(card.getBoundingClientRect().width))
    expect(new Set(widths).size).toBe(1)
  })

  it('keeps the viewport a tab stop in server markup, before hydration can measure it', async () => {
    const html = await renderToString(createSSRApp({ render: () => h(Default) }))
    const doc = new DOMParser().parseFromString(html, 'text/html')
    const viewport = doc.querySelector('[data-testid="flow-diagram__viewport"]')
    expect(viewport?.getAttribute('tabindex')).toBe('0')
  })

  it('draws the port squares by default and hides them when showPorts is off', async () => {
    const shown = render(() => h('div', { style: 'width: 1400px' }, [h(Composed)]))
    const visiblePorts = (root: Element) =>
      Array.from(root.querySelectorAll<HTMLElement>('[data-slot="flow-diagram-port"]')).filter(
        (port) => getComputedStyle(port).display !== 'none'
      )
    await waitFor(() => expect(visiblePorts(shown.container).length).toBeGreaterThan(0))
    shown.unmount()
    const hidden = render(FlowDiagramRoot, {
      props: {
        orientation: 'horizontal',
        showPorts: false,
        nodes: [
          { id: 'a', title: 'Request' },
          { id: 'b', title: 'Response' }
        ]
      }
    })
    await waitFor(() => expect(cards(hidden.container).length).toBe(2))
    await waitFor(() => expect(hidden.container.querySelectorAll('svg path')).toHaveLength(1))
    expect(visiblePorts(hidden.container)).toHaveLength(0)
  })

  it.each(['ltr', 'rtl'])(
    'fades the inline edges a horizontal row can still scroll to (%s)',
    async (dir) => {
      const { container } = render(() =>
        h('div', { dir, style: 'width: 480px' }, [
          h(FlowDiagram, { orientation: 'horizontal' }, () =>
            ['Client', 'Edge', 'Application', 'Function', 'Origin'].map((label) =>
              h(FlowDiagramNode, { key: label, class: 'min-w-(--size-48)' }, () => label)
            )
          )
        ])
      )
      const viewport = container.querySelector(
        '[data-testid="flow-diagram__viewport"]'
      ) as HTMLElement
      await waitFor(() => expect(viewport.hasAttribute('data-overflow-end')).toBe(true))
      expect(viewport.hasAttribute('data-overflow-start')).toBe(false)
      expect(viewport.getAttribute('tabindex')).toBe('0')
      const style = getComputedStyle(viewport)
      expect(style.maskImage).toContain('linear-gradient')
      expect(style.getPropertyValue('--flow-diagram-fade-direction').trim()).toBe(
        dir === 'rtl' ? 'to left' : 'to right'
      )
      viewport.scrollLeft = (dir === 'rtl' ? -1 : 1) * viewport.scrollWidth
      await waitFor(() => expect(viewport.hasAttribute('data-overflow-start')).toBe(true))
      expect(viewport.hasAttribute('data-overflow-end')).toBe(false)
    }
  )

  it.each(['ltr', 'rtl'])(
    'starts a node description on the same edge as its title (%s)',
    async (dir) => {
      const { container } = render(() => h('div', { dir, style: 'width: 1280px' }, [h(Default)]))
      const description = await waitFor(() => {
        const found = container.querySelector('[data-slot="flow-diagram-description"]')
        expect(found).toBeTruthy()
        return found as HTMLElement
      })
      const range = document.createRange()
      range.selectNodeContents(description)
      const text = range.getBoundingClientRect()
      const box = description.getBoundingClientRect()
      const padding = parseFloat(getComputedStyle(description).paddingInlineStart)
      const offset =
        dir === 'rtl' ? box.right - padding - text.right : text.left - box.left - padding
      expect(Math.abs(offset)).toBeLessThan(2)
    }
  )

  it('stages a bind until Apply in the topology', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    const { container } = render(Topology)
    await waitFor(() => expect(cards(container).length).toBe(7))
    const errorPage = cards(container).find(
      (card) => card.dataset['nodeKey'] === 'error-page'
    ) as HTMLElement
    expect(errorPage.hasAttribute('data-dashed')).toBe(true)
    expect(within(errorPage).getByText('Not bound')).toBeTruthy()
    await user.click(within(errorPage).getByRole('button', { name: 'Bind Error page' }))
    await user.click(within(document.body).getByRole('menuitem', { name: /maintenance/ }))
    const apply = await within(errorPage).findByRole('button', { name: 'Apply Error page' })
    expect(within(errorPage).getByText('maintenance')).toBeTruthy()
    await user.click(apply)
    await waitFor(() =>
      expect(container.querySelector('p[role="status"]')?.textContent).toContain(
        'maintenance bound'
      )
    )
  })

  it('moves focus to the trigger when Remove unmounts itself', async () => {
    const view = render(FlowDiagramBind, {
      props: {
        label: 'Policy',
        options: [{ value: 'edge-guard', label: 'edge-guard' }],
        value: 'edge-guard',
        removable: true
      }
    })
    const remove = view.getByTestId('flow-diagram-bind__remove')
    remove.focus()
    await fireEvent.click(remove)
    expect(view.emitted('remove')).toHaveLength(1)
    await view.rerender({ value: '' })
    await waitFor(() =>
      expect(document.activeElement).toBe(view.getByTestId('flow-diagram-bind__trigger'))
    )
  })

  it('asks before the topology unbinds a policy', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    const { container } = render(Topology)
    await waitFor(() => expect(cards(container).length).toBe(7))
    const policy = cards(container).find(
      (card) => card.dataset['nodeKey'] === 'policy'
    ) as HTMLElement
    await user.click(within(policy).getByTestId('flow-diagram-bind__remove'))
    const dialog = await within(document.body).findByRole('alertdialog')
    expect(within(policy).getByText('edge-guard')).toBeTruthy()
    await user.click(within(dialog).getByRole('button', { name: 'Unbind' }))
    await waitFor(() =>
      expect(container.querySelector('p[role="status"]')?.textContent).toContain(
        'Removed the policy binding'
      )
    )
  })

  it('keeps the spacing token between a row of controls and the divider or border below', async () => {
    const { container } = render(() => h('div', { style: 'width: 1600px' }, [h(Topology)]))
    await waitFor(() => expect(cards(container).length).toBe(7))
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize)
    const token =
      parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--spacing-sm')) * rem
    expect(token).toBeGreaterThan(0)
    for (const key of ['domains', 'policy', 'error-page']) {
      const card = cards(container).find((entry) => entry.dataset['nodeKey'] === key) as HTMLElement
      const button = card.querySelector<HTMLElement>(
        '[data-slot="flow-diagram-title-actions"] button'
      ) as HTMLElement
      const toggle = card.querySelector<HTMLElement>('[data-testid="flow-diagram__node-toggle"]')
      const below = toggle
        ? toggle.getBoundingClientRect().top
        : card.getBoundingClientRect().bottom - parseFloat(getComputedStyle(card).borderBottomWidth)
      expect(below - button.getBoundingClientRect().bottom).toBeGreaterThanOrEqual(token - 0.5)
    }
    const project = cards(container).find(
      (entry) => entry.dataset['nodeKey'] === 'project'
    ) as HTMLElement
    expect(
      project.querySelector('[data-slot="flow-diagram-title-actions"]')?.childElementCount ?? 0
    ).toBe(0)
    const domains = cards(container).find(
      (entry) => entry.dataset['nodeKey'] === 'domains'
    ) as HTMLElement
    const rowHeight = (card: HTMLElement) =>
      (
        card.querySelector('[data-slot="flow-diagram-anchor"]') as HTMLElement
      ).getBoundingClientRect().height
    for (const card of cards(container))
      expect(Math.abs(rowHeight(card) - rowHeight(domains))).toBeLessThan(0.5)
    expect(rowHeight(project)).toBe(rowHeight(domains))
  })

  it('shows the empty state, loading placeholders and honours data-testid', async () => {
    const empty = render(FlowDiagramRoot, { props: { nodes: [] } })
    expect(empty.container.querySelector('[data-testid="flow-diagram__empty"]')).toBeTruthy()
    empty.unmount()
    const loading = render(FlowDiagramRoot, {
      props: { loading: true },
      attrs: { 'data-testid': 'topology' }
    })
    const root = loading.container.querySelector('[data-testid="topology"]') as HTMLElement
    expect(root.getAttribute('aria-busy')).toBe('true')
    expect(within(root).queryByRole('status')).toBeNull()
    expect(announced()).toBe('Loading the diagram')
  })

  it('shows a failed load as a danger alert in the empty state box, never as empty', async () => {
    const view = render(FlowDiagramRoot, {
      props: { nodes: [], error: 'The topology service timed out.' }
    })
    const alert = await view.findByRole('alert')
    expect(alert.textContent).toContain('Could not load the diagram')
    expect(alert.textContent).toContain('The topology service timed out.')
    expect(view.getByTestId('flow-diagram').dataset.error).toBe('true')
    expect(view.queryByTestId('flow-diagram__empty')).toBeNull()
    expect(view.queryByTestId('flow-diagram__viewport')).toBeNull()
  })

  it('renders the Loading and Empty examples in the shared state box', async () => {
    const loading = render(LoadingExample)
    expect(loading.getByTestId('flow-diagram').getAttribute('aria-busy')).toBe('true')
    expect(await loading.findAllByTestId('skeleton')).not.toHaveLength(0)
    loading.unmount()
    const empty = render(EmptyExample)
    expect(await empty.findByText('Nothing is connected yet')).toBeTruthy()
    await expectNoA11yViolations(empty.container)
  })

  it('keeps loading over error', () => {
    const view = render(FlowDiagramRoot, { props: { loading: true, error: 'Timed out.' } })
    expect(view.getByTestId('flow-diagram').hasAttribute('data-error')).toBe(false)
    expect(view.queryByTestId('flow-diagram__error')).toBeNull()
  })

  it('offers Try again only when the page listens to retry', async () => {
    const silent = render(FlowDiagramRoot, { props: { error: 'Timed out.' } })
    await silent.findByRole('alert')
    expect(silent.queryByRole('button', { name: 'Try again' })).toBeNull()
    silent.unmount()
    const view = render(ErrorExample)
    await fireEvent.click(await view.findByRole('button', { name: 'Try again' }))
    await waitFor(() => expect(cards(view.container).length).toBeGreaterThan(0))
    expect(view.queryByRole('alert')).toBeNull()
    await expectNoA11yViolations(view.container)
  })

  it('keeps the loading frame height for the empty and failed states in a row', async () => {
    const heightOf = async (props: Record<string, unknown>, ready: string) => {
      const view = render({
        render: () => h('div', { style: 'width: 1024px' }, [h(FlowDiagramRoot, props)])
      })
      await view.findAllByTestId(ready)
      await new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
      const height = view.getByTestId('flow-diagram').getBoundingClientRect().height
      view.unmount()
      return height
    }
    const loading = await heightOf({ loading: true }, 'skeleton')
    expect(loading).toBeGreaterThan(200)
    expect(await heightOf({}, 'empty-state')).toBe(loading)
    expect(
      await heightOf({ error: 'Timed out.', onRetry: () => undefined }, 'flow-diagram__retry')
    ).toBe(loading)
  })

  describe('map', () => {
    it('orders the columns by the connections between groups', () => {
      const tree = buildMapTree(mapNodes, groups, mapEdges, () => true)
      const ids = tree.columns.map((column) =>
        column.filter((item) => item.kind !== 'lane').map((item) => item.id)
      )
      expect(ids).toEqual([['users', 'attackers'], ['azion'], ['cloud']])
    })

    it('gives a connection that skips a column its own lane through it', () => {
      const tree = buildMapTree(mapNodes, groups, mapEdges, () => true)
      expect(tree.columns[1].map((item) => item.kind)).toEqual(['group', 'lane'])
      expect(tree.edges.find((edge) => edge.from === 'attackers')?.lanes).toHaveLength(1)
    })

    it('moves the connections of a closed group to the group and keeps the worst severity', () => {
      const tree = buildMapTree(
        mapNodes,
        groups,
        [...mapEdges, { from: 'attackers', to: 'app' }],
        (id) => id !== 'cloud'
      )
      const merged = tree.edges.filter((edge) => edge.from === 'attackers')
      expect(merged).toHaveLength(1)
      expect(merged[0]).toMatchObject({ to: 'cloud', severity: 'danger' })
    })

    it('keeps the column order when a connection closes a loop, and ignores unknown ids', () => {
      const tree = buildMapTree(
        mapNodes,
        groups,
        [...mapEdges, { from: 'app', to: 'waf' }, { from: 'app', to: 'nowhere' }],
        () => true
      )
      const ids = tree.columns.map((column) =>
        column.filter((item) => item.kind !== 'lane').map((item) => item.id)
      )
      expect(ids).toEqual([['users', 'attackers'], ['azion'], ['cloud']])
      expect(tree.edges).toHaveLength(4)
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
      expect(JSON.stringify(tree.columns)).toContain('"id":"x"')
    })

    it('names what each node connects to, with the label and the risk', async () => {
      const view = mountMap({ edges: [...mapEdges, { from: 'waf', to: 'test', label: 'HTTPS' }] })
      await view.findByRole('button', { name: /^Customers/ })
      expect(card(view, 'Customers').textContent).toContain('Connects to WAF')
      expect(card(view, 'Attackers').textContent).toContain('Connects to Test server, at risk')
      expect(card(view, 'WAF').textContent).toContain('Store, Test server over HTTPS')
    })

    it('selects a node, fades what is off its path, and clears on a second press', async () => {
      const view = mountMap()
      const store = await view.findByRole('button', { name: /^Store/ })
      await fireEvent.click(store)
      expect(view.emitted('update:selectedKey')).toEqual([['app']])
      expect(store.getAttribute('aria-pressed')).toBe('true')
      expect(card(view, 'Customers').hasAttribute('data-faded')).toBe(false)
      expect(card(view, 'Attackers').hasAttribute('data-faded')).toBe(true)
      await fireEvent.click(store)
      expect(view.emitted('update:selectedKey')[1]).toEqual([null])
      expect(card(view, 'Attackers').hasAttribute('data-faded')).toBe(false)
    })

    it('selects a node from the keyboard and ignores a key that is gone', async () => {
      const view = mountMap({ selectedKey: 'gone' })
      const waf = await view.findByRole('button', { name: /^WAF/ })
      expect(view.container.querySelector('[data-faded]')).toBeNull()
      waf.focus()
      await userEvent.keyboard('{Enter}')
      expect(view.emitted('update:selectedKey')).toEqual([['waf']])
    })

    it('selects a node from a click on its card and clears on the canvas or Escape', async () => {
      const view = mountMap()
      await view.findByRole('button', { name: /^Store/ })
      const store = card(view, 'Store')
      const body = store.querySelector('[data-slot="flow-diagram-title"]') as HTMLElement
      await fireEvent.pointerDown(body, { button: 0, clientX: 10, clientY: 10 })
      await fireEvent.pointerUp(body, { button: 0, clientX: 11, clientY: 10 })
      expect(view.emitted('update:selectedKey')).toEqual([['app']])
      expect(store.hasAttribute('data-selected')).toBe(true)
      await fireEvent.pointerDown(body, { button: 0, clientX: 10, clientY: 10 })
      await fireEvent.pointerUp(body, { button: 0, clientX: 40, clientY: 10 })
      expect(view.emitted('update:selectedKey')).toHaveLength(1)
      const viewport = view.getByTestId('flow-diagram__viewport')
      await fireEvent.click(store)
      expect(view.emitted('update:selectedKey')).toHaveLength(1)
      await fireEvent.click(viewport)
      expect(view.emitted('update:selectedKey')[1]).toEqual([null])
      await fireEvent.click(view.getByRole('button', { name: /^WAF/ }))
      await fireEvent.keyDown(viewport, { key: 'Escape' })
      expect(view.emitted('update:selectedKey')[3]).toEqual([null])
    })

    it('lights the highlighted path, also inside a closed group', async () => {
      const view = render(AttackPathExample)
      await view.findAllByTestId('flow-diagram__node')
      const faded = view
        .getAllByTestId('flow-diagram__node')
        .filter((el) => el.hasAttribute('data-faded'))
      expect(faded.map((el) => el.getAttribute('data-map-id'))).toEqual([
        'users',
        'waf',
        'functions',
        'store'
      ])
      await fireEvent.click(view.getByRole('button', { name: 'Hide Amazon Web Services' }))
      const group = view
        .getAllByTestId('flow-diagram__frame')
        .find((el) => el.getAttribute('data-map-id') === 'aws')
      expect(group?.querySelector('[data-faded]')).toBeNull()
    })

    it('fades an edge label by colour, never by opacity, so its text keeps its contrast', async () => {
      // Wide enough for the map: a narrow host stacks the cards and draws no edges or labels.
      const view = render(() => h('div', { style: 'width: 1400px' }, [h(HighlightExample)]))
      await view.findAllByTestId('flow-diagram__node')
      await waitFor(() => expect(view.getAllByTestId('flow-diagram__edge-label').length).toBe(4))
      const labels = view.getAllByTestId('flow-diagram__edge-label')
      const faded = labels.filter((el) => el.hasAttribute('data-faded'))
      expect(faded.length).toBeGreaterThan(0)
      for (const label of faded) {
        expect(label.className).not.toMatch(/opacity/)
        expect(getComputedStyle(label).opacity).toBe('1')
      }
    })

    it('closes a group to one card with its total and worst status', async () => {
      const view = mountMap()
      const button = await view.findByRole('button', { name: 'Hide Cloud' })
      expect(button.getAttribute('aria-expanded')).toBe('true')
      expect(button.querySelector('.az-chevron-down')).toBeTruthy()
      await fireEvent.click(button)
      expect(view.emitted('update:openKeys')).toEqual([[['azion']]])
      expect(view.queryByRole('button', { name: /^Store/ })).toBeNull()
      expect(view.getByText('4 resources').parentElement?.textContent).toContain('Critical')
    })

    it.each(['ltr', 'rtl'])(
      'joins the nodes it connects, column after column (%s)',
      async (dir) => {
        const box = sized('1400px', dir)
        const view = mountMap({}, box)
        await vi.waitFor(() => expect(box.querySelectorAll('svg path[d]')).toHaveLength(3))
        const start = card(view, 'Customers').getBoundingClientRect()
        const end = card(view, 'WAF').getBoundingClientRect()
        expect(start.left < end.left).toBe(dir === 'ltr')
        const line = box.querySelector<SVGPathElement>('svg path[d]')
        const from = line?.getPointAtLength(0).matrixTransform(line.getScreenCTM() ?? undefined)
        expect(Math.abs((from?.x ?? 0) - (dir === 'ltr' ? start.right : start.left))).toBeLessThan(
          1
        )
        view.unmount()
        box.remove()
      }
    )

    it('lists a diagram that does not fit, and draws the graph when the switch asks for it', async () => {
      const box = sized('390px')
      const view = mountMap({}, box)
      const map = await view.findByTestId('flow-diagram__viewport')
      await vi.waitFor(() =>
        expect(map.closest('[data-slot=flow-diagram-map]')?.hasAttribute('data-stacked')).toBe(true)
      )
      expect(box.querySelectorAll('svg path[d]')).toHaveLength(0)
      await userEvent.click(await view.findByRole('radio', { name: 'Graph' }))
      expect(view.emitted('update:orientation')).toEqual([['horizontal']])
      await vi.waitFor(() => expect(box.querySelectorAll('svg path[d]')).toHaveLength(3))
      expect(view.getByRole('button', { name: 'Fit the diagram' })).toBeTruthy()
      await userEvent.click(view.getByRole('radio', { name: 'List' }))
      await vi.waitFor(() => expect(box.querySelectorAll('svg path[d]')).toHaveLength(0))
      view.unmount()
      box.remove()
    })

    it('draws Azion products on a tile, numbers a step and dashes a third-party call', async () => {
      const box = sized('1400px')
      const view = mountMap(
        {
          nodes: mapNodes.map((entry) =>
            entry.id === 'waf' ? { ...entry, icon: 'az az-waf' } : entry
          ),
          edges: [
            { from: 'users', to: 'waf', step: 1 },
            { from: 'waf', to: 'app', dashed: true },
            { from: 'attackers', to: 'test' }
          ]
        },
        box
      )
      await view.findByRole('button', { name: /^WAF/ })
      expect(card(view, 'WAF').querySelector('[data-slot=flow-diagram-azion-tile]')).toBeTruthy()
      expect(card(view, 'Store').querySelector('[data-slot=flow-diagram-azion-tile]')).toBeNull()
      expect(view.getByRole('group', { name: 'Azion' }).querySelector('i[data-azion]')).toBeTruthy()
      expect(view.getByRole('group', { name: 'Cloud' }).querySelector('i[data-azion]')).toBeNull()
      expect(view.getByRole('group', { name: 'Azion' }).getAttribute('data-type')).toBe('azion')
      expect(view.getByRole('group', { name: 'Azion' }).className).toContain(
        'data-[type=azion]:border-dotted'
      )
      expect(card(view, 'Customers').querySelector('i[data-azion]')).toBeNull()
      expect(card(view, 'Customers').textContent).toContain('WAF (step 1)')
      await vi.waitFor(() =>
        expect(view.getByTestId('flow-diagram__edge-label').textContent).toBe('1')
      )
      const dashed = [...box.querySelectorAll('svg path[d]')].filter((path) =>
        path.hasAttribute('stroke-dasharray')
      )
      expect(dashed).toHaveLength(1)
      view.unmount()
      box.remove()
    })

    it('adds and removes resources through the actions and group-actions slots', async () => {
      const user = userEvent.setup({ pointerEventsCheck: 0 })
      const view = render(EditArchitecture)
      await user.click(await view.findByRole('button', { name: 'Add a resource below Store' }))
      await user.click(await within(document.body).findByRole('menuitem', { name: /Cache/ }))
      const added = await view.findByRole('button', { name: /^New cache/ })
      const box = added.closest('[data-map-id]') as HTMLElement
      expect(box.hasAttribute('data-dashed')).toBe(true)
      expect(within(box).getByText('New')).toBeTruthy()
      expect(view.getByRole('button', { name: 'Add a resource inside Google Cloud' })).toBeTruthy()
      await user.click(view.getByRole('button', { name: 'Remove New cache' }))
      expect(view.queryByRole('button', { name: /^New cache/ })).toBeNull()
      expect(within(view.container as HTMLElement).getByRole('status').textContent).toContain(
        'New cache removed.'
      )
      await expectNoA11yViolations(view.container)
    })

    it('moves a node with the arrow keys from its handle and resets the layout', async () => {
      const user = userEvent.setup()
      const onPositions = vi.fn()
      const view = mountMap({
        movable: true,
        orientation: 'horizontal',
        'onUpdate:positions': onPositions
      })
      await view.findByRole('button', { name: /^Store/ })
      const store = card(view, 'Store')
      const handle = await within(store).findByRole('button', { name: 'Move Store' })
      await user.click(view.getByRole('button', { name: 'Snap to the grid' }))
      handle.focus()
      await user.keyboard('{ArrowRight}{Shift>}{ArrowDown}{/Shift}')
      expect(onPositions).toHaveBeenLastCalledWith({ app: { x: 16, y: 64 } })
      await view.rerender({
        nodes: mapNodes,
        groups,
        edges: mapEdges,
        showControls: true,
        movable: true,
        orientation: 'horizontal',
        positions: { app: { x: 16, y: 64 } }
      })
      await waitFor(() => expect(card(view, 'Store').style.translate).toBe('16px 64px'))
      await user.click(view.getByRole('button', { name: 'Reset the layout' }))
      expect(onPositions).toHaveBeenLastCalledWith({})
    })

    it('pans a graph wider than its box by dragging the canvas, with no scrollbar', async () => {
      const box = sized('360px')
      const view = mountMap({ orientation: 'horizontal', selectedKey: 'app' }, box)
      const viewport = await view.findByTestId('flow-diagram__viewport')
      await waitFor(() => expect(viewport.hasAttribute('data-pannable')).toBe(true))
      expect(getComputedStyle(viewport).overflowX).toBe('hidden')
      await fireEvent.pointerDown(viewport, { button: 0, pointerId: 1, clientX: 300, clientY: 40 })
      await fireEvent.pointerMove(viewport, { pointerId: 1, clientX: 240, clientY: 40 })
      expect(viewport.hasAttribute('data-panning')).toBe(true)
      await fireEvent.pointerUp(viewport, { pointerId: 1, clientX: 240, clientY: 40 })
      await fireEvent.click(viewport)
      expect(viewport.scrollLeft).toBe(60)
      expect(view.emitted('update:selectedKey')).toBeUndefined()
      viewport.focus()
      await fireEvent.keyDown(viewport, { key: 'ArrowLeft' })
      expect(viewport.scrollLeft).toBe(20)
      view.unmount()
      box.remove()
    })

    it('zooms from the grouped controls, Control and the wheel, and the keys, and shows the level', async () => {
      const box = sized('1400px')
      const view = mountMap({ orientation: 'horizontal' }, box)
      const level = await view.findByTestId('flow-diagram__zoom-level')
      const viewport = view.getByTestId('flow-diagram__viewport')
      await waitFor(() => expect(viewport.getAttribute('role')).toBe('region'))
      expect(level.textContent?.trim()).toBe('100%')
      expect(within(view.getByRole('group', { name: 'Zoom' })).getAllByRole('button')).toHaveLength(
        5
      )
      await fireEvent.click(view.getByRole('button', { name: 'Zoom out' }))
      await waitFor(() => expect(level.textContent?.trim()).toBe('90%'))
      expect(level.getAttribute('aria-label')).toBe('Reset zoom, now 90%')
      await fireEvent.wheel(viewport, { deltaY: -25, ctrlKey: true, clientX: 200, clientY: 100 })
      await waitFor(() => expect(level.textContent?.trim()).toBe('116%'))
      await fireEvent.wheel(viewport, { deltaY: -25 })
      expect(level.textContent?.trim()).toBe('116%')
      viewport.focus()
      await fireEvent.keyDown(viewport, { key: '0' })
      await waitFor(() => expect(level.textContent?.trim()).toBe('100%'))
      await fireEvent.keyDown(viewport, { key: '-' })
      await waitFor(() => expect(level.textContent?.trim()).toBe('83%'))
      await fireEvent.click(level)
      await waitFor(() => expect(level.textContent?.trim()).toBe('100%'))
      view.unmount()
      box.remove()
    })

    it('undoes a move with the button or Control Z and locks the nodes in place', async () => {
      const user = userEvent.setup()
      const onPositions = vi.fn()
      const view = mountMap({
        movable: true,
        orientation: 'horizontal',
        'onUpdate:positions': onPositions
      })
      await view.findByRole('button', { name: /^Store/ })
      const undo = view.getByRole('button', { name: 'Undo the last move' })
      expect(undo.hasAttribute('disabled')).toBe(true)
      await user.click(view.getByRole('button', { name: 'Snap to the grid' }))
      within(card(view, 'Store')).getByRole('button', { name: 'Move Store' }).focus()
      await user.keyboard('{ArrowRight}{ArrowRight}')
      expect(onPositions).toHaveBeenLastCalledWith({ app: { x: 32, y: 0 } })
      await user.keyboard('{Control>}z{/Control}')
      expect(onPositions).toHaveBeenLastCalledWith({ app: { x: 16, y: 0 } })
      await user.keyboard('{Control>}{Shift>}z{/Shift}{/Control}')
      expect(onPositions).toHaveBeenLastCalledWith({ app: { x: 32, y: 0 } })
      await user.click(undo)
      expect(onPositions).toHaveBeenLastCalledWith({ app: { x: 16, y: 0 } })
      const lock = view.getByRole('button', { name: 'Lock the nodes in place' })
      await user.click(lock)
      expect(lock.getAttribute('aria-pressed')).toBe('true')
      expect(view.queryByRole('button', { name: 'Move Store' })).toBeNull()
      expect(undo.hasAttribute('disabled')).toBe(true)
      await expectNoA11yViolations(view.container)
    })

    it('lands a moved node on the 16 pixel grid of the canvas while snapping is on', async () => {
      const user = userEvent.setup()
      const onPositions = vi.fn()
      const view = mountMap({
        movable: true,
        orientation: 'horizontal',
        zoom: 1,
        'onUpdate:positions': onPositions
      })
      await view.findByRole('button', { name: /^Store/ })
      const snap = view.getByRole('button', { name: 'Snap to the grid' })
      expect(snap.getAttribute('aria-pressed')).toBe('true')
      const canvas = view.getByTestId('flow-diagram__list')
      const store = card(view, 'Store')
      const left = store.getBoundingClientRect().left - canvas.getBoundingClientRect().left
      const top = store.getBoundingClientRect().top - canvas.getBoundingClientRect().top
      within(store).getByRole('button', { name: 'Move Store' }).focus()
      await user.keyboard('{ArrowRight}{ArrowDown}')
      const [{ app }] = onPositions.mock.lastCall as [Record<string, { x: number; y: number }>]
      expect(Math.abs(app.x - 16)).toBeLessThanOrEqual(8)
      expect(Math.round((left + app.x) * 100) % 1600).toBe(0)
      expect(Math.round((top + app.y) * 100) % 1600).toBe(0)
    })

    it('opens a menu on a right click, for the node under the pointer or the canvas', async () => {
      const user = userEvent.setup()
      const box = sized('420px')
      const onPositions = vi.fn()
      const view = mountMap(
        {
          movable: true,
          orientation: 'horizontal',
          zoom: 0.4,
          positions: { app: { x: 16, y: 0 } },
          'onUpdate:positions': onPositions
        },
        box
      )
      const viewport = await view.findByTestId('flow-diagram__viewport')
      await waitFor(() => expect(viewport.getAttribute('role')).toBe('region'))
      await fireEvent.contextMenu(card(view, 'Store'), { clientX: 40, clientY: 40 })
      const menu = await within(document.body).findByRole('menu', { name: 'Diagram actions' })
      expect(within(menu).getByRole('menuitem', { name: 'Zoom to Store' })).toBeTruthy()
      await user.click(within(menu).getByRole('menuitem', { name: 'Put Store back in place' }))
      expect(onPositions).toHaveBeenLastCalledWith({})
      await new Promise((resolve) => setTimeout(resolve, 450))
      await fireEvent.contextMenu(viewport, { clientX: 20, clientY: 20 })
      const canvasMenu = await within(document.body).findByRole('menu', { name: 'Diagram actions' })
      expect(within(canvasMenu).queryByRole('menuitem', { name: /^Zoom to Store/ })).toBeNull()
      await user.click(within(canvasMenu).getByRole('menuitem', { name: 'Zoom to 100%' }))
      const level = view.getByTestId('flow-diagram__zoom-level')
      await waitFor(() => expect(level.textContent?.trim()).toBe('100%'))
      await expectNoA11yViolations(view.container)
      view.unmount()
      box.remove()
    })

    it('binds the zoom with v-model, null fitting the box', async () => {
      const box = sized('1400px')
      const onZoom = vi.fn()
      const view = mountMap({ orientation: 'horizontal', zoom: 0.5, 'onUpdate:zoom': onZoom }, box)
      const level = await view.findByTestId('flow-diagram__zoom-level')
      await waitFor(() => expect(level.textContent?.trim()).toBe('50%'))
      await fireEvent.click(view.getByRole('button', { name: 'Zoom in' }))
      expect(onZoom).toHaveBeenLastCalledWith(0.6)
      await fireEvent.click(view.getByRole('button', { name: 'Fit the diagram' }))
      expect(onZoom).toHaveBeenLastCalledWith(null)
      await view.rerender({ zoom: 1.2 })
      await waitFor(() => expect(level.textContent?.trim()).toBe('120%'))
      view.unmount()
      box.remove()
    })

    it('zooms to the selected node and brings it into view, from the button or Shift 2', async () => {
      const box = sized('420px')
      const view = mountMap({ orientation: 'horizontal', zoom: 0.4 }, box)
      const viewport = await view.findByTestId('flow-diagram__viewport')
      const focus = await view.findByTestId('flow-diagram__focus')
      await waitFor(() => expect(viewport.getAttribute('role')).toBe('region'))
      expect(focus.hasAttribute('disabled')).toBe(true)
      await view.rerender({ selectedKey: 'test' })
      await waitFor(() => expect(focus.hasAttribute('disabled')).toBe(false))
      await fireEvent.click(focus)
      const level = view.getByTestId('flow-diagram__zoom-level')
      await waitFor(() => expect(level.textContent?.trim()).toBe('100%'))
      const shown = (): boolean => {
        const node = card(view, 'Test server').getBoundingClientRect()
        const frame = viewport.getBoundingClientRect()
        return node.left >= frame.left - 1 && node.right <= frame.right + 1
      }
      await waitFor(() => expect(shown()).toBe(true))
      viewport.scrollLeft = 0
      expect(shown()).toBe(false)
      viewport.focus()
      await fireEvent.keyDown(viewport, { key: '@', code: 'Digit2', shiftKey: true })
      await waitFor(() => expect(shown()).toBe(true))
      view.unmount()
      box.remove()
    })

    it('shows a minimap of a graph wider than its box and pans from it', async () => {
      const box = sized('760px')
      const view = mountMap({ orientation: 'horizontal', zoom: 1.5 }, box)
      const viewport = await view.findByTestId('flow-diagram__viewport')
      const minimap = await view.findByTestId('flow-diagram__minimap')
      expect(minimap.getAttribute('aria-hidden')).toBe('true')
      expect(minimap.querySelectorAll('rect').length).toBeGreaterThan(5)
      const rect = minimap.querySelector('svg')?.getBoundingClientRect() as DOMRect
      await fireEvent.pointerDown(minimap, {
        button: 0,
        pointerId: 3,
        clientX: rect.right - 2,
        clientY: rect.top + rect.height / 2
      })
      await fireEvent.pointerUp(minimap, { pointerId: 3 })
      await waitFor(() => expect(viewport.scrollLeft).toBeGreaterThan(0))
      view.unmount()
      box.remove()
    })

    it('zooms with a two-finger pinch on the canvas', async () => {
      const box = sized('1400px')
      const view = mountMap({ orientation: 'horizontal', zoom: 0.5 }, box)
      const viewport = await view.findByTestId('flow-diagram__viewport')
      const level = await view.findByTestId('flow-diagram__zoom-level')
      await waitFor(() => expect(viewport.hasAttribute('data-zoomable')).toBe(true))
      const touch = { pointerType: 'touch', button: 0, clientY: 100 }
      await fireEvent.pointerDown(viewport, { ...touch, pointerId: 1, clientX: 300 })
      await fireEvent.pointerDown(viewport, { ...touch, pointerId: 2, clientX: 400 })
      expect(viewport.hasAttribute('data-panning')).toBe(true)
      await fireEvent.pointerMove(viewport, { ...touch, pointerId: 2, clientX: 500 })
      await waitFor(() => expect(level.textContent?.trim()).toBe('100%'))
      await fireEvent.pointerUp(viewport, { ...touch, pointerId: 2 })
      await fireEvent.pointerUp(viewport, { ...touch, pointerId: 1 })
      expect(viewport.hasAttribute('data-panning')).toBe(false)
      view.unmount()
      box.remove()
    })

    it('drags a node with the mouse and keeps its place', async () => {
      const onPositions = vi.fn()
      const view = mountMap({
        movable: true,
        orientation: 'horizontal',
        'onUpdate:positions': onPositions
      })
      await view.findByRole('button', { name: /^Store/ })
      const store = card(view, 'Store')
      const pointer = { pointerId: 1, pointerType: 'mouse', button: 0, bubbles: true }
      await fireEvent(
        store,
        new PointerEvent('pointerdown', { ...pointer, clientX: 10, clientY: 10 })
      )
      await fireEvent(
        store,
        new PointerEvent('pointermove', { ...pointer, clientX: 40, clientY: 30 })
      )
      expect(store.hasAttribute('data-moving')).toBe(true)
      await fireEvent(
        store,
        new PointerEvent('pointerup', { ...pointer, clientX: 40, clientY: 30 })
      )
      const [moved] = onPositions.mock.calls.at(-1) ?? []
      expect(moved.app.x).toBeGreaterThan(0)
      expect(moved.app.y).toBeGreaterThan(0)
    })

    it.each(['ltr', 'rtl'])('grows for a node moved past any edge in %s', async (dir) => {
      const user = userEvent.setup()
      const box = sized('500px', dir)
      box.style.height = '400px'
      const view = mountMap({ movable: true, orientation: 'horizontal', zoom: 1 }, box)
      await view.findByRole('button', { name: /^Customers/ })
      const viewport = view.getByTestId('flow-diagram__viewport')
      const node = card(view, 'Customers')
      const reach = async (left: number, top: number) => {
        await waitFor(() => {
          viewport.scrollLeft = left
          viewport.scrollTop = top
          const rect = node.getBoundingClientRect()
          const frame = viewport.getBoundingClientRect()
          expect(rect.left).toBeGreaterThanOrEqual(frame.left)
          expect(rect.right).toBeLessThanOrEqual(frame.right)
          expect(rect.top).toBeGreaterThanOrEqual(frame.top)
          expect(rect.bottom).toBeLessThanOrEqual(frame.bottom)
        })
      }
      const move = async (keys: string) => {
        within(node).getByRole('button', { name: 'Move Customers' }).focus()
        await user.keyboard(`{Shift>}${keys}{/Shift}`)
      }
      const [start, end] = dir === 'rtl' ? [9999, -9999] : [0, 9999]
      const [back, forth] =
        dir === 'rtl' ? ['{ArrowRight}', '{ArrowLeft}'] : ['{ArrowLeft}', '{ArrowRight}']
      await move(`${back.repeat(5)}${'{ArrowUp}'.repeat(6)}`)
      await reach(start, 0)
      await move(`${forth.repeat(30)}${'{ArrowDown}'.repeat(16)}`)
      await reach(end, 9999)
      view.unmount()
      box.remove()
    })

    it('keeps the canvas still while a node is dragged past the start, then grows', async () => {
      const box = sized('1400px')
      const view = mountMap({ movable: true, orientation: 'horizontal', zoom: 1 }, box)
      await view.findByRole('button', { name: /^Customers/ })
      const canvas = view.getByTestId('flow-diagram__list')
      const node = card(view, 'Customers')
      const pointer = { pointerId: 1, pointerType: 'mouse', button: 0, bubbles: true }
      const send = (type: string, clientX: number) =>
        fireEvent(node, new PointerEvent(type, { ...pointer, clientX, clientY: 300 }))
      const frames = () =>
        new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      await send('pointerdown', 500)
      await send('pointermove', 300)
      await frames()
      expect(canvas.style.marginInlineStart).toBe('')
      await send('pointerup', 300)
      await waitFor(() =>
        expect(Number.parseFloat(canvas.style.marginInlineStart)).toBeGreaterThan(150)
      )
      view.unmount()
      box.remove()
    })

    it('keeps a moved node where it is when the nodes are locked', async () => {
      const view = mountMap({
        movable: true,
        orientation: 'horizontal',
        positions: { app: { x: 16, y: 64 } }
      })
      await view.findByRole('button', { name: /^Store/ })
      await fireEvent.click(view.getByRole('button', { name: 'Lock the nodes in place' }))
      expect(view.queryByRole('button', { name: 'Move Store' })).toBeNull()
      expect(card(view, 'Store').style.translate).toBe('16px 64px')
    })

    it('keeps a drag alive while a second finger taps the node', async () => {
      const onPositions = vi.fn()
      const view = mountMap({
        movable: true,
        orientation: 'horizontal',
        'onUpdate:positions': onPositions
      })
      await view.findByRole('button', { name: /^Store/ })
      const store = card(view, 'Store')
      const handle = within(store).getByRole('button', { name: 'Move Store' })
      const send = (target: Element, type: string, pointerId: number, x: number) =>
        fireEvent(
          target,
          new PointerEvent(type, {
            pointerId,
            pointerType: 'touch',
            button: 0,
            bubbles: true,
            clientX: x,
            clientY: 10
          })
        )
      await send(handle, 'pointerdown', 1, 10)
      await send(handle, 'pointermove', 1, 60)
      await send(store, 'pointerdown', 2, 12)
      await send(store, 'pointerup', 2, 12)
      await send(handle, 'pointerdown', 2, 12)
      await send(handle, 'pointerup', 2, 12)
      expect(store.hasAttribute('data-moving')).toBe(true)
      await send(handle, 'pointermove', 1, 110)
      await send(handle, 'pointerup', 1, 110)
      expect(store.hasAttribute('data-moving')).toBe(false)
      expect(onPositions).toHaveBeenCalledTimes(1)
      expect(onPositions.mock.calls[0]?.[0].app.x).toBeGreaterThan(50)
    })

    it('names a node with no title from its eyebrow, or else its id', async () => {
      const view = mountMap({
        groups: [],
        edges: [],
        nodes: [
          { id: 'origin', eyebrow: 'Origin', type: 'server' },
          { id: 'cache-1', fields: [{ label: 'Region', value: 'us-east' }] },
          { id: 'docs', eyebrow: 'Docs', href: '#docs' }
        ]
      })
      const origin = await view.findByRole('button', { name: 'Origin' })
      expect(origin.textContent).toBe('Origin')
      expect(view.getAllByText('Origin')).toHaveLength(1)
      expect(view.getByRole('button', { name: 'cache-1' })).toBeTruthy()
      expect(view.getByRole('button', { name: 'cache-1 Details' })).toBeTruthy()
      expect(view.getByRole('link', { name: 'Docs' })).toBeTruthy()
      await expectNoA11yViolations(view.container)
    })

    it('shows no move handle unless the diagram is movable', async () => {
      const view = mountMap()
      await view.findByRole('button', { name: /^Store/ })
      expect(view.queryByRole('button', { name: /^Move / })).toBeNull()
    })

    it('settles on one layout and keeps it, frame after frame', async () => {
      const view = render(RequestPath, { container: sized('390px') })
      const map = await waitFor(() => {
        const el = view.container.querySelector('[data-slot="flow-diagram-map"]')
        expect(el?.querySelector('[data-ready]')).toBeTruthy()
        return el as HTMLElement
      })
      const seen = new Set<string>()
      for (let frame = 0; frame < 12; frame += 1) {
        await new Promise((resolve) => requestAnimationFrame(resolve))
        seen.add(`${map.hasAttribute('data-row')}:${map.hasAttribute('data-stacked')}`)
      }
      expect([...seen]).toEqual(['false:true'])
    })

    it('hides every control on a figure', async () => {
      const view = mountMap({ showControls: false })
      await view.findByRole('button', { name: /^Store/ })
      expect(view.queryByTestId('flow-diagram__controls')).toBeNull()
      expect(view.queryByRole('button', { name: 'Hide Cloud' })).toBeNull()
      expect(view.container.querySelector('[data-controls]')).toBeNull()
    })

    it('keeps a bottom inset under the controls with data-controls', async () => {
      const view = mountMap()
      await view.findByRole('button', { name: /^Store/ })
      expect(view.container.querySelector('[data-controls]')).not.toBeNull()
    })

    it('has no accessibility violations', async () => {
      const view = mountMap()
      await view.findByRole('button', { name: /^Store/ })
      await expectNoA11yViolations(view.container)
    })
  })

  describe('FlowDiagram Azion mark', () => {
    it('paints the Azion logo of a node orange and leaves other icons muted', async () => {
      const view = mountMap({
        groups: [],
        nodes: [
          { id: 'users', title: 'Customers', type: 'user' },
          { id: 'edge', title: 'Ashburn', type: 'azion' }
        ],
        edges: [{ from: 'users', to: 'edge' }]
      })
      await view.findByRole('button', { name: /^Ashburn/ })
      expect(card(view, 'Ashburn').querySelector('i[data-azion]')).toBeTruthy()
      expect(card(view, 'Customers').querySelector('i[data-azion]')).toBeNull()
    })
  })
})
