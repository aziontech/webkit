<script setup lang="ts">
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import TableCellTime from '@aziontech/ui/table-cell-time'

  import type { FileRow } from './view-file-browser.file-rows'

  defineProps<{ item: FileRow; value: string }>()

  const emit = defineEmits<{
    'go-up': [event: MouseEvent]
    open: [event: MouseEvent, item: FileRow]
  }>()
</script>

<template>
  <TableCellLink
    v-if="item.kind !== 'file'"
    :label="item.kind === 'parent' ? '..' : value"
    :icon="item.kind === 'parent' ? 'az az-folder-open' : 'az az-folder'"
    :description="item.kind === 'parent' ? 'Parent folder' : ''"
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
        <span
          dir="ltr"
          class="shrink-0"
          >{{ item.size }}</span
        >
        <TableCellTime
          v-if="item.modifiedAt"
          :value="item.modifiedAt"
        />
      </span>
    </div>
  </div>
</template>
