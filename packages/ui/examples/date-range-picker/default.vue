<script setup>
  import DateRangePicker from '@aziontech/ui/date-range-picker'
  import { ref } from 'vue'

  const range = ref({ type: 'relative', amount: 15, unit: 'minute', key: 'last-15-minutes' })
  const runQuery = () => {}
</script>

<template>
  <section class="flex w-full flex-col gap-(--spacing-sm)">
    <div class="flex flex-wrap items-center justify-between gap-(--spacing-sm)">
      <h3 class="text-heading-sm text-(--text-default)">Events</h3>
      <div class="flex flex-wrap items-center gap-(--spacing-sm)">
        <span class="text-body-sm text-(--text-muted)">Times in UTC</span>
        <DateRangePicker
          v-model="range"
          time-zone="UTC"
          aria-label="Events time range"
          @refresh="runQuery"
        />
      </div>
    </div>
  </section>
</template>
