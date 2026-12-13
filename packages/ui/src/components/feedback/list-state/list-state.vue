<script setup lang="ts">
  import { computed, defineAsyncComponent, nextTick, onMounted, ref, useAttrs, watch } from 'vue'

  import { useListState } from '../../../composables/use-list-state'
  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import Button from '../../action/button/button.vue'
  import Spinner from '../spinner/spinner.vue'

  defineOptions({ name: 'ListState', inheritAttrs: false })

  /** Size token: `small` is one line per state for a picker panel, `medium` the centred block for a table or tree. */
  export type ListStateSize = 'small' | 'medium'

  /** The state the part shows, mirrored on `data-type`. */
  export type ListStateType = 'loading' | 'error' | 'empty' | 'no-match' | 'load-more'

  export interface ListStateProps {
    /** The list is loading: the loading row (or the `loading` slot) stands in for every other state. */
    loading?: boolean
    /** Text of the loading row and of its announcement. Empty uses the locale catalog. */
    loadingLabel?: string
    /** Message of a failed load. Non-empty shows the failed state with a Try again button that emits `retry`. */
    error?: string
    /** More rows exist after the last one: a Load more button emits `load-more`. */
    moreRows?: boolean
    /** The next rows are loading: a loading-more row replaces the Load more button. */
    loadingMore?: boolean
    /** Title shown when the list has no rows and no search narrows it. Empty uses the locale catalog. */
    emptyTitle?: string
    /** Supporting line under the empty title. */
    emptyDescription?: string
    /** Text shown when a search or filter leaves no rows. Empty uses the locale catalog. */
    noMatch?: string
    /** Supporting line under the no-match text, such as how to widen the search. */
    noMatchDescription?: string
    /** Rows the list shows now. Zero shows the empty or no-match state; a change while filtered is announced as a result count. */
    count?: number
    /** A search or filter narrows the list, so zero rows reads as no match and a new count is announced. */
    filtered?: boolean
    /** Size token: `small` is one line per state for a picker panel, `medium` the centred `EmptyState` block for a table or tree. */
    size?: ListStateSize
  }

  const props = withDefaults(defineProps<ListStateProps>(), {
    loading: false,
    loadingLabel: '',
    error: '',
    moreRows: false,
    loadingMore: false,
    emptyTitle: '',
    emptyDescription: '',
    noMatch: '',
    noMatchDescription: '',
    count: 0,
    filtered: false,
    size: 'medium'
  })

  const emit = defineEmits<{
    retry: [event: MouseEvent]
    'load-more': [event: MouseEvent]
  }>()

  defineSlots<{
    /** Replaces the loading row, for placeholder rows that keep the list's shape. */
    loading(): unknown
    /** Replaces the failed state; `retry` emits the `retry` event, as the default Try again does. */
    error(props: { message: string; retry: (event: MouseEvent) => void }): unknown
    /** Replaces the no-data state (not the no-match state). */
    empty(): unknown
    /** The no-match state's action, such as Clear search or Clear filters. */
    'no-match-actions'(): unknown
  }>()

  const loadEmptyState = () => import('../empty-state/empty-state.vue')
  const EmptyState = defineAsyncComponent(loadEmptyState)

  const attrs = useAttrs()
  const { t } = useTranslate({ listState: en.listState })

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'list-state')

  const loadingText = computed(() => props.loadingLabel || t('listState.loading'))
  const emptyText = computed(() => props.emptyTitle || t('listState.emptyTitle'))
  const noMatchText = computed(() => props.noMatch || t('listState.noMatch'))

  const { view } = useListState({
    loading: () => props.loading,
    error: () => props.error,
    count: () => props.count,
    filtered: () => props.filtered,
    loadingMore: () => props.loadingMore,
    messages: () => ({
      loading: loadingText.value,
      empty: emptyText.value,
      noMatch: noMatchText.value,
      count: (count: number) => t('listState.count', { count })
    })
  })

  const shown = computed<ListStateType | null>(() => {
    if (view.value !== 'ready') return view.value
    return props.moreRows || props.loadingMore ? 'load-more' : null
  })

  const rootEl = ref<HTMLElement | null>(null)
  let focusRoot = false

  const retry = (event: MouseEvent): void => {
    focusRoot = Boolean(rootEl.value?.contains(document.activeElement))
    emit('retry', event)
  }

  const loadMore = (event: MouseEvent): void => {
    if (!props.loadingMore) emit('load-more', event)
  }

  onMounted(() => {
    if (props.size === 'medium') void loadEmptyState()
  })

  watch(shown, async (next) => {
    if (!focusRoot || next === 'error') return
    focusRoot = false
    await nextTick()
    rootEl.value?.focus()
  })

  const ROW_CLASS =
    'flex min-h-8 items-center gap-(--spacing-xs) px-(--spacing-xs) text-start text-body-sm text-(--text-muted)'
  const FOOT_CLASS = 'flex min-h-10 items-center justify-center px-(--spacing-sm) py-(--spacing-xs)'
