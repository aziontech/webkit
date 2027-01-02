<script setup lang="ts">
  import DetailDomainsCard from '../detail-domains-card.vue'
  import { sampleDomains } from '../sample'

  const logsHref = (row: { domain: string }) =>
    `/real-time-events?${new URLSearchParams({ host: row.domain, period: '15m' })}`
  const metricsHref = (row: { domain: string }) =>
    `/real-time-metrics?${new URLSearchParams({ product: 'applications', domain: row.domain })}`
</script>

<template>
  <DetailDomainsCard
    :domains="sampleDomains"
    :logs-href="logsHref"
    :metrics-href="metricsHref"
  />
</template>
