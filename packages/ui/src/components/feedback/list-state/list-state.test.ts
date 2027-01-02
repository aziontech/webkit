import { fireEvent, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { h, nextTick } from 'vue'

import Default from '../../../../examples/list-state/default.vue'
import ErrorExample from '../../../../examples/list-state/error.vue'
import Loading from '../../../../examples/list-state/loading.vue'
import Sizes from '../../../../examples/list-state/sizes.vue'
import WithLoadMore from '../../../../examples/list-state/with-load-more.vue'
import { recordAnnouncements } from '../../../test/announcer'
import { expectNoA11yViolations } from '../../../test/axe'
import ListState from './list-state.vue'
import ListStateLazy from './parts/list-state-lazy.vue'

const spoken = () => document.querySelector('[data-azion-announcer]')?.textContent ?? ''

afterEach(() => {
  document.querySelectorAll('[data-azion-announcer]').forEach((region) => region.remove())
})

describe('ListState', () => {
  it.each([
    ['Default', Default],
    ['Sizes', Sizes],
    ['Loading', Loading],
    ['Error', ErrorExample],
    ['WithLoadMore', WithLoadMore]
  ])('the %s example renders without axe violations', async (_, example) => {
    const { container } = render(example)
    await expectNoA11yViolations(container)
  })

  it('falls back to its own test id and data-slot, and the consumer test id wins', () => {
    const { getByTestId, unmount } = render(ListState)
    const root = getByTestId('list-state')
    expect(root.dataset['slot']).toBe('list-state')
    expect(root.dataset['size']).toBe('medium')
    unmount()
    const custom = render(ListState, { attrs: { 'data-testid': 'regions-state' } })
    expect(custom.getByTestId('regions-state__empty')).toBeTruthy()
  })

  it('shows one state in contract order and mirrors it on data-type', async () => {
    const { getByTestId, rerender } = render(ListState, {
      props: { loading: true, error: 'Failed', count: 0 }
    })
    expect(getByTestId('list-state').dataset['type']).toBe('loading')
    await rerender({ loading: false, error: 'Failed', count: 0 })
    expect(getByTestId('list-state').dataset['type']).toBe('error')
    await rerender({ loading: false, error: '', count: 0, filtered: true })
    expect(getByTestId('list-state').dataset['type']).toBe('no-match')
    await rerender({ loading: false, error: '', count: 0, filtered: false })
    expect(getByTestId('list-state').dataset['type']).toBe('empty')
    await rerender({ loading: false, error: '', count: 3, filtered: false, moreRows: true })
    expect(getByTestId('list-state').dataset['type']).toBe('load-more')
  })

  it('renders nothing while ready with no more rows', () => {
    const { container } = render(ListState, { props: { count: 4 } })
    expect(container.querySelector('[data-slot="list-state"]')).toBeNull()
  })

  it('uses the texts it is given and the catalog otherwise', async () => {
    const { getByTestId, rerender } = render(ListState, {
      props: { count: 0, emptyTitle: 'No regions yet', emptyDescription: 'Add one.' }
    })
    await waitFor(() =>
      expect(getByTestId('list-state__empty').textContent).toContain('No regions yet')
    )
    expect(getByTestId('list-state__empty').textContent).toContain('Add one.')
    await rerender({ count: 0, filtered: true })
    await waitFor(() =>
      expect(getByTestId('list-state__no-match').textContent).toContain('No matches')
    )
    await rerender({ loading: true, loadingLabel: 'Loading regions' })
    expect(getByTestId('list-state__loading').textContent).toContain('Loading regions')
  })

  it('renders the no-match description and the no-match-actions slot at both sizes, only while no match', async () => {
    const slots = {
      'no-match-actions': '<button type="button">Clear search</button>'
    }
    const medium = render(ListState, {
      props: { count: 0, filtered: true, noMatchDescription: 'Check the spelling.' },
      slots
    })
    const block = medium.getByTestId('list-state__no-match')
    await waitFor(() => expect(block.textContent).toContain('Check the spelling.'))
    expect(block.querySelector('[data-testid="empty-state__actions"] button')?.textContent).toBe(
      'Clear search'
    )
    await medium.rerender({ count: 0, filtered: false, noMatchDescription: 'Check the spelling.' })
    expect(medium.queryByText('Clear search')).toBeNull()
    medium.unmount()
    const small = render(ListState, {
      props: { size: 'small', count: 0, filtered: true, noMatchDescription: 'Check the spelling.' },
      slots
    })
    const row = small.getByTestId('list-state__no-match')
    expect(row.textContent).toContain('Check the spelling.')
    expect(row.querySelector('button')?.textContent).toBe('Clear search')
    expect(small.container.querySelector('[data-testid="empty-state"]')).toBeNull()
  })

  it('loads the EmptyState of the medium block on demand and draws it once it arrives', async () => {
    const { findByTestId, getByTestId } = render(ListState, {
      props: { count: 0, emptyTitle: 'No regions yet' }
    })
    expect(getByTestId('list-state').dataset['type']).toBe('empty')
    const block = await findByTestId('empty-state')
    expect(block.textContent).toContain('No regions yet')
    expect(block.getAttribute('role')).toBe('none')
  })

  it('draws the state titles of the medium block at headingLevel', async () => {
    const { findByTestId, rerender } = render(ListState, {
      props: { count: 0, emptyTitle: 'No chats yet' }
    })
    expect((await findByTestId('empty-state__title')).tagName).toBe('H2')
    await rerender({ count: 0, emptyTitle: 'No chats yet', headingLevel: 3 })
    await waitFor(async () => expect((await findByTestId('empty-state__title')).tagName).toBe('H3'))
    await rerender({ error: 'Timeout', headingLevel: 4 })
    await waitFor(async () => expect((await findByTestId('empty-state__title')).tagName).toBe('H4'))
  })

  it('draws the host empty icon and failed title on the medium block, and the catalog title otherwise', async () => {
    const { findByTestId, queryByTestId, rerender } = render(ListState, {
      props: { count: 0, emptyTitle: 'No chats yet', emptyIcon: 'az az-comments' }
    })
    const icon = await findByTestId('empty-state__icon')
    expect(icon.querySelector('i')?.className).toContain('az-comments')
    await rerender({ count: 0, emptyIcon: '' })
    await waitFor(() => expect(queryByTestId('empty-state__icon')).toBeNull())
    await rerender({ error: 'Timeout', errorTitle: 'Could not load the chats' })
    await waitFor(() =>
      expect(queryByTestId('empty-state__title')?.textContent).toContain('Could not load the chats')
    )
    await rerender({ error: 'Timeout', errorTitle: '' })
    await waitFor(() =>
      expect(queryByTestId('empty-state__title')?.textContent).toContain('Could not load the list')
    )
  })

  it('renders one line per state at the small size, with no EmptyState block', async () => {
    const { container, getByTestId } = render(ListState, {
      props: { size: 'small', error: 'Could not load.' }
    })
    expect(getByTestId('list-state__error').textContent).toContain('Could not load.')
    expect(container.querySelector('[data-testid="empty-state"]')).toBeNull()
  })

  it('shows Try again only while the host listens to retry, at both sizes', async () => {
    const medium = render(ListState, { props: { error: 'Could not load.' } })
    await medium.findByTestId('empty-state__title')
    expect(medium.queryByTestId('list-state__retry')).toBeNull()
    medium.unmount()
    const small = render(ListState, { props: { size: 'small', error: 'Could not load.' } })
    expect(small.queryByTestId('list-state__retry')).toBeNull()
    small.unmount()
    const listened = render(ListState, {
      props: { size: 'small', error: 'Could not load.' },
      attrs: { onRetry: () => undefined }
    })
    expect(listened.getByTestId('list-state__retry')).toBeTruthy()
  })

  it('emits retry from Try again with the click event, and moves focus to itself while loading', async () => {
    const { findByTestId, getByTestId, emitted, rerender } = render(ListState, {
      props: { error: 'Could not load.' },
      attrs: { onRetry: () => undefined }
    })
    const button = await findByTestId('list-state__retry')
    button.focus()
    await fireEvent.click(button)
    expect(emitted<unknown[]>('retry')?.[0]?.[0]).toBeInstanceOf(MouseEvent)
    await rerender({ error: '', loading: true })
    await nextTick()
    expect(document.activeElement).toBe(getByTestId('list-state'))
  })

  it('emits load-more from Load more, and holds the button in its loading state while loadingMore', async () => {
    const { getByTestId, emitted, rerender } = render(ListState, {
      props: { count: 3, moreRows: true }
    })
    await fireEvent.click(getByTestId('list-state__load-more'))
    expect(emitted('load-more')).toHaveLength(1)
    expect(emitted<unknown[]>('load-more')?.[0]?.[0]).toBeInstanceOf(MouseEvent)
    await rerender({ count: 3, moreRows: true, loadingMore: true })
    const button = getByTestId('list-state__load-more')
    expect(button.getAttribute('aria-busy')).toBe('true')
    await fireEvent.click(button)
    expect(emitted('load-more')).toHaveLength(1)
  })

  it('names the next page with moreCount and falls back to Load more at zero', async () => {
    const { getByTestId, rerender } = render(ListState, {
      props: { count: 3, moreRows: true, moreCount: 10 }
    })
    expect(getByTestId('list-state__load-more').textContent?.trim()).toBe('Load 10 more')
    await rerender({ count: 3, moreRows: true, moreCount: 0 })
    expect(getByTestId('list-state__load-more').textContent?.trim()).toBe('Load more')
  })

  it('hands the failed state to the error slot with the message and retry', async () => {
    const { getByText, emitted } = render(ListState, {
      props: { error: 'Offline' },
      slots: {
        error: `<template #error="{ message, retry }"><button type="button" @click="retry">{{ message }} again</button></template>`
      }
    })
    await fireEvent.click(getByText('Offline again'))
    expect(emitted('retry')).toHaveLength(1)
  })

  it('speaks a failed or empty medium state once, through the announcer only', async () => {
    const { container, rerender } = render(ListState, { props: { size: 'medium', loading: true } })
    await rerender({ size: 'medium', loading: false, error: 'Offline' })
    await nextTick()
    expect(spoken()).toContain('Offline')
    const live = '[role="alert"], [role="status"], [aria-live]'
    await waitFor(() => expect(container.querySelector('[data-slot="empty-state"]')).not.toBeNull())
    expect(container.querySelector(live)).toBeNull()
    await rerender({ size: 'medium', error: '', count: 0 })
    await nextTick()
    expect(container.querySelector('[data-slot="empty-state"]')).not.toBeNull()
    expect(container.querySelector(live)).toBeNull()
    await rerender({ size: 'medium', error: '', count: 0, filtered: true })
    await nextTick()
    expect(container.querySelector('[data-slot="empty-state"]')).not.toBeNull()
    expect(container.querySelector(live)).toBeNull()
  })

  it('announces through the shared live region and writes none of its own', async () => {
    const { container, rerender } = render(ListState, { props: { loading: true } })
    expect(spoken()).toBe('Loading')
    expect(container.querySelector('[aria-live]')).toBeNull()
    await rerender({ loading: false, count: 5 })
    await nextTick()
    expect(spoken()).toBe('5 results')
    await rerender({ loading: false, count: 0, filtered: true })
    await nextTick()
    expect(spoken()).toBe('No matches')
  })

  it('speaks a host state that changes before the on-demand part arrives, once', async () => {
    const { messages, stop } = recordAnnouncements()
    const view = render(ListStateLazy, {
      props: { loading: true },
      attrs: { 'data-testid': 'host__state' }
    })
    expect(spoken()).toBe('Loading')
    await view.rerender({ loading: false, error: 'Offline' })
    expect(spoken()).toBe('Offline')
    await view.findByTestId('host__state')
    await view.rerender({ loading: false, error: '', count: 0, filtered: true })
    await nextTick()
    stop()
    expect(messages).toEqual(['Loading', 'Offline', 'No matches'])
  })

  it('keeps a list nested in a hosted state speaking for itself', async () => {
    const view = render(ListStateLazy, {
      props: { count: 0 },
      slots: {
        empty: () => h(ListState, { loading: true, loadingLabel: 'Loading regions', size: 'small' })
      }
    })
    await waitFor(() => expect(spoken()).toBe('Loading regions'))
    expect(view.container.textContent).toContain('Loading regions')
  })
})
