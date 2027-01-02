<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import { cn } from '../../../utils/cn'

  defineOptions({
    name: 'BreadcrumbSeparator',
    inheritAttrs: false
  })

  defineSlots<{
    default(): unknown
  }>()

  const attrs = useAttrs()
  const passthroughAttrs = computed(() => {
    const rest = { ...attrs }
    delete rest.class
    delete rest['data-testid']
    return rest
  })

  const testId = computed(
    () => (attrs['data-testid'] as string | undefined) ?? 'breadcrumb-separator'
  )
</script>

<template>
  <li
    v-bind="passthroughAttrs"
    data-slot="breadcrumb-separator"
    role="presentation"
    aria-hidden="true"
    :class="
      cn('inline-flex shrink-0 items-center text-(--text-muted)', attrs.class as string | undefined)
    "
    :data-testid="testId"
  >
    <slot>
      <i
        class="az az-chevron-right size-3.5 shrink-0 rtl:-scale-x-100 text-label-md leading-none"
        aria-hidden="true"
        :data-testid="`${testId}__icon`"
      />
    </slot>
  </li>
</template>
