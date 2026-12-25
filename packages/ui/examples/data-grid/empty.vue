<script setup>
  import DataGrid from '@aziontech/ui/data-grid'
  import { ref } from 'vue'

  const rows = ref([])

  const columns = [
    { id: 'name', header: 'Name', width: 220 },
    { id: 'seats', header: 'Seats', type: 'number', align: 'end', width: 120 },
    { id: 'active', header: 'Active', type: 'boolean', width: 120 }
  ]
</script>

<template>
  <DataGrid
    v-model="rows"
    :columns="columns"
    aria-label="Customers"
  />
</template>
