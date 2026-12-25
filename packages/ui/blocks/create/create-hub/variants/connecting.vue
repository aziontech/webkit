<script setup lang="ts">
  import CreateHub from '../create-hub.vue'
  import { sampleTemplates } from '../sample'
</script>

<template>
  <CreateHub
    :templates="sampleTemplates"
    connecting
  />
</template>
