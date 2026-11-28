<script setup lang="ts">
  import { computed, provide, useAttrs } from 'vue'

  import { TableRowGroupInjectionKey } from '../injection-key'

  defineOptions({
    name: 'TableBody',
    inheritAttrs: false
  })

  provide(TableRowGroupInjectionKey, { hoverable: true })

  defineSlots<{
    default(): unknown
  }>()

  const attrs = useAttrs()

  const testId = computed<string>(
    () => (attrs['data-testid'] as string | undefined) ?? 'table-body'
  )
</script>

<template>
  <tbody
    data-slot="table-body"
    v-bind="$attrs"
    :data-testid="testId"
    class="flex w-full flex-col [&>tr:last-child]:border-b-0 [&>tr:last-child]:before:hidden"
  >
    <slot />
  </tbody>
</template>
