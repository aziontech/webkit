<script setup lang="ts">
  import { computed, onMounted, ref, useAttrs, watch } from 'vue'

  import { useAnnouncer } from '../../../composables/use-announcer/use-announcer'
  import { logicalArrowKey, useDirection } from '../../../composables/use-direction'
  import { useHasListener } from '../../../composables/use-has-listener'
  import { useLocale } from '../../../composables/use-locale'
  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import Skeleton from '../../feedback/skeleton/skeleton.vue'
  import ChartPlaceholder from '../chart/parts/chart-placeholder.vue'
  import { useContributionGraphScroll } from './composables/use-contribution-graph-scroll'
  import {
    buildCalendarGrid,
    type ContributionGraphDay,
    type ContributionGraphItem,
    type ContributionGraphLevel
  } from './lib/calendar-grid'
  import { DAY_FORMAT, MONTH_FORMAT, WEEKDAY_FORMAT } from './lib/date-formats'

  defineOptions({ name: 'ContributionGraph', inheritAttrs: false })

  export type { ContributionGraphDay, ContributionGraphItem, ContributionGraphLevel }

  export interface ContributionGraphProps {
    /** Daily contribution entries ({ date, count, level?, label? }). Missing days render at level 0. */
    items?: ContributionGraphItem[]
    /** Calendar year to display (Jan 1 - Dec 31). When omitted, displays 52 weeks ending at endDate or the latest item date. */
    year?: number
    /** ISO date (YYYY-MM-DD) ending a rolling 52-week window when year is omitted. */
    endDate?: string
    /** Renders the Less ... More intensity legend in the footer. */
    showLegend?: boolean
    /** Renders a Skeleton placeholder in place of the calendar grid. */
    loading?: boolean
    /** Error message; when set, the failed placeholder (danger label, message, Try again) replaces the grid. */
    error?: string
    /** Accessible name of the contribution grid. */
    ariaLabel?: string
  }

  const props = withDefaults(defineProps<ContributionGraphProps>(), {
    items: () => [],
    year: undefined,
    endDate: '',
    showLegend: true,
    loading: false,
    error: '',
    ariaLabel: ''
  })

  const emit = defineEmits<{
    select: [event: globalThis.MouseEvent | globalThis.KeyboardEvent, item: ContributionGraphDay]
    /** The built-in Try again button of the failed placeholder was pressed. Listening to it shows the button. */
    retry: [event: MouseEvent]
  }>()

  /** ISO date (YYYY-MM-DD) of the selected day, or null. */
  const selectedDate = defineModel<string | null>('selectedDate', { default: null })

  const attrs = useAttrs()
  const dir = useDirection()
  const { formatDate } = useLocale()
  const hasListener = useHasListener()
  const { t } = useTranslate({ contributionGraph: en.contributionGraph })
  const { announce } = useAnnouncer()

  const testId = computed(() => String(attrs['data-testid'] ?? 'contribution-graph'))
  const hasError = computed(() => !props.loading && props.error.length > 0)

  const grid = computed(() => buildCalendarGrid(props.items, props.year, props.endDate))
  const isEmpty = computed(() => !props.loading && !hasError.value && grid.value.days.length === 0)

  const hoveredIndex = ref<number | null>(null)
  const focusedIndex = ref<number>(0)
  const gridEl = ref<globalThis.HTMLDivElement | null>(null)
  const scrollEl = ref<globalThis.HTMLDivElement | null>(null)

  const range = computed(() => {
    const days = grid.value.days
    const first = days.findIndex((d) => d.inRange)
    const last = days.length - 1 - [...days].reverse().findIndex((d) => d.inRange)
    return { first: Math.max(0, first), last: Math.max(0, last) }
  })

  const { overflowStart, measure } = useContributionGraphScroll(
    scrollEl,
    () => {
      const days = grid.value.days
      return `${days[range.value.first]?.date}/${days[range.value.last]?.date}`
    },
    () => dir.value === 'rtl'
  )

  const rows = computed(() =>
    [0, 1, 2, 3, 4, 5, 6].map((dow) =>
      grid.value.days
        .map((day, index) => ({ day, index }))
        .filter((cell) => cell.day.dayOfWeek === dow)
    )
  )

  const weekdayLabels = computed(() => {
    const sunday = Date.UTC(2026, 0, 4)
    return [1, 3, 5].map((dow) => ({
      row: dow + 1,
      label: formatDate(new Date(sunday + dow * 86_400_000), WEEKDAY_FORMAT)
    }))
  })

  const monthLabels = computed(() =>
    grid.value.months.map((m) => ({
      key: m.key,
      column: m.weekIndex + 1,
      label: formatDate(m.utcDate, MONTH_FORMAT)
    }))
  )

  function labelForDay(day: ContributionGraphDay): string {
    if (day.label) return day.label
    const formattedDate = formatDate(day.utcDate, DAY_FORMAT)
    if (day.count <= 0) return t('contributionGraph.dayZero', { date: formattedDate })
    return t('contributionGraph.dayLabel', { count: day.count, date: formattedDate })
  }

  const dayLabels = computed(() => grid.value.days.map(labelForDay))

  const selectedIndex = computed(() => {
    if (!selectedDate.value) return -1
    return grid.value.days.findIndex((day) => day.date === selectedDate.value)
  })

  const readoutText = computed(() => {
    const index =
      hoveredIndex.value !== null && grid.value.days[hoveredIndex.value]
        ? hoveredIndex.value
        : selectedIndex.value
    return index >= 0 ? (dayLabels.value[index] ?? '') : ''
  })

  const announcement = computed(() => {
    if (props.loading) return t('contributionGraph.loading')
    if (hasError.value) return ''
    return selectedIndex.value >= 0 ? (dayLabels.value[selectedIndex.value] ?? '') : ''
  })
  watch(announcement, (text) => announce(text))
  onMounted(() => {
    if (props.loading) announce(t('contributionGraph.loading'))
  })

  function onGridPointer(event: globalThis.PointerEvent | globalThis.FocusEvent) {
    const cell =
      event.target instanceof globalThis.Element ? event.target.closest('[data-day-index]') : null
    if (cell) hoveredIndex.value = Number(cell.getAttribute('data-day-index'))
  }

  function onGridFocusout(event: globalThis.FocusEvent) {
    const next = event.relatedTarget
    if (!(next instanceof globalThis.Node) || !gridEl.value?.contains(next))
      hoveredIndex.value = null
  }

  watch(
    () => grid.value.days,
    (days, before) => {
      const at = (date: string | null | undefined): number =>
        date ? days.findIndex((day) => day.inRange && day.date === date) : -1
      const hovered = at(before?.[hoveredIndex.value ?? -1]?.date)
      const kept = at(before?.[focusedIndex.value]?.date)
      const picked = at(selectedDate.value)
      hoveredIndex.value = hovered >= 0 ? hovered : null
      focusedIndex.value = kept >= 0 ? kept : picked >= 0 ? picked : range.value.last
    },
    { immediate: true }
  )

  function toggleDay(
    event: globalThis.MouseEvent | globalThis.KeyboardEvent,
    day: ContributionGraphDay,
    index: number
  ) {
    focusedIndex.value = index
    hoveredIndex.value = index
    selectedDate.value = selectedDate.value === day.date ? null : day.date
    emit('select', event, day)
  }

  function focusCell(index: number) {
    const clamped = Math.max(range.value.first, Math.min(range.value.last, index))
    focusedIndex.value = clamped
    hoveredIndex.value = clamped
    const btn = gridEl.value?.querySelector<globalThis.HTMLButtonElement>(
      `[data-day-index="${clamped}"]`
    )
    btn?.focus()
  }

  function onCellKeydown(event: globalThis.KeyboardEvent, index: number) {
    if (!grid.value.days.length) return
    const key = logicalArrowKey(event.key, dir.value)
    if (key === 'ArrowRight') focusCell(index + 7)
    else if (key === 'ArrowLeft') focusCell(index - 7)
    else if (event.key === 'ArrowDown') focusCell(index + 1)
    else if (event.key === 'ArrowUp') focusCell(index - 1)
    else if (event.key === 'Home') focusCell(range.value.first)
    else if (event.key === 'End') focusCell(range.value.last)
    else if (event.key === 'Escape' && selectedDate.value) selectedDate.value = null
    else return
    event.preventDefault()
  }

  const ROOT_CLASS =
    '@container/contribution-graph flex w-full min-w-0 flex-col gap-(--spacing-xs) ' +
    '[--contribution-graph-cell-gap:0.125rem] [--contribution-graph-cell-size:0.6875rem] ' +
    'pointer-coarse:[--contribution-graph-cell-gap:0.25rem] pointer-coarse:[--contribution-graph-cell-size:1.5rem]'

  const FIT_CLASS =
    'flex w-fit max-w-full flex-col gap-(--spacing-xs) ' +
    'pointer-fine:[--contribution-graph-cell-size:clamp(0.6875rem,calc((100cqi_-_2.125rem)_/_var(--contribution-graph-week-count)_-_var(--contribution-graph-cell-gap)),1.125rem)]'

  const FADE_START_CLASS =
    'pointer-events-none absolute inset-y-0 start-0 z-5 hidden w-6 bg-gradient-to-l from-transparent to-(--bg-surface) ' +
    'group-data-[overflow-start]/scroll:block rtl:bg-gradient-to-r forced-colors:hidden'

  const LEGEND_LEVELS: ContributionGraphLevel[] = [0, 1, 2, 3, 4]

  const LEVEL_CLASS =
    'forced-color-adjust-none ' +
    'data-[level=0]:bg-(--bg-placeholder) data-[level=1]:bg-(--chart-sequential-3) ' +
    'data-[level=2]:bg-(--chart-sequential-4) data-[level=3]:bg-(--chart-sequential-5) ' +
    'data-[level=4]:bg-(--chart-sequential-7)'

  const CELL_CLASS =
    'size-(--contribution-graph-cell-size) shrink-0 cursor-pointer rounded-(--shape-cell) border-0 p-0 outline-none ' +
    'transition-colors duration-fast-02 ease-productive-entrance motion-reduce:transition-none ' +
    'data-[selected]:outline-2 data-[selected]:outline-solid data-[selected]:-outline-offset-2 ' +
    'data-[selected]:outline-(--text-default) focus-ring ' +
    'focus-visible:ring-offset-1 focus-visible:ring-offset-(--bg-surface) ' +
    LEVEL_CLASS

  const LEGEND_CELL_CLASS = 'inline-block size-2.75 rounded-(--shape-cell) ' + LEVEL_CLASS
