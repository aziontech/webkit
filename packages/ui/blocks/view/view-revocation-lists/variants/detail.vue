<script setup lang="ts">
  import RevocationListDetail from '../parts/revocation-list-detail.vue'
  import { sampleReferenceTime, sampleRevocationListDetail } from '../sample'

  const now = new Date(sampleReferenceTime)

  const eventsHref = `/real-time-events?${new URLSearchParams({ revocationList: sampleRevocationListDetail.name, period: '15m' })}`
</script>

<template>
  <RevocationListDetail
    :list="sampleRevocationListDetail"
    :events-href="eventsHref"
    :now="now"
  />
</template>
