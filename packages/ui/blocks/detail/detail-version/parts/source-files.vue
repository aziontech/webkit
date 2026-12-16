<script setup lang="ts">
  import Breadcrumb from '@aziontech/ui/breadcrumb-root'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import DataTable, { type TableColumn, type TableExposed } from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import EmptyState from '@aziontech/ui/empty-state'
  import FileSize from '@aziontech/ui/file-size'
  import ListState from '@aziontech/ui/list-state'
  import ScrollArea from '@aziontech/ui/scroll-area'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import { toast } from '@aziontech/ui/toast'
  import { matchesText } from '@aziontech/ui/use-collection'
  import { computed, ref } from 'vue'

  import {
    isSourceFolder as isFolder,
    sampleBucket as bucket,
    sampleSourceTree as tree,
    type SourceTree
  } from '../sample'
  import { VERSION_COPY, type VersionCopy } from '../version-copy'
  import ListControls from './list-controls.vue'
  import ListTabHeader from './list-tab-header.vue'

  export interface SourceFilesProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<VersionCopy>
  }

  const props = withDefaults(defineProps<SourceFilesProps>(), { labels: () => ({}) })

  const emit = defineEmits<{
    /** Refresh was pressed above the list. */
    refresh: [event: MouseEvent]
    /** Columns was pressed above the list. */
    columns: [event: MouseEvent]
  }>()

  const copy = computed<VersionCopy>(() => ({ ...VERSION_COPY, ...props.labels }))

  type FileRow = {
    id: string
    name: string
    kind: 'folder' | 'file' | 'parent'
    icon: string
    bytes: number | null
    modifiedAt: string
    author: string
  }

  const GLYPHS: Record<string, string> = {
    js: 'az az-code',
    css: 'az az-palette',
    html: 'az az-code',
    svg: 'az az-image',
    webp: 'az az-image',
    png: 'az az-image',
    txt: 'az az-file'
  }

  const fileColumns = computed<TableColumn[]>(() => [
    {
      accessorKey: 'name',
      header: copy.value.columnName,
      principal: true,
      hideable: false,
      grow: 3
    },
    { accessorKey: 'bytes', header: copy.value.columnSize, minWidth: 80 },
    { accessorKey: 'modifiedAt', header: copy.value.columnModified, minWidth: 160 }
  ])

  const folderPath = ref<string[]>([])
  const currentFolder = computed<SourceTree>(() => {
    let node: SourceTree = tree
    for (const segment of folderPath.value) {
      const next = node[segment]
      if (!isFolder(next)) return {}
      node = next.children
    }
    return node
  })
  const rows = computed<FileRow[]>(() => {
    const entries = Object.entries(currentFolder.value).sort(([a], [b]) => a.localeCompare(b))
    const folders = entries
      .filter(([, entry]) => isFolder(entry))
      .map(([name]): FileRow => ({
        id: name,
        name,
        kind: 'folder',
        icon: 'az az-folder',
        bytes: null,
        modifiedAt: '',
        author: ''
      }))
    const files = entries.flatMap(([name, entry]): FileRow[] =>
      isFolder(entry)
        ? []
        : [
            {
              id: name,
              name,
              kind: 'file',
              icon: GLYPHS[entry.ext] ?? 'az az-file',
              bytes: entry.bytes,
              modifiedAt: entry.modifiedAt,
              author: entry.author
            }
          ]
    )
    const parent: FileRow[] = folderPath.value.length
      ? [
          {
            id: '..',
            name: '..',
            kind: 'parent',
            icon: 'az az-folder-open',
            bytes: null,
            modifiedAt: '',
            author: ''
          }
        ]
      : []
    return [...parent, ...folders, ...files]
  })
  const openRow = (row: FileRow) => {
    if (row.kind === 'parent') folderPath.value = folderPath.value.slice(0, -1)
    if (row.kind === 'folder') folderPath.value = [...folderPath.value, row.name]
  }
  const pathCrumbs = computed(() => [
    { label: bucket, href: '0' },
    ...folderPath.value.map((segment, index) => ({ label: segment, href: String(index + 1) }))
  ])
  const onCrumb = (event: MouseEvent, href: string) => {
    event.preventDefault()
    folderPath.value = folderPath.value.slice(0, Number(href))
  }

  const search = ref('')
  const tableEl = ref<TableExposed | null>(null)

  const upload = () =>
    toast.info(copy.value.uploadFiles, { description: copy.value.uploadNote(bucket) })
  const matchingRows = computed(() =>
    rows.value.filter((row) =>
      matchesText(
        row,
        search.value,
        fileColumns.value.flatMap((column) => column.accessorKey ?? [])
      )
    )
  )
