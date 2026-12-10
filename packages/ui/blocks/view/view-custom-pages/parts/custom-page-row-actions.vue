<script setup lang="ts">
  import type { DropdownMenuItemValue } from '@aziontech/ui/data-table'
  import DropdownMenuGroup from '@aziontech/ui/dropdown-menu-group'
  import DropdownMenuItem from '@aziontech/ui/dropdown-menu-item'
  import TableCellActions from '@aziontech/ui/table-cell-actions'
  import type { ResourceRowAction } from '@aziontech/ui/utils/resource-definition'
  import { computed } from 'vue'

  export interface ViewCustomPagesRowActionsProps {
    /** The record the menu acts on, read in the menu's accessible name. */
    name: string
    /** The menu items, from the resource definition; destructive ones go last, in their own group. */
    actions: ResourceRowAction[]
  }

  const props = defineProps<ViewCustomPagesRowActionsProps>()

  const emit = defineEmits<{
    select: [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
  }>()

  const ICONS: Record<string, string> = {
    edit: 'az az-pencil',
    view: 'az az-eye',
    duplicate: 'az az-copy',
    delete: 'az az-trash'
  }

  const groups = computed(() =>
    [props.actions.filter((a) => !a.danger), props.actions.filter((a) => a.danger)].filter(
      (group) => group.length
    )
  )
</script>

<template>
  <TableCellActions
    :name="name"
    @select="(event, value) => emit('select', event, value)"
  >
    <DropdownMenuGroup
      v-for="(group, index) in groups"
      :key="index"
    >
      <DropdownMenuItem
        v-for="action in group"
        :key="action.value"
        :value="action.value"
        :label="action.label"
        :severity="action.danger ? 'danger' : 'neutral'"
      >
        <template
          v-if="ICONS[action.value]"
          #leading
          ><i
            :class="ICONS[action.value]"
            aria-hidden="true"
        /></template>
      </DropdownMenuItem>
    </DropdownMenuGroup>
  </TableCellActions>
</template>
