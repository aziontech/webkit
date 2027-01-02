import { computed, type ComputedRef, type MaybeRefOrGetter, toValue } from 'vue'

import type { ListStateMessages } from '../../../../composables/use-list-state'
import { useTranslate } from '../../../../composables/use-translate'
import * as en from '../../../../locales/en'

export interface ListStateMessageLabels {
  /** Text of the loading state; empty uses the locale catalog. */
  loadingLabel: string
  /** Title of the empty state; empty uses the locale catalog. */
  emptyTitle: string
  /** Text of the no-match state; empty uses the locale catalog. */
  noMatch: string
}

export interface UseListStateMessagesReturn {
  /** The loading text shown and spoken. */
  loadingText: ComputedRef<string>
  /** The empty title shown and spoken. */
  emptyText: ComputedRef<string>
  /** The no-match text shown and spoken. */
  noMatchText: ComputedRef<string>
  /** What `useListState` speaks for each state. */
  messages: ComputedRef<ListStateMessages>
}

export function useListStateMessages(
  labels: MaybeRefOrGetter<ListStateMessageLabels>
): UseListStateMessagesReturn {
  const { t } = useTranslate({ listState: en.listState })
  const loadingText = computed(() => toValue(labels).loadingLabel || t('listState.loading'))
  const emptyText = computed(() => toValue(labels).emptyTitle || t('listState.emptyTitle'))
  const noMatchText = computed(() => toValue(labels).noMatch || t('listState.noMatch'))
  const messages = computed<ListStateMessages>(() => ({
    loading: loadingText.value,
    empty: emptyText.value,
    noMatch: noMatchText.value,
    count: (count: number) => t('listState.count', { count })
  }))
  return { loadingText, emptyText, noMatchText, messages }
}
