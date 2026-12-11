<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import type {
    CollectionColumnPreference,
    CollectionPreferenceColumn
  } from '@aziontech/ui/use-collection'
  import { computed } from 'vue'

  import { type ColumnGroup, DEFAULT_COLUMN_GROUPS, groupColumns } from './table-view.column-groups'
  import { useWideViewport } from './table-view.use-wide-viewport'

  export interface ColumnsMenuProps {
    /** The columns the menu lists: id, label and whether the column always shows. */
    columns: CollectionPreferenceColumn[]
    /** The groups the columns are listed under; a single group reads Toggle columns. */
    groups?: ColumnGroup[]
    /** The trigger's label, and its name while it shows only the icon. */
    label?: string
    /** The list is not ready: the trigger is disabled. */
    disabled?: boolean
  }

  const props = withDefaults(defineProps<ColumnsMenuProps>(), {
    groups: () => DEFAULT_COLUMN_GROUPS,
    label: 'Columns',
    disabled: false
  })

  /** Every column in display order with whether it shows; the saved `columns` of the collection preferences. */
  const model = defineModel<CollectionColumnPreference[]>({ default: () => [] })

  const wide = useWideViewport()
  const grouped = computed(() => groupColumns(props.columns, props.groups))
  const shown = computed(
    () => new Set(model.value.filter((column) => column.visible).map((column) => column.id))
  )

  const onSelect = (_event: Event, value: string | number) => {
    const id = String(value)
    model.value = model.value.map((column) =>
      column.id === id ? { id, visible: !column.visible } : column
    )
  }
</script>

<template>
  <DropdownMenu
    side="bottom"
    align="end"
    :disabled="disabled"
    @select="onSelect"
  >
    <DropdownMenu.Trigger>
      <Button
        v-if="wide"
        :label="label"
        icon="az az-columns-3"
        variant="outline"
        size="medium"
        :disabled="disabled"
      />
      <IconButton
        v-else
        icon="az az-columns-3"
        variant="outline"
        size="medium"
        :aria-label="label"
        :disabled="disabled"
      />
    </DropdownMenu.Trigger>
    <DropdownMenu.Group
      v-for="group in grouped"
      :key="group.id"
      :label="grouped.length > 1 ? group.label : 'Toggle columns'"
    >
      <DropdownMenu.Item
        v-for="column in group.columns"
        :key="column.id"
        type="checkbox"
        :value="column.id"
        :label="column.label"
        :selected="column.locked || shown.has(column.id)"
        :disabled="column.locked"
        :disabled-reason="column.locked ? 'Always shown' : ''"
      />
    </DropdownMenu.Group>
  </DropdownMenu>
</template>