</script>

<template>
  <ScrollArea
    :aria-label="copy.settingsPaneLabel"
    fade
  >
    <div class="flex min-h-full flex-col">
      <div
        class="layout-column layout-boundary-inline flex min-w-0 flex-col pb-(--layout-section-gap) pt-(--layout-section-gap)"
      >
        <ListTabHeader
          :title="copy.sourceTitle"
          :description="copy.sourceDescription(bucket)"
          :action-label="copy.uploadFiles"
          action-icon="az az-upload"
          @action="upload"
        />

        <section class="layout-section-start flex min-w-0 flex-col gap-(--layout-group-gap)">
          <ListControls
            v-model:search="search"
            :search-label="copy.searchInFolder"
            :table="tableEl"
            csv-filename="web-app-source.csv"
            :storage-href="`/object-storage/${bucket}`"
            :labels="labels"
            @refresh="(event) => emit('refresh', event)"
            @columns="(event) => emit('columns', event)"
          />
          <Breadcrumb
            :items="pathCrumbs"
            class="w-full"
            @navigate="onCrumb"
          />
          <Card :padded="false">
            <template #default>
              <DataTable
                ref="tableEl"
                :data="matchingRows"
                :columns="fileColumns"
                row-key="id"
                :bordered="false"
                :aria-label="copy.sourceTableLabel"
              >
                <template #cell-name="{ row }">
                  <div class="flex min-w-0 items-center gap-(--spacing-xs)">
                    <i
                      :class="row.icon"
                      class="shrink-0 text-body-lg text-(--text-muted)"
                      aria-hidden="true"
                    />
                    <Button
                      v-if="row.kind !== 'file'"
                      variant="link"
                      class="min-w-0 max-w-full"
                      :title="row.name"
                      :aria-label="
                        row.kind === 'parent' ? copy.upOneFolder : copy.openFolder(row.name)
                      "
                      @click="openRow(row)"
                    >
                      <span class="truncate">{{ row.name }}</span>
                    </Button>
                    <span
                      v-else
                      class="truncate text-body-sm text-(--text-default)"
                      :title="row.name"
                      >{{ row.name }}</span
                    >
                  </div>
                </template>
                <template #cell-bytes="{ row }">
                  <span class="text-body-sm text-(--text-muted)">
                    <FileSize
                      v-if="row.bytes !== null"
                      :bytes="row.bytes"
                    />
                    <template v-else>—</template>
                  </span>
                </template>
                <template #cell-modifiedAt="{ row }">
                  <TableCellTime
                    :value="row.modifiedAt"
                    :author="row.author"
                  />
                </template>
                <template #empty>
                  <ListState
                    key="empty-state-1"
                    v-if="search.trim()"
                    size="medium"
                    :count="0"
                    :filtered="search.trim() !== ''"
                    :no-match="copy.noMatchingSourceFiles"
                    :no-match-description="copy.nothingMatches(search.trim())"
                  >
                    <template #no-match-actions>
                      <Button
                        :label="copy.clearSearch"
                        variant="secondary"
                        size="small"
                        @click="search = ''"
                      />
                    </template>
                  </ListState>
                  <EmptyState
                    key="empty-state-2"
                    v-else
                    size="medium"
                    icon="az az-object-storage"
                    :title="copy.noSourceFiles"
                    :description="copy.emptyBucket(bucket)"
                  >
                    <template #actions>
                      <Button
                        :label="copy.uploadFiles"
                        variant="outline"
                        size="medium"
                        icon="az az-upload"
                        @click="upload"
                      />
                      <Button
                        :label="copy.openBucket"
                        variant="ghost"
                        size="medium"
                        :href="`/object-storage/${bucket}`"
                      />
                    </template>
                  </EmptyState>
                </template>
                <template #pagination>
                  <DataTablePagination :page-size="10" />
                </template>
              </DataTable>
            </template>
          </Card>
        </section>
      </div>
    </div>
  </ScrollArea>
</template>
