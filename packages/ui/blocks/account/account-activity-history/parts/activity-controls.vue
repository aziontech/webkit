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
    /** Shows the table preferences; the timeline has no columns to choose. */
    showPreferences?: boolean
  }

  withDefaults(defineProps<ActivityControlsProps>(), { showPreferences: true })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    export: [event: MouseEvent]
  }>()

  const range = defineModel<DateRangeValue>('range', { required: true })
</script>

<template>
  <header class="flex flex-wrap items-start gap-(--layout-group-gap)">
    <div class="flex min-w-0 grow basis-(--container-2xs)">
      <PropertyFilter
        v-bind="propertyFilterProps"
        :show-clear="loading || propertyFilterProps.totalCount > 0"
        placeholder="Filter activity"
        aria-label="Filter activity"
      />
    </div>
    <div class="flex shrink-0 flex-wrap items-center gap-(--spacing-xs)">
      <DateRangePicker
        v-model="range"
        :relative-options="relativeOptions"
        aria-label="Activity period"
        :show-time-zone="false"
        :show-refresh="false"
      />
      <Tooltip
        content="Refresh"
        class="shrink-0"
      >
        <IconButton
          icon="az az-refresh"
          variant="outline"
          size="medium"
          :loading="loading"
          aria-label="Refresh"
          @click="emit('refresh', $event)"
        />
      </Tooltip>
      <Tooltip
        content="Download CSV"
        class="shrink-0"
      >
        <IconButton
          icon="az az-download"
          variant="outline"
          size="medium"
          :disabled="exportDisabled"
          aria-label="Download CSV"
          @click="emit('export', $event)"
        />
      </Tooltip>
      <CollectionPreferences
        v-if="showPreferences"
        v-bind="preferencesProps"
        title="Table preferences"
      />
    </div>
  </header>
</template>
