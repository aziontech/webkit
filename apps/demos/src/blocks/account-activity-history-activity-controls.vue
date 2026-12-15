<script setup lang="ts">
  import CollectionPreferences from '@aziontech/ui/collection-preferences'
  import type { DateRangeValue, RelativeOption } from '@aziontech/ui/date-range-picker'
  import DateRangePicker from '@aziontech/ui/date-range-picker'
  import IconButton from '@aziontech/ui/icon-button'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import Tooltip from '@aziontech/ui/tooltip'
  import type {
    CollectionPreferencesProps,
    CollectionPropertyFilterProps
  } from '@aziontech/ui/use-collection'
  import { computed } from 'vue'

  import { ACTIVITY_HISTORY_COPY, type ActivityHistoryCopy } from './account-activity-history.activity-history-copy'

  export interface ActivityControlsProps {
    /** The filter bindings from the collection. */
    propertyFilterProps: CollectionPropertyFilterProps
    /** The preferences bindings from the collection. */
    preferencesProps: CollectionPreferencesProps
    /** The relative periods the picker offers. */
    relativeOptions: RelativeOption[]
    /** A request is in flight; the Refresh button spins. */
    loading: boolean
    /** No event matches; Download CSV is disabled. */
    exportDisabled: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ActivityHistoryCopy>
    /** Shows the table preferences; the timeline has no columns to choose. */
    showPreferences?: boolean
  }

  const props = withDefaults(defineProps<ActivityControlsProps>(), {
    labels: () => ({}),
    showPreferences: true
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    export: [event: MouseEvent]
  }>()

  const range = defineModel<DateRangeValue>('range', { required: true })

  const copy = computed<ActivityHistoryCopy>(() => ({ ...ACTIVITY_HISTORY_COPY, ...props.labels }))
</script>

<template>
  <header class="flex flex-wrap items-start gap-(--layout-group-gap)">
    <div class="flex min-w-0 grow basis-(--container-2xs)">
      <PropertyFilter
        v-bind="propertyFilterProps"
        :show-clear="loading || propertyFilterProps.totalCount > 0"
        :placeholder="copy.filterPlaceholder"
        :aria-label="copy.filterAriaLabel"
      />
    </div>
    <div class="flex shrink-0 flex-wrap items-center gap-(--spacing-xs)">
      <DateRangePicker
        v-model="range"
        :relative-options="relativeOptions"
        :aria-label="copy.periodAriaLabel"
        :show-time-zone="false"
        :show-refresh="false"
      />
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
          @click="emit('refresh', $event)"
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
          @click="emit('export', $event)"
        />
      </Tooltip>
      <CollectionPreferences
        v-if="showPreferences"
        v-bind="preferencesProps"
        :title="copy.tablePreferences"
      />
    </div>
  </header>
</template>
