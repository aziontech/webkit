<script setup>
  import GaugeChart from '@aziontech/ui/gauge-chart'
  import { ref } from 'vue'

  const failed = ref(true)
  const formatValue = (value) => `${value}%`
</script>

<template>
  <div class="grid grid-cols-1 gap-(--spacing-lg) md:grid-cols-3">
    <GaugeChart
      loading
      aria-label="Cache hit ratio"
    />
    <GaugeChart
      :value="null"
      label="Cache hit ratio"
      empty-description="No request reached this application in the last hour."
    />
    <GaugeChart
      :value="failed ? null : 92"
      label="Cache hit ratio"
      :format-value="formatValue"
      :error="
        failed ? 'The metrics service did not answer. Check your connection and try again.' : ''
      "
      @retry="failed = false"
    />
  </div>
</template>
