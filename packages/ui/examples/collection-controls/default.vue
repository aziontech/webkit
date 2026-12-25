<script setup lang="ts">
  import CollectionControls from '@aziontech/ui/collection-controls'
  import DataTable, { type TableColumn, type TableExposed } from '@aziontech/ui/data-table'
  import { useCollection } from '@aziontech/ui/use-collection'
  import { ref } from 'vue'

  interface Application {
    name: string
    status: string
    domain: string
  }

  const applications = ref<Application[]>([
    { name: 'production', status: 'Live', domain: 'example.com' },
    { name: 'staging', status: 'Inactive', domain: 'staging.example.com' },
    { name: 'docs-site', status: 'Live', domain: 'docs.example.com' },
    { name: 'acme-store', status: 'Live', domain: 'store.example.com' }
  ])

  const columns: TableColumn[] = [
    { accessorKey: 'name', header: 'Name', principal: true, hideable: false },
    { accessorKey: 'status', header: 'Status' },
    { accessorKey: 'domain', header: 'Domain' }
  ]

  const { propertyFilterProps, preferencesProps, tableProps } = useCollection({
    items: applications,
    columns,
    propertyFiltering: {
      properties: [
        { key: 'name', label: 'Name' },
        { key: 'status', label: 'Status', options: [{ value: 'Live' }, { value: 'Inactive' }] }
      ]
    },
    pagination: { pageSize: 10, pageSizeOptions: [10, 25, 50] }
  })

  const tableEl = ref<TableExposed<Application> | null>(null)
  const reload = () => {
    applications.value = [...applications.value]
  }
</script>

<template>
  <div class="flex flex-col gap-(--layout-group-gap)">
    <CollectionControls
      :property-filter-props="propertyFilterProps"
      :preferences-props="preferencesProps"
      label="Filter applications"
      @refresh="reload"
      @download="tableEl?.exportCsv({ filename: 'applications.csv' })"
    />
    <DataTable
      ref="tableEl"
      v-bind="tableProps"
    />
  </div>
</template>
