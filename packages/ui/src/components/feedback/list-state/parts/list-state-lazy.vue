<script setup lang="ts">
  import { defineAsyncComponent, provide } from 'vue'

  import { useListState } from '../../../../composables/use-list-state'
  import { useListStateMessages } from '../composables/use-list-state-messages'
  import { ListStateAnnouncerInjectionKey } from '../injection-key'
  import type { ListStateProps } from '../list-state.vue'

  defineOptions({ name: 'ListStateLazy', inheritAttrs: false })

  export type ListStateLazyProps = Pick<
    ListStateProps,
    | 'loading'
    | 'loadingLabel'
    | 'error'
    | 'count'
    | 'filtered'
    | 'loadingMore'
    | 'emptyTitle'
    | 'noMatch'
    | 'size'
  >

  const props = withDefaults(defineProps<ListStateLazyProps>(), {
    loading: false,
    loadingLabel: '',
    error: '',
    count: 0,
    filtered: false,
    loadingMore: false,
    emptyTitle: '',
    noMatch: '',
    size: 'medium'
  })

  const slots = defineSlots<{
    /** Replaces the loading row, for placeholder rows that keep the list's shape. */
    loading(): unknown
    /** Replaces the failed state; `retry` emits the `retry` event, as the default Try again does. */
    error(props: { message: string; retry: (event: MouseEvent) => void }): unknown
    /** Replaces the no-data state (not the no-match state). */
    empty(): unknown
    /** The no-match state's action, such as Clear search or Clear filters. */
    'no-match-actions'(): unknown
  }>()

  const ListState = defineAsyncComponent(() => import('../list-state.vue'))
  if (props.size === 'medium') void import('../../empty-state/empty-state.vue')

  const { messages } = useListStateMessages(() => props)

  useListState({
    loading: () => props.loading,
    error: () => props.error,
    count: () => props.count,
    filtered: () => props.filtered,
    loadingMore: () => props.loadingMore,
    messages
  })

  provide(ListStateAnnouncerInjectionKey, true)
</script>

<template>
  <ListState v-bind="{ ...$attrs, ...props }">
    <template
      v-if="slots.loading"
      #loading
    >
      <slot name="loading" />
    </template>
    <template
      v-if="slots.error"
      #error="errorProps"
    >
      <slot
        name="error"
        v-bind="errorProps"
      />
    </template>
    <template
      v-if="slots.empty"
      #empty
    >
      <slot name="empty" />
    </template>
    <template
      v-if="slots['no-match-actions']"
      #no-match-actions
    >
      <slot name="no-match-actions" />
    </template>
  </ListState>
</template>
