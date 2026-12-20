<script setup lang="ts">
  import CreateHub from '../create-hub.vue'
  import { sampleAccounts, sampleNow, sampleRepositories, sampleTemplates } from '../sample'
</script>

<template>
  <CreateHub
    :accounts="sampleAccounts"
    :repositories="sampleRepositories"
    :templates="sampleTemplates"
    :now="sampleNow"
    default-search="mobile-app"
  />
</template>
