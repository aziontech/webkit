<script setup lang="ts">
  import Table from '@aziontech/ui/table'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import { computed } from 'vue'

  import { SOURCE_COPY, type SourceCopy } from './detail-source.source-copy'

  export interface SourceFolderEntry {
    /** Path from the source root. */
    path: string
    /** Name shown in the list. */
    name: string
    /** Glyph class of the entry. */
    icon: string
    /** The entry is a folder. */
    folder: boolean
    /** Line count, or the change summary in Diff; empty for a folder. */
    detail: string
    /** Size of a file; the item count of a folder. */
    size: string
  }

  export interface SourceFolderListProps {
    /** Folders first, then files, by name. */
    entries: SourceFolderEntry[]
    /** Path of the open folder, the accessible name of the table. */
    title: string
    /** Header of the second column. */
    detailLabel: string
    /** The folder has a parent, so a row goes up to it. */
    nested?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<SourceCopy>
  }

  const props = withDefaults(defineProps<SourceFolderListProps>(), {
    nested: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    open: [event: MouseEvent, entry: SourceFolderEntry]
    'go-up': [event: MouseEvent]
  }>()

  const copy = computed<SourceCopy>(() => ({ ...SOURCE_COPY, ...props.labels }))
</script>

<template>
  <Table
    max-height="100%"
    :aria-label="title"
    class="min-h-0 flex-1"
  >
    <Table.Header frozen>
      <Table.Row>
        <Table.HeadCell :grow="3">{{ copy.nameColumn }}</Table.HeadCell>
        <Table.HeadCell>{{ detailLabel }}</Table.HeadCell>
        <Table.HeadCell align="end">{{ copy.sizeColumn }}</Table.HeadCell>
      </Table.Row>
    </Table.Header>
    <Table.Body>
      <Table.Row v-if="nested">
        <Table.Cell :grow="3">
          <TableCellLink
            label=".."
            icon="az az-folder-open"
            :description="copy.parentFolder"
            clickable
            @click="(event: MouseEvent) => emit('go-up', event)"
          />
        </Table.Cell>
        <Table.Cell />
        <Table.Cell align="end" />
      </Table.Row>
      <Table.Row
        v-for="entry in entries"
        :key="entry.path"
      >
        <Table.Cell :grow="3">
          <TableCellLink
            :label="entry.name"
            :icon="entry.icon"
            clickable
            @click="(event: MouseEvent) => emit('open', event, entry)"
          />
        </Table.Cell>
        <Table.Cell>
          <span class="text-(--text-muted)">{{ entry.detail }}</span>
        </Table.Cell>
        <Table.Cell align="end">
          <span class="tabular-nums text-(--text-muted)">{{ entry.size }}</span>
        </Table.Cell>
      </Table.Row>
    </Table.Body>
  </Table>
</template>
