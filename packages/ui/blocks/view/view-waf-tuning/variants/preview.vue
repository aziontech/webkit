<script setup lang="ts">
  import { sampleMatches } from '../sample'
  import ViewWafTuning from '../view-waf-tuning.vue'
</script>

<template>
  <ViewWafTuning
    :matches="sampleMatches"
    events-href="/real-time-events?waf=production-waf&period=15m"
  />
</template>
