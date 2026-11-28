<script setup lang="ts">
  import { computed, inject, useAttrs } from 'vue'

  import { ItemListMemberInjectionKey } from './injection-key'

  defineOptions({
    name: 'ItemSeparator',
    inheritAttrs: false
  })

  const attrs = useAttrs()
  const isListMember = inject(ItemListMemberInjectionKey, false)

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'item-separator')
</script>

<template>
  <component
    :is="isListMember ? 'li' : 'div'"
    v-bind="$attrs"
    :role="isListMember ? 'none' : 'separator'"
    data-slot="item-separator"
    :data-testid="testId"
    class="my-0 h-px w-full shrink-0 bg-(--border-muted)"
  />
</template>
