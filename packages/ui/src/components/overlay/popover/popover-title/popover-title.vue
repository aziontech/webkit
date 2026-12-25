<script setup lang="ts">
  import { computed, onBeforeUnmount, onMounted, useAttrs } from 'vue'

  import { usePopoverContext } from '../composables/use-popover-context'

  defineOptions({
    name: 'PopoverTitle',
    inheritAttrs: false
  })

  defineSlots<{
    default(): unknown
  }>()

  const attrs = useAttrs()
  const ctx = usePopoverContext()

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'popover-title')

  onMounted(() => {
    ctx.registerTitle()
  })

  onBeforeUnmount(() => {
    ctx.unregisterTitle()
  })
</script>

<template>
  <h2
    data-slot="popover-title"
    v-bind="attrs"
    :id="ctx.titleId"
    :data-testid="testId"
    class="text-title-sm text-(--text-default)"
  >
    <slot />
  </h2>
</template>
