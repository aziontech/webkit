<script setup lang="ts">
  import IconButton from '../../../action/icon-button/icon-button.vue'
  import Tooltip from '../../../overlay/tooltip/tooltip.vue'
  import DropdownMenu from '../../dropdown-menu/dropdown-menu.vue'
  import DropdownMenuTrigger from '../../dropdown-menu/dropdown-menu-trigger/dropdown-menu-trigger.vue'
  import type {
    DropdownMenuItemData,
    DropdownMenuItemValue
  } from '../../dropdown-menu/injection-key'

  defineOptions({
    name: 'PageTabsMenu',
    inheritAttrs: false
  })

  export interface PageTabsMenuProps {
    /** The actions, in order. */
    items: DropdownMenuItemData[]
    /** Accessible name and tooltip of the trigger. */
    label: string
    /** Test id of the menu. */
    testId: string
  }

  defineProps<PageTabsMenuProps>()

  const emit = defineEmits<{
    select: [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
  }>()
</script>

<template>
  <DropdownMenu
    :items="items"
    :data-testid="testId"
    side="bottom"
    align="end"
    @select="(event, value) => emit('select', event, value)"
  >
    <DropdownMenuTrigger>
      <Tooltip :content="label">
        <IconButton
          icon="az az-ellipsis"
          variant="outline"
          size="medium"
          :aria-label="label"
        />
      </Tooltip>
    </DropdownMenuTrigger>
  </DropdownMenu>
</template>
