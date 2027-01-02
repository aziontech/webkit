import { afterEach, describe, expect, it } from 'vitest'
import { effectScope, nextTick, ref } from 'vue'

import { useListState } from './use-list-state'

const spoken = () => document.querySelector('[data-azion-announcer]')?.textContent ?? ''

const messages = {
  loading: 'Loading',
  empty: 'No items',
  noMatch: 'No matches',
  count: (count: number) => `${count} results`
}

const setup = (initial: { loading?: boolean; error?: string; count?: number } = {}) => {
  const loading = ref(initial.loading ?? false)
  const error = ref(initial.error ?? '')
  const count = ref(initial.count ?? 0)
  const filtered = ref(false)
  const loadingMore = ref(false)
  const scope = effectScope()
  const state = scope.run(() =>
    useListState({ loading, error, count, filtered, loadingMore, messages })
  )!
  return { loading, error, count, filtered, loadingMore, scope, ...state }
}

afterEach(() => {
  document.querySelectorAll('[data-azion-announcer]').forEach((region) => region.remove())
})

describe('useListState', () => {
  it('picks one view: loading, then error, then empty or no match, then ready', () => {
    const list = setup({ loading: true, error: 'Failed', count: 3 })
    expect(list.view.value).toBe('loading')
    list.loading.value = false
    expect(list.view.value).toBe('error')
    list.error.value = ''
    expect(list.view.value).toBe('ready')
    list.count.value = 0
    expect(list.view.value).toBe('empty')
    list.filtered.value = true
    expect(list.view.value).toBe('no-match')
    list.scope.stop()
  })

  it('announces loading on start and the count when rows arrive', async () => {
    const list = setup({ loading: true })
    expect(spoken()).toBe('Loading')
    list.count.value = 4
    list.loading.value = false
    await nextTick()
    expect(spoken()).toBe('4 results')
    list.scope.stop()
  })

  it('announces a failed load with its message', async () => {
    const list = setup({ loading: true })
    list.error.value = 'Could not load the regions.'
    list.loading.value = false
    await nextTick()
    expect(spoken()).toBe('Could not load the regions.')
    list.scope.stop()
  })

  it('announces the result count while filtered, and no match at zero', async () => {
    const list = setup({ count: 10 })
    list.filtered.value = true
    list.count.value = 2
    await nextTick()
    expect(spoken()).toBe('2 results')
    list.count.value = 0
    await nextTick()
    expect(spoken()).toBe('No matches')
    list.scope.stop()
  })

  it('stays quiet when an unfiltered list changes size, and speaks after loading more', async () => {
    const list = setup({ count: 10 })
    list.count.value = 11
    await nextTick()
    expect(spoken()).toBe('')
    list.loadingMore.value = true
    await nextTick()
    list.loadingMore.value = false
    list.count.value = 20
    await nextTick()
    expect(spoken()).toBe('20 results')
    list.scope.stop()
  })

  it('announces the empty state when the last row goes away', async () => {
    const list = setup({ count: 1 })
    list.count.value = 0
    await nextTick()
    expect(spoken()).toBe('No items')
    list.scope.stop()
  })

  it('stays quiet when another part already speaks the state', async () => {
    const announce = ref(false)
    const loading = ref(true)
    const count = ref(0)
    const scope = effectScope()
    scope.run(() => useListState({ loading, error: '', count, messages, announce }))
    expect(spoken()).toBe('')
    count.value = 4
    loading.value = false
    await nextTick()
    expect(spoken()).toBe('')
    scope.stop()
  })
})
