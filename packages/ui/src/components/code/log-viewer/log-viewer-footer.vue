<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import { useLogViewerContext } from './composables/use-log-viewer-context'

  defineOptions({
    name: 'LogViewerFooter',
    inheritAttrs: false
  })

  defineSlots<{
    default(): unknown
  }>()

  const attrs = useAttrs()
  useLogViewerContext()

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'log-viewer-footer')

  const ROOT_CLASS =
    'text-label-sm flex shrink-0 flex-col items-stretch gap-(--spacing-md) border-t border-(--border-muted) bg-(--bg-surface) ' +
    'px-(--spacing-md) py-(--spacing-md) sm:bar-lg sm:flex-row sm:flex-wrap sm:items-center'
</script>

<template>
  <footer
    v-bind="attrs"
    :data-testid="testId"
    data-slot="log-viewer-footer"
    :class="ROOT_CLASS"
  >
    <slot />
  </footer>
</template>
