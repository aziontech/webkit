<script setup lang="ts">
  import EditSchema from '../edit-schema.vue'
  import { sampleDatabase, sampleTables } from '../sample'
</script>

<template>
  <EditSchema
    :tables="sampleTables"
    :database="sampleDatabase"
    dialog="row"
    :default-row="{ id: '', name: 'Dana Reyes', email: '', created_at: '' }"
    default-submitted
  />
</template>
