<script setup lang="ts">
  import { computed, onBeforeUnmount, useAttrs } from 'vue'

  import { useCommandContext } from '../composables/use-command-context'

  defineOptions({
    name: 'CommandEmpty',
    inheritAttrs: false
  })

  defineSlots<{
    default(): unknown
  }>()

  const attrs = useAttrs()
  const ctx = useCommandContext()

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'command-empty')

  onBeforeUnmount(ctx.registerEmpty())
</script>

<template>
  <div
    v-show="ctx.noMatch.value"
    v-bind="attrs"
    :data-testid="testId"
    data-slot="command-empty"
    class="p-(--spacing-sm) text-label-sm text-(--text-muted)"
  >
    <slot>{{ ctx.noMatchText.value }}</slot>
  </div>
</template>
