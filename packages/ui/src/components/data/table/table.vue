<script setup lang="ts">
  import { computed, defineAsyncComponent, provide, ref, useAttrs } from 'vue'

  import { useOverscroll } from '../../../composables/use-overscroll'
  import { useScrollEdges } from '../../../composables/use-scroll-edges'
  import ListState from '../../feedback/list-state/parts/list-state-lazy.vue'
  import { useFrozenEndCue } from './composables/use-frozen-end-cue'
  import { useTableFrame } from './composables/use-table-frame'
  import {
    type TableAppliedFilter,
    type TableDensity,
    TableInjectionKey,
    type TableListState
  } from './injection-key'
  import TableToolbarBand from './parts/table-toolbar-band.vue'

  defineOptions({
    name: 'Table',
    inheritAttrs: false
  })

  export interface TableProps {
    /** Max height (CSS length). Vertical scroll engages only when set smaller than the content; horizontal scroll is always automatic. */
    maxHeight?: string
    /** Draw the outer card border around the table (off by default; the table is typically framed by a surrounding surface). */
    bordered?: boolean
    /** Density of the body cells: `compact` shrinks their height and padding; set `density` on `Table.Header` for a compact header too. */
    density?: TableDensity
    /** Cell text wraps onto several lines instead of truncating. */
    wrapLines?: boolean
    /** The rows are loading: a loading row shows under the body and the table sets aria-busy. */
    loading?: boolean
    /** Message of a failed load, shown under the header with a Try again button that emits `retry`. Empty shows the rows. */
    error?: string
    /** More rows exist after the last one: a Load more button under the rows emits `load-more`. */
    moreRows?: boolean
    /** The next rows are loading: a loading-more row replaces the Load more button. */
    loadingMore?: boolean
    /** Title shown when the body has no rows and no search narrows it. Empty uses the locale catalog. */
    emptyTitle?: string
    /** Supporting line under the empty title. */
    emptyDescription?: string
    /** Text shown when a search or filter leaves no rows. Empty uses the locale catalog. */
    noMatch?: string
    /** The app's search or filter narrows the rows, so an empty body reads as no match. */
    filtered?: boolean
  }

  const props = withDefaults(defineProps<TableProps>(), {
    maxHeight: '',
    bordered: false,
    density: 'comfortable',
    wrapLines: false,
    loading: false,
    error: '',
    moreRows: false,
    loadingMore: false,
    emptyTitle: '',
    emptyDescription: '',
    noMatch: '',
    filtered: false
  })

  const emit = defineEmits<{
    retry: [event: MouseEvent]
    'load-more': [event: MouseEvent]
  }>()

  defineSlots<{
    /** The scrollable region: TableCaption, TableHeader, TableBody. */
    default(): unknown
    /** Title text at the start of the toolbar band. */
    title(): unknown
    /** Toolbar action band beside the title. */
    toolbar(): unknown
    /** Footer region below the scroll viewport. */
    footer(): unknown
  }>()

  const attrs = useAttrs()

  const testId = computed<string>(() => (attrs['data-testid'] as string | undefined) ?? 'table')

  const { captionId, registerCaption, frameAttrs, tableAttrs } = useTableFrame(attrs, () => false)

  const viewportHeightVar = computed<Record<string, string> | undefined>(() =>
    props.maxHeight ? { '--table-viewport-height': props.maxHeight } : undefined
  )

  const TableTruncatedHint = defineAsyncComponent(() => import('./parts/table-truncated-hint.vue'))

  const listState = computed<TableListState | null>(() => {
    const on =
      props.loading ||
      props.moreRows ||
      props.loadingMore ||
      props.filtered ||
      Boolean(props.error || props.emptyTitle || props.emptyDescription || props.noMatch)
    if (!on) return null
    return {
      loading: props.loading,
      error: props.error,
      moreRows: props.moreRows,
      loadingMore: props.loadingMore,
      emptyTitle: props.emptyTitle,
      emptyDescription: props.emptyDescription,
      noMatch: props.noMatch,
      filtered: props.filtered,
      retry: (event) => emit('retry', event),
      loadMore: (event) => emit('load-more', event),
      component: ListState
    }
  })

  const noop = (): void => {}
  provide(TableInjectionKey, {
    testId: testId.value,
    table: computed(() => null),
    selectedRows: computed(() => []),
    selectedCount: computed(() => 0),
    clearSelection: noop,
    loading: computed(() => props.loading),
    filterFields: computed(() => []),
    appliedFilters: computed(() => []),
    applyFilters: noop,
    removeFilter: noop,
    clearFilters: noop,
    editingFilter: ref<TableAppliedFilter | null>(null),
    editFilter: noop,
    exportCsv: () => Promise.resolve(),
    reload: noop,
    captionId,
    registerCaption,
    listState
  })

  const tableEl = ref<HTMLElement | null>(null)
  const getTableEl = (): HTMLElement | null => tableEl.value
  const viewportEl = ref<HTMLElement | null>(null)
  const {
    start: overflowStart,
    end: overflowEnd,
    endInset: overflowEndInset,
    startInset: frozenStartInset,
    measure: measureEdges
  } = useScrollEdges(viewportEl, { columns: 'th' })
  const { overscroll } = useOverscroll(viewportEl, {
    inline: true,
    block: () => Boolean(props.maxHeight)
  })
  const scrollEl = ref<HTMLElement | null>(null)
  useFrozenEndCue(scrollEl, overflowEnd)

  const ROOT_CLASS =
    '@container/table ' +
    'data-[density=compact]:[&_td]:min-h-(--height-cell-sm) data-[density=compact]:[&_td]:py-(--spacing-2xs) ' +
    'data-[wrap]:[&_td]:whitespace-normal ' +
    'data-[wrap]:[&_td_.truncate:not(:is(code,kbd,samp,[dir=ltr],[class*=text-label-code]),:is(code,kbd,samp,[dir=ltr],[class*=text-label-code])_*)]:whitespace-normal ' +
    'data-[wrap]:[&_td_.truncate:not(:is(code,kbd,samp,[dir=ltr],[class*=text-label-code]),:is(code,kbd,samp,[dir=ltr],[class*=text-label-code])_*)]:break-words ' +
    'data-[wrap]:[&_td_:is(code,kbd,samp,[dir=ltr],[class*=text-label-code])]:whitespace-nowrap ' +
    'flex w-full flex-col overflow-hidden rounded-(--shape-control) bg-(--bg-surface) text-(--text-default) text-body-sm ' +
    'data-[bordered]:border-(length:--border-width-default) data-[bordered]:border-solid data-[bordered]:border-(--border-default)'

  const VIEWPORT_CLASS =
    'relative min-h-0 min-w-0 max-h-(--table-viewport-height) overflow-x-auto overflow-y-hidden ' +
    'data-[scroll=both]:overflow-y-auto ' +
    'data-[overscroll~=inline]:overscroll-x-none data-[overscroll~=block]:overscroll-y-none ' +
    '[scrollbar-width:thin] [scrollbar-color:var(--border-muted)_transparent] ' +
    'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-(--ring-color) focus-visible:ring-offset-1 focus-visible:ring-offset-(--border-default) motion-reduce:scroll-auto'

  const FADE_START_CLASS =
    'pointer-events-none absolute inset-y-0 start-0 z-5 hidden bg-gradient-to-l from-transparent to-(--bg-surface) ' +
    'group-data-[overflow-start]/scroll:block ' +
    'rtl:bg-gradient-to-r forced-colors:forced-color-adjust-none forced-colors:to-[Canvas]'

  const FADE_END_CLASS =
    'pointer-events-none absolute inset-y-0 end-0 z-5 hidden bg-gradient-to-r from-transparent to-(--bg-surface) to-[min(1.5rem,100%)] ' +
    'group-data-[overflow-end]/scroll:block ' +
    'rtl:bg-gradient-to-l forced-colors:forced-color-adjust-none forced-colors:to-[Canvas]'
