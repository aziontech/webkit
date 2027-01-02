<script setup lang="ts">
  import CreateHub from '../create-hub.vue'
  import {
    sampleAccountName,
    sampleAccounts,
    sampleNow,
    sampleRepositories,
    sampleTemplates
  } from '../sample'
</script>

<template>
  <CreateHub
    :accounts="sampleAccounts"
    :repositories="sampleRepositories"
    :templates="sampleTemplates"
    :account-name="sampleAccountName"
    :now="sampleNow"
    default-search="mobile-app"
  />
</template>
