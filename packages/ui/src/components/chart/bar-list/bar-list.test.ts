import { fireEvent, render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import Empty from '../../../../examples/bar-list/empty.vue'
import Interactive from '../../../../examples/bar-list/interactive.vue'
import Loading from '../../../../examples/bar-list/loading.vue'
import Refetching from '../../../../examples/bar-list/refetching.vue'
import WithLinks from '../../../../examples/bar-list/with-links.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import BarList from './bar-list.vue'

const ITEMS = [
  { name: '/blocks', value: 108 },
  { name: '/home', value: 843 },
  { name: '/imprint', value: 46 },
  { name: '/documentation', value: 384 }
]

const mount = (props: Record<string, unknown> = {}) =>
  render(BarList, {
    props: { ariaLabel: 'Top paths', items: ITEMS, ...props }
  })

const rowText = (row: HTMLElement) => row.textContent?.replace(/\s+/g, ' ').trim() ?? ''

const names = (view: ReturnType<typeof mount>) =>
  view.getAllByTestId('bar-list__row').map((row) => rowText(row).split(',')[0])

describe('BarList', () => {
  it('renders the fallback data-testid and lets a consumer override it', () => {
    const fallback = mount()
    expect(fallback.getByTestId('bar-list').tagName).toBe('OL')
    fallback.unmount()
    expect(mount({ 'data-testid': 'top-paths' }).getByTestId('top-paths')).toBeTruthy()
  })

  it('is an ordered list named by ariaLabel with one item per row', () => {
    const view = mount()
    const list = view.getByRole('list', { name: 'Top paths' })
    expect(list.tagName).toBe('OL')
    expect(view.getAllByRole('listitem')).toHaveLength(ITEMS.length)
  })

  it('sorts descending by default', () => {
    expect(names(mount())).toEqual(['/home', '/documentation', '/blocks', '/imprint'])
  })

  it('sorts ascending, or keeps the given order with none', () => {
    const ascending = mount({ sort: 'ascending' })
    expect(names(ascending)).toEqual(['/imprint', '/blocks', '/documentation', '/home'])
    ascending.unmount()
    expect(names(mount({ sort: 'none' }))).toEqual([
      '/blocks',
      '/home',
      '/imprint',
      '/documentation'
    ])
  })

  it('formats the value column compactly by default and with formatValue', () => {
    const fallback = mount({ items: [{ name: '/home', value: 48210 }] })
    expect(fallback.getByTestId('bar-list__value').textContent?.trim()).toBe('48.2K')
    fallback.unmount()
    const custom = mount({
      items: [{ name: '/home', value: 843 }],
      formatValue: (value: number) => `${value} req`
    })
    expect(custom.getByTestId('bar-list__value').textContent?.trim()).toBe('843 req')
  })

  it('reads name then value in each row and hides the bar', () => {
    const view = mount({ items: [{ name: '/home', value: 843 }] })
    expect(rowText(view.getByTestId('bar-list__row'))).toBe('/home, 843')
    expect(view.getByTestId('bar-list__bar').getAttribute('aria-hidden')).toBe('true')
  })

  it('renders static rows that are neither links nor buttons', () => {
    const view = mount()
    expect(view.queryAllByRole('button')).toHaveLength(0)
    expect(view.queryAllByRole('link')).toHaveLength(0)
    expect(view.getAllByTestId('bar-list__row')[0].hasAttribute('data-interactive')).toBe(false)
  })

  it('renders an href row as a link that emits item-click with the event and the item', async () => {
    const item = { id: 'home', name: '/home', value: 843, href: '#home' }
    const view = mount({ items: [item, { name: '/blocks', value: 108 }] })
    const link = view.getByRole('link', { name: /\/home/ })
    expect(link.getAttribute('href')).toBe('#home')
    expect(link.hasAttribute('data-interactive')).toBe(true)
    expect(view.queryAllByRole('button')).toHaveLength(0)

    await fireEvent.click(link)
    const emitted = view.emitted('item-click') as unknown[][]
    expect(emitted).toHaveLength(1)
    expect(emitted[0][0]).toBeInstanceOf(MouseEvent)
    expect(emitted[0][1]).toEqual(item)
  })

  it('drops a rejected href: a static row, or a button when the list is clickable', () => {
    const unsafe = [{ id: 'x', name: '/x', value: 3, href: 'javascript:alert(1)' }]
    const plain = mount({ items: unsafe })
    const row = plain.getByTestId('bar-list__row')
    expect(row.tagName).toBe('DIV')
    expect(row.hasAttribute('data-interactive')).toBe(false)
    expect(plain.queryAllByRole('link')).toHaveLength(0)
    plain.unmount()

    const clickable = mount({ items: unsafe, clickable: true })
    const button = clickable.getByRole('button', { name: /\/x/ })
    expect(button.hasAttribute('href')).toBe(false)
    expect(button.hasAttribute('data-interactive')).toBe(true)
  })

  it('renders clickable rows as buttons that emit item-click with the event and the item', async () => {
    const view = mount({ clickable: true })
    const buttons = view.getAllByRole('button')
    expect(buttons).toHaveLength(ITEMS.length)
    expect(buttons[0].getAttribute('type')).toBe('button')

    await fireEvent.click(buttons[0])
    const emitted = view.emitted('item-click') as unknown[][]
    expect(emitted).toHaveLength(1)
    expect(emitted[0][0]).toBeInstanceOf(MouseEvent)
    expect(emitted[0][1]).toEqual({ name: '/home', value: 843 })
  })

  it('does not emit item-click from a static row', async () => {
    const view = mount()
    await fireEvent.click(view.getAllByTestId('bar-list__row')[0])
    expect(view.emitted('item-click')).toBeUndefined()
  })

  it('renders the skeleton and marks the list busy while loading', () => {
    const view = mount({ loading: true })
    const root = view.getByTestId('bar-list')
    expect(root.getAttribute('aria-busy')).toBe('true')
    expect(root.hasAttribute('data-loading')).toBe(true)
    expect(view.getByTestId('bar-list__loading')).toBeTruthy()
    expect(view.queryAllByTestId('bar-list__row')).toHaveLength(0)
  })

  it('renders the empty state titled by emptyTitle when there are no items', () => {
    const fallback = mount({ items: [] })
    expect(fallback.getByTestId('bar-list__empty').textContent).toContain('No data available')
    expect(fallback.queryAllByTestId('bar-list__row')).toHaveLength(0)
    fallback.unmount()
    const custom = mount({ items: [], emptyTitle: 'No paths in this range' })
    expect(custom.getByTestId('bar-list__empty').textContent).toContain('No paths in this range')
  })

  it('renders the error Alert in place of the rows, and the error slot over it', async () => {
    const view = render(BarList, { props: { items: ITEMS, error: 'Timed out' } })
    expect(view.getByTestId('bar-list__error').textContent).toContain('Timed out')
    expect(view.getByRole('alert')).toMatchTextContent('Timed out')
    expect(view.getByRole('list').children[0]?.tagName).toBe('LI')
    await expectNoA11yViolations(view.container)
    expect(view.queryAllByTestId('bar-list__row')).toHaveLength(0)
    expect(view.getByTestId('bar-list').hasAttribute('data-error')).toBe(true)
    view.unmount()
    const custom = render(BarList, {
      props: { items: [], error: 'Timed out' },
      slots: { error: '<p>Custom error</p>' }
    })
    expect(custom.getByText('Custom error')).toBeTruthy()
    expect(custom.getByTestId('bar-list__placeholder').querySelector('svg')).toBeTruthy()
    expect(custom.queryByTestId('bar-list__empty')).toBeNull()
  })

  it('keeps the rows and marks the list busy while refetching', async () => {
    const view = render(Refetching)
    const root = view.getByTestId('bar-list')
    expect(root.hasAttribute('data-refetching')).toBe(true)
    expect(root.getAttribute('aria-busy')).toBe('true')
    expect(view.getAllByTestId('bar-list__row')).toHaveLength(5)
    await expectNoA11yViolations(view.container)
  })

  it('dims only the bars while refetching, never the names and values', () => {
    const view = render(Refetching)
    expect(view.getByTestId('bar-list').classList.contains('data-[refetching]:opacity-60')).toBe(
      false
    )
    for (const bar of view.getAllByTestId('bar-list__bar')) {
      expect(bar.classList.contains('group-data-[refetching]/bar-list:opacity-60')).toBe(true)
    }
  })

  it('shows emptyDescription and the empty-actions slot, and the empty slot replaces it', () => {
    const view = render(BarList, {
      props: { items: [], emptyDescription: 'No traffic in this range.' },
      slots: { 'empty-actions': '<button type="button">Change range</button>' }
    })
    expect(view.getByText('No traffic in this range.')).toBeTruthy()
    expect(view.getByRole('button', { name: 'Change range' })).toBeTruthy()
    view.unmount()
    const custom = render(BarList, { props: { items: [] }, slots: { empty: '<p>Nothing yet</p>' } })
    expect(custom.getByText('Nothing yet')).toBeTruthy()
    expect(custom.getByTestId('bar-list__placeholder').querySelector('svg')).toBeTruthy()
    expect(custom.queryByTestId('bar-list__empty')).toBeNull()
  })

  it('has no a11y violations across static, interactive, loading and empty renders', async () => {
    for (const props of [
      {},
      { clickable: true },
      { items: [{ name: '/home', value: 843, href: '#home' }] },
      { loading: true },
      { items: [] }
    ]) {
      const view = mount(props)
      await expectNoA11yViolations(view.container)
      view.unmount()
    }
  })

  it('underlines every bar with a solid rule in the full hue that never crosses its label', () => {
    const view = mount()
    for (const bar of view.getAllByTestId('bar-list__bar')) {
      expect(bar.classList.contains('border-b-2')).toBe(true)
      expect(bar.classList.contains('border-e-2')).toBe(false)
      expect(bar.classList.contains('border-(--bar-list-fill)')).toBe(true)
    }
  })

  it('isolates the direction of each name and value, so a path keeps its order in right-to-left', () => {
    const view = render(BarList, {
      props: { ariaLabel: 'Top paths', items: ITEMS },
      attrs: { dir: 'rtl' }
    })
    for (const id of ['bar-list__name', 'bar-list__value']) {
      for (const el of view.getAllByTestId(id)) expect(el.getAttribute('dir')).toBe('auto')
    }
  })

  it('shows the failed-load cause with a Try again action in its error example', async () => {
    const { default: Example } = await import('../../../../examples/bar-list/error.vue')
    const view = render(Example)
    const alert = view.getByRole('alert')
    expect(alert.textContent).toContain('Could not load the data')
    expect(alert.textContent).toContain('The analytics service did not answer.')
    await expectNoA11yViolations(view.container)
    await fireEvent.click(view.getByRole('button', { name: 'Try again' }))
    expect(view.queryByRole('alert')).toBeNull()
    expect(view.getAllByRole('listitem')).toHaveLength(3)
  })

  it('renders the skeleton and marks the list busy in the Loading example', () => {
    const loading = render(Loading)
    expect(loading.getByTestId('bar-list')).toHaveAttribute('aria-busy', 'true')
    expect(loading.getByTestId('bar-list').hasAttribute('data-loading')).toBe(true)
    expect(loading.queryAllByTestId('bar-list__row')).toHaveLength(0)
  })

  it('renders the empty placeholder in the Empty example', () => {
    const view = render(Empty)
    expect(view.getByTestId('bar-list__empty')).toBeTruthy()
    expect(view.queryAllByTestId('bar-list__row')).toHaveLength(0)
  })

  it('renders every row as a link in the WithLinks example', async () => {
    const view = render(WithLinks)
    const links = view.getAllByRole('link')
    expect(links).toHaveLength(5)
    expect(links[0]?.getAttribute('href')).toBe('#/analytics?path=/home')
    expect(view.queryByRole('button')).toBeNull()
    await expectNoA11yViolations(view.container)
  })

  it('renders every row as a button that reports the chosen path in the Interactive example', async () => {
    const view = render(Interactive)
    const buttons = view.getAllByRole('button')
    expect(buttons).toHaveLength(5)
    expect(view.queryByRole('link')).toBeNull()
    await fireEvent.click(buttons[1] as HTMLElement)
    expect(view.getByText('Selected: /documentation')).toBeTruthy()
    await expectNoA11yViolations(view.container)
  })
})
