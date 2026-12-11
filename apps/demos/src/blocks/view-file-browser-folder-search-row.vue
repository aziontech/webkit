<script setup lang="ts">
  import IconButton from '@aziontech/ui/icon-button'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import Tooltip from '@aziontech/ui/tooltip'
  import type {
    CollectionColumnPreference,
    CollectionPreferencesProps,
    FilteringProperty,
    PropertyFilterQuery
  } from '@aziontech/ui/use-collection'

  import ColumnsMenu from './view-file-browser-columns-menu.vue'
  import ViewSettings from './view-file-browser-view-settings.vue'

  const props = withDefaults(
    defineProps<{
      loading: boolean
      exportable: boolean
      preferencesProps?: CollectionPreferencesProps
      properties?: FilteringProperty[]
      disabled?: boolean
    }>(),
    { preferencesProps: undefined, properties: () => [], disabled: false }
  )

  const query = defineModel<PropertyFilterQuery>('query', {
    default: () => ({ tokens: [], operation: 'and' })
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    download: [event: MouseEvent]
  }>()

  const setColumns = (columns: CollectionColumnPreference[]) =>
    props.preferencesProps?.['onUpdate:preferences']({ columns })

  const resetColumns = () =>
    props.preferencesProps?.['onUpdate:preferences']({
      columns: undefined,
      columnWidths: undefined
    })
</script>

<template>
  <header class="flex items-start gap-(--layout-group-gap)">
    <div class="flex min-w-0 grow">
      <PropertyFilter
        v-model:query="query"
        :properties="properties"
        :show-clear="false"
        :disabled="disabled"
        placeholder="Filter in folder"
        aria-label="Filter files"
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
        content="Download CSV"
        class="shrink-0"
      >
        <IconButton
          icon="az az-download"
          variant="outline"
          size="medium"
          :disabled="disabled || !exportable"
          aria-label="Download CSV"
          @click="(event: MouseEvent) => emit('download', event)"
        />
      </Tooltip>
      <template v-if="preferencesProps">
        <ColumnsMenu
          :columns="preferencesProps.columns"
          :model-value="preferencesProps.preferences.columns"
          :disabled="disabled"
          @update:model-value="setColumns"
        />
        <ViewSettings
          :preferences="preferencesProps.preferences"
          :disabled="disabled"
          @update:preferences="preferencesProps['onUpdate:preferences']"
          @reset="resetColumns"
        />
      </template>
    </div>
  </header>
</template>
