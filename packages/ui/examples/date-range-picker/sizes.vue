<script setup>
  import DateRangePicker from '@aziontech/ui/date-range-picker'
  import { ref } from 'vue'

  const small = ref({ type: 'relative', amount: 15, unit: 'minute', key: 'last-15-minutes' })
  const medium = ref({ type: 'relative', amount: 1, unit: 'hour', key: 'last-1-hour' })
  const large = ref({ type: 'relative', amount: 24, unit: 'hour', key: 'last-24-hours' })
  const runQuery = () => {}
</script>

<template>
  <div class="flex flex-col items-start gap-(--spacing-md)">
    <DateRangePicker
      v-model="small"
      size="small"
      aria-label="Requests time range"
      @refresh="runQuery"
    />
    <DateRangePicker
      v-model="medium"
      size="medium"
      aria-label="Events time range"
      @refresh="runQuery"
    />
    <DateRangePicker
      v-model="large"
      size="large"
      aria-label="Metrics time range"
      @refresh="runQuery"
    />
  </div>
</template>
