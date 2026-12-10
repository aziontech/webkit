<script setup lang="ts">
  import CollectionControls from '@aziontech/ui/collection-controls'
  import { useCollection } from '@aziontech/ui/use-collection'

  const { propertyFilterProps, preferencesProps } = useCollection({
    items: [
      { name: 'production', status: 'Live' },
      { name: 'staging', status: 'Inactive' }
    ],
    columns: [
      { accessorKey: 'name', header: 'Name', hideable: false },
      { accessorKey: 'status', header: 'Status' }
    ],
    propertyFiltering: { properties: [{ key: 'status', label: 'Status' }] },
    pagination: { pageSize: 10, pageSizeOptions: [10, 25, 50] }
  })
</script>

<template>
  <CollectionControls
    :property-filter-props="propertyFilterProps"
    :preferences-props="preferencesProps"
    label="Filter applications"
    :disabled="true"
  />
</template>
