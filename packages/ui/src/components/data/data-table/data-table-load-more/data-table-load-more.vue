<script setup lang="ts">
  import { computed, nextTick, onScopeDispose, ref, useAttrs, watch } from 'vue'

  import { useAnnouncer } from '../../../../composables/use-announcer'
  import { scrollParent } from '../../../../composables/use-lazy-chunks'
  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import Button from '../../../action/button/button.vue'
  import { useDataTableContext } from '../composables/use-data-table-context'
  import { LAZY_MARGIN } from '../composables/use-data-table-lazy-rows'
  import { focusRowAt } from '../lib/focus-row-at'

  defineOptions({
    name: 'DataTableLoadMore',
    inheritAttrs: false
  })

  export interface DataTableLoadMoreProps {
    /** More rows exist after the last one: `load-more` fires as the end of the rows nears the viewport, and a Load more button is offered. False shows the end line once more rows were requested. */
    moreRows?: boolean
    /** The next rows are loading: the button shows a spinner and `Loading more rows` (it stays mounted, so focus stays on it) and further requests wait. */
    loadingMore?: boolean
  }

  const props = withDefaults(defineProps<DataTableLoadMoreProps>(), {
    moreRows: false,
    loadingMore: false
  })

  const emit = defineEmits<{
    'load-more': [event: Event]
  }>()

  const attrs = useAttrs()
  const { t } = useTranslate({ dataTable: en.dataTable })
  const { announce } = useAnnouncer()
  const ctx = useDataTableContext()
  const { rowTotal, lazy } = ctx.loadMore

  const testId = computed<string>(
    () => (attrs['data-testid'] as string | undefined) ?? 'data-table-load-more'
  )

  const requested = ref<boolean>(false)
  const shown = computed<boolean>(
    () =>
      !ctx.loading.value &&
      rowTotal.value > 0 &&
      (props.moreRows || props.loadingMore || requested.value)
  )
  const armed = computed<boolean>(
    () => shown.value && props.moreRows && !props.loadingMore && !lazy.value
  )
  const rootEl = ref<HTMLElement | null>(null)
  let focusFrom: number | null = null
  let askedAt: number | null = null
  const requestMore = (event: Event = new Event('load-more')): void => {
    if (!props.moreRows || props.loadingMore || ctx.loading.value) return
    requested.value = true
    askedAt = rowTotal.value
    const active = globalThis.document?.activeElement
    focusFrom = active && rootEl.value?.contains(active) ? rowTotal.value : null
    emit('load-more', event)
  }
  const restoreFocus = async (): Promise<void> => {
    const from = focusFrom
    focusFrom = null
    await nextTick()
    const root = rootEl.value
    if (from === null || !root) return
    const active = globalThis.document.activeElement
    if (active && active !== globalThis.document.body && !root.contains(active)) return
    if (rowTotal.value > from && focusRowAt(root, from)) return
    root.querySelector<HTMLElement>('button')?.focus()
  }

  const sentinelEl = ref<HTMLElement | null>(null)
  let observer: IntersectionObserver | null = null
  const observe = (): void => {
    observer?.disconnect()
    observer = null
    const el = sentinelEl.value
    if (!el || !armed.value || typeof IntersectionObserver === 'undefined') return
    observer = new IntersectionObserver(
      (entries) => {
        if (!entries[entries.length - 1]?.isIntersecting) askedAt = null
        else if (askedAt !== rowTotal.value) requestMore()
      },
      { root: scrollParent(el), rootMargin: `${LAZY_MARGIN}px` }
    )
    observer.observe(el)
  }
  watch([rowTotal, () => props.moreRows, ctx.loading], () => {
    askedAt = null
  })
  watch([sentinelEl, armed, rowTotal], observe, { flush: 'post' })
  watch(
    () => props.loadingMore,
    (value) => ctx.loadMore.setLoading(value),
    { immediate: true }
  )
  watch(
    () => props.loadingMore,
    (value, was) => was && !value && void restoreFocus(),
    { flush: 'post' }
  )
  watch(
    () => props.loadingMore,
    (value) => value && announce(t('dataTable.loadingMore'))
  )
  onScopeDispose(() => {
    observer?.disconnect()
    ctx.loadMore.setLoading(false)
  })
</script>

<template>
  <div
    v-if="shown"
    ref="rootEl"
    data-slot="data-table-load-more"
    v-bind="$attrs"
    :data-testid="testId"
    class="sticky start-0 flex w-full flex-col"
  >
    <div
      v-if="armed"
      ref="sentinelEl"
      aria-hidden="true"
      :data-testid="`${testId}__sentinel`"
      class="h-px w-full"
    />
    <div
      class="flex min-h-(--height-row-lg) items-center justify-center gap-(--spacing-xs) px-(--spacing-sm) py-(--spacing-xs) text-body-sm text-(--text-muted)"
    >
      <Button
        v-if="moreRows || loadingMore"
        variant="ghost"
        size="small"
        :loading="loadingMore"
        :label="loadingMore ? t('dataTable.loadingMore') : t('dataTable.loadMore')"
        :data-testid="loadingMore ? `${testId}__loading` : `${testId}__load`"
        @click="requestMore"
      />
      <span
        v-else
        :data-testid="`${testId}__end`"
        >{{ t('dataTable.noMoreRows') }}</span
      >
    </div>
  </div>
</template>
