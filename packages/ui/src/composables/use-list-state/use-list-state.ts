import { computed, type ComputedRef, type MaybeRefOrGetter, toValue, watch } from 'vue'

import { useAnnouncer } from '../use-announcer'

export type ListStateView = 'loading' | 'error' | 'empty' | 'no-match' | 'ready'

export interface ListStateMessages {
  /** Spoken when loading starts. */
  loading: string
  /** Spoken when the list turns empty with no search narrowing it. */
  empty: string
  /** Spoken when a search or filter leaves no rows. */
  noMatch: string
  /** Builds the result count spoken when rows arrive or a search changes them. */
  count: (count: number) => string
}

export interface UseListStateOptions {
  /** The list is loading. */
  loading: MaybeRefOrGetter<boolean>
  /** Message of a failed load; empty when nothing failed. */
  error: MaybeRefOrGetter<string>
  /** Rows the list shows now. */
  count: MaybeRefOrGetter<number>
  /** A search or filter narrows the list. */
  filtered?: MaybeRefOrGetter<boolean>
  /** The next rows are loading. */
  loadingMore?: MaybeRefOrGetter<boolean>
  /** What is spoken for each state. */
  messages: MaybeRefOrGetter<ListStateMessages>
  /** Speak the state changes; false when another part already speaks them. */
  announce?: MaybeRefOrGetter<boolean>
}

export interface UseListStateReturn {
  /** The one state the list shows. */
  view: ComputedRef<ListStateView>
}

interface ListSnapshot {
  view: ListStateView
  count: number
  filtered: boolean
  loadingMore: boolean
}

const settledFrom = (next: ListSnapshot, previous: ListSnapshot): boolean =>
  previous.view === 'loading' || (previous.loadingMore && !next.loadingMore)

const spokenView = (next: ListSnapshot, previous?: ListSnapshot): ListStateView | null => {
  if (!previous) return next.view === 'loading' ? 'loading' : null
  const speaks = next.view !== 'ready' || next.filtered || settledFrom(next, previous)
  if (next.view !== previous.view) return speaks ? next.view : null
  return next.view === 'ready' && next.count !== previous.count && speaks ? 'ready' : null
}

export function useListState(options: UseListStateOptions): UseListStateReturn {
  const { announce } = useAnnouncer()

  const view = computed<ListStateView>(() => {
    if (toValue(options.loading)) return 'loading'
    if (toValue(options.error)) return 'error'
    if (toValue(options.count) > 0) return 'ready'
    return toValue(options.filtered) ? 'no-match' : 'empty'
  })

  const spoken = (next: ListStateView): string => {
    const messages = toValue(options.messages)
    if (next === 'loading') return messages.loading
    if (next === 'error') return toValue(options.error)
    if (next === 'empty') return messages.empty
    if (next === 'no-match') return messages.noMatch
    return messages.count(toValue(options.count))
  }

  const snapshot = (): ListSnapshot => ({
    view: view.value,
    count: toValue(options.count),
    filtered: Boolean(toValue(options.filtered)),
    loadingMore: Boolean(toValue(options.loadingMore))
  })

  watch(
    snapshot,
    (next, previous) => {
      const shown = spokenView(next, previous)
      if (shown && toValue(options.announce ?? true)) announce(spoken(shown))
    },
    { immediate: true }
  )

  return { view }
}
