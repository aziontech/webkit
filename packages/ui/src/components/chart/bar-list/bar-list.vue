<script setup lang="ts">
  import { computed, onMounted, useAttrs } from 'vue'

  import { useChartEntrance } from '../../../composables/use-chart-entrance'
  import { useHasListener } from '../../../composables/use-has-listener'
  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import { safeHref } from '../../../utils/safe-href'
  import Skeleton from '../../feedback/skeleton/skeleton.vue'
  import ChartPlaceholder from '../chart/parts/chart-placeholder.vue'
  import { type ChartColor, colorToken, formatCompact, isFiniteNumber } from '../lib'

  defineOptions({ name: 'BarList', inheritAttrs: false })

  /** Row order of the list. */
  export type BarListSort = 'descending' | 'ascending' | 'none'

  /** One ranked row. */
  export interface BarListItem {
    /** Stable key for the row; falls back to the name and position. */
    id?: string
    /** Row label, drawn over the bar. */
    name: string
    /** Row value; sets the bar length against the largest value. */
    value: number
    /** When set, the row renders as a link to this URL. */
    href?: string
  }

  export interface BarListProps {
    /** Rows to rank. An item with href renders as a link. */
    items?: BarListItem[]
    /** Row order; none keeps the order of items. */
    sort?: BarListSort
    /** Hue of the bars: a categorical slot (1 to 8), other, or a status. The fill is that hue tinted over the surface. */
    color?: ChartColor
    /** Renders rows without an href as buttons that emit item-click. */
    clickable?: boolean
    /** Formats the value column. */
    formatValue?: (value: number) => string
    /** Renders Skeleton rows in place of the list. */
    loading?: boolean
    /** Holds the previous rows at reduced opacity while new data loads. */
    refetching?: boolean
    /** Error message; when set, the failed placeholder (danger label, message, Try again) replaces the rows. */
    error?: string
    /** Title of the empty state shown when items is empty. Empty uses the locale catalog (`No data available`). */
    emptyTitle?: string
    /** Supporting line under the empty title: why the list is empty, or what to do next. */
    emptyDescription?: string
    /** Accessible name of the list. */
    ariaLabel?: string
  }

  const props = withDefaults(defineProps<BarListProps>(), {
    items: () => [],
    sort: 'descending',
    color: 1,
    clickable: false,
    formatValue: formatCompact,
    loading: false,
    refetching: false,
    error: '',
    emptyTitle: '',
    emptyDescription: '',
    ariaLabel: ''
  })

  const emit = defineEmits<{
    /** A row activated: a clickable row, or a link row (the link still navigates). */
    'item-click': [event: MouseEvent, item: BarListItem]
    /** The built-in Try again button of the failed placeholder was pressed. Listening to it shows the button. */
    retry: [event: MouseEvent]
  }>()

  defineSlots<{
    /** Replaces the label card of the empty placeholder. */
    empty(): unknown
    /** Actions on the label card of the empty placeholder. */
    'empty-actions'(): unknown
    /** Replaces the label card of the failed placeholder. */
    error(): unknown
  }>()

  const attrs = useAttrs()
  const hasListener = useHasListener()
  const { t, locale } = useTranslate({ barList: en.barList, chart: en.chart })
  const valueText = (value: number): string =>
    props.formatValue === formatCompact
      ? formatCompact(value, locale.value)
      : props.formatValue(value)
  const { entered, scheduleEnter } = useChartEntrance()

  const SKELETON_WIDTHS = ['100%', '72%', '48%', '30%', '16%']

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'bar-list')

  const fill = computed(() => ({ '--bar-list-fill': colorToken(props.color) }))

  const magnitude = (value: number) => (isFiniteNumber(value) ? value : 0)

  const rows = computed(() => {
    const ordered = props.items.map((item, index) => ({ item, index }))
    if (props.sort === 'descending') {
      ordered.sort((a, b) => magnitude(b.item.value) - magnitude(a.item.value))
    } else if (props.sort === 'ascending') {
      ordered.sort((a, b) => magnitude(a.item.value) - magnitude(b.item.value))
    }
    const max = ordered.reduce((top, { item }) => Math.max(top, magnitude(item.value)), 0)
    return ordered.map(({ item, index }) => {
      const value = magnitude(item.value)
      const share = value > 0 && max > 0 ? Math.max(2, (value / max) * 100) : 0
      const href = safeHref(item.href ?? '') ?? ''
      return {
        key: item.id ?? `${item.name}-${index}`,
        item,
        href,
        tag: href ? 'a' : props.clickable ? 'button' : 'div',
        interactive: Boolean(href) || props.clickable,
        width: `${share}%`,
        scale: entered.value ? '1 1' : '0 1',
        label: isFiniteNumber(item.value) ? valueText(item.value) : '–'
      }
    })
  })

  const hasError = computed(() => !props.loading && props.error.length > 0)
  const isEmpty = computed(() => !props.loading && !hasError.value && rows.value.length === 0)

  function onRowClick(event: MouseEvent, item: BarListItem, interactive: boolean) {
    if (!interactive) return
    emit('item-click', event, item)
  }

  onMounted(scheduleEnter)

  const ROW_CLASS =
    'relative flex w-full min-w-0 items-center gap-(--spacing-md) rounded-(--shape-control) pe-(--spacing-xs) ' +
    'data-[interactive]:before:absolute data-[interactive]:before:inset-x-0 data-[interactive]:before:-inset-y-1 ' +
    "data-[interactive]:before:content-[''] pointer-coarse:data-[interactive]:before:-inset-y-1.5 " +
    'text-start text-(--text-default) no-underline transition-colors duration-fast-02 ease-productive-entrance ' +
    'motion-reduce:transition-none focus-ring focus-visible:ring-offset-1 focus-visible:ring-offset-(--bg-surface) ' +
    'data-[interactive]:cursor-pointer data-[interactive]:hover:bg-(--bg-hover)'

  const BAR_CLASS =
    'absolute inset-y-0 start-0 rounded-(--shape-control) bg-[color-mix(in_srgb,var(--bar-list-fill)_24%,transparent)] ' +
    'border-b-2 border-solid border-(--bar-list-fill) forced-color-adjust-none origin-left rtl:origin-right transition duration-slow-01 ' +
    'ease-productive-entrance motion-reduce:transition-none group-data-[refetching]/bar-list:opacity-60'
