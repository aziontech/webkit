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
  import { computed } from 'vue'

  import { FILE_BROWSER_COPY, type FileBrowserCopy } from './view-file-browser.file-browser-copy'
  import ColumnsMenu from './view-file-browser-columns-menu.vue'
  import ViewSettings from './view-file-browser-view-settings.vue'

  const props = withDefaults(
    defineProps<{
      loading: boolean
      exportable: boolean
      preferencesProps?: CollectionPreferencesProps
      properties?: FilteringProperty[]
      disabled?: boolean
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<FileBrowserCopy>
    }>(),
    { preferencesProps: undefined, properties: () => [], disabled: false, labels: () => ({}) }
  )

  const query = defineModel<PropertyFilterQuery>('query', {
    default: () => ({ tokens: [], operation: 'and' })
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    download: [event: MouseEvent]
  }>()

  const copy = computed<FileBrowserCopy>(() => ({ ...FILE_BROWSER_COPY, ...props.labels }))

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
        :placeholder="copy.filterPlaceholder"
        :aria-label="copy.filterAriaLabel"
      />
    </div>
    <div class="flex shrink-0 items-center gap-(--spacing-xs)">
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
          :disabled="disabled || !exportable"
          :aria-label="copy.downloadCsv"
          @click="(event: MouseEvent) => emit('download', event)"
        />
      </Tooltip>
      <template v-if="preferencesProps">
        <ColumnsMenu
          :columns="preferencesProps.columns"
          :model-value="preferencesProps.preferences.columns"
          :disabled="disabled"
          :labels="labels"
          @update:model-value="setColumns"
        />
        <ViewSettings
          :preferences="preferencesProps.preferences"
          :disabled="disabled"
          :labels="labels"
          @update:preferences="preferencesProps['onUpdate:preferences']"
          @reset="resetColumns"
        />
      </template>
    </div>
  </header>
</template>
