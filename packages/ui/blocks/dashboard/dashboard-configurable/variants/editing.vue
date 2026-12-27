<script setup lang="ts">
  import { ref } from 'vue'

  import DashboardConfigurable from '../dashboard-configurable.vue'
  import { sampleLabels, sampleSeries, sampleSources } from '../sample'

  const editing = ref(true)
</script>

<template>
  <DashboardConfigurable
    v-model:editing="editing"
    :periods="sampleLabels"
    :series="sampleSeries"
    :sources="sampleSources"
  />
</template>
