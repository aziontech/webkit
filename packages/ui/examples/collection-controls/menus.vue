<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import CollectionControls, {
    type CollectionControlsColumnGroup
  } from '@aziontech/ui/collection-controls'
  import DataTable, { type TableColumn } from '@aziontech/ui/data-table'
  import { useCollection } from '@aziontech/ui/use-collection'
  import { computed, ref } from 'vue'

  interface Domain {
    id: string
    name: string
    application: string
    certificate: string
  }

  const domains = ref<Domain[]>([
    { id: 'd1', name: 'example.com', application: 'acme-store', certificate: 'Valid' },
    { id: 'd2', name: 'app.example.com', application: 'production', certificate: 'Valid' },
    { id: 'd3', name: 'api.example.com', application: 'production', certificate: 'Expiring' },
    { id: 'd4', name: 'docs.example.org', application: 'docs-site', certificate: 'Valid' }
  ])

  const columns: TableColumn[] = [
    { accessorKey: 'name', header: 'Domain', principal: true, hideable: false },
    { accessorKey: 'application', header: 'Application' },
    { accessorKey: 'certificate', header: 'Certificate' }
  ]

  const columnGroups: CollectionControlsColumnGroup[] = [
    { id: 'general', label: 'General', columns: ['name'] },
    { id: 'settings', label: 'Settings' }
  ]

  const { propertyFilterProps, preferencesProps, tableProps, selectedItems, clearSelection } =
    useCollection({
      items: domains,
      columns,
      propertyFiltering: {
        properties: [
          { key: 'application', label: 'Application' },
          {
            key: 'certificate',
            label: 'Certificate',
            options: [{ value: 'Valid' }, { value: 'Expiring' }]
          }
        ]
      },
      pagination: { pageSize: 25, pageSizeOptions: [25, 50, 100] },
      selection: { mode: 'multiple' }
    })

  const count = computed<number>(() => selectedItems.value.length)

  const removeSelected = () => {
    const doomed = new Set(selectedItems.value.map((item) => item.id))
    domains.value = domains.value.filter((item) => !doomed.has(item.id))
    clearSelection()
  }
</script>

<template>
  <div class="flex flex-col gap-(--layout-group-gap)">
    <CollectionControls
      :property-filter-props="propertyFilterProps"
      :preferences-props="preferencesProps"
      label="Filter domains"
      :show-refresh="false"
      preferences-type="menus"
      :column-groups="columnGroups"
    >
      <template #trailing>
        <Button
          :label="count ? `Delete (${count})` : 'Delete'"
          icon="az az-trash"
          variant="outline"
          size="medium"
          :disabled="count === 0"
          @click="removeSelected"
        />
      </template>
    </CollectionControls>
    <DataTable v-bind="tableProps" />
  </div>
</template>
