<script setup lang="ts">
  import type { DropdownMenuItemValue } from '@aziontech/ui/data-table'
  import type { DropdownMenuItemData } from '@aziontech/ui/dropdown-menu'
  import ResourceActions from '@aziontech/ui/resource-actions'
  import { computed } from 'vue'

  import { TABLE_COPY, type TableCopy } from './view-table.table-copy'

  export interface ViewTableRowActionsProps {
    /** The resource the menu acts on, read in the menu's accessible name. */
    name: string
    /** Address of the Events page filtered to this resource; left out, View logs is hidden. */
    logsHref?: string
    /** Address of the Metrics page filtered to this resource; left out, View metrics is hidden. */
    metricsHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<TableCopy>
  }

  const props = withDefaults(defineProps<ViewTableRowActionsProps>(), {
    logsHref: undefined,
    metricsHref: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    select: [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
  }>()

  const copy = computed<TableCopy>(() => ({ ...TABLE_COPY, ...props.labels }))

  const items = computed<DropdownMenuItemData[]>(() => [
    { value: 'deploy', label: copy.value.deploy, icon: 'az az-cloud-upload' },
    { value: 'view', label: copy.value.viewDetails, icon: 'az az-eye' },
    { value: 'duplicate', label: copy.value.clone, icon: 'az az-copy' },
    { value: 'delete', label: copy.value.delete, icon: 'az az-trash', severity: 'danger' }
  ])
</script>

<template>
  <ResourceActions
    :name="name"
    :items="items"
    :logs-href="logsHref"
    :metrics-href="metricsHref"
    @select="(event, value) => emit('select', event, value)"
  />
</template>
