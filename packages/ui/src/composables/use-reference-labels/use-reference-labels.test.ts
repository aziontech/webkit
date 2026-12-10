import { cleanup, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createSSRApp, defineComponent, h, nextTick, type Ref, ref } from 'vue'
import { renderToString } from 'vue/server-renderer'

import ConfigProvider from '../../components/layout/config-provider/config-provider.vue'
import { LOCALES } from '../../test/locales'
import {
  type ReferenceLabelId,
  type ReferenceLabelOption,
  useReferenceLabels,
  type UseReferenceLabelsOptions,
  type UseReferenceLabelsReturn
} from './index'

afterEach(() => cleanup())

const functions: ReferenceLabelOption[] = [
  { id: 41, label: 'image-resizer' },
  { id: 42, label: 'header-rewrite' }
]

type Options = Omit<UseReferenceLabelsOptions, 'ids' | 'noun'>

const mount = (ids: Ref<(ReferenceLabelId | null)[]>, options: Options, locale = '') => {
  const api: { current?: UseReferenceLabelsReturn } = {}
  const Host = defineComponent({
    setup() {
      const labels = useReferenceLabels({ ids, noun: 'function', ...options })
      api.current = labels
      return () =>
        h(
          'ul',
          ids.value.map((id) => h('li', { 'data-state': labels.stateOf(id) }, labels.labelOf(id)))
        )
    }
  })
  const view = render(
    defineComponent({
      setup: () => () =>
        locale
          ? h(ConfigProvider, { locale, catalogs: LOCALES }, { default: () => h(Host) })
          : h(Host)
    })
  )
  const rows = () => [...view.container.querySelectorAll('li')].map((li) => li.textContent)
  const states = () => [...view.container.querySelectorAll('li')].map((li) => li.dataset.state)
  return { view, rows, states, api: () => api.current! }
}

