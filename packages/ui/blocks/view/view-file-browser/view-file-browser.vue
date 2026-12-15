<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import DataTable, {
    type DropdownMenuItemValue,
    type TableExposed
  } from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import FileSize from '@aziontech/ui/file-size'
  import type { SplitButtonItem } from '@aziontech/ui/split-button'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import type { UploadProgressItem } from '@aziontech/ui/upload-progress'
  import {
    type FilteringProperty,
    matchesQuery,
    type PropertyFilterQuery
  } from '@aziontech/ui/use-collection'
  import { computed, nextTick, ref } from 'vue'

  import { useFileTableView } from './composables/use-file-table-view'
  import { FILE_BROWSER_COPY, type FileBrowserCopy } from './lib/file-browser-copy'
  import type { FileRow } from './lib/file-rows'
  import DeleteEntryDialog from './parts/delete-entry-dialog.vue'
  import FileNameCell from './parts/file-name-cell.vue'
  import FileRowActions from './parts/file-row-actions.vue'
  import FolderEmpty from './parts/folder-empty.vue'
  import FolderErrorCard from './parts/folder-error-card.vue'
  import FolderSearchRow from './parts/folder-search-row.vue'
  import MoveDialog from './parts/move-dialog.vue'
  import MoveSelectionBar from './parts/move-selection-bar.vue'
  import NewFolderDialog from './parts/new-folder-dialog.vue'
  import PageDropZone from './parts/page-drop-zone.vue'
  import PathHeader from './parts/path-header.vue'
  import TransferCard from './parts/transfer-card.vue'
  import UploadDialog from './parts/upload-dialog.vue'
  import { useTransferSpace } from './use-transfer-space'
  import { type FileBrowserSort, useViewFileBrowser } from './use-view-file-browser'

  /** Whether an entry is a folder or a file. */
  export type FileBrowserEntryKind = 'folder' | 'file'

  /** One entry of the open folder. */
  export interface FileBrowserEntry {
    /** Name inside the open folder; a folder name ends in a slash. */
    name: string
    /** Whether the entry is a folder or a file. */
    kind: FileBrowserEntryKind
    /** Size of a file in bytes; Size sorts on it. */
    bytes?: number
    /** When a file changed last, as an ISO time. */
    modifiedAt?: string
    /** Who changed a file last, shown beside the time. */
    editor?: string
  }

  /** One file in the transfer card. */
  export interface FileBrowserTransfer extends UploadProgressItem {
    /** The folder path the file goes to; Open folder opens it. */
    target?: string
  }

  /** What the transfer card is running. */
  export type FileBrowserTransferOperation = 'upload' | 'move'

  /** What the upload dialog or a page drop sends. */
  export interface FileBrowserUpload {
    /** The files to send; a folder upload keeps each path in webkitRelativePath. */
    files: File[]
    /** The folder path they go to. */
    path: string
  }

  /** What the Move dialog sends. */
  export interface FileBrowserMove {
    /** The files to move, all in the open folder. */
    entries: FileBrowserEntry[]
    /** The normalised destination folder path; empty is the storage root. */
    destination: string
  }

  /** What the New folder dialog sends. */
  export interface FileBrowserNewFolder {
    /** The folder name, trimmed, with no slash. */
    name: string
    /** The folder path it is created in; empty is the storage root. */
    path: string
  }

  /** The page's copy; any key replaces the English default. */
  export type FileBrowserLabels = Partial<FileBrowserCopy>

  export interface FileBrowserProps {
    /** The storage name, the page heading and the first crumb. Left out, the sample name. */
    storageName?: string
    /** The entries of the open folder. Left out, the sample folder at the path renders. */
    entries?: FileBrowserEntry[]
    /** Every folder path the Move dialog offers. Left out, the folders among the entries. */
    destinations?: string[]
    /** The listing is loading: the table shows its loading rows and Refresh spins. */
    loading?: boolean
    /** Why the folder could not load; a danger alert with Retry replaces the table. */
    error?: string
    /** Files can be selected and moved: a checkbox column, a selection bar and Move in the row menu. */
    movable?: boolean
    /** Opens the Move dialog on mount for the selected files. */
    defaultMoveOpen?: boolean
    /** The free-text filter the table opens with. */
    defaultSearch?: string
    /** The files in the floating transfer card; empty hides it. */
    transfers?: FileBrowserTransfer[]
    /** What the transfer card is running. */
    transferOperation?: FileBrowserTransferOperation
    /** The create-folder request is in flight: the New folder dialog locks and Create folder spins. */
    creatingFolder?: boolean
    /** Why the folder was not created; set when the request ends, shown under the name and the dialog stays open. */
    folderError?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: FileBrowserLabels
  }

  type UploadMode = 'files' | 'folder'

  const props = withDefaults(defineProps<FileBrowserProps>(), {
    storageName: undefined,
    entries: undefined,
    destinations: undefined,
    loading: false,
    error: '',
    movable: false,
    defaultMoveOpen: false,
    defaultSearch: '',
    transfers: undefined,
    transferOperation: 'upload',
    creatingFolder: false,
    folderError: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    open: [event: Event, entry: FileBrowserEntry]
    download: [event: Event, entry: FileBrowserEntry]
    delete: [event: Event, entry: FileBrowserEntry]
    upload: [event: Event, payload: FileBrowserUpload]
    'create-folder': [event: Event, payload: FileBrowserNewFolder]
    move: [event: Event, payload: FileBrowserMove]
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
    'cancel-transfer': [event: MouseEvent, id?: string]
    'retry-transfer': [event: MouseEvent, id?: string]
    'close-transfer': [event: MouseEvent]
  }>()

  const path = defineModel<string>('path', { default: '' })
  const selectedKeys = defineModel<string[]>('selectedKeys', { default: () => [] })

  const copy = computed<FileBrowserCopy>(() => ({ ...FILE_BROWSER_COPY, ...props.labels }))

  const sorting = ref<FileBrowserSort[]>([])
  const query = ref<PropertyFilterQuery>({
    tokens: props.defaultSearch ? [{ operator: ':', value: props.defaultSearch }] : [],
    operation: 'and'
  })
  const filterProperties = computed<FilteringProperty[]>(() => [
    { key: 'name', label: copy.value.columnName },
    {
      key: 'kind',
      label: copy.value.filterType,
      options: [
        { value: 'folder', label: copy.value.kindFolder },
        { value: 'file', label: copy.value.kindFile }
      ]
    },
    { key: 'modifiedAt', label: copy.value.columnModified, type: 'date' }
  ])
  const filtered = computed(
    () =>
      query.value.tokens.length > 0 ||
      (query.value.groups ?? []).some((group) => group.tokens.length > 0)
  )
  const tableEl = ref<TableExposed<FileRow> | null>(null)
  const headerEl = ref<InstanceType<typeof PathHeader> | null>(null)
  const controlsEl = ref<HTMLElement | null>(null)

  const { tableView, preferencesProps } = useFileTableView(() => copy.value)

  const {
    rootName,
    folderPath,
    rows,
    sortedRows,
    pathCrumbs,
    destinationOptions,
    openFolder,
    goUp,
    openCrumb,
    pending,
    deleteOpen,
    requestDelete,
    confirmDelete,
    moving,
    moveOpen,
    openMove,
    confirmMove
  } = useViewFileBrowser({
    storageName: () => props.storageName,
    entries: () => props.entries,
    destinations: () => props.destinations,
    loading: () => props.loading,
    error: () => props.error,
    sorting,
    path,
    selectedKeys,
    onDelete: (event, entry) => emit('delete', event, entry),
    onMove: (event, payload) => emit('move', event, payload),
    copy
  })

  const isFile = (item: FileRow) => item.kind === 'file'

  const openEntry = (event: Event, item: FileRow) => {
    if (!item.entry) return
    if (item.kind === 'folder') openFolder(path.value + item.name)
    emit('open', event, item.entry)
  }
  const onRowClick = (event: MouseEvent | KeyboardEvent, item: FileRow) => {
    if (item.kind === 'parent') goUp()
    else openEntry(event, item)
  }

  const onCrumb = (event: MouseEvent, href: string) => {
    event.preventDefault()
    openCrumb(href)
  }

  const refresh = (event: MouseEvent) => {
    if (!props.loading) emit('refresh', event)
  }

  const onRowAction = (event: Event, value: DropdownMenuItemValue, item: FileRow) => {
    if (value === 'open') openEntry(event, item)
    if (value === 'download' && item.entry) emit('download', event, item.entry)
    if (value === 'move') openMove([item])
    if (value === 'delete') requestDelete(item)
  }

  const onRowRemove = (event: KeyboardEvent, item: FileRow) => {
    if (item.kind !== 'parent') onRowAction(event, 'delete', item)
  }

  const transferCardEl = ref<InstanceType<typeof TransferCard> | null>(null)
  const transferSpace = useTransferSpace(
    computed(() => (transferCardEl.value?.$el as HTMLElement | undefined) ?? null)
  )

  const filesSectionEl = ref<HTMLElement | null>(null)
  const selectedRows = computed(() =>
    rows.value.filter((item) => selectedKeys.value.includes(item.id))
  )
  const movableSelection = computed(() => selectedRows.value.some((item) => item.kind === 'file'))

  const clearSelection = async () => {
    selectedKeys.value = []
    await nextTick()
    filesSectionEl.value?.querySelector<HTMLElement>('table input[type="checkbox"]')?.focus()
  }

  const uploadOpen = ref(false)
  const uploadMode = ref<UploadMode>('files')
  const folderOpen = ref(false)

  const openUpload = (mode: UploadMode = 'files') => {
    uploadMode.value = mode
    uploadOpen.value = true
  }
  const onAddClick = () => openUpload()
  const onAddItem = (_event: MouseEvent | KeyboardEvent, item: SplitButtonItem) => {
    if (item.value === 'upload') openUpload()
    if (item.value === 'upload-folder') openUpload('folder')
    if (item.value === 'folder') folderOpen.value = true
  }

  const startUpload = (event: MouseEvent, files: File[]) => {
    emit('upload', event, { files, path: path.value })
    uploadOpen.value = false
  }

  const transferItems = computed<FileBrowserTransfer[]>(() => props.transfers ?? [])

  const closeTransfer = async (event: MouseEvent) => {
    const moved = props.transferOperation === 'move'
    emit('close-transfer', event)
    await nextTick()
    if (moved) controlsEl.value?.querySelector<HTMLElement>('input, button')?.focus()
    else headerEl.value?.focusAdd()
  }

  if (props.defaultMoveOpen) {
    openMove(selectedKeys.value.flatMap((name) => rows.value.filter((item) => item.id === name)))
  }

  const filteredRows = computed(() =>
    filtered.value
      ? sortedRows.value.filter(
          (row) =>
            row.kind !== 'parent' &&
            matchesQuery(
              { ...row, bytes: String(row.bytes) },
              query.value,
              filterProperties.value,
              ['name', 'bytes', 'modifiedAt']
            )
        )
      : sortedRows.value
  )
  const hasListedRows = computed(() => filteredRows.value.some((row) => row.kind !== 'parent'))
  const noRows = computed(() => !props.loading && filteredRows.value.length === 0)
</script>

<template>
  <div
    data-block="view/view-file-browser"
    class="layout-boundary flex flex-1 flex-col"
  >
    <div
      class="layout-column flex min-h-full min-w-0 flex-1 flex-col"
      :style="
        transferSpace
          ? { paddingBlockEnd: `calc(${transferSpace}px + var(--spacing-md))` }
          : undefined
      "
    >
      <PathHeader
        ref="headerEl"
        :root-name="rootName"
        :crumbs="pathCrumbs"
        :disabled="!!error"
        :labels="labels"
        @navigate="onCrumb"
        @add="onAddClick"
        @add-item="onAddItem"
      />

      <section
        ref="filesSectionEl"
        class="layout-section-start relative flex min-w-0 flex-1 flex-col gap-(--layout-group-gap)"
      >
        <div ref="controlsEl">
          <FolderSearchRow
            v-model:query="query"
            :properties="filterProperties"
            :preferences-props="preferencesProps"
            :loading="loading"
            :exportable="!!tableEl && !error"
            :disabled="!!error"
            :labels="labels"
            @refresh="refresh"
            @download="tableEl?.exportCsv({ filename: 'files.csv' })"
          />
        </div>

        <FolderErrorCard
          v-if="error"
          key="files-error"
          :error="error"
          :labels="labels"
          @retry="(event) => emit('retry', event)"
        />
        <template v-else>
          <PageDropZone
            :title="copy.dropTitle(folderPath.at(-1) ?? rootName)"
            :labels="labels"
            @upload="(event, files) => emit('upload', event, { files, path })"
          />
          <section
            :data-empty="noRows || undefined"
            class="flex min-h-0 flex-col data-[empty]:flex-1"
          >
            <Card
              key="files-table"
              :padded="false"
              class="flex-1"
            >
              <template #default>
                <DataTable
                  ref="tableEl"
                  v-bind="tableView"
                  v-model:sorting="sorting"
                  v-model:selected-keys="selectedKeys"
                  :selectable="movable"
                  :row-selectable="isFile"
                  :data="filteredRows"
                  row-key="id"
                  sortable
                  manual-sorting
                  :bordered="false"
                  :loading="loading"
                  :aria-label="copy.filesTable"
                  @row-click="onRowClick"
                  @row-remove="onRowRemove"
                >
                  <template #cell-name="{ value, row: item }">
                    <FileNameCell
                      :item="item"
                      :value="value"
                      :labels="labels"
                      @go-up="goUp"
                      @open="openEntry"
                    />
                  </template>

                  <template #cell-bytes="{ row: item }">
                    <span
                      dir="ltr"
                      class="text-(--text-muted)"
                    >
                      <FileSize
                        v-if="item.kind === 'file'"
                        :bytes="item.bytes"
                      />
                      <template v-else>-</template>
                    </span>
                  </template>

                  <template #cell-modifiedAt="{ row: item }">
                    <TableCellTime
                      v-if="item.modifiedAt"
                      :value="item.modifiedAt"
                      :author="item.author"
                    />
                  </template>

                  <template #cell-actions="{ row: item }">
                    <FileRowActions
                      :item="item"
                      :movable="movable"
                      :labels="labels"
                      @select="(event, { value }) => onRowAction(event, value, item)"
                    />
                  </template>

                  <template #empty>
                    <FolderEmpty
                      :filtered="filtered"
                      :labels="labels"
                      @clear-filters="query = { tokens: [], operation: 'and' }"
                      @add="onAddClick"
                      @add-item="onAddItem"
                    />
                  </template>
                  <template
                    v-if="hasListedRows"
                    #pagination
                  >
                    <DataTablePagination
                      :page-size="50"
                      :page-size-options="[25, 50, 100]"
                    />
                  </template>
                </DataTable>
              </template>
            </Card>
          </section>
        </template>
      </section>

      <MoveSelectionBar
        v-if="movable && selectedKeys.length && !error"
        :count="selectedKeys.length"
        :movable="movableSelection"
        :labels="labels"
        @clear="clearSelection"
        @move="openMove(selectedRows)"
      />
    </div>
    <DeleteEntryDialog
      v-model:open="deleteOpen"
      :pending="pending"
      :labels="labels"
      @confirm="confirmDelete"
    />
    <UploadDialog
      v-model:open="uploadOpen"
      :upload-mode="uploadMode"
      :labels="labels"
      :path="path"
      :root-name="rootName"
      @upload="startUpload"
    />
    <NewFolderDialog
      v-model:open="folderOpen"
      :path="path"
      :root-name="rootName"
      :creating="creatingFolder"
      :error="folderError"
      :labels="labels"
      @create="(event, name) => emit('create-folder', event, { name, path })"
    />
    <MoveDialog
      v-model:open="moveOpen"
      :moving="moving"
      :labels="labels"
      :path="path"
      :root-name="rootName"
      :destination-options="destinationOptions"
      @move="confirmMove"
    />
    <TransferCard
      v-if="transferItems.length"
      ref="transferCardEl"
      :transfer-items="transferItems"
      :transfer-operation="transferOperation"
      :labels="labels"
      @cancel="(event, id) => emit('cancel-transfer', event, id)"
      @retry="(event, id) => emit('retry-transfer', event, id)"
      @close="closeTransfer"
      @open-folder="(_event, target) => openFolder(target)"
    />
  </div>
</template>
