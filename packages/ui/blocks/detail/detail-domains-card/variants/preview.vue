<script setup lang="ts">
  import DetailDomainsCard from '../detail-domains-card.vue'
  import { sampleDomains } from '../sample'

  const eventsHref = (row: { domain: string }) =>
    `/real-time-events?${new URLSearchParams({ host: row.domain, period: '15m' })}`
</script>

<template>
  <DetailDomainsCard
    :domains="sampleDomains"
    :events-href="eventsHref"
  />
</template>
