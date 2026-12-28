import {
  computed,
  type ComputedRef,
  type MaybeRefOrGetter,
  type Ref,
  ref,
  toValue,
  watch,
  type WritableComputedRef
} from 'vue'

import type { FileBrowserCopy } from './view-file-browser.file-browser-copy'
import {
  destinationOptionsOf,
  type FileRow,
  folderPathsIn,
  listRows,
  sortRows
} from './view-file-browser.file-rows'
import type { FileBrowserEntry, FileBrowserMove } from './view-file-browser.vue'

/** One sort of the listing table. */
export interface FileBrowserSort {
  /** The column id. */
  id: string
  /** Sorts from high to low. */
  desc: boolean
}

/** One crumb of the folder path. */
export interface FileBrowserCrumb {
  /** The folder name. */
  label: string
  /** The depth the crumb opens, as text. */
  href: string
}

export interface UseViewFileBrowserOptions {
  /** The storage name; left out, the name of the storage root. */
  storageName: MaybeRefOrGetter<string | undefined>
  /** The entries of the open folder; left out, none. */
  entries: MaybeRefOrGetter<FileBrowserEntry[] | undefined>
  /** Every folder path the Move dialog offers. */
  destinations: MaybeRefOrGetter<string[] | undefined>
  /** The sort of the table. */
  sorting: MaybeRefOrGetter<FileBrowserSort[]>
  /** The open folder path. */
  path: Ref<string>
  /** The selected row keys; opening a folder clears them. */
  selectedKeys: Ref<string[]>
  /** The delete request is in flight. */
  deleting: () => boolean
  /** Why the delete was refused. */
  deleteError: () => string
  /** Sends a confirmed delete. */
  onDelete: (event: Event, entry: FileBrowserEntry) => void
  /** Sends a confirmed move. */
  onMove: (event: Event, payload: FileBrowserMove) => void
  /** The block copy, for the storage root option. */
  copy: MaybeRefOrGetter<FileBrowserCopy>
}

export interface UseViewFileBrowserReturn {
  /** The storage name shown as the heading and the first crumb. */
  rootName: ComputedRef<string>
  /** The segments of the open folder path, each ending in a slash. */
  folderPath: ComputedRef<string[]>
  /** The rows of the open folder, unsorted. */
  rows: ComputedRef<FileRow[]>
  /** The rows in table order. */
  sortedRows: ComputedRef<FileRow[]>
  /** The crumbs of the folder path; each href is a depth. */
  pathCrumbs: ComputedRef<FileBrowserCrumb[]>
  /** The folders the Move dialog offers. */
  destinationOptions: ComputedRef<ReturnType<typeof destinationOptionsOf>>
  /** Opens a folder path and clears the selection. */
  openFolder: (target: string) => void
  /** Opens the parent folder. */
  goUp: () => void
  /** Opens the folder at the depth a crumb names. */
  openCrumb: (href: string) => void
  /** Whether the delete dialog is open. */
  deleteOpen: WritableComputedRef<boolean>
  /** The row the delete dialog asks about, whether its request runs and why it was refused. */
  deleteDialogProps: ComputedRef<{ pending: FileRow | null; deleting: boolean; error: string }>
  /** Opens the delete dialog on a row. */
  requestDelete: (item: FileRow) => void
  /** Sends the delete; the dialog closes when it ends or the entry leaves the list. */
  confirmDelete: (event: Event) => void
  /** The files the Move dialog moves. */
  moving: ComputedRef<FileRow[]>
  /** Whether the Move dialog is open. */
  moveOpen: WritableComputedRef<boolean>
  /** Opens the Move dialog on the files among the rows. */
  openMove: (selected: FileRow[]) => void
  /** Sends the move and clears the selection. */
  confirmMove: (event: Event, target: string) => void
}

type EntryDialogs = Pick<
  UseViewFileBrowserReturn,
  | 'deleteOpen'
  | 'deleteDialogProps'
  | 'requestDelete'
  | 'confirmDelete'
  | 'moving'
  | 'moveOpen'
  | 'openMove'
  | 'confirmMove'
