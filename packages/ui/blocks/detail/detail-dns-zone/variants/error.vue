<script setup lang="ts">
  import DetailDnsZone from '../detail-dns-zone.vue'
</script>

<template>
  <DetailDnsZone
    tab="records"
    error="Could not load the records. Check your connection and retry."
  />
</template>
