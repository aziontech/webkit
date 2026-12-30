<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DateRangePicker, { type DateRangeValue } from '@aziontech/ui/date-range-picker'
  import IconButton from '@aziontech/ui/icon-button'
  import PageHeader from '@aziontech/ui/page-header'
  import Select from '@aziontech/ui/select'
  import Spinner from '@aziontech/ui/spinner'
  import Tooltip from '@aziontech/ui/tooltip'
  import { useAnnouncer } from '@aziontech/ui/use-announcer'
  import { computed, onMounted, watch } from 'vue'

  import { ANALYTICS_COPY, type AnalyticsCopy } from './dashboard-analytics.analytics-copy'

  /** One entry of the Period Select. */
  export interface PeriodOption {
    /** The period key the Select writes. */
    value: string
    /** The label the Select shows. */
    label: string
  }

  export interface PeriodHeaderProps {
    /** The page title. */
    title: string
    /** One sentence on what the page shows. */
    description: string
    /** The periods the Select offers. */
    options: PeriodOption[]
    /** Adds a Refresh button after the Select. */
    refreshable?: boolean
    /** The page is reloading; the Refresh button shows its spinner. */
    refetching?: boolean
    /** Adds Custom range to the Select; choosing it shows a DateRangePicker bound to v-model:range. */
    customRange?: boolean
    /** Address of the Events page for the same slice; left out, View in Events is hidden. */
    eventsHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<AnalyticsCopy>
  }

  const props = withDefaults(defineProps<PeriodHeaderProps>(), {
    refreshable: false,
    refetching: false,
    customRange: false,
    eventsHref: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{ refresh: [event: MouseEvent] }>()

  const period = defineModel<string>('period', { required: true })
  const range = defineModel<DateRangeValue | null>('range', { default: null })

  const CUSTOM = 'custom'

  const copy = computed<AnalyticsCopy>(() => ({ ...ANALYTICS_COPY, ...props.labels }))

  const choices = computed(() =>
    props.customRange
      ? [...props.options, { value: CUSTOM, label: copy.value.customRange }]
      : props.options
  )

  const { announce, prepare } = useAnnouncer()
  onMounted(prepare)
  watch(
    () => props.refetching,
    (now) => {
      if (now) announce(copy.value.updating)
    }
  )

  const periodLabel = (value: string) =>
    choices.value.find((entry) => entry.value === value)?.label ?? ''
</script>

<template>
  <PageHeader
    :title="title"
    :description="description"
  >
    <template #actions>
      <span
        v-if="refetching && !refreshable"
        class="inline-flex items-center gap-(--spacing-2xs) text-body-sm text-(--text-muted)"
        data-testid="period-header__updating"
      >
        <Spinner class="size-4" />
        {{ copy.updating }}
      </span>
      <Button
        v-if="eventsHref"
        :label="copy.viewInEvents"
        variant="outline"
        size="medium"
        icon="az az-real-time-events"
        :href="eventsHref"
      />
      <div class="shrink-0">
        <Select
          :options="choices"
          :variant="refreshable ? 'ghost' : 'outline'"
          v-model="period"
          size="medium"
          :display-value="periodLabel"
        >
          <Select.Trigger :aria-label="copy.period" />
          <Select.Content />
        </Select>
      </div>
      <DateRangePicker
        v-if="customRange && period === CUSTOM"
        v-model="range"
        range-selector-mode="absolute-only"
        :show-refresh="false"
        :default-open="range === null"
        :aria-label="copy.customRange"
        data-testid="period-header__range"
      />
      <Tooltip
        v-if="refreshable"
        :content="copy.refresh"
      >
        <IconButton
          icon="az az-refresh"
          variant="outline"
          size="medium"
          :aria-label="copy.refreshMetrics"
          :loading="refetching"
          @click="(event: MouseEvent) => emit('refresh', event)"
        />
      </Tooltip>
    </template>
  </PageHeader>
</template>
