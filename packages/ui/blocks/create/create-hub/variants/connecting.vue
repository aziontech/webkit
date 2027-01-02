<script setup lang="ts">
  import CreateHub from '../create-hub.vue'
  import { sampleAccountName, sampleTemplates } from '../sample'
</script>

<template>
  <CreateHub
    :templates="sampleTemplates"
    :account-name="sampleAccountName"
    connecting
  />
</template>
