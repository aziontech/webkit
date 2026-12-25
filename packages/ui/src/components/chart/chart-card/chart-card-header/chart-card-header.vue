<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import { useChartCardContext } from '../composables/use-chart-card-context'

  defineOptions({ name: 'ChartCardHeader', inheritAttrs: false })

  defineSlots<{
    /** Handle, title and controls in reading order. */
    default(): unknown
  }>()

  const attrs = useAttrs()
  useChartCardContext()

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'chart-card-header')
</script>

<template>
  <div
    v-bind="$attrs"
    :data-testid="testId"
    data-slot="chart-card-header"
    class="flex min-h-(--height-bar-md) shrink-0 flex-wrap items-center gap-(--spacing-xs) pointer-coarse:gap-x-5 pointer-coarse:gap-y-4 px-(--spacing-md) pt-(--spacing-sm)"
  >
    <slot />
  </div>
</template>
