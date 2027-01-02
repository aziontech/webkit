<script setup lang="ts">
  import DetailGetStarted from '../detail-get-started.vue'
  import { sampleResourceName } from '../sample'
</script>

<template>
  <DetailGetStarted
    model-value="actions"
    :resource-name="sampleResourceName"
  />
</template>
