<script setup lang="ts">
  import DetailProductionChecklist from '../detail-production-checklist.vue'
  import { sampleSteps } from '../sample'
</script>

<template>
  <DetailProductionChecklist
    :steps="sampleSteps"
    default-open
  />
</template>
