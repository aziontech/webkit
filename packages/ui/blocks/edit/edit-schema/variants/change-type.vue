<script setup lang="ts">
  import EditSchema from '../edit-schema.vue'
  import { sampleDatabase, sampleTables } from '../sample'
</script>

<template>
  <EditSchema
    :tables="sampleTables"
    :database="sampleDatabase"
    dialog="alter"
    default-alter-column="email"
  />
</template>