</script>

<template>
  <div
    data-slot="table"
    v-bind="frameAttrs"
    :data-testid="testId"
    :data-bordered="bordered || null"
    :data-density="density"
    :data-wrap="wrapLines || null"
    :style="viewportHeightVar"
    :class="ROOT_CLASS"
  >
    <TableToolbarBand
      :test-id="testId"
      :title="$slots['title']"
      :toolbar="$slots['toolbar']"
    />

    <div
      :data-testid="`${testId}__scroll`"
      :data-overflow-start="overflowStart > 0 ? '' : undefined"
      ref="scrollEl"
      :data-overflow-end="overflowEnd > 0 ? '' : undefined"
      class="group/scroll relative flex min-h-0 min-w-0 flex-col"
    >
      <div
        ref="viewportEl"
        tabindex="0"
        :data-scroll="maxHeight ? 'both' : 'horizontal'"
        :data-overscroll="overscroll"
        :data-testid="`${testId}__viewport`"
        :style="{
          scrollPaddingInlineStart: `${frozenStartInset}px`,
          scrollPaddingInlineEnd: `${overflowEndInset}px`
        }"
        :class="VIEWPORT_CLASS"
        @scroll.passive="measureEdges"
      >
        <div class="flex w-max min-w-full flex-col">
          <table
            ref="tableEl"
            v-bind="tableAttrs()"
            :data-testid="`${testId}__table`"
            :aria-busy="loading || loadingMore || undefined"
            class="flex w-full flex-col"
          >
            <slot />
          </table>
        </div>
      </div>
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
    </div>

    <slot name="footer" />
    <TableTruncatedHint
      :test-id="testId"
      :table="getTableEl"
    />
  </div>
</template>
