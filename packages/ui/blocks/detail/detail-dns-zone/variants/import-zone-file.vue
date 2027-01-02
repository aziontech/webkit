<script setup lang="ts">
  import { ref } from 'vue'

  import DetailDnsZone, { type DnsZoneDetailRecord } from '../detail-dns-zone.vue'
  import ImportZoneFileDrawer from '../parts/import-zone-file-drawer.vue'
  import { sampleRecords, sampleZone, sampleZoneFile } from '../sample'

  const rows = ref<DnsZoneDetailRecord[]>([...sampleRecords])
  const importOpen = ref(true)
</script>

<template>
  <DetailDnsZone
    tab="records"
    importable
    :zone="sampleZone"
    :records="rows"
    @import="importOpen = true"
  />

  <ImportZoneFileDrawer
    v-model:open="importOpen"
    v-model:records="rows"
    :default-text="sampleZoneFile"
  />
</template>
