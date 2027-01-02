<script setup lang="ts">
  import CreateHub from '../create-hub.vue'
  import { sampleAccountName, sampleAccounts, sampleTemplates } from '../sample'
</script>

<template>
  <CreateHub
    :accounts="sampleAccounts"
    scope="acme-labs"
    :repositories="[]"
    :templates="sampleTemplates"
    :account-name="sampleAccountName"
  />
</template>
