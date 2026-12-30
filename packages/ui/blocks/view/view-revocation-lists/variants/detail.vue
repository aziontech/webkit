<script setup lang="ts">
  import RevocationListDetail from '../parts/revocation-list-detail.vue'
  import { sampleReferenceTime, sampleRevocationListDetail } from '../sample'

  const now = new Date(sampleReferenceTime)
</script>

<template>
  <RevocationListDetail
    :list="sampleRevocationListDetail"
    :events-href="`/real-time-events?revocationList=${sampleRevocationListDetail.name}&period=15m`"
    :now="now"
  />
</template>
