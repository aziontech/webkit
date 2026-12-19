<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import { cn } from '../../../utils/cn'
  import { attrsWithoutClass } from '../parts/attrs-without-class'

  defineOptions({
    name: 'PanelFooter',
    inheritAttrs: false
  })

  defineSlots<{
    default(): unknown
  }>()

  const attrs = useAttrs()
  const testId = computed(() => String(attrs['data-testid'] ?? 'panel-footer'))

  const ROOT_CLASS =
    'flex min-h-16 shrink-0 items-center justify-end gap-(--spacing-sm) border-0 border-t border-t-(length:--border-width-default) border-t-(--border-muted) bg-(--bg-surface) px-(--spacing-lg) ' +
    'py-(--spacing-md) max-sm:flex-wrap max-sm:pb-[max(var(--spacing-md),env(safe-area-inset-bottom))] max-sm:*:flex-1 max-sm:*:min-w-fit! max-sm:[&.flex-col]:*:flex-none'
</script>

<template>
  <footer
    data-slot="panel-footer"
    v-bind="attrsWithoutClass(attrs)"
    role="none"
    :class="cn(ROOT_CLASS, attrs.class as string | undefined)"
    :data-testid="testId"
  >
    <slot />
  </footer>
</template>