describe('useReferenceLabels', () => {
  it('answers from known names and never calls load for them', async () => {
    const load = vi.fn(async () => [])
    const { rows, states } = mount(ref([41, '42']), { known: functions, load })
    await nextTick()
    expect(rows()).toEqual(['image-resizer', 'header-rewrite'])
    expect(states()).toEqual(['resolved', 'resolved'])
    expect(load).not.toHaveBeenCalled()
  })

  it('batches every unanswered id into one load call after mount', async () => {
    const load = vi.fn(async (ids: string[]) =>
      ids.filter((id) => id !== '9').map((id) => ({ id, label: `function-${id}` }))
    )
    const ids = ref<(ReferenceLabelId | null)[]>([41, 7, 8, 9, 7, null])
    const { rows, states, api } = mount(ids, { known: functions, load })
    await waitFor(() => expect(states()).not.toContain('loading'))
    expect(load).toHaveBeenCalledTimes(1)
    expect(load.mock.calls[0][0]).toEqual(['7', '8', '9'])
    expect(rows()).toEqual([
      'image-resizer',
      'function-7',
      'function-8',
      'Unknown function (ID 9)',
      'function-7',
      ''
    ])
    expect(states()[5]).toBe('none')
    expect(api().loading.value).toBe(false)
  })

  it('shows the id while loading, never Unknown for a lookup not run', async () => {
    let finish: (value: ReferenceLabelOption[]) => void = () => {}
    const load = vi.fn(() => new Promise<ReferenceLabelOption[]>((resolve) => (finish = resolve)))
    const { rows, states, api } = mount(ref([1797]), { load })
    await nextTick()
    expect(rows()).toEqual(['1797'])
    expect(states()).toEqual(['loading'])
    expect(api().loading.value).toBe(true)
    finish([{ id: 1797, label: 'office-network' }])
    await waitFor(() => expect(rows()).toEqual(['office-network']))
  })

  it('tells a failed lookup from a missing id, and reload asks again', async () => {
    const load = vi
      .fn<(ids: string[]) => Promise<ReferenceLabelOption[]>>()
      .mockRejectedValueOnce(new Error('503'))
      .mockResolvedValueOnce([{ id: 5, label: 'edge-firewall' }])
    const { rows, states, api } = mount(ref([5, 6]), { load })
    await waitFor(() => expect(states()).toEqual(['error', 'error']))
    expect(rows()).toEqual(['Name unavailable (ID 5)', 'Name unavailable (ID 6)'])
    expect((api().error.value as Error).message).toBe('503')
    await api().reload()
    await nextTick()
    expect(rows()).toEqual(['edge-firewall', 'Unknown function (ID 6)'])
    expect(states()).toEqual(['resolved', 'missing'])
    expect(api().error.value).toBeNull()
    expect(load).toHaveBeenCalledTimes(2)
  })

  it('keeps a shown name while reload runs and drops the answer of an older lookup', async () => {
    const answers: Array<(value: ReferenceLabelOption[]) => void> = []
    const load = vi.fn(
      () => new Promise<ReferenceLabelOption[]>((resolve) => answers.push(resolve))
    )
    const { rows, api } = mount(ref([3]), { load })
    await waitFor(() => expect(answers).toHaveLength(1))
    answers[0]([{ id: 3, label: 'old-name' }])
    await waitFor(() => expect(rows()).toEqual(['old-name']))
    const first = api().reload()
    const second = api().reload()
    await nextTick()
    expect(rows()).toEqual(['old-name'])
    answers[1]([{ id: 3, label: 'stale-name' }])
    answers[2]([{ id: 3, label: 'new-name' }])
    await Promise.all([first, second])
    await nextTick()
    expect(rows()).toEqual(['new-name'])
  })

  it('waits for knownLoading, then looks up only what the known names leave', async () => {
    const known = ref<ReferenceLabelOption[]>([])
    const knownLoading = ref(true)
    const load = vi.fn(async (ids: string[]) => ids.map((id) => ({ id, label: `fn-${id}` })))
    const { rows, states } = mount(ref([41, 50]), { known, knownLoading, load })
    await nextTick()
    expect(states()).toEqual(['loading', 'loading'])
    expect(load).not.toHaveBeenCalled()
    known.value = functions
    knownLoading.value = false
    await waitFor(() => expect(rows()).toEqual(['image-resizer', 'fn-50']))
    expect(load).toHaveBeenCalledWith(
      ['50'],
      expect.objectContaining({ signal: expect.any(AbortSignal) })
    )
  })

  it('without load, an id the known names do not answer is missing', async () => {
    const { rows, states } = mount(ref([41, 77]), { known: functions })
    await nextTick()
    expect(rows()).toEqual(['image-resizer', 'Unknown function (ID 77)'])
    expect(states()).toEqual(['resolved', 'missing'])
  })

  it('ignores an empty label, an id it did not ask for and a repeated entry', async () => {
    const load = vi.fn(async () => [
      { id: 1, label: '  ' },
      { id: 2, label: 'first' },
      { id: 2, label: 'second' },
      { id: 99, label: 'not-asked' }
    ])
    const { rows } = mount(ref([1, 2]), { load })
    await waitFor(() => expect(rows()).toEqual(['Unknown function (ID 1)', 'first']))
  })

  it('aborts a running lookup when the screen unmounts', async () => {
    let signal: AbortSignal | undefined
    const load = vi.fn((_ids: string[], context: { signal: AbortSignal }) => {
      signal = context.signal
      return new Promise<ReferenceLabelOption[]>(() => {})
    })
    const { view } = mount(ref([1]), { load })
    await waitFor(() => expect(signal).toBeDefined())
    view.unmount()
    expect(signal?.aborted).toBe(true)
  })

  it('reads the locale of the nearest ConfigProvider', async () => {
    const { rows } = mount(ref([8]), { load: async () => [] }, 'pt-BR')
    await waitFor(() => expect(rows()).toEqual(['Não encontrado: function (ID 8)']))
  })

  it('prints the ids on the server and loads nothing there', async () => {
    const load = vi.fn(async () => [])
    const app = createSSRApp({
      setup() {
        const labels = useReferenceLabels({ ids: [12], noun: 'function', load })
        return () => h('span', labels.labelOf(12))
      }
    })
    const html = await renderToString(app)
    expect(html).toContain('12')
    expect(load).not.toHaveBeenCalled()
  })
})
