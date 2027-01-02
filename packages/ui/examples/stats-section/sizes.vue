<script setup>
  import StatsSection from '@aziontech/ui/stats-section'

  const items = [
    { value: '100', suffix: 'ms', label: 'Median response, worldwide' },
    { value: '24', suffix: '/7', label: 'Support on every plan' },
    { value: '99.99', suffix: '%', label: 'Availability, contractual' }
  ]

  const sizes = [
    { value: 'small', label: 'Small' },
    { value: 'medium', label: 'Medium' },
    { value: 'large', label: 'Large' }
  ]
</script>

<template>
  <div class="flex w-full flex-col">
    <StatsSection
      v-for="size in sizes"
      :key="size.value"
      :size="size.value"
      :eyebrow="size.label"
      title="Measured on every request"
      :items="items"
    />
  </div>
</template>
