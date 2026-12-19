<script setup lang="ts">
  import { computed, inject, useAttrs } from 'vue'

  import { cn } from '../../../utils/cn'
  import { attrsWithoutClass } from '../parts/attrs-without-class'
  import { DialogInjectionKey } from './injection-key'

  defineOptions({
    name: 'DialogTitle',
    inheritAttrs: false
  })

  defineSlots<{
    default(): unknown
  }>()

  const attrs = useAttrs()
  const ctx = inject(DialogInjectionKey)
  const testId = computed(() => String(attrs['data-testid'] ?? 'dialog-title'))
</script>

<template>
  <h2
    data-slot="dialog-title"
    v-bind="attrsWithoutClass(attrs)"
    :id="ctx?.titleId"
    :class="
      cn(
        'text-title-lg text-(--text-default) in-data-[type-set=console]:text-title-md',
        attrs.class as string | undefined
      )
    "
    :data-testid="testId"
  >
    <slot />
  </h2>
</template>