</script>

<template>
  <div
    v-if="shown"
    v-bind="$attrs"
    :data-testid="testId"
    data-slot="list-state"
    :data-size="size"
    :data-type="shown"
    tabindex="-1"
    ref="rootEl"
    class="flex w-full flex-col rounded-(--shape-control) outline-none focus-ring-inset"
  >
    <div
      v-if="shown === 'loading'"
      :data-testid="`${testId}__loading`"
      data-slot="list-state-loading"
    >
      <slot name="loading">
        <div
          :class="ROW_CLASS"
          :data-size="size"
          class="data-[size=medium]:min-h-10 data-[size=medium]:justify-center"
        >
          <Spinner class="size-3.5" />
          <span>{{ loadingText }}</span>
        </div>
      </slot>
    </div>
    <div
      v-else-if="shown === 'error'"
      :data-testid="`${testId}__error`"
      data-slot="list-state-error"
    >
      <slot
        name="error"
        :message="error"
        :retry="retry"
      >
        <div
          v-if="size === 'small'"
          :class="ROW_CLASS"
          class="text-(--text-default)"
        >
          <i
            class="az az-circle-alert shrink-0 text-(--danger-mark)"
            aria-hidden="true"
          />
          <bdi class="min-w-0 flex-1">{{ error }}</bdi>
          <Button
            variant="ghost"
            size="small"
            :label="t('listState.retry')"
            :data-testid="`${testId}__retry`"
            @click="retry"
          />
        </div>
        <EmptyState
          v-else
          role="none"
          severity="danger"
          size="small"
          icon="az az-circle-alert"
          :title="t('listState.errorTitle')"
          :description="error"
        >
          <template #actions>
            <Button
              variant="secondary"
              size="small"
              icon="az az-refresh"
              :label="t('listState.retry')"
              :data-testid="`${testId}__retry`"
              @click="retry"
            />
          </template>
        </EmptyState>
      </slot>
    </div>
    <div
      v-else-if="shown === 'empty'"
      :data-testid="`${testId}__empty`"
      data-slot="list-state-empty"
    >
      <slot name="empty">
        <div
          v-if="size === 'small'"
          :class="ROW_CLASS"
          class="flex-wrap"
        >
          <span>{{ emptyText }}</span>
          <span v-if="emptyDescription">{{ emptyDescription }}</span>
        </div>
        <EmptyState
          v-else
          role="none"
          size="small"
          :title="emptyText"
          :description="emptyDescription"
        />
      </slot>
    </div>
    <div
      v-else-if="shown === 'no-match'"
      :data-testid="`${testId}__no-match`"
      data-slot="list-state-no-match"
    >
      <div
        v-if="size === 'small'"
        :class="ROW_CLASS"
        class="flex-wrap"
      >
        <span>{{ noMatchText }}</span>
        <span v-if="noMatchDescription">{{ noMatchDescription }}</span>
        <slot name="no-match-actions" />
      </div>
      <EmptyState
        v-else
        role="none"
        size="small"
        icon="az az-search"
        :title="noMatchText"
        :description="noMatchDescription"
      >
        <template
          v-if="$slots['no-match-actions']"
          #actions
        >
          <slot name="no-match-actions" />
        </template>
      </EmptyState>
    </div>
    <div
      v-else
      data-slot="list-state-load-more"
      :class="FOOT_CLASS"
    >
      <Button
        variant="ghost"
        size="small"
        :label="t('listState.loadMore')"
        :loading="loadingMore"
        :loading-label="t('listState.loadingMore')"
        :data-testid="`${testId}__load-more`"
        @click="loadMore"
      />
    </div>
  </div>
</template>
