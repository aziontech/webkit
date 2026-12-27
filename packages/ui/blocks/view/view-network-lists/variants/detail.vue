<script setup lang="ts">
  import NetworkListDetail from '../parts/network-list-detail.vue'
  import { sampleNetworkLists } from '../sample'
</script>

<template>
  <NetworkListDetail :list="sampleNetworkLists[0]" />
</template>
