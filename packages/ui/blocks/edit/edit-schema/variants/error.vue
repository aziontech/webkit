<script setup lang="ts">
  import EditSchema from '../edit-schema.vue'
  import { sampleDatabase, sampleTables } from '../sample'
</script>

<template>
  <EditSchema
    :tables="sampleTables"
    :database="sampleDatabase"
    :default-draft="{ name: 'customers' }"
    error="A table named customers already exists in acme-store."
    default-submitted
  />
</template>
