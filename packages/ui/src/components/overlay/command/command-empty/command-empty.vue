<script setup lang="ts">
  import { computed, defineAsyncComponent, onBeforeUnmount, useAttrs } from 'vue'

  import { useCommandContext } from '../composables/use-command-context'

  defineOptions({
    name: 'CommandEmpty',
    inheritAttrs: false
  })

  const CommandNoMatch = defineAsyncComponent(() => import('../parts/command-no-match.vue'))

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
    class="px-(--spacing-2xs) pb-(--spacing-xs) text-body-sm text-(--text-muted)"
  >
    <slot>
      <CommandNoMatch v-if="ctx.noMatch.value" />
    </slot>
  </div>
</template>
