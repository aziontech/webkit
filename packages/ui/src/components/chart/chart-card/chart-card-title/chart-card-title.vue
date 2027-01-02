<script setup lang="ts">
  import { computed, onScopeDispose, useAttrs } from 'vue'

  import { useChartCardContext } from '../composables/use-chart-card-context'

  defineOptions({ name: 'ChartCardTitle', inheritAttrs: false })

  defineSlots<{
    /** Plain-text title. */
    default(): unknown
  }>()

  const attrs = useAttrs()
  const ctx = useChartCardContext()

  onScopeDispose(ctx.registerTitle())

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'chart-card-title')
</script>

<template>
  <div
    v-bind="$attrs"
    :id="ctx.titleId"
    :data-testid="testId"
    data-slot="chart-card-title"
    class="m-0 min-w-0 flex-auto text-pretty wrap-break-word text-title-sm text-(--text-default)"
  >
    <slot />
  </div>
</template>
