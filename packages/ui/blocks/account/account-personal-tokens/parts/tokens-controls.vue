<script setup lang="ts">
  import CollectionPreferences from '@aziontech/ui/collection-preferences'
  import IconButton from '@aziontech/ui/icon-button'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import Tooltip from '@aziontech/ui/tooltip'
  import type {
    CollectionPreferencesProps,
    CollectionPropertyFilterProps
  } from '@aziontech/ui/use-collection'

  export interface TokensControlsProps {
    /** The filter bindings from the collection. */
    propertyFilterProps: CollectionPropertyFilterProps
    /** The preferences bindings from the collection. */
    preferencesProps: CollectionPreferencesProps
    /** A request is in flight; the Refresh button spins. */
    loading: boolean
    /** No token matches; Download CSV is disabled. */
    exportDisabled: boolean
  }

  defineProps<TokensControlsProps>()

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    export: [event: MouseEvent]
  }>()
</script>

<template>
  <header class="flex flex-wrap items-start gap-(--layout-group-gap)">
    <div class="flex min-w-0 grow basis-(--container-2xs)">
      <PropertyFilter
        v-bind="propertyFilterProps"
        placeholder="Filter tokens"
        aria-label="Filter tokens"
      />
    </div>
    <div class="flex shrink-0 flex-wrap items-center gap-(--spacing-xs)">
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
        content="Download CSV"
        class="shrink-0"
      >
        <IconButton
          icon="az az-download"
          variant="outline"
          size="medium"
          :disabled="exportDisabled"
          aria-label="Download CSV"
          @click="(event: MouseEvent) => emit('export', event)"
        />
      </Tooltip>
      <CollectionPreferences
        v-bind="preferencesProps"
        title="Table preferences"
      />
    </div>
  </header>
</template>
