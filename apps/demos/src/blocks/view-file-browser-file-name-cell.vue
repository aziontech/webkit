<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import FileSize from '@aziontech/ui/file-size'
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
  <div class="flex min-w-0 items-center gap-(--spacing-xs)">
    <i
      v-if="item.kind === 'parent'"
      class="az az-folder-open shrink-0 text-body-lg text-(--text-muted)"
      aria-hidden="true"
    />
    <i
      v-else-if="item.kind === 'folder'"
      class="az az-folder shrink-0 text-body-lg text-(--text-link)"
      aria-hidden="true"
    />
    <i
      v-else
      :class="item.icon"
      class="shrink-0 text-body-lg text-(--text-muted)"
      aria-hidden="true"
    />
    <Button
      key="button-1"
      v-if="item.kind === 'parent'"
      variant="link"
      label=".."
      :aria-label="copy.goUp"
      @click.stop="(event: MouseEvent) => emit('go-up', event)"
    />
    <Button
      key="button-2"
      v-else-if="item.kind === 'folder'"
      variant="link"
      :label="value"
      dir="ltr"
      class="min-w-0"
      @click.stop="(event: MouseEvent) => emit('open', event, item)"
    />
    <div
      v-else
      class="flex min-w-0 flex-col"
    >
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