</script>

<template>
  <div
    v-bind="$attrs"
    :data-testid="testId"
    data-slot="contribution-graph"
    data-plain-ground
    :data-loading="loading || null"
    :data-error="hasError || null"
    :aria-busy="loading || undefined"
    :class="ROOT_CLASS"
  >
    <template v-if="loading">
      <Skeleton
        width="100%"
        height="9rem"
        :data-testid="`${testId}__loading`"
      />
    </template>
    <div
      v-else-if="hasError || isEmpty"
      class="flex min-h-36"
    >
      <ChartPlaceholder
        :type="hasError ? 'error' : 'empty'"
        shape="grid"
        :title="hasError ? t('contributionGraph.errorTitle') : t('contributionGraph.noData')"
        :description="hasError ? error : ''"
        :retryable="hasError && hasListener('retry')"
        :test-id="testId"
        @retry="emit('retry', $event)"
      />
    </div>
    <div
      v-else
      :style="{ '--contribution-graph-week-count': grid.weeks }"
      :class="FIT_CLASS"
    >
      <div class="flex max-w-full items-end gap-(--spacing-2xs)">
        <div
          :data-testid="`${testId}__weekdays`"
          aria-hidden="true"
          class="grid w-7 shrink-0 grid-rows-7 gap-(--contribution-graph-cell-gap) pb-(--spacing-2xs) text-label-sm text-(--text-muted)"
        >
          <span
            v-for="day in weekdayLabels"
            :key="day.row"
            class="flex h-(--contribution-graph-cell-size) items-center leading-none"
            :style="{ gridRow: day.row }"
          >
            {{ day.label }}
          </span>
        </div>
        <div
          :data-overflow-start="overflowStart || null"
          class="group/scroll relative min-w-0"
        >
          <div
            ref="scrollEl"
            class="min-w-0 overflow-x-auto overscroll-x-none pb-(--spacing-2xs)"
            @scroll.passive="measure"
          >
            <div class="inline-flex min-w-max flex-col gap-(--spacing-2xs)">
              <div
                :data-testid="`${testId}__months`"
                aria-hidden="true"
                class="grid items-center gap-(--contribution-graph-cell-gap) text-label-sm text-(--text-muted)"
                :style="{
                  gridTemplateColumns: `repeat(${grid.weeks}, var(--contribution-graph-cell-size))`
                }"
              >
                <span
                  v-for="month in monthLabels"
                  :key="month.key"
                  class="whitespace-nowrap"
                  :style="{ gridColumn: `${month.column} / span 3`, gridRow: 1 }"
                >
                  {{ month.label }}
                </span>
              </div>
              <div
                ref="gridEl"
                role="grid"
                :aria-roledescription="t('contributionGraph.roleDescription')"
                :aria-label="ariaLabel || t('contributionGraph.label')"
                :data-testid="`${testId}__grid`"
                class="flex flex-col gap-(--contribution-graph-cell-gap)"
                @pointerleave="hoveredIndex = null"
                @pointerover="onGridPointer"
                @focusin="onGridPointer"
                @focusout="onGridFocusout"
              >
                <div
                  v-for="(row, dow) in rows"
                  :key="dow"
                  role="row"
                  class="flex gap-(--contribution-graph-cell-gap)"
                >
                  <template
                    v-for="cell in row"
                    :key="cell.day.date"
                  >
                    <button
                      v-if="cell.day.inRange"
                      type="button"
                      role="gridcell"
                      :data-day-index="cell.index"
                      :data-testid="`${testId}__cell`"
                      :data-date="cell.day.date"
                      :data-level="cell.day.level"
                      :data-selected="selectedDate === cell.day.date || null"
                      :aria-label="dayLabels[cell.index]"
                      :aria-selected="selectedDate === cell.day.date"
                      :tabindex="cell.index === focusedIndex ? 0 : -1"
                      :class="CELL_CLASS"
                      @click="toggleDay($event, cell.day, cell.index)"
                      @keydown="onCellKeydown($event, cell.index)"
                    />
                    <span
                      v-else
                      aria-hidden="true"
                      class="size-(--contribution-graph-cell-size) shrink-0"
                    />
                  </template>
                </div>
              </div>
            </div>
          </div>
          <span
            aria-hidden="true"
            :data-testid="`${testId}__fade-start`"
            :class="FADE_START_CLASS"
          />
        </div>
      </div>

      <div
        :data-testid="`${testId}__footer`"
        class="flex flex-wrap items-center justify-between gap-(--spacing-xs) text-label-sm text-(--text-muted)"
      >
        <span
          :data-testid="`${testId}__readout`"
          class="tabular-nums text-(--text-default)"
        >
          <template v-if="readoutText"><bdi>{{ readoutText }}</bdi></template>
          <template v-else>
            <span class="pointer-coarse:hidden">{{ t('contributionGraph.hint') }}</span>
            <span class="hidden pointer-coarse:inline">{{ t('contributionGraph.hintTouch') }}</span>
          </template>
        </span>
        <div
          v-if="showLegend"
          :data-testid="`${testId}__legend`"
          aria-hidden="true"
          class="flex items-center gap-(--spacing-2xs)"
        >
          <span>{{ t('contributionGraph.less') }}</span>
          <span
            v-for="level in LEGEND_LEVELS"
            :key="level"
            :data-level="level"
            :class="LEGEND_CELL_CLASS"
          />
          <span>{{ t('contributionGraph.more') }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
