<script setup lang="ts">
  import IconButton from '@aziontech/ui/icon-button'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import Select from '@aziontech/ui/select'
  import Tooltip from '@aziontech/ui/tooltip'
  import type { FilteringProperty, PropertyFilterQuery } from '@aziontech/ui/use-collection'
  import { computed, useId } from 'vue'

  import { defaultPeriod, eventPeriodsOf } from '../lib/event-log'
  import { EVENTS_EXPLORER_COPY, type EventsExplorerCopy } from '../lib/events-explorer-copy'
  import type { EventsExplorerFilters } from '../view-events-explorer.vue'

  export interface EventsToolbarProps {
    /** The properties the filter offers. */
    properties: FilteringProperty[]
    /** A custom period, as the chart names it; empty while a preset period is applied. */
    customPeriodLabel: string
    /** IANA time zone the times are written in. */
    timeZone: string
    /** The controls share one line with little width: short labels. */
    narrow?: boolean
    /** A request is in flight. */
    loading: boolean
    /** Download CSV is not available yet. */
    exportDisabled: boolean
    /** Nothing is loaded to filter: the filter and the period show, disabled. */
    disabled?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<EventsExplorerCopy>
  }

  const props = withDefaults(defineProps<EventsToolbarProps>(), {
    disabled: false,
    narrow: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    export: [event: MouseEvent]
  }>()

  const filters = defineModel<EventsExplorerFilters>('filters', { required: true })

  const query = defineModel<PropertyFilterQuery>('query', { required: true })

  const copy = computed<EventsExplorerCopy>(() => ({ ...EVENTS_EXPLORER_COPY, ...props.labels }))

  const periodOptions = computed(() =>
    eventPeriodsOf(copy.value)
      .filter((option) => !option.custom || props.customPeriodLabel)
      .map((option) => ({
        value: String(option.value),
        label: option.custom ? props.customPeriodLabel : option.label,
        disabled: option.custom
      }))
  )

  const period = computed<string>({
    get: () => {
      const [value] = filters.value.period ?? []
      if (value && typeof value === 'object') return 'custom'
      return typeof value === 'string' ? value : defaultPeriod
    },
    set: (next) => {
      if (!next || next === 'custom') return
      filters.value = { ...filters.value, period: [next] }
    }
  })

  const ONE_LINE_CLASS =
    'contents! [&>:first-child]:flex-1 [&>:first-child]:basis-0 [&>[role=group]]:order-last [&>[role=group]]:basis-full'

  const zoneId = useId()

  const shortLabels = computed<Record<string, string>>(() => ({
    '15m': copy.value.period15mShort,
    '1h': copy.value.period1hShort,
    '6h': copy.value.period6hShort,
    '24h': copy.value.period24hShort,
    custom: copy.value.periodCustomShort
  }))

  const periodLabel = (value: string) =>
    (props.narrow && shortLabels.value[value]) ||
    (periodOptions.value.find((option) => option.value === value)?.label ?? '')
</script>

<template>
  <header class="@container/events-toolbar">
    <div
      :data-narrow="narrow || null"
      class="flex min-w-0 items-start gap-(--spacing-xs) data-narrow:flex-wrap @3xl/events-toolbar:gap-(--layout-group-gap)"
    >
      <div :class="narrow ? 'contents' : 'flex min-w-0 flex-1'">
        <PropertyFilter
          v-model:query="query"
          :properties="properties"
          :show-clear="false"
          :show-operations="false"
          :disabled="disabled"
          :placeholder="narrow ? copy.filterPlaceholderShort : copy.filterPlaceholder"
          :aria-label="copy.filterAriaLabel"
          :class="narrow ? ONE_LINE_CLASS : 'w-full'"
          data-testid="events-filter"
        />
      </div>
      <div class="flex shrink-0 items-center gap-(--spacing-xs)">
        <div :class="narrow ? 'w-26' : 'w-44'">
          <Select
            v-model="period"
            :options="periodOptions"
            :display-value="periodLabel"
            size="medium"
            :disabled="disabled"
            :aria-label="copy.periodField"
            data-testid="events-period"
          >
            <Select.Trigger :aria-describedby="zoneId">
              <template
                v-if="!narrow"
                #leading
              >
                <i
                  class="az az-calendar text-(--text-muted)"
                  aria-hidden="true"
                />
              </template>
            </Select.Trigger>
            <Select.Content>
              <template #footer>
                <p class="m-0 text-body-xs text-(--text-muted)">{{ copy.timesIn(timeZone) }}</p>
              </template>
            </Select.Content>
          </Select>
        </div>
        <span
          :id="zoneId"
          class="sr-only text-label-sm items-center gap-(--spacing-2xs) whitespace-nowrap text-(--text-muted) @lg/events-toolbar:not-sr-only @lg/events-toolbar:inline-flex"
          data-testid="events-time-zone"
        >
          <i
            class="az az-globe"
            aria-hidden="true"
          />
          {{ copy.timesIn(timeZone) }}
        </span>
        <Tooltip
          :content="copy.refresh"
          class="shrink-0"
        >
          <IconButton
            icon="az az-refresh"
            variant="outline"
            size="medium"
            :loading="loading"
            :aria-label="copy.refresh"
            data-testid="refresh-button"
            @click="(event: MouseEvent) => emit('refresh', event)"
          />
        </Tooltip>
        <Tooltip
          :content="copy.downloadCsv"
          class="shrink-0"
        >
          <IconButton
            icon="az az-download"
            variant="outline"
            size="medium"
            :disabled="exportDisabled"
            :aria-label="copy.downloadCsv"
            data-testid="export-button"
            @click="(event: MouseEvent) => emit('export', event)"
          />
        </Tooltip>
      </div>
    </div>
  </header>
</template>
