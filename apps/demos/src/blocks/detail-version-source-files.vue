<script setup lang="ts">
  import Breadcrumb from '@aziontech/ui/breadcrumb-root'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import DataTable, { type TableColumn, type TableExposed } from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import EmptyState from '@aziontech/ui/empty-state'
  import ScrollArea from '@aziontech/ui/scroll-area'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import { toast } from '@aziontech/ui/toast'
  import { matchesQuery } from '@aziontech/ui/use-collection'
  import { computed, ref } from 'vue'

  import { emptyFilter, filterProperties, isFiltered } from './detail-version.detail-version-lists'
  import {
    isSourceFolder as isFolder,
    sampleBucket as bucket,
    sampleSourceTree as tree,
    type SourceTree
  } from './detail-version.sample'
  import ListControls from './detail-version-list-controls.vue'
  import ListTabHeader from './detail-version-list-tab-header.vue'

  type FileRow = {
    id: string
    name: string
    kind: 'folder' | 'file' | 'parent'
    icon: string
    size: string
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

  const fileColumns: TableColumn[] = [
    { accessorKey: 'name', header: 'Name', principal: true, hideable: false, grow: 3 },
    { accessorKey: 'size', header: 'Size', minWidth: 80 },
    { accessorKey: 'modifiedAt', header: 'Last modified', minWidth: 160 }
  ]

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
        size: '-',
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
              size: entry.size,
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
            size: '-',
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

  const query = ref(emptyFilter())
  const tableEl = ref<TableExposed | null>(null)

  const upload = () =>
    toast.info('Upload files', {
      description: `Files you upload land in ${bucket} and ship with the next build of this version.`
    })
  const properties = computed(() =>
    filterProperties(fileColumns, rows.value as unknown as Record<string, unknown>[])
  )
  const filtered = computed(() => isFiltered(query.value))
  const matchingRows = computed(() =>
    rows.value.filter((row) =>
      matchesQuery(
        row,
        query.value,
        properties.value,
        fileColumns.flatMap((column) => column.accessorKey ?? [])
      )
    )
  )
</script>

<template>
  <ScrollArea
    aria-label="Version settings"
    fade
  >
    <div class="flex min-h-full flex-col">
      <div
        class="layout-column layout-boundary flex min-w-0 flex-col"
      >
        <ListTabHeader
          title="Source"
          :description="`Files this version serves, stored in the ${bucket} bucket.`"
          action-label="Upload files"
          action-icon="az az-upload"
          @action="upload"
        />

        <section class="layout-section-start flex min-w-0 flex-col gap-(--layout-group-gap)">
          <ListControls
            v-model:query="query"
            filter-label="Filter in folder"
            :properties="properties"
            :table="tableEl"
            csv-filename="web-app-source.csv"
            :storage-href="`/object-storage/${bucket}`"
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
                aria-label="Source files"
              >
                <template #cell-name="{ row }">
                  <TableCellLink
                    :label="row.name"
                    :icon="row.icon"
                    :description="row.kind === 'parent' ? 'Parent folder' : ''"
                    :clickable="row.kind !== 'file'"
                    @click="openRow(row)"
                  />
                </template>
                <template #cell-size="{ value }">
                  <span class="text-body-sm text-(--text-muted)">{{ value }}</span>
                </template>
                <template #cell-modifiedAt="{ row }">
                  <TableCellTime
                    v-if="row.modifiedAt"
                    :value="row.modifiedAt"
                    :author="row.author"
                  />
                </template>
                <template #empty>
                  <EmptyState
                    key="empty-state-1"
                    v-if="filtered"
                    size="medium"
                    icon="az az-filter-off"
                    title="No matching source files"
                    description="Nothing matches these filters."
                  >
                    <template #actions>
                      <Button
                        label="Clear filters"
                        variant="outline"
                        size="small"
                        @click="query = emptyFilter()"
                      />
                    </template>
                  </EmptyState>
                  <EmptyState
                    key="empty-state-2"
                    v-else
                    size="medium"
                    icon="az az-object-storage"
                    title="No source files yet"
                    :description="`${bucket} is empty. Build this version to publish its files here, or upload them directly.`"
                  >
                    <template #actions>
                      <Button
                        label="Upload files"
                        variant="outline"
                        size="medium"
                        icon="az az-upload"
                        @click="upload"
                      />
                      <Button
                        label="Open bucket"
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
