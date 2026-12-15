<script setup lang="ts">
  import CreateHub from '../create-hub.vue'
  import { sampleAccounts, sampleTemplates } from '../sample'
</script>

<template>
  <CreateHub
    :accounts="sampleAccounts"
    :repositories="[]"
    :templates="sampleTemplates"
    error="The repositories in this scope didn't load. GitHub didn't answer in time."
  />
</template>