>

const writable = (state: Ref<boolean>) =>
  computed({ get: () => state.value, set: (next: boolean) => (state.value = next) })

const withoutKey = (keys: string[], key?: string) => keys.filter((item) => item !== key)

const entryDialogs = (
  options: UseViewFileBrowserOptions,
  entries: () => FileBrowserEntry[]
): EntryDialogs => {
  const pending = ref<FileRow | null>(null)
  const deleteOpen = ref(false)
  const deleteFailure = ref('')
  const pendingListed = computed(() =>
    entries().some((entry) => entry.name === pending.value?.entry?.name)
  )
  const requestDelete = (item: FileRow) => {
    pending.value = item
    deleteFailure.value = ''
    deleteOpen.value = true
  }
  const closeDelete = () => {
    if (!deleteOpen.value) return
    options.selectedKeys.value = withoutKey(options.selectedKeys.value, pending.value?.id)
    deleteOpen.value = false
  }
  watch([options.deleting, options.deleteError], ([busy, failure], [wasBusy]) => {
    deleteFailure.value = busy || !deleteOpen.value ? '' : failure
    if (wasBusy && !busy && !failure) closeDelete()
  })
  watch(pendingListed, (listed) => {
    if (!listed) closeDelete()
  })
  const confirmDelete = (event: Event) => {
    const entry = pending.value?.entry
    if (!entry || options.deleting()) return
    options.onDelete(event, entry)
  }

  const moveOpen = ref(false)
  const moving = ref<FileRow[]>([])
  const openMove = (selected: FileRow[]) => {
    moving.value = selected.filter((item) => item.kind === 'file')
    if (!moving.value.length) return
    moveOpen.value = true
  }
  const confirmMove = (event: Event, target: string) => {
    const entries = moving.value.flatMap((item) => (item.entry ? [item.entry] : []))
    options.onMove(event, { entries, destination: target })
    options.selectedKeys.value = []
    moveOpen.value = false
  }

  return {
    deleteOpen: writable(deleteOpen),
    deleteDialogProps: computed(() => ({
      pending: pending.value,
      deleting: options.deleting(),
      error: deleteFailure.value
    })),
    requestDelete,
    confirmDelete,
    moving: computed(() => moving.value),
    moveOpen: writable(moveOpen),
    openMove,
    confirmMove
  }
}

export function useViewFileBrowser(options: UseViewFileBrowserOptions): UseViewFileBrowserReturn {
  const { path, selectedKeys } = options

  const rootName = computed(() => toValue(options.storageName) ?? toValue(options.copy).storageRoot)
  const folderPath = computed(() => path.value.match(/[^/]+\//g) ?? [])

  const source = computed<FileBrowserEntry[]>(() => toValue(options.entries) ?? [])

  const rows = computed<FileRow[]>(() => listRows(source.value, folderPath.value.length > 0))
  const sortedRows = computed<FileRow[]>(() => sortRows(rows.value, toValue(options.sorting)[0]))

  const openFolder = (target: string) => {
    path.value = target
    selectedKeys.value = []
  }
  const goUp = () => openFolder(folderPath.value.slice(0, -1).join(''))

  const pathCrumbs = computed<FileBrowserCrumb[]>(() => [
    { label: rootName.value, href: '0' },
    ...folderPath.value.map((segment, index) => ({
      label: segment.replace(/\/$/, ''),
      href: String(index + 1)
    }))
  ])
  const openCrumb = (href: string) => {
    const depth = Number(href)
    if (Number.isFinite(depth)) openFolder(folderPath.value.slice(0, depth).join(''))
  }

  const dialogs = entryDialogs(options, () => source.value)

  const destinationOptions = computed(() =>
    destinationOptionsOf(
      toValue(options.destinations) ?? folderPathsIn(source.value, path.value),
      toValue(options.copy)
    )
  )

  return {
    rootName,
    folderPath,
    rows,
    sortedRows,
    pathCrumbs,
    destinationOptions,
    openFolder,
    goUp,
    openCrumb,
    ...dialogs
  }
}
