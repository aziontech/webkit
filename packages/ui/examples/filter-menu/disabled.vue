<script setup>
  import FilterMenu from '@aziontech/ui/filter-menu-root'
  import { ref } from 'vue'

  const fields = [
    {
      id: 'status',
      label: 'Status',
      type: 'single',
      options: [
        { value: 'live', label: 'Live' },
        { value: 'inactive', label: 'Inactive' }
      ]
    }
  ]

  const filters = ref({})
</script>

<template>
  <FilterMenu
    v-model="filters"
    :fields="fields"
    disabled
  />
</template>
