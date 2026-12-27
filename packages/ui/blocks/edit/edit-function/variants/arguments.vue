<script setup lang="ts">
  import EditFunction from '../edit-function.vue'
  import { sampleService } from '../sample'
</script>

<template>
  <EditFunction
    :service="sampleService"
    document="arguments"
  />
</template>
