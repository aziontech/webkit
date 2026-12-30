<script setup lang="ts">
  import DropdownMenuGroup from '@aziontech/ui/dropdown-menu-group'
  import DropdownMenuItem from '@aziontech/ui/dropdown-menu-item'
  import TableCellActions from '@aziontech/ui/table-cell-actions'
  import { computed } from 'vue'

  import { CARD_COPY, type CardCopy } from './view-card.card-copy'

  export interface ApplicationActionsProps {
    /** The application the menu acts on, read in the menu's accessible name. */
    name: string
    /** The address of the application's page; empty hides View details. */
    href?: string
    /** Address of the Events page filtered to this application; left out, View in Events is hidden. */
    eventsHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<CardCopy>
  }

  const props = withDefaults(defineProps<ApplicationActionsProps>(), {
    href: '',
    eventsHref: undefined,
    labels: () => ({})
  })

  const copy = computed<CardCopy>(() => ({ ...CARD_COPY, ...props.labels }))
</script>

<template>
  <TableCellActions :name="name">
    <DropdownMenuGroup>
      <DropdownMenuItem
        v-if="href"
        value="view"
        :label="copy.viewDetails"
        :href="href"
      >
        <template #leading
          ><i
            class="az az-eye"
            aria-hidden="true"
        /></template>
      </DropdownMenuItem>
      <DropdownMenuItem
        key="dropdown-menu-item-2"
        v-if="eventsHref"
        value="events"
        :label="copy.viewInEvents"
        :href="eventsHref"
      >
        <template #leading
          ><i
            class="az az-real-time-events"
            aria-hidden="true"
        /></template>
      </DropdownMenuItem>
    </DropdownMenuGroup>
  </TableCellActions>
</template>
