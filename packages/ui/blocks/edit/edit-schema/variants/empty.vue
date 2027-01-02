<script setup lang="ts">
  import EditSchema from '../edit-schema.vue'
  import { sampleDatabase } from '../sample'
</script>

<template>
  <EditSchema
    :database="sampleDatabase"
    dialog="none"
  />
</template>
