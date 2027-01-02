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
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import { toast } from '@aziontech/ui/toast'
  import { matchesQuery } from '@aziontech/ui/use-collection'
  import { computed, ref } from 'vue'

  import {
    emptyFilter,
    filterProperties,
    isFiltered,
    isSourceFolder as isFolder,
    type SourceTree
  } from '../detail-version-lists'
  import { VERSION_COPY, type VersionCopy } from '../version-copy'
  import ListControls from './list-controls.vue'
  import ListTabHeader from './list-tab-header.vue'

  export interface SourceFilesProps {
    /** Name of the bucket the version serves its files from; empty leaves out its links. */
    bucket?: string
    /** The files and folders at the root of the bucket. */
    files?: SourceTree
    /** The version is not an editable draft: no Upload files. */
    readonly?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<VersionCopy>
  }

  const props = withDefaults(defineProps<SourceFilesProps>(), {
    bucket: '',
    files: () => ({}),
    readonly: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** Upload files was pressed; prevent it to open your own upload in place of the note. */
    upload: [event: MouseEvent]
    /** Refresh was pressed above the list. */
    refresh: [event: MouseEvent]
    /** Columns was pressed above the list. */
    columns: [event: MouseEvent]
  }>()

  const copy = computed<VersionCopy>(() => ({ ...VERSION_COPY, ...props.labels }))
  const bucketName = computed(() => props.bucket || copy.value.bucketFallback)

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
    let node: SourceTree = props.files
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
    { label: bucketName.value, href: '0' },
    ...folderPath.value.map((segment, index) => ({ label: segment, href: String(index + 1) }))
  ])
  const onCrumb = (event: MouseEvent, href: string) => {
    event.preventDefault()
    folderPath.value = folderPath.value.slice(0, Number(href))
  }

  const query = ref(emptyFilter())
  const tableEl = ref<TableExposed | null>(null)

  const upload = (event: MouseEvent) => {
    emit('upload', event)
    if (event.defaultPrevented) return
    toast.info(copy.value.uploadFiles, { description: copy.value.uploadNote(bucketName.value) })
  }
  const properties = computed(() => filterProperties(fileColumns.value, rows.value))
  const filtered = computed(() => isFiltered(query.value))
  const matchingRows = computed(() =>
    rows.value.filter((row) =>
      matchesQuery(
        row,
        query.value,
        properties.value,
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
      <div class="layout-column layout-boundary flex min-w-0 flex-col">
        <ListTabHeader
          :title="copy.sourceTitle"
          :description="copy.sourceDescription(bucketName)"
          :action-label="readonly ? '' : copy.uploadFiles"
          action-icon="az az-upload"
          @action="upload"
        />

        <section class="layout-section-start flex min-w-0 flex-col gap-(--layout-group-gap)">
          <ListControls
            v-model:query="query"
            :filter-label="copy.filterInFolder"
            :properties="properties"
            :table="tableEl"
            csv-filename="source.csv"
            :storage-href="bucket ? `/object-storage/${bucket}` : ''"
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
                  <TableCellLink
                    :label="row.name"
                    :icon="row.icon"
                    :description="row.kind === 'parent' ? copy.parentFolder : ''"
                    :clickable="row.kind !== 'file'"
                    @click="openRow(row)"
                  />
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
                    v-if="filtered"
                    size="medium"
                    :count="0"
                    filtered
                    :no-match="copy.noMatchingSourceFiles"
                    :no-match-description="copy.nothingMatchesFilters"
                  >
                    <template #no-match-actions>
                      <Button
                        :label="copy.clearFilters"
                        variant="secondary"
                        size="small"
                        @click="query = emptyFilter()"
                      />
                    </template>
                  </ListState>
                  <EmptyState
                    key="empty-state-2"
                    v-else
                    size="medium"
                    icon="az az-object-storage"
                    :title="copy.noSourceFiles"
                    :description="
                      readonly ? copy.emptyBucketReadonly(bucketName) : copy.emptyBucket(bucketName)
                    "
                  >
                    <template #actions>
                      <Button
                        v-if="!readonly"
                        :label="copy.uploadFiles"
                        variant="outline"
                        size="medium"
                        icon="az az-upload"
                        @click="upload"
                      />
                      <Button
                        key="button-2"
                        v-if="bucket"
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
