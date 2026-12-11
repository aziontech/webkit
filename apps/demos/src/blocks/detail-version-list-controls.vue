<script setup lang="ts">
  import type { TableExposed } from '@aziontech/ui/data-table'
  import IconButton from '@aziontech/ui/icon-button'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import Tooltip from '@aziontech/ui/tooltip'
  import type { FilteringProperty, PropertyFilterQuery } from '@aziontech/ui/use-collection'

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
  }

  withDefaults(defineProps<ListControlsProps>(), { storageHref: '' })

  const query = defineModel<PropertyFilterQuery>('query', { required: true })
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
        content="Refresh"
        class="shrink-0"
      >
        <IconButton
          icon="az az-refresh"
          variant="outline"
          size="medium"
          aria-label="Refresh"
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
          :disabled="!table"
          aria-label="Download CSV"
          @click="table?.exportCsv({ filename: csvFilename })"
        />
      </Tooltip>
      <Tooltip
        content="Columns"
        class="shrink-0"
      >
        <IconButton
          icon="az az-columns-3"
          variant="outline"
          size="medium"
          aria-label="Columns"
        />
      </Tooltip>
      <Tooltip
        v-if="storageHref"
        content="Open in Object Storage"
        class="shrink-0"
      >
        <IconButton
          icon="az az-external-link"
          variant="outline"
          size="medium"
          :href="storageHref"
          aria-label="Open in Object Storage"
        />
      </Tooltip>
    </div>
  </header>
</template>
