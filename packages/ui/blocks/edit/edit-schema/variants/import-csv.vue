<script setup lang="ts">
  import EditSchema from '../edit-schema.vue'
  import { sampleCsv, sampleDatabase, sampleRelations, sampleTables } from '../sample'
</script>

<template>
  <EditSchema
    :tables="sampleTables"
    :database="sampleDatabase"
    :default-csv="sampleCsv"
    :default-draft="{ relations: sampleRelations }"
  />
</template>
