import userEvent from '@testing-library/user-event'
import { fireEvent, render, waitFor, within } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import Default from '../../../../examples/card-list/default.vue'
import EmptyExample from '../../../../examples/card-list/empty.vue'
import ErrorExample from '../../../../examples/card-list/error.vue'
import LoadingExample from '../../../../examples/card-list/loading.vue'
import Selectable from '../../../../examples/card-list/selectable.vue'
import SingleSelection from '../../../../examples/card-list/single-selection.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import CardList from './card-list.vue'

const items = [
  { id: 'a', name: 'Alpha' },
  { id: 'b', name: 'Bravo' },
  { id: 'c', name: 'Charlie' }
]

const slots = { header: '<template #header="{ item }">{{ item.name }}</template>' }

describe('CardList', () => {
  it('renders one card per item in a named list', () => {
    const view = render(Default)
    const list = view.getByRole('list', { name: 'Items' })
    expect(within(list).getAllByRole('listitem')).toHaveLength(4)
  })

  it('selects cards one by one and all at once', async () => {
    const view = render(CardList, { props: { items, selectionMode: 'multiple' }, slots })
    await fireEvent.click(view.getByRole('checkbox', { name: 'Bravo' }))
    expect(view.emitted()['update:selectedKeys']?.at(-1)).toEqual([['b']])
    await fireEvent.click(view.getByLabelText('Select all on this page'))
    expect(view.emitted()['update:selectedKeys']?.at(-1)).toEqual([['a', 'b', 'c']])
    expect(
      view.getAllByTestId('card-list__card').every((c) => c.hasAttribute('data-selected'))
    ).toBe(true)
  })

  it('mounts a long list in chunks and still selects every item at once', async () => {
    const many = Array.from({ length: 1000 }, (_, i) => ({ id: `k${i}`, name: `Item ${i}` }))
    const view = render(CardList, { props: { items: many, selectionMode: 'multiple' }, slots })
    const cards = view.getAllByTestId('card-list__card')
    expect(cards.length).toBeGreaterThan(0)
    expect(cards.length).toBeLessThan(many.length)
    await fireEvent.click(view.getByLabelText('Select all on this page'))
    expect(view.emitted()['update:selectedKeys']?.at(-1)).toEqual([many.map((item) => item.id)])
  })

  it('keeps one card in single selection, without a select-all', async () => {
    const view = render(CardList, {
      props: { items, selectionMode: 'single', selectedKeys: ['a'] },
      slots
    })
    expect(view.queryByTestId('card-list__select-all')).toBeNull()
    await fireEvent.click(view.getByRole('radio', { name: 'Charlie' }))
    expect(view.emitted()['update:selectedKeys']?.at(-1)).toEqual([['c']])
  })

  it('groups every card radio in one named radiogroup that arrows move through', async () => {
    const view = render(CardList, {
      props: { items, selectionMode: 'single', selectedKeys: ['a'], ariaLabel: 'Plans' },
      slots
    })
    const groups = view.getAllByRole('radiogroup')
    expect(groups).toHaveLength(1)
    expect(groups[0]?.getAttribute('aria-label')).toBe('Plans')
    expect(within(groups[0] as HTMLElement).getAllByRole('radio')).toHaveLength(items.length)
    const first = view.getAllByRole('radio')[0] as HTMLElement
    first.focus()
    await userEvent.keyboard('{ArrowDown}')
    expect(view.emitted()['update:selectedKeys']?.at(-1)).toEqual([['b']])
    await expectNoA11yViolations(view.container)
  })

  it('puts the single-selection radio at the end of the card header, named by the header', () => {
    const view = render(CardList, {
      props: { items, selectionMode: 'single' },
      slots
    })
    const radio = view.getByRole('radio', { name: 'Charlie' })
    const card = radio.closest('[data-testid="card-list__card"]') as HTMLElement
    const header = within(card).getByText('Charlie')
    expect(header.closest('label')).toBeNull()
    expect(header.compareDocumentPosition(radio) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('shows placeholders while loading and the empty state without items', async () => {
    const loading = render(CardList, { props: { items, loading: true } })
    expect(await loading.findAllByTestId('card-list__loading')).toHaveLength(6)
    expect(loading.getByTestId('card-list').getAttribute('aria-busy')).toBe('true')
    loading.unmount()
    const empty = render(CardList, { props: { items: [] } })
    expect(await empty.findByText('No items yet')).toBeTruthy()
    expect(empty.getByTestId('card-list__state__empty')).toBeTruthy()
  })

  it('draws placeholder cards in the card anatomy, with the select-all row kept', async () => {
    const view = render(CardList, {
      props: { items, loading: true, loadingFields: 4, selectionMode: 'multiple' }
    })
    const card = (await view.findAllByTestId('card-list__loading'))[0]!
    const bars = card.querySelectorAll('[data-slot="skeleton"]')
    expect(bars).toHaveLength(2 + 4 * 2)
    expect(view.getByTestId('card-list__select-all-loading')).toBeTruthy()
    expect(view.queryByTestId('card-list__select-all')).toBeNull()
    view.unmount()
    const plain = render(CardList, { props: { items, loading: true } })
    const plainCard = (await plain.findAllByTestId('card-list__loading'))[0]!
    expect(plainCard.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(1 + 3 * 2)
    expect(plain.queryByTestId('card-list__select-all-loading')).toBeNull()
  })

  it('shows a failed load as a danger state with Try again in place of the cards, never as empty', async () => {
    const view = render(CardList, {
      props: { items, error: 'The service did not answer.' },
      slots
    })
    const failed = await view.findByTestId('card-list__state__error')
    await waitFor(() => expect(failed.textContent).toContain('Could not load the items'))
    expect(failed.textContent).toContain('The service did not answer.')
    expect(view.queryByRole('alert')).toBeNull()
    expect(view.queryByText('Alpha')).toBeNull()
    expect(view.queryByText('No items yet')).toBeNull()
    expect(view.queryByRole('button', { name: 'Try again' })).toBeNull()
    view.unmount()
    const retries: unknown[][] = []
    const listened = render(CardList, {
      props: { items: [], error: 'Timeout', onRetry: (...args: unknown[]) => retries.push(args) }
    })
    await fireEvent.click(await listened.findByRole('button', { name: 'Try again' }))
    expect(retries).toHaveLength(1)
    expect(retries[0][0]).toBeInstanceOf(MouseEvent)
  })

  it('renders the error example and retries into the loading state', async () => {
    const view = render(ErrorExample)
    await expectNoA11yViolations(view.container)
    await fireEvent.click(await view.findByRole('button', { name: 'Try again' }))
    expect(view.queryByTestId('card-list__state__error')).toBeNull()
    expect(view.getAllByTestId('card-list__loading')).toHaveLength(6)
  })

  it('renders the data-testid fallback and lets a consumer data-testid win', () => {
    const fallback = render(CardList, { props: { items }, slots })
    expect(fallback.getByTestId('card-list')).toBeTruthy()
    fallback.unmount()
    const view = render(CardList, { props: { items }, slots, attrs: { 'data-testid': 'apps' } })
    expect(view.getByTestId('apps')).toBeTruthy()
    expect(view.queryByTestId('card-list')).toBeNull()
    expect(view.getAllByTestId('apps__card')).toHaveLength(3)
  })

  it('replaces the default empty state with the empty slot', async () => {
    const view = render(EmptyExample)
    expect(await view.findByText('No applications yet')).toBeTruthy()
    expect(view.queryByText('No items yet')).toBeNull()
    expect(view.getByRole('button', { name: 'Create application' })).toBeTruthy()
  })

  it('renders the loading and single selection examples without axe violations', async () => {
    for (const example of [LoadingExample, SingleSelection]) {
      const view = render(example)
      await expectNoA11yViolations(view.container)
      view.unmount()
    }
    const single = render(SingleSelection)
    expect((single.getByRole('radio', { name: 'Pro' }) as HTMLInputElement).checked).toBe(true)
  })

  it('marks the list busy and draws placeholder cards in the Loading example', async () => {
    const view = render(LoadingExample)
    expect(view.getByTestId('card-list').getAttribute('aria-busy')).toBe('true')
    expect((await view.findAllByTestId('card-list__loading')).length).toBeGreaterThan(0)
  })

  it.each([
    ['Default', Default, 'none'],
    ['Selectable', Selectable, 'multiple'],
    ['SingleSelection', SingleSelection, 'single']
  ])('uses exactly the selection mode its name says in the %s example', (_, example, mode) => {
    const view = render(example)
    expect(view.getByTestId('card-list').getAttribute('data-selection')).toBe(mode)
  })

  it('keeps the selection across pages with useCollection', async () => {
    const view = render(Selectable)
    await fireEvent.click(view.getByLabelText('Select all on this page'))
    expect(within(view.container as HTMLElement).getByRole('status').textContent).toContain(
      '6 selected'
    )
    await fireEvent.click(view.getByRole('button', { name: 'Next page' }))
    await fireEvent.click(view.getByRole('checkbox', { name: 'Edge node 7' }))
    expect(within(view.container as HTMLElement).getByRole('status').textContent).toContain(
      '7 selected'
    )
  })

  it('has no axe violations', async () => {
    const view = render(CardList, { props: { items, selectionMode: 'multiple' }, slots })
    await expectNoA11yViolations(view.container)
    view.unmount()
    const plain = render(Default)
    await expectNoA11yViolations(plain.container)
  })
})
