<script setup lang="ts">
  import DetailDnsZone from '../detail-dns-zone.vue'
  import { sampleZone } from '../sample'
</script>

<template>
  <DetailDnsZone
    tab="records"
    :zone="sampleZone"
    :records="[]"
  />
</template>
