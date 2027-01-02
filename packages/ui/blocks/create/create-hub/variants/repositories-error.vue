<script setup lang="ts">
  import CreateHub from '../create-hub.vue'
  import { sampleAccountName, sampleAccounts, sampleTemplates } from '../sample'
</script>

<template>
  <CreateHub
    :accounts="sampleAccounts"
    :repositories="[]"
    :templates="sampleTemplates"
    :account-name="sampleAccountName"
    error="GitHub didn't answer in time."
  />
</template>
