<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import type {
    CollectionColumnPreference,
    CollectionPreferenceColumn
  } from '@aziontech/ui/use-collection'
  import { useMediaQuery } from '@aziontech/ui/use-media-query'
  import { computed } from 'vue'

  import { FILE_BROWSER_COPY, type FileBrowserCopy } from './view-file-browser.file-browser-copy'

  export interface ColumnsMenuProps {
    /** The columns the menu lists: id, label and whether the column always shows. */
    columns: CollectionPreferenceColumn[]
    /** The list is not ready: the trigger is disabled. */
    disabled?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<FileBrowserCopy>
  }

  const props = withDefaults(defineProps<ColumnsMenuProps>(), {
    disabled: false,
    labels: () => ({})
  })

  /** Every column in display order with whether it shows; the saved `columns` of the collection preferences. */
  const model = defineModel<CollectionColumnPreference[]>({ default: () => [] })

  const copy = computed<FileBrowserCopy>(() => ({ ...FILE_BROWSER_COPY, ...props.labels }))
  const wide = useMediaQuery('(min-width: 40rem)')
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
        :label="copy.columns"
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
        :aria-label="copy.columns"
        :disabled="disabled"
      />
    </DropdownMenu.Trigger>
    <DropdownMenu.Group :label="copy.toggleColumns">
      <DropdownMenu.Item
        v-for="column in columns"
        :key="column.id"
        type="checkbox"
        :value="column.id"
        :label="column.label"
        :selected="column.locked || shown.has(column.id)"
        :disabled="column.locked"
        :disabled-reason="column.locked ? copy.alwaysShown : ''"
      />
    </DropdownMenu.Group>
  </DropdownMenu>
</template>
