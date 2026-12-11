<script setup lang="ts">
  import { computed, provide, useAttrs } from 'vue'

  import { ItemContainerInjectionKey, ItemListMemberInjectionKey } from './injection-key'

  defineOptions({
    name: 'ItemList',
    inheritAttrs: false
  })

  defineSlots<{
    default(): unknown
  }>()

  const attrs = useAttrs()

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'item-list')

  provide(ItemContainerInjectionKey, { forceVariant: 'default' })
  provide(ItemListMemberInjectionKey, true)

  const ROOT_CLASS =
    'm-0 flex w-full list-none flex-col p-0 ' +
    '[&>[data-slot=item]]:rounded-none [&>[data-slot=item]]:border-b-(color:--border-muted) [&>[data-slot=item]:last-child]:border-b-[color:transparent] ' +
    '[&>[data-slot=item-listitem]>[data-slot=item]]:rounded-none [&>[data-slot=item-listitem]>[data-slot=item]]:border-b-(color:--border-muted) ' +
    '[&>[data-slot=item-listitem]:last-child>[data-slot=item]]:border-b-[color:transparent] ' +
    '[&>[data-slot=item]::before]:rounded-(--shape-control) [&>[data-slot=item]::after]:rounded-(--shape-control) ' +
    '[&>[data-slot=item-listitem]>[data-slot=item]::before]:rounded-(--shape-control) [&>[data-slot=item-listitem]>[data-slot=item]::after]:rounded-(--shape-control) ' +
    '[&>[data-slot=settings-row]]:rounded-none [&>[data-slot=settings-row]]:border-b-(color:--border-muted) [&>[data-slot=settings-row]:last-child]:border-b-[color:transparent]'
</script>

<template>
  <ul
    v-bind="$attrs"
    data-slot="item-list"
    :data-testid="testId"
    :class="ROOT_CLASS"
  >
    <slot />
  </ul>
</template>
