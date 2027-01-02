<script setup lang="ts">
  import { computed } from 'vue'

  import DropdownMenuGroup from '../dropdown-menu-group/dropdown-menu-group.vue'
  import type { DropdownMenuItemData } from '../injection-key'
  import { itemSections } from '../lib/item-sections'
  import DropdownMenuItems from './dropdown-menu-items.vue'

  defineOptions({
    name: 'DropdownMenuSections',
    inheritAttrs: false
  })

  export interface DropdownMenuSectionsProps {
    /** Entries rendered as items; entries sharing a group sit under one labelled group. */
    items: DropdownMenuItemData[]
  }

  const props = defineProps<DropdownMenuSectionsProps>()

  const sections = computed(() => itemSections(props.items))
</script>

<template>
  <template
    v-for="section in sections"
    :key="section.key"
  >
    <DropdownMenuGroup
      v-if="section.group"
      :label="section.group"
    >
      <DropdownMenuItems :items="section.items" />
    </DropdownMenuGroup>
    <DropdownMenuItems
      v-else
      :items="section.items"
    />
  </template>
</template>
