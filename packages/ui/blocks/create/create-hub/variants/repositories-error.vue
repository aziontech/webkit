<script setup lang="ts">
  import CreateHub from '../create-hub.vue'
  import { sampleAccounts, sampleTemplates } from '../sample'
</script>

<template>
  <CreateHub
    :accounts="sampleAccounts"
    :repositories="[]"
    :templates="sampleTemplates"
    error="GitHub didn't answer in time."
  />
</template>
