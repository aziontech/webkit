<script setup lang="ts">
  import IconButton from '@aziontech/ui/icon-button'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import Select from '@aziontech/ui/select'
  import Tooltip from '@aziontech/ui/tooltip'
  import type { FilteringProperty, PropertyFilterQuery } from '@aziontech/ui/use-collection'
  import { computed, useId } from 'vue'

  import { defaultPeriod, eventPeriodsOf } from './view-events-explorer.event-log'
  import { EVENTS_EXPLORER_COPY, type EventsExplorerCopy } from './view-events-explorer.events-explorer-copy'
  import type { EventsExplorerFilters } from './view-events-explorer.vue'

  export interface EventsToolbarProps {
    /** The properties the filter offers. */
    properties: FilteringProperty[]
    /** A custom period, as the chart names it; empty while a preset period is applied. */
    customPeriodLabel: string
    /** IANA time zone the times are written in. */
    timeZone: string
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

  const zoneId = useId()

  const periodLabel = (value: string) =>
    periodOptions.value.find((option) => option.value === value)?.label ?? ''
</script>

<template>
  <header class="@container/events-toolbar">
    <div
      class="flex min-w-0 flex-col gap-x-(--layout-group-gap) gap-y-(--spacing-xs) @3xl/events-toolbar:flex-row @3xl/events-toolbar:items-start"
    >
      <div class="flex min-w-0 @3xl/events-toolbar:flex-1">
        <PropertyFilter
          v-model:query="query"
          :properties="properties"
          :show-clear="false"
          :show-operations="false"
          :disabled="disabled"
          :placeholder="copy.filterPlaceholder"
          :aria-label="copy.filterAriaLabel"
          class="w-full"
          data-testid="events-filter"
        />
      </div>
      <div class="flex min-w-0 items-center gap-(--spacing-xs)">
        <div class="min-w-0 flex-1 @3xl/events-toolbar:w-44 @3xl/events-toolbar:flex-none">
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
              <template #leading>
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
