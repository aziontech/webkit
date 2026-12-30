<script setup lang="ts">
  import DetailDomainsCard from '../detail-domains-card.vue'
  import { sampleDomains } from '../sample'
</script>

<template>
  <DetailDomainsCard
    :domains="sampleDomains"
    :events-href="(row) => `/real-time-events?host=${row.domain}&period=15m`"
  />
</template>
