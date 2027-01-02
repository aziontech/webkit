<script setup lang="ts">
  import type { DropdownMenuItemValue } from '@aziontech/ui/data-table'
  import type { DropdownMenuItemData } from '@aziontech/ui/dropdown-menu'
  import ResourceActions from '@aziontech/ui/resource-actions'
  import { computed } from 'vue'

  import { FILE_BROWSER_COPY, type FileBrowserCopy } from './view-file-browser.file-browser-copy'
  import type { FileRow } from './view-file-browser.file-rows'

  const props = withDefaults(
    defineProps<{
      item: FileRow
      movable: boolean
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<FileBrowserCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{
    select: [event: Event, payload: { value: DropdownMenuItemValue; item: FileRow }]
  }>()

  const copy = computed<FileBrowserCopy>(() => ({ ...FILE_BROWSER_COPY, ...props.labels }))

  const items = computed<DropdownMenuItemData[]>(() => [
    props.item.kind === 'folder'
      ? { value: 'open', label: copy.value.open, icon: 'az az-folder-open' }
      : { value: 'download', label: copy.value.download, icon: 'az az-download' },
    ...(props.movable && props.item.kind === 'file'
      ? [{ value: 'move', label: copy.value.move, icon: 'az az-arrow-right-left' }]
      : []),
    { value: 'delete', label: copy.value.delete, icon: 'az az-trash', severity: 'danger' }
  ])
</script>

<template>
  <ResourceActions
    v-if="item.kind !== 'parent'"
    :name="item.name"
    :items="items"
    @select="(event, value) => emit('select', event, { value, item })"
  />
</template>
