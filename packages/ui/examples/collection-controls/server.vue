<script setup lang="ts">
  import CollectionControls from '@aziontech/ui/collection-controls'
  import DataTable, { type TableColumn, type TableExposed } from '@aziontech/ui/data-table'
  import {
    type CollectionFetchParams,
    type CollectionFetchResult,
    matchesQuery,
    useCollection
  } from '@aziontech/ui/use-collection'
  import { ref } from 'vue'

  interface Connector {
    name: string
    type: string
    owner: string
  }

  const records: Connector[] = [
    { name: 'origin-primary', type: 'HTTP', owner: 'Jane Doe' },
    { name: 'site-assets', type: 'Object Storage', owner: 'John Smith' },
    { name: 'live-ingest', type: 'Live Ingest', owner: 'Alex Morgan' }
  ]

  const columns: TableColumn[] = [
    { accessorKey: 'name', header: 'Name', principal: true, hideable: false },
    { accessorKey: 'type', header: 'Type' },
    { accessorKey: 'owner', header: 'Owner' }
  ]

  const fetchConnectors = async (
    params: CollectionFetchParams
  ): Promise<CollectionFetchResult<Connector>> => {
    const supported = {
      ...params.filter,
      tokens: params.filter.tokens.filter((token) => token.propertyKey !== 'owner')
    }
    const matching = records.filter((record) =>
      matchesQuery(record, supported, [{ key: 'type', label: 'Type' }], ['name'])
    )
    const start = (params.page - 1) * params.pageSize
    return { items: matching.slice(start, start + params.pageSize), total: matching.length }
  }

  const { propertyFilterProps, preferencesProps, tableProps, loading, refresh } = useCollection({
    fetch: fetchConnectors,
    columns,
    propertyFiltering: {
      properties: [
        { key: 'type', label: 'Type', options: [{ value: 'HTTP' }, { value: 'Object Storage' }] },
        { key: 'owner', label: 'Owner' }
      ]
    },
    pagination: { pageSize: 10, pageSizeOptions: [10, 25, 50] }
  })

  const tableEl = ref<TableExposed<Connector> | null>(null)
</script>

<template>
  <div class="flex flex-col gap-(--layout-group-gap)">
    <CollectionControls
      :property-filter-props="propertyFilterProps"
      :preferences-props="preferencesProps"
      label="Filter connectors"
      :loading="loading"
      download-scope="page"
      :filterable-keys="['type']"
      @refresh="refresh()"
      @download="tableEl?.exportCsv({ filename: 'connectors.csv' })"
    />
    <DataTable
      ref="tableEl"
      v-bind="tableProps"
    />
  </div>
</template>
