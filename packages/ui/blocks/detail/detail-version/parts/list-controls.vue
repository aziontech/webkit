<script setup lang="ts">
  import type { TableExposed } from '@aziontech/ui/data-table'
  import IconButton from '@aziontech/ui/icon-button'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import Tooltip from '@aziontech/ui/tooltip'
  import type { FilteringProperty, PropertyFilterQuery } from '@aziontech/ui/use-collection'
  import { computed } from 'vue'

  import { VERSION_COPY, type VersionCopy } from '../version-copy'

  export interface ListControlsProps {
    /** The placeholder and accessible name of the filter. */
    filterLabel: string
    /** The properties the filter offers. */
    properties: FilteringProperty[]
    /** The table the Download CSV button exports; null until it mounts. */
    table: TableExposed | null
    /** The file name of the CSV export. */
    csvFilename: string
    /** When set, the row ends on an Open in Object Storage link to this address. */
    storageHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<VersionCopy>
  }

  const props = withDefaults(defineProps<ListControlsProps>(), {
    storageHref: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** Refresh was pressed; the parent reloads the list and sets its loading state. */
    refresh: [event: MouseEvent]
    /** Columns was pressed; the parent opens its column picker. */
    columns: [event: MouseEvent]
  }>()

  const query = defineModel<PropertyFilterQuery>('query', { required: true })

  const copy = computed<VersionCopy>(() => ({ ...VERSION_COPY, ...props.labels }))
</script>

<template>
  <header class="flex items-start gap-(--layout-group-gap)">
    <div class="flex min-w-0 grow">
      <PropertyFilter
        v-model:query="query"
        :properties="properties"
        :show-clear="false"
        :placeholder="filterLabel"
        :aria-label="filterLabel"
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
          :disabled="!table"
          :aria-label="copy.downloadCsv"
          @click="table?.exportCsv({ filename: csvFilename })"
        />
      </Tooltip>
      <Tooltip
        :content="copy.columns"
        class="shrink-0"
      >
        <IconButton
          icon="az az-columns-3"
          variant="outline"
          size="medium"
          :aria-label="copy.columns"
          @click="(event: MouseEvent) => emit('columns', event)"
        />
      </Tooltip>
      <Tooltip
        v-if="storageHref"
        :content="copy.openInObjectStorage"
        class="shrink-0"
      >
        <IconButton
          icon="az az-external-link"
          variant="outline"
          size="medium"
          :href="storageHref"
          :aria-label="copy.openInObjectStorage"
        />
      </Tooltip>
    </div>
  </header>
</template>
