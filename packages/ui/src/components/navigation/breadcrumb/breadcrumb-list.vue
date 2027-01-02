<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import { cn } from '../../../utils/cn'

  defineOptions({
    name: 'BreadcrumbList',
    inheritAttrs: false
  })

  defineSlots<{
    default(): unknown
  }>()

  const attrs = useAttrs()

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'breadcrumb-list')
</script>

<template>
  <ol
    data-slot="breadcrumb-list"
    v-bind="attrs"
    :class="
      cn(
        'flex min-w-0 flex-nowrap items-center gap-(--spacing-2xs) rounded-(--shape-button)',
        '[&>li]:min-w-0',
        '[&>li:last-child:not(:first-child)]:shrink-[100000] [&>li:last-child:not(:first-child)]:min-w-10',
        '[&>li:last-child:not(:first-child):has([role=combobox])]:min-w-16',
        attrs.class as string | undefined
      )
    "
    :data-testid="testId"
  >
    <slot />
  </ol>
</template>
