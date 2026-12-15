<script setup lang="ts">
  import FileSize from '@aziontech/ui/file-size'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import { computed } from 'vue'

  import { FILE_BROWSER_COPY, type FileBrowserCopy } from './view-file-browser.file-browser-copy'
  import type { FileRow } from './view-file-browser.file-rows'

  const props = withDefaults(
    defineProps<{
      item: FileRow
      value: string
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<FileBrowserCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{
    'go-up': [event: MouseEvent]
    open: [event: MouseEvent, item: FileRow]
  }>()

  const copy = computed<FileBrowserCopy>(() => ({ ...FILE_BROWSER_COPY, ...props.labels }))
</script>

<template>
  <TableCellLink
    v-if="item.kind !== 'file'"
    :label="item.kind === 'parent' ? '..' : value"
    :icon="item.kind === 'parent' ? 'az az-folder-open' : 'az az-folder'"
    :description="item.kind === 'parent' ? copy.parentFolder : ''"
    clickable
    @click="
      (event: MouseEvent) =>
        item.kind === 'parent' ? emit('go-up', event) : emit('open', event, item)
    "
  />
  <div
    v-else
    class="flex min-w-0 items-center gap-(--spacing-xs)"
  >
    <i
      :class="item.icon"
      class="shrink-0 text-body-lg text-(--text-muted)"
      aria-hidden="true"
    />
    <div class="flex min-w-0 flex-col">
      <span
        dir="ltr"
        class="truncate"
        >{{ value }}</span
      >
      <span
        data-slot="narrow-summary"
        class="flex min-w-0 items-center gap-(--spacing-xs) text-body-xs text-(--text-muted) @sm/table:hidden"
      >
        <FileSize
          :bytes="item.bytes"
          class="shrink-0"
        />
        <TableCellTime
          v-if="item.modifiedAt"
          :value="item.modifiedAt"
        />
      </span>
    </div>
  </div>
</template>
