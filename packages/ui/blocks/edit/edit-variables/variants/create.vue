<script setup lang="ts">
  import EditVariables from '../edit-variables.vue'
  import { sampleNow, sampleVariables } from '../sample'
</script>

<template>
  <EditVariables
    :variables="sampleVariables"
    :now="sampleNow"
    default-open
  />
</template>
