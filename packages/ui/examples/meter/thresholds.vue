<script setup>
  import Meter from '@aziontech/ui/meter'

  const bands = [
    { value: 75, severity: 'warning', label: 'Near the limit' },
    { value: 90, severity: 'danger', label: 'At the limit' }
  ]
  const quotas = [
    { label: 'Requests this month', value: 42 },
    { label: 'Data transfer', value: 81 },
    { label: 'Function invocations', value: 96 },
    { label: 'AI tokens', value: 112 }
  ]
  const percent = (value) => `${value}%`
</script>

<template>
  <div class="flex max-w-md flex-col gap-(--spacing-md)">
    <Meter
      v-for="quota in quotas"
      :key="quota.label"
      :label="quota.label"
      :value="quota.value"
      :thresholds="bands"
      :format-value="percent"
    />
  </div>
</template>
