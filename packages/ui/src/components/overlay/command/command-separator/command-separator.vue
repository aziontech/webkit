<script setup lang="ts">
  import { computed, inject, useAttrs } from 'vue'

  import { useCommandContext } from '../composables/use-command-context'
  import { CommandPageInjectionKey } from '../injection-key'

  defineOptions({
    name: 'CommandSeparator',
    inheritAttrs: false
  })

  const attrs = useAttrs()
  const ctx = useCommandContext()
  const separatorPage = inject(CommandPageInjectionKey, '')

  const isVisible = computed(() => !ctx.ranking.value && ctx.page.value === separatorPage)

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'command-separator')
</script>

<template>
  <div
    v-show="isVisible"
    v-bind="attrs"
    role="separator"
    data-slot="command-separator"
    aria-hidden="true"
    :data-testid="testId"
    class="mt-(--spacing-sm) mb-(--spacing-xs) border-t border-(--border-default)"
  />
</template>
