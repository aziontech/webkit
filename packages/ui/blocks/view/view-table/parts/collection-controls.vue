<script setup lang="ts">
  import CollectionPreferences from '@aziontech/ui/collection-preferences'
  import IconButton from '@aziontech/ui/icon-button'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import Tooltip from '@aziontech/ui/tooltip'
  import type {
    CollectionPreferencesProps,
    CollectionPropertyFilterProps
  } from '@aziontech/ui/use-collection'

  export interface ViewTableCollectionControlsProps {
    /** The `propertyFilterProps` of `useCollection`, bound to the filter. */
    propertyFilterProps: CollectionPropertyFilterProps
    /** The `preferencesProps` of `useCollection`, bound to the preferences dialog. */
    preferencesProps: CollectionPreferencesProps
    /** The filter's placeholder and accessible name: Filter network lists. */
    label: string
    /** A request is in flight: Refresh spins. */
    loading?: boolean
    /** The list cannot be filtered yet (first load, failed load). */
    disabled?: boolean
    /** Nothing matches, so there is nothing to download. */
    downloadDisabled?: boolean
    /** Why Download CSV cannot run at all; set, the button stays focusable and its tooltip says why. */
    downloadDisabledReason?: string
    /** One line under the controls on what the filter cannot do, such as a column the server cannot filter by. */
    note?: string
  }

  withDefaults(defineProps<ViewTableCollectionControlsProps>(), {
    loading: false,
    disabled: false,
    downloadDisabled: false,
    downloadDisabledReason: '',
    note: ''
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    download: [event: MouseEvent]
  }>()
</script>

<template>
  <div class="flex min-w-0 flex-col gap-(--spacing-xs)">
    <header class="flex items-start gap-(--layout-group-gap)">
      <div class="flex min-w-0 grow">
        <PropertyFilter
          v-bind="propertyFilterProps"
          :show-clear="loading || propertyFilterProps.totalCount > 0"
          :placeholder="label"
          :aria-label="label"
          :disabled="disabled"
        />
      </div>
      <div class="flex shrink-0 items-center gap-(--spacing-xs)">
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
            @click="(event: MouseEvent) => emit('refresh', event)"
          />
        </Tooltip>
        <Tooltip
          :content="downloadDisabledReason || 'Download CSV'"
          class="shrink-0"
        >
          <IconButton
            icon="az az-download"
            variant="outline"
            size="medium"
            :disabled="downloadDisabled || downloadDisabledReason !== ''"
            :disabled-reason="downloadDisabledReason"
            aria-label="Download CSV"
            @click="(event: MouseEvent) => emit('download', event)"
          />
        </Tooltip>
        <CollectionPreferences
          v-bind="preferencesProps"
          title="Table preferences"
          :disabled="disabled"
        />
      </div>
    </header>
    <p
      v-if="note"
      class="m-0 flex items-start gap-(--spacing-2xs) text-body-xs text-(--text-muted)"
      data-testid="view-table__filter-note"
    >
      <i
        class="az az-info mt-px shrink-0 text-body-xs leading-none"
        aria-hidden="true"
      />
      <span>{{ note }}</span>
    </p>
  </div>
</template>
