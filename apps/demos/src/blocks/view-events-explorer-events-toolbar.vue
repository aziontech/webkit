<script setup lang="ts">
  import IconButton from '@aziontech/ui/icon-button'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import Select from '@aziontech/ui/select'
  import Tooltip from '@aziontech/ui/tooltip'
  import type { FilteringProperty, PropertyFilterQuery } from '@aziontech/ui/use-collection'
  import { useShortcuts } from '@aziontech/ui/use-shortcuts'
  import { type ComponentPublicInstance, computed, ref } from 'vue'

  import { eventPeriodsOf } from './view-events-explorer.event-log'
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

  const filterEl = ref<ComponentPublicInstance | null>(null)
  const filterInput = () =>
    (filterEl.value?.$el as HTMLElement | undefined)?.querySelector<HTMLInputElement>(
      '[role=combobox]'
    ) ?? null
  useShortcuts({
    keys: '/',
    label: () => copy.value.focusSearch,
    element: filterInput,
    handler: () => filterInput()?.focus()
  })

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
      return typeof value === 'string' ? value : '24h'
    },
    set: (next) => {
      if (!next || next === 'custom') return
      filters.value = { ...filters.value, period: [next] }
    }
  })

  const periodLabel = (value: string) =>
    periodOptions.value.find((option) => option.value === value)?.label ?? ''
</script>

<template>
  <header class="flex flex-wrap items-start gap-x-(--layout-group-gap) gap-y-(--spacing-xs)">
    <div class="flex min-w-0 grow basis-(--container-2xs)">
      <PropertyFilter
        ref="filterEl"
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
    <div class="ms-auto flex shrink-0 items-center gap-(--spacing-xs)">
      <div class="w-44 shrink-0">
        <Select
          v-model="period"
          :options="periodOptions"
          :display-value="periodLabel"
          size="medium"
          :disabled="disabled"
          :aria-label="copy.periodField"
          data-testid="events-period"
        >
          <Select.Trigger>
            <template #leading>
              <i
                class="az az-calendar text-(--text-muted)"
                aria-hidden="true"
              />
            </template>
          </Select.Trigger>
          <Select.Content />
        </Select>
      </div>
      <span
        class="text-label-sm inline-flex items-center gap-(--spacing-2xs) whitespace-nowrap text-(--text-muted)"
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
  </header>
</template>
