<script setup lang="ts">
  import { computed, defineAsyncComponent, ref, watch } from 'vue'

  import { useHasListener } from '../../../../composables/use-has-listener'
  import Checkbox from '../../../input/checkbox/checkbox.vue'
  import ScrollArea from '../../../layout/scroll-area/scroll-area.vue'
  import { useFrozenEndCue } from '../../table/composables/use-frozen-end-cue'
  import SlotOutlet from '../../table/parts/slot-outlet'
  import TableCaption from '../../table/table-caption/table-caption.vue'
  import { useDataTableContext } from '../composables/use-data-table-context'
  import DataTableSkeleton from '../data-table-skeleton/data-table-skeleton.vue'
  import { FADE_END_CLASS, FADE_END_HEAD_CLASS, FADE_START_CLASS } from '../lib/data-table-classes'
  import DataTableHead from './data-table-head.vue'
  import DataTableRows from './data-table-rows.vue'
  import DataTableStates from './data-table-states.vue'

  defineOptions({ name: 'DataTableViewport' })

  const TableTruncatedHint = defineAsyncComponent(
    () => import('../../table/parts/table-truncated-hint.vue')
  )

  const rootListens = useHasListener({ parent: true })
  const { view, loadMore } = useDataTableContext()
  const {
    testId,
    slots,
    hasSlot,
    t,
    props,
    stacked,
    rowTotal,
    tableAttrs,
    selectAllId,
    pageSelection,
    toggleAllPageRows,
    setViewportEl,
    viewportHeight,
    overflowStart,
    overflowEnd,
    overflowEndInset,
    frozenStartInset,
    onViewportScroll,
    treeActive,
    rowFocusActive,
    windowed
  } = view
  const { loading: loadingMore } = loadMore
  const tableEl = ref<HTMLElement | null>(null)
  const getTableEl = (): HTMLElement | null => tableEl.value
  const stateShown = computed<boolean>(
    () => !props.loading && (Boolean(props.error) || rowTotal.value === 0)
  )

  const frameEl = ref<HTMLElement | null>(null)
  useFrozenEndCue(frameEl, overflowEnd)
  const headBox = ref<{ top: number; height: number }>({ top: 0, height: 0 })
  watch(
    [overflowEnd, overflowEndInset, stacked],
    () => {
      const frame = frameEl.value
      const head = frame?.querySelector('thead')
      if (!frame || !head || overflowEnd.value === 0 || stacked.value) return
      const outer = frame.getBoundingClientRect()
      const box = head.getBoundingClientRect()
      headBox.value = { top: Math.round(box.top - outer.top), height: Math.round(box.height) }
    },
    { flush: 'post' }
  )

  const GRID_CLASS =
    'flex w-full flex-col outline-none data-[column-drag]:select-none data-[column-drag]:**:cursor-grabbing ' +
    'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--ring-color) ' +
    '[&_[data-column-shift]]:transition-transform [&_[data-column-shift]]:duration-moderate-01 [&_[data-column-shift]]:ease-productive-entrance ' +
    'motion-reduce:[&_[data-column-shift]]:transition-none ' +
    '[--data-table-drag-glow:color-mix(in_srgb,var(--text-default)_24%,transparent)] ' +
    '[--data-table-drag-shadow:inset_1px_0_0_var(--border-default),inset_-1px_0_0_var(--border-default),-8px_0_12px_-8px_var(--data-table-drag-glow),8px_0_12px_-8px_var(--data-table-drag-glow)] ' +
    '[&_[data-column-dragging]]:relative [&_[data-column-dragging]]:z-2 [&_th[data-column-dragging]]:z-3 [&_[data-column-dragging]]:bg-(--bg-surface-raised) ' +
    '[&_[data-column-dragging]]:shadow-(--data-table-drag-shadow)'
</script>

