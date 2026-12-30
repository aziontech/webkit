<script setup lang="ts">
  import NetworkListDetail from '../parts/network-list-detail.vue'
  import { sampleNetworkLists } from '../sample'

  const list = sampleNetworkLists[0]
  const eventsHref = `/real-time-events?${new URLSearchParams({ networkList: list?.name ?? '', period: '15m' })}`
</script>

<template>
  <NetworkListDetail
    :list="list"
    :events-href="eventsHref"
  />
</template>