</script>

<template>
  <ol
    v-bind="$attrs"
    :data-testid="testId"
    data-slot="bar-list"
    data-plain-ground
    :data-loading="loading || null"
    :data-refetching="refetching || null"
    :data-error="hasError || null"
    :aria-label="ariaLabel || undefined"
    :aria-busy="loading || refetching || undefined"
    :style="fill"
    class="group/bar-list flex min-w-0 list-none flex-col gap-(--spacing-2xs)"
  >
    <li
      v-if="loading"
      :data-testid="`${testId}__loading`"
      class="flex flex-col gap-(--spacing-2xs)"
    >
      <Skeleton
        v-for="width in SKELETON_WIDTHS"
        :key="width"
        :width="width"
        height="2rem"
      />
    </li>
    <li
      v-else-if="hasError || isEmpty"
      class="flex min-h-44 items-stretch"
    >
      <ChartPlaceholder
        v-if="hasError"
        key="chart-placeholder-1"
        type="error"
        shape="list"
        :title="t('barList.errorTitle')"
        :description="error"
        :retryable="hasListener('retry')"
        :test-id="testId"
        @retry="emit('retry', $event)"
      >
        <template
          v-if="$slots['error']"
          #default
        >
          <slot name="error" />
        </template>
      </ChartPlaceholder>
      <ChartPlaceholder
        v-else
        key="chart-placeholder-2"
        type="empty"
        shape="list"
        :title="emptyTitle || t('barList.emptyTitle')"
        :description="emptyDescription"
        :test-id="testId"
      >
        <template
          v-if="$slots['empty']"
          #default
        >
          <slot name="empty" />
        </template>
        <template
          v-if="$slots['empty-actions']"
          #actions
        >
          <slot name="empty-actions" />
        </template>
      </ChartPlaceholder>
    </li>
    <template v-else>
      <li
        v-for="row in rows"
        :key="row.key"
        :data-interactive="row.interactive || null"
        class="min-w-0 pointer-coarse:data-[interactive]:py-(--spacing-2xs)"
      >
        <component
          :is="row.tag"
          :href="row.href || undefined"
          :type="row.tag === 'button' ? 'button' : undefined"
          :data-interactive="row.interactive || null"
          :data-testid="`${testId}__row`"
          :class="ROW_CLASS"
          @click="onRowClick($event, row.item, row.interactive)"
        >
          <span class="relative flex h-(--height-row-md) min-w-0 flex-1 items-center">
            <span
              aria-hidden="true"
              :data-testid="`${testId}__bar`"
              :style="{ width: row.width, scale: row.scale }"
              :class="BAR_CLASS"
            />
            <span
              dir="auto"
              :data-testid="`${testId}__name`"
              class="relative min-w-0 truncate px-(--spacing-xs) text-label-md"
            >
              {{ row.item.name }}
            </span>
          </span>
          <span class="sr-only">, </span>
          <span
            :data-testid="`${testId}__value`"
            dir="auto"
            class="shrink-0 text-end text-label-md tabular-nums"
          >
            {{ row.label }}
          </span>
        </component>
      </li>
    </template>
  </ol>
</template>
