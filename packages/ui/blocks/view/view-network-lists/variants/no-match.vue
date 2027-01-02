<script setup lang="ts">
  import { sampleNetworkLists } from '../sample'
  import ViewNetworkLists from '../view-network-lists.vue'
</script>

<template>
  <ViewNetworkLists
    :network-lists="sampleNetworkLists"
    default-text="partner gateway"
  />
</template>
