<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import DataTable, {
    type DropdownMenuItemValue,
    type TableExposed
  } from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import type { SplitButtonItem } from '@aziontech/ui/split-button'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import type { UploadProgressItem } from '@aziontech/ui/upload-progress'
  import { matchesText } from '@aziontech/ui/use-collection'
  import { computed, nextTick, ref } from 'vue'

  import { fileColumns, type FileRow } from './lib/file-rows'
  import DeleteEntryDialog from './parts/delete-entry-dialog.vue'
  import FileNameCell from './parts/file-name-cell.vue'
  import FileRowActions from './parts/file-row-actions.vue'
  import FilesToolbar from './parts/files-toolbar.vue'
  import FolderEmpty from './parts/folder-empty.vue'
  import FolderErrorCard from './parts/folder-error-card.vue'
  import MoveDialog from './parts/move-dialog.vue'
  import NewFolderDialog from './parts/new-folder-dialog.vue'
  import PageDropZone from './parts/page-drop-zone.vue'
  import TransferCard from './parts/transfer-card.vue'
  import UploadDialog from './parts/upload-dialog.vue'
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
    /** The search the table opens with. */
    defaultSearch?: string
    /** The files in the floating transfer card; empty hides it. */
    transfers?: FileBrowserTransfer[]
    /** What the transfer card is running. */
    transferOperation?: FileBrowserTransferOperation
    /** The create-folder request is in flight: the New folder dialog locks and Create folder spins. */
    creatingFolder?: boolean
    /** Why the folder was not created; set when the request ends, shown under the name and the dialog stays open. */
    folderError?: string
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
    folderError: ''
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

  const sorting = ref<FileBrowserSort[]>([])
  const search = ref(props.defaultSearch)
  const tableEl = ref<TableExposed<FileRow> | null>(null)
  const toolbarEl = ref<InstanceType<typeof FilesToolbar> | null>(null)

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
    onMove: (event, payload) => emit('move', event, payload)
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

  const hasSelectedFiles = (selectedRows: FileRow[]) =>
    selectedRows.some((item) => item.kind === 'file')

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
    toolbarEl.value?.focusAfterTransfer(moved)
  }

  if (props.defaultMoveOpen) {
    openMove(selectedKeys.value.flatMap((name) => rows.value.filter((item) => item.id === name)))
  }

  const hasListedRows = computed(() =>
    sortedRows.value.some(
      (row) =>
        row.kind !== 'parent' &&
        matchesText({ ...row, bytes: String(row.bytes) }, search.value, [
          'name',
          'bytes',
          'modifiedAt'
        ])
    )
  )
</script>

<template>
  <div class="layout-boundary">
    <div class="flex h-full min-h-0 flex-col">
      <section
        key="section-error"
        v-if="error"
        class="flex min-h-0 flex-col"
      >
        <FolderErrorCard
          :root-name="rootName"
          :crumbs="pathCrumbs"
          :error="error"
          @navigate="onCrumb"
          @refresh="refresh"
          @retry="(event) => emit('retry', event)"
        />
      </section>
      <section
        key="section-files"
        v-else
        class="relative flex min-h-0 flex-col"
      >
        <PageDropZone
          :title="`Drop files to upload them to ${folderPath.length ? folderPath.at(-1) : rootName}`"
          @upload="(event, files) => emit('upload', event, { files, path })"
        />
        <Card :padded="false">
          <template #default>
            <DataTable
              ref="tableEl"
              v-model:sorting="sorting"
              v-model:selected-keys="selectedKeys"
              :selectable="movable"
              :row-selectable="isFile"
              :data="sortedRows"
              :columns="fileColumns"
              row-key="id"
              sortable
              manual-sorting
              :bordered="false"
              :loading="loading"
              @row-click="onRowClick"
              @row-remove="onRowRemove"
            >
              <template #toolbar="{ selectedRows, selectedCount, clearSelection }">
                <FilesToolbar
                  ref="toolbarEl"
                  v-model:search="search"
                  :root-name="rootName"
                  :crumbs="pathCrumbs"
                  :loading="loading"
                  :exportable="!!tableEl"
                  :movable="movable"
                  :selected-count="selectedCount"
                  :movable-selection="hasSelectedFiles(selectedRows)"
                  @refresh="refresh"
                  @download="tableEl?.exportCsv({ filename: 'files.csv' })"
                  @navigate="onCrumb"
                  @add="onAddClick"
                  @add-item="onAddItem"
                  @clear="clearSelection()"
                  @move="openMove(selectedRows)"
                />
              </template>

              <template #cell-name="{ value, row: item }">
                <FileNameCell
                  :item="item"
                  :value="value"
                  @go-up="goUp"
                  @open="openEntry"
                />
              </template>

              <template #cell-bytes="{ row: item }">
                <span
                  dir="ltr"
                  class="text-(--text-muted)"
                  >{{ item.size }}</span
                >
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
                  @select="(event, { value }) => onRowAction(event, value, item)"
                />
              </template>

              <template #empty>
                <FolderEmpty
                  :search="search"
                  @clear-search="search = ''"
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
    </div>
    <DeleteEntryDialog
      v-model:open="deleteOpen"
      :pending="pending"
      @confirm="confirmDelete"
    />
    <UploadDialog
      v-model:open="uploadOpen"
      :upload-mode="uploadMode"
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
      @create="(event, name) => emit('create-folder', event, { name, path })"
    />
    <MoveDialog
      v-model:open="moveOpen"
      :moving="moving"
      :path="path"
      :root-name="rootName"
      :destination-options="destinationOptions"
      @move="confirmMove"
    />
    <TransferCard
      v-if="transferItems.length"
      :transfer-items="transferItems"
      :transfer-operation="transferOperation"
      @cancel="(event, id) => emit('cancel-transfer', event, id)"
      @retry="(event, id) => emit('retry-transfer', event, id)"
      @close="closeTransfer"
      @open-folder="(_event, target) => openFolder(target)"
    />
  </div>
</template>
