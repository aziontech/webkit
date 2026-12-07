<script setup lang="ts">
  import DetailDnsZone from '../detail-dns-zone.vue'
</script>

<template>
  <DetailDnsZone
    tab="records"
    error="Couldn't load the records. Check your connection and retry."
  />
</template>
