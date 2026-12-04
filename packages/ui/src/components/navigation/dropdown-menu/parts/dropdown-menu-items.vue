<script setup lang="ts">
  import DropdownMenuItem from '../dropdown-menu-item/dropdown-menu-item.vue'
  import type { DropdownMenuItemData } from '../injection-key'

  defineOptions({
    name: 'DropdownMenuItems',
    inheritAttrs: false
  })

  export interface DropdownMenuItemsProps {
    /** Entries rendered as items, in order. */
    items: DropdownMenuItemData[]
  }

  defineProps<DropdownMenuItemsProps>()
</script>

<template>
  <DropdownMenuItem
    v-for="item in items"
    :key="item.value"
    :value="item.value"
    :label="item.label"
    :description="item.description ?? ''"
    :href="item.href ?? ''"
    :target="item.target ?? '_self'"
    :command="item.command ?? ''"
    :severity="item.severity ?? 'neutral'"
    :disabled="item.disabled ?? false"
    :disabled-reason="item.disabledReason ?? ''"
  >
    <template
      v-if="item.icon"
      #leading
    >
      <i
        :class="item.icon"
        aria-hidden="true"
      />
    </template>
  </DropdownMenuItem>
</template>
