<script setup lang="ts">
  import WhereItRunsPage from '../parts/where-it-runs-page.vue'
  import { sampleAccount, sampleServices, sampleTemplate } from '../sample'
</script>

<template>
  <WhereItRunsPage
    :template="sampleTemplate"
    :services="sampleServices"
    :account="sampleAccount"
  />
</template>
