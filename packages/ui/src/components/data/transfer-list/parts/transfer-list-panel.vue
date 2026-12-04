<script setup lang="ts">
  import { computed, ref, useAttrs, watch } from 'vue'

  import ListState from '../../../feedback/list-state/list-state.vue'
  import { useTransferListContext } from '../composables/use-transfer-list-context'
  import { useTransferListSide } from '../composables/use-transfer-list-side'
  import type { TransferListItemSlotProps, TransferListSide } from '../injection-key'
  import { getItemTransitionStyle } from '../presets/transitions'

  defineOptions({
    name: 'TransferListPanel',
    inheritAttrs: false
  })

  interface Props {
    /** Which list of the transfer this panel renders. */
    side: TransferListSide
    /** Heading text for the list; also its accessible name. */
    title: string
    /** Shows the loading state in place of options and locks the move controls while data loads. */
    loading: boolean
    /** Message of a failed load; non-empty shows the failed state with Try again. */
    error: string
    /** More rows exist after the last one: a Load more button follows the rows. */
    moreRows: boolean
    /** The next rows are loading. */
    loadingMore: boolean
    /** Title shown when the list has no rows. */
    emptyTitle: string
    /** Supporting line under the empty title. */
    emptyDescription: string
    /** Text shown when a search or filter leaves no rows. */
    noMatch: string
  }

  const props = defineProps<Props>()

  const emit = defineEmits<{
    retry: [event: MouseEvent]
    'load-more': [event: MouseEvent]
  }>()

  defineSlots<{
    item(props: TransferListItemSlotProps): unknown
    title(): unknown
  }>()

  const ctx = useTransferListContext()

  const attrs = useAttrs()
  const listEl = ref<HTMLElement | null>(null)
  const { tabindexFor, onFocus, onKeydown } = useTransferListSide(props.side, ctx, listEl)

  const testId = computed<string>(
    () => (attrs['data-testid'] as string | undefined) ?? `transfer-list-${props.side}`
  )

  const visibleItems = computed(() => (props.loading ? [] : ctx.items(props.side)))

  const overlay = computed<boolean>(() => props.loading || visibleItems.value.length === 0)

  const busy = computed<boolean>(() => props.loading || props.loadingMore)

  const itemTransitionStyle = getItemTransitionStyle()

  watch(
    () => props.loading,
    (value) => ctx.setLoading(props.side, value),
    { immediate: true }
  )

  const setListEl = (el: unknown): void => {
    const node = (el as { $el?: unknown } | null)?.$el ?? el
    listEl.value = node instanceof HTMLElement ? node : null
  }

  // The row index comes from the row's own data-index, never from its DOM position: a moved row
  // stays in the list while it fades out (marked data-leaving and inert), and would shift every
  // row below it by one.
  const optionIndex = (event: Event): number => {
    const option =
      event.target instanceof Element
        ? event.target.closest<HTMLElement>('[role="option"]:not([data-leaving])')
        : null
    if (!option || !listEl.value?.contains(option)) return -1
    const index = Number(option.dataset['index'])
    return Number.isInteger(index) ? index : -1
  }

  const onBeforeLeave = (el: Element): void => {
    el.setAttribute('data-leaving', '')
    ;(el as HTMLElement).inert = true
  }

  const onOptionClick = (event: MouseEvent): void => {
    const index = optionIndex(event)
    if (index >= 0) ctx.toggleSelection(props.side, index)
  }

  const onOptionDblclick = (event: MouseEvent): void => {
    const index = optionIndex(event)
    if (index >= 0) ctx.itemDoubleClick(event, props.side, index)
  }

  const onOptionKeydown = (event: KeyboardEvent): void => {
    const index = optionIndex(event)
    if (index >= 0) onKeydown(index, event)
  }

  const LIST_CLASS =
    'm-0 flex min-h-[14rem] list-none flex-col gap-(--spacing-2xs) overflow-auto rounded-(--shape-card) border border-(--border-default) bg-(--bg-surface) p-(--spacing-xs) ' +
    'data-[disabled]:bg-(--bg-disabled)'

  const OPTION_CLASS =
    'cursor-pointer select-none rounded-(--shape-control) px-(--spacing-sm) py-(--spacing-xs) text-body-md text-(--text-default) ' +
    'hover:bg-(--bg-hover) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--ring-color) focus-visible:ring-offset-2 focus-visible:ring-offset-(--bg-canvas) ' +
    'data-[selected]:bg-(--bg-selected) ' +
    'aria-disabled:cursor-not-allowed'
</script>

<template>
  <section
    v-bind="$attrs"
    :data-testid="testId"
    :data-loading="loading || null"
    class="flex min-w-0 flex-col gap-(--spacing-xs)"
  >
    <h3
      :data-testid="`${testId}__header`"
      class="text-label-lg text-(--text-muted)"
    >
      <slot name="title">{{ title }}</slot>
    </h3>
    <div class="relative flex min-w-0 flex-col">
      <TransitionGroup
        :ref="setListEl"
        tag="ul"
        role="listbox"
        aria-multiselectable="true"
        :aria-label="title || undefined"
        :aria-disabled="ctx.disabled.value || undefined"
        :aria-busy="busy || undefined"
        :data-testid="`${testId}__list`"
        :data-disabled="ctx.disabled.value || null"
        :data-loading="loading || null"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        enter-active-class="motion-reduce:transition-none"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
        leave-active-class="motion-reduce:transition-none"
        :class="LIST_CLASS"
        @before-leave="onBeforeLeave"
        @click="onOptionClick"
        @dblclick="onOptionDblclick"
        @keydown="onOptionKeydown"
      >
        <li
          v-for="(item, index) in visibleItems"
          :key="ctx.itemKey(item, index)"
          role="option"
          :data-index="index"
          :aria-selected="ctx.isSelected(side, index)"
          :tabindex="tabindexFor(index)"
          :data-selected="ctx.isSelected(side, index) || null"
          :data-testid="`${testId}__option`"
          :style="itemTransitionStyle"
          :class="OPTION_CLASS"
          @focus="onFocus(index)"
        >
          <slot
            name="item"
            :item="item"
            :index="index"
            :list="side"
          >
            {{ ctx.labelOf(item) }}
          </slot>
        </li>
      </TransitionGroup>
      <div
        :data-overlay="overlay || null"
        class="data-[overlay]:absolute data-[overlay]:inset-0 data-[overlay]:flex data-[overlay]:items-center data-[overlay]:justify-center data-[overlay]:p-(--spacing-xs)"
      >
        <ListState
          size="medium"
          :data-testid="`${testId}__state`"
          :loading="loading"
          :error="error"
          :more-rows="moreRows"
          :loading-more="loadingMore"
          :empty-title="emptyTitle"
          :empty-description="emptyDescription"
          :no-match="noMatch"
          :count="visibleItems.length"
          :filtered="false"
          @retry="emit('retry', $event)"
          @load-more="emit('load-more', $event)"
        />
      </div>
    </div>
  </section>
</template>
