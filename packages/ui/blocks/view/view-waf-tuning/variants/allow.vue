<script setup lang="ts">
  import { sampleMatches } from '../sample'
  import ViewWafTuning from '../view-waf-tuning.vue'
</script>

<template>
  <ViewWafTuning
    :matches="sampleMatches"
    :default-selected-keys="['1005', '1201']"
    default-open
  />
</template>