<template>
  <div
    ref="frameEl"
    :data-testid="`${testId}__scroll`"
    :data-overflow-start="overflowStart > 0 && !stateShown ? '' : undefined"
    :data-overflow-end="overflowEnd > 0 && !stateShown ? '' : undefined"
    :data-empty="stateShown || undefined"
    class="group/scroll relative flex min-h-0 min-w-0 flex-col data-[empty]:flex-1"
  >
    <ScrollArea
      :ref="setViewportEl"
      :orientation="viewportHeight ? 'both' : 'horizontal'"
      :data-testid="`${testId}__viewport`"
      :style="{
        scrollPaddingInlineStart: `${frozenStartInset}px`,
        scrollPaddingInlineEnd: `${overflowEndInset}px`
      }"
      class="min-w-0 max-h-(--table-viewport-height) group-data-[empty]/scroll:flex group-data-[empty]/scroll:flex-1 group-data-[empty]/scroll:flex-col"
      @scroll.passive="onViewportScroll"
    >
      <div
        class="relative flex w-max min-w-full flex-col"
        :class="props.stackable ? '@max-lg/table:w-full!' : undefined"
      >
        <div
          v-if="props.stackable && props.selectable && !props.loading && rowTotal > 0"
          :data-testid="`${testId}__stacked-select-all`"
          class="hidden min-h-(--height-control-lg) items-center gap-(--spacing-xs) px-(--spacing-sm) pt-(--spacing-xs) @max-lg/table:flex"
        >
          <Checkbox
            :id="selectAllId"
            :model-value="pageSelection === 'all'"
            :indeterminate="pageSelection === 'some'"
            @update:model-value="(v) => toggleAllPageRows(!!v)"
          />
          <label
            :for="selectAllId"
            class="cursor-pointer text-label-sm text-(--text-default)"
            >{{ t('table.selectAll') }}</label
          >
        </div>
        <table
          ref="tableEl"
          v-bind="tableAttrs()"
          :role="treeActive ? 'treegrid' : undefined"
          :data-tree="treeActive || undefined"
          :tabindex="rowFocusActive ? -1 : undefined"
          :data-focus-table="rowFocusActive || undefined"
          :data-testid="`${testId}__table`"
          :aria-busy="props.loading || loadingMore || undefined"
          :aria-rowcount="windowed ? rowTotal + 1 : undefined"
          :class="GRID_CLASS"
        >
          <TableCaption v-if="hasSlot('caption')">
            <SlotOutlet
              :slots="slots"
              name="caption"
            />
          </TableCaption>
          <template v-if="props.columns.length > 0">
            <DataTableHead />
            <SlotOutlet
              v-if="props.loading && hasSlot('loading')"
              :slots="slots"
              name="loading"
            />
            <DataTableSkeleton v-else-if="props.loading" />
            <DataTableRows />
          </template>
        </table>
      </div>
      <SlotOutlet
        v-if="hasSlot('load-more')"
        :slots="slots"
        name="load-more"
      />
      <DataTableStates />
    </ScrollArea>
    <span
      aria-hidden="true"
      :data-testid="`${testId}__fade-start`"
      :style="{ width: `${overflowStart}px` }"
      :class="FADE_START_CLASS"
    />
    <span
      v-if="overflowEndInset === 0"
      aria-hidden="true"
      :data-testid="`${testId}__fade-end`"
      :style="{ insetInlineEnd: `${overflowEndInset}px`, width: `${overflowEnd}px` }"
      :class="FADE_END_CLASS"
    />
    <span
      v-if="headBox.height > 0 && !stacked"
      aria-hidden="true"
      :data-testid="`${testId}__fade-end-head`"
      :style="{
        insetInlineEnd: `${overflowEndInset}px`,
        top: `${headBox.top}px`,
        width: `${overflowEnd}px`,
        height: `calc(${headBox.height}px - var(--border-width-default))`
      }"
      :class="FADE_END_HEAD_CLASS"
    />
    <TableTruncatedHint
      :test-id="testId"
      :table="getTableEl"
      :row-tap="rootListens('rowClick') || props.selectOnRowClick"
    />
  </div>
</template>
