<script setup lang="ts">
  import EditResource from '../edit-resource.vue'
  import { sampleProject } from '../sample'
</script>

<template>
  <EditResource :resource="sampleProject" />
</template>
