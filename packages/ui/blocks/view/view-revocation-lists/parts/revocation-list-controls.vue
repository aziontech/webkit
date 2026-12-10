<script setup lang="ts">
  import CollectionPreferences from '@aziontech/ui/collection-preferences'
  import IconButton from '@aziontech/ui/icon-button'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import Tooltip from '@aziontech/ui/tooltip'
  import type {
    CollectionPreferencesProps,
    CollectionPropertyFilterProps
  } from '@aziontech/ui/use-collection'

  export interface RevocationListControlsProps {
    /** The `propertyFilterProps` of `useCollection`, bound to the filter. */
    propertyFilterProps: CollectionPropertyFilterProps
    /** The `preferencesProps` of `useCollection`; left out, the row has no preferences dialog. */
    preferencesProps?: CollectionPreferencesProps
    /** The filter's placeholder and accessible name. */
    label: string
    /** Shows Refresh, which spins while `loading`. */
    refreshable?: boolean
    /** A request is in flight: Refresh spins. */
    loading?: boolean
    /** The list cannot be filtered yet (first load, failed load). */
    disabled?: boolean
    /** Nothing matches, so there is nothing to download. */
    downloadDisabled?: boolean
  }

  withDefaults(defineProps<RevocationListControlsProps>(), {
    preferencesProps: undefined,
    refreshable: true,
    loading: false,
    disabled: false,
    downloadDisabled: false
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    download: [event: MouseEvent]
  }>()
</script>

<template>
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
        v-if="refreshable"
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
        content="Download CSV"
        class="shrink-0"
      >
        <IconButton
          icon="az az-download"
          variant="outline"
          size="medium"
          :disabled="downloadDisabled"
          aria-label="Download CSV"
          @click="(event: MouseEvent) => emit('download', event)"
        />
      </Tooltip>
      <CollectionPreferences
        v-if="preferencesProps"
        v-bind="preferencesProps"
        title="Table preferences"
        :disabled="disabled"
      />
    </div>
  </header>
</template>
