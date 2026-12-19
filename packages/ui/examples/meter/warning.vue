<script setup>
  import Meter from '@aziontech/ui/meter'

  const bands = [
    { value: 75, severity: 'warning', label: 'Near the limit' },
    { value: 90, severity: 'danger', label: 'At the limit' }
  ]
  const percent = (value) => `${value}%`
</script>

<template>
  <Meter
    class="max-w-md"
    label="Data transfer"
    :value="81"
    :thresholds="bands"
    :format-value="percent"
  />
</template>
