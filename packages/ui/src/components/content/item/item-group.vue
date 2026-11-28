<script setup lang="ts">
  import { computed, provide, useAttrs } from 'vue'

  import { ItemContainerInjectionKey, ItemListMemberInjectionKey } from './injection-key'

  defineOptions({
    name: 'ItemGroup',
    inheritAttrs: false
  })

  defineSlots<{
    default(): unknown
  }>()

  const attrs = useAttrs()

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'item-group')

  provide(ItemContainerInjectionKey, { forceVariant: 'inline' })
  provide(ItemListMemberInjectionKey, true)
</script>

<template>
  <ul
    v-bind="$attrs"
    data-slot="item-group"
    :data-testid="testId"
    class="group/item-group m-0 flex list-none flex-col gap-(--spacing-lg) p-0"
  >
    <slot />
  </ul>
</template>
