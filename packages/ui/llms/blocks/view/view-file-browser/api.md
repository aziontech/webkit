# ViewFileBrowser API (`view/view-file-browser`)

> The sections of [ViewFileBrowser](../view-file-browser.md) this page holds in full: Asked as, Building blocks, Data, Copy, Variants.

On this page: [Asked as](#asked-as) · [Building blocks](#building-blocks) · [Data](#data) · [Copy](#copy) · [Variants](#variants)

## Asked as

file browser; file manager; storage browser; bucket browser; object storage; folders and files; upload files; navegador de arquivos; gerenciador de arquivos; arquivos do bucket; upload progress; move files; move objects; drag and drop upload; enviar arquivos; mover arquivos; file preview; preview a file; object preview; visualizar arquivo; bucket list; buckets; list buckets; lista de buckets; listar buckets; lista de buckets de almacenamiento

## Building blocks

### A. Surface — `Card`, `DataTable`, `DataTablePagination` (required)

One `Card :padded="false"` around a `DataTable :bordered="false"` with `row-key`, `sortable` with `manual-sorting` and `v-model:sorting` (the block orders the rows so `..` and the folders stay first: Size sorts on a numeric `bytes` field and Last modified on the `modifiedAt` timestamp, within folders and within files), the filter bound to `CollectionControls` `preferences-type="menus"` through the `propertyFilterProps` of `useFileFilter` (the page filters the rows it passes the table; the Columns menu and View settings are the component's own), `DataTablePagination` in the `pagination` slot at 50 rows (25, 50, 100), shown only while a row is listed (an empty folder or a search with no match prints no `0 of 0` pager), and `:loading`; Download CSV calls `exportCsv({ filename: 'files.csv' })`. Name is the `principal` column; actions are `type: 'action'` and not hideable. The path header and the controls row sit above the card, as on every list, and the table has no toolbar.

### B. Filter — `CollectionControls` (required)

Under the path header, the controls row of every list: `CollectionControls`: its property filter (placeholder and name "Filter files") grows to fill the row, with free text and the Name, Type and Last modified properties, then Refresh, Download CSV, Columns and the view settings; it filters the current folder, not the whole bucket, so opening another folder clears it. There is no visible storage title: the path already names the storage, and the page's `h1` is the storage name for assistive technology only.

### C. Toolbar actions — `CollectionControls` (optional)

The `CollectionControls` Refresh (`:loading` while the listing reloads) and Download (`exportCsv` on the table ref), each named by a tooltip and an `aria-label` with the same words. They sit on the controls row and act on the listing.

### D. Columns and view settings — `CollectionControls` `preferences-type="menus"` (optional)

The row ends with the two preference controls `CollectionControls` draws with `preferences-type="menus"`: the Columns menu (Toggle columns, Name locked; a labelled outline button on wide screens, an icon button below 40rem) and the view settings `Popover` (density, column lines, row stripes, wrap lines, resizable and movable columns, Reset columns). Both read and write `useCollection` preferences (`storageKey: 'view-file-browser'`), and the page passes the ordered columns, widths, visibility and appearance from `tableProps` to the `DataTable`; the block keeps its own sort and filter, so folders stay first. Every control of the row is medium, so it reads as one height.

### E. Path header — `Breadcrumb`, `SplitButton` (required)

The page opens on its header row: a `Breadcrumb` of the folder path, named `aria-label="Folder path"` so its landmark never shares the name of the layout's own breadcrumb, that starts at the storage name (each crumb jumps back to that depth), and the primary medium Add to files `SplitButton` (Upload file, Upload folder, New folder) aligned with it at the inline end, where a list page puts its create action. While the row is narrower than `--container-md` the breadcrumb takes its own row above the button, so the current folder is never cut to a few letters. It is the page's only primary action; while the folder could not load it is disabled.

### F. Cell recipes — `TableCellTime`, `FileSize` (optional)

Folders sort first with a link-coloured folder glyph; the folder name is a `Button variant="link"` that opens it (a row click does the same for a pointer), and the `..` name is a link button named Go up to the parent folder; a `..` row leads back up once inside a folder; files take a glyph by extension (`az-json` for JSON, the generic `az-file` for a font or any type without its own glyph). Size (96 px) is a muted `FileSize` from the `bytes` field, so the byte count is formatted in the reader's locale and kept as the `value` of a `data` element; a folder shows a dash. Last modified (176 px) is `TableCellTime`: the editor's avatar and a relative time that updates every minute, with the absolute time in its tooltip; both columns have fixed widths, so the loading rows lay out like the loaded table. While the table is narrower than `--container-sm` both columns hide (`narrow: false`) and a file's size and relative time move under its name, so the frozen actions column never covers half a cell.

### G. Row actions — `TableCellActions`, `DropdownMenuGroup`, `DropdownMenuItem` (required)

`TableCellActions`, named after the file ("Actions for logo.svg"), opens a menu placed `bottom-end`: Open for a folder or Download for a file in the first group, Delete alone in the last group. The `..` row has no menu.

### H. Delete confirmation — `ConfirmDialog`, `Alert` (required)

The root's `select` event hands the option and the row to the page: Open enters the folder, Delete opens the `edit/edit-delete-dialog` dialog without a trigger of its own. A medium `ConfirmDialog` titled `Delete file` or `Delete folder`, a warning `Alert` (`Once confirmed, this action can't be reversed.`), one sentence of consequence (a folder goes with all its files), and the typed confirmation `ConfirmDialog` draws from `confirmation-phrase` (`Type <name> to confirm.`, exact and case-sensitive); the danger confirm repeats the title and enables only when the typed text matches the name. The typed text resets each time it opens. The row stays until your page takes it out of its data: the dialog stays open while `deleting` is set, closes when `deleting` ends with no `deleteError` or the row leaves the data, and shows `deleteError` in a danger `Alert` so the person can try again.

### I. Empty folder — `EmptyState`, `SplitButton` (required)

When the search is set, the table's `#empty` slot holds a medium `ListState`, No matching files, with a secondary Clear filters; otherwise it holds a medium `EmptyState` with one sentence and a secondary Add to files `SplitButton` with the same options as the header's. The path header stays above both, so the user can still go back up.

### J. Upload — `Drawer`, `DrawerContent`, `DrawerTitle`, `DrawerDescription`, `PanelHeader`, `PanelBody`, `PanelFooter`, `FileDropzone`, `FileTokenGroup` (required)

Add to files and its Upload file option open a medium `Drawer` (adding files is not a delete or a confirmation, so it is never a dialog) titled Upload files whose description names the destination folder and that a file with the same name is replaced. Inside: an inline `FileDropzone` (`Up to 300 MB per file.`) with a secondary Browse files `Button` that opens the system picker through `useFilePicker` (several files; Browse folder picks a folder), then a `FileTokenGroup` (`limit` 5) of the picked files. A file over the limit stays in the group with its reason (`Larger than 300 MB, the limit per file`), an empty file with a warning, and both are left out of the count: the primary button reads `Upload 3 files` and is disabled while nothing can be sent. Upload emits `upload` with the files and the folder path and closes the drawer; the drawer does not wait for the transfer. Once a file is picked the drawer registers with the app's leave guard (`useLeaveGuard`): Cancel, Escape, the overlay or a route change asks Keep editing or Discard changes in the unsaved-changes `ConfirmDialog` before the picked files go. Upload folder opens the same drawer titled Upload folder, a `FileDropzone` with `directories` (a dropped folder is walked) and a Browse folder `Button` wired to a hidden `<input type="file" webkitdirectory>`; each file keeps its path inside the folder in `webkitRelativePath` (`site/css/main.css`). New folder opens a medium `Drawer` (an item is created in a drawer, never a dialog) titled New folder whose description names the folder it is created in, with a Folder name `Field` and `Input`, Cancel and the primary Create folder. Validation runs on Create folder: an empty name reads `Enter a folder name.` and a name with a slash (a trailing one is dropped) reads `A folder name can't contain a slash.`; a valid name emits `create-folder` with the name and the open path. The page sends the request and reports it through `creatingFolder` (the fieldset locks, Create folder spins) and `folderError` (shown under the name when the request ends, the drawer stays open for a fix); a request that ends with no `folderError` closes the drawer, and the page adds the folder to `entries`.

A second `FileDropzone variant="overlay"` sits inside the `section` that holds the card (made `relative`), so dragging files anywhere over the page shows `Drop files to upload them to <folder>` over the listing; a drop emits `upload` for the folder in view and refuses files over the limit with a danger toast.

### K. Transfer card — `UploadProgress`, `Button` (optional)

Shown while `transfers` holds files; `transferOperation` says whether they upload or move.

Every transfer (upload, move) runs in one floating `UploadProgress` at the inline-end bottom corner, so the person can keep browsing, change folder or open another resource while it runs. While it shows, the page reserves its height below the table (`use-transfer-space.ts` measures the card), so the pagination and the last rows are never under it, on a phone above all. The header counts finished files over one overall bar (`Uploading 2 of 5 files`), each row carries its bar, Cancel while it runs or waits (uploads only), Try again when it failed with the reason under the name; Cancel, Try again and Close emit `cancel-transfer`, `retry-transfer` and `close-transfer`, and the page updates `transfers`. Files land in the table as the page adds them to `entries`, not at the end. Close appears when everything finished and returns focus to Add to files (or to the controls row, after a move). After an upload the card offers Open folder, which opens the `target` of the finished files.

When a transfer finishes the page reports it with a toast as well as the card, because the card may be collapsed or the person may be elsewhere. Its actions fit the files, never a deploy action: after a clean upload or move, `Open folder` (sets `path` to the destination); after a partial upload, a danger toast `1 of 5 files weren't uploaded.` that says where the rest went and offers `Try failed again`. Storage objects are not deployed, so the state-async-submit Edit and Redeploy pair does not apply. Each of these toasts passes `position: 'top-end'` so it never covers the transfer card, whatever corner the app's region defaults to.

### L. Selection and Move — `DataTable`, `SelectionBar`, `DropdownMenuItem`, `Field`, `Combobox` (optional)

With `movable`, `selectable` with `v-model:selected-keys` adds the checkbox column, and `:row-selectable="(row) => row.kind === 'file'"` keeps it to files: folders and the `..` row draw no checkbox and Select all skips them; while files are selected, a `SelectionBar`, the last child of the page column, docks at the bottom of the page on the inverted surface (`2 selected`, Clear selection, and an outlined Move, disabled with a reason when only folders are picked); Clear selection empties `selectedKeys` and returns focus to the table's header checkbox, and the selected names are the `selection` model. Every file's row menu gains Move between Download and Delete. Move opens a medium `Drawer` titled `Move index.html` or `Move 2 files`, with focus on the list of files (`data-autofocus`), so the destination list opens only when the person clicks or types in the field; its description gives the count, the total size and the folder they leave, the files are listed by name and size, and one `Field` holds a large clearable `Combobox` of the `destinations` (the root first, as `/`) that also accepts a new path (`A folder that does not exist yet is created with the move.`). On Move the path is normalised (one slash between segments, no leading slash, a trailing slash) and validated: printable ASCII only, no `..`, not the folder the files are in; each failure is a `Field.Error` under the field and nothing moves. A valid path emits `move` with the files and the destination. A typed destination registers with the app's leave guard (`useLeaveGuard`), so leaving the drawer with one asks first.

### M. Bucket list — `PageHeader`, `CollectionControls`, `Card`, `DataTable`, `TableCellLink`, `FileSize`, `TableCellTime`, `ConfirmDialog` (optional)

The Buckets part is the Object Storage list page, the same shape as `view/view-table`: a medium `PageHeader` with Documentation and Create bucket, the `CollectionControls` row (a `PropertyFilter` over Name and Region, Refresh, Download CSV, the column preferences) on one `useCollection` with the filter, the sort and the page in the URL, then a flush `Card` with a borderless `DataTable`. Columns: Name, a `TableCellLink` to `bucketsHref` plus the bucket name with the bucket glyph and the tooltip `Open <name> in Object Storage`; Size, a muted `FileSize` sorted on bytes; Region; Created, a `TableCellTime` sorted on the timestamp. The row menu holds Open, then Delete in its own group, which opens a `ConfirmDialog` with a warning `Alert` and the bucket name as its typed confirmation phrase. A filter with no match shows No matching buckets with Clear filters in the table; an account with no buckets keeps the heading and the controls row, and a flush `Card` holds a medium `EmptyState` with the only Create bucket.

## Data

The block takes the open folder through props and emits every action; it fetches nothing. `FileBrowserEntry`, `FileBrowserTransfer` and `FileBrowserProps` are exported from `view-file-browser.vue`, and `sample.ts` holds the storage the preview and the variants browse. With `entries` left out the folder is empty, never a sample; the page owns `path` and passes the entries of each folder as it opens. `azion-storage.ts` maps an Azion Object Storage listing to entries. `lib/file-rows.ts` turns entries into table rows (glyph, size, sort, folders first) and checks a Move destination, `use-view-file-browser.ts` holds the listing and the dialog state, `composables/use-file-table-view.ts` holds the table preferences, `composables/use-file-filter.ts` the filter and `composables/use-add-to-files.ts` the Add to files dialogs, and `use-transfer-space.ts` measures the transfer card so the page keeps clear of it; the regions are private parts in `parts/`: the path header, the page drop zone, the search row with its columns menu and view settings, the selection bar, the name cell, the row menu, the empty folder, the upload, move and delete dialogs, the new folder drawer and the transfer card.

The Buckets part takes `buckets` (`StorageBucket` from `lib/buckets.ts`: `name`, `bytes`, `region`, `createdAt`), `loading`, `error`, `deleting`, `deleteError`, `bucketsHref` (default `/object-storage`) and `labels` (`lib/bucket-list-copy.ts`), and emits `create`, `refresh`, `retry`, `open (event, bucket)` and `delete (event, bucket)`. Left out, the page says there are no buckets yet. After a confirmed delete the parent removes the row and closes the dialog by ending `deleting` with no `deleteError`.

| Prop / model | Type | What it does |
| --- | --- | --- |
| `storageName` | `string` | The storage name: the page heading, the first crumb and the default destination in the drawers. |
| `v-model:path` | `string` | The open folder as a key prefix (`site/css/`, empty for the root). The block sets it; the page loads that folder. |
| `entries` | `FileBrowserEntry[]` | The open folder's folders (name ending in `/`) and files (`bytes`, `modifiedAt`, `editor`). Pass `[]` for an empty one. |
| `loading` | `boolean` | The listing is loading: the table shows its loading rows and Refresh spins. |
| `error` | `string` | Why the folder could not load, shown in the danger `Alert` with Try again that replaces the table. |
| `destinations` | `string[]` | Every folder path the Move drawer offers; left out, the folders among `entries`. |
| `movable` | `boolean` | Files can be selected and moved. |
| `v-model:selected-keys` | `string[]` | The selected file names. |
| `defaultMoveOpen` | `boolean` | Opens the Move drawer on mount for the selected files. |
| `transfers` | `FileBrowserTransfer[]` | The files in the transfer card (`UploadProgressItem` plus the `target` folder); empty hides it. |
| `transferOperation` | `'upload' \| 'move'` | What the transfer card is running. |
| `defaultSearch` | `string` | The free-text filter token the table opens with. |
| `creatingFolder` | `boolean` | The create-folder request is in flight: the New folder drawer locks and Create folder spins. |
| `folderError` | `string` | Why the folder was not created; shown under the name when the request ends, and the drawer stays open. |
| `deleting` | `boolean` | The delete request is in flight: the dialog stays open and Delete spins; when it ends with no `deleteError`, the dialog closes. |
| `deleteError` | `string` | Why the delete was refused, shown in the dialog, which stays open for another try. |
| `labels` | `FileBrowserLabels` | Copy that replaces the English defaults of `lib/file-browser-copy.ts`, key by key. |

| Event | Payload | When |
| --- | --- | --- |
| `open` | `(event, entry)` | A folder is opened (after `path` changes) or a file row is clicked. |
| `download` | `(event, entry)` | Download in a file's row menu. |
| `delete` | `(event, entry)` | The delete dialog was confirmed; the row stays until your page removes it. |
| `upload` | `(event, { files, path })` | Upload in the upload drawer, or files dropped on the page. |
| `create-folder` | `(event, { name, path })` | Create folder in the New folder drawer, with a valid name. |
| `move` | `(event, { entries, destination })` | Move in the Move drawer, with a valid destination. |
| `refresh` | `(event)` | Refresh. |
| `retry` | `(event)` | Try again in the error alert. |
| `cancel-transfer` | `(event, id?)` | Cancel on one file, or on the whole card without an id. |
| `retry-transfer` | `(event, id?)` | Try again on one file, or on the whole card without an id. |
| `close-transfer` | `(event)` | Close on the finished card; clear `transfers`. |

A file's object key is `path + entry.name`. The page lists the objects of the bucket with its own client and passes the entries:

```vue
<script setup lang="ts">
  import { ref, watch } from 'vue'

  import { api } from '@/api'
  import { type AzionStorageObject, toFileBrowserEntries } from './view-file-browser.azion-storage'
  import ViewFileBrowser, { type FileBrowserEntry } from './view-file-browser.vue'

  const bucket = 'acme-assets'
  const path = ref('')
  const entries = ref<FileBrowserEntry[]>([])
  const loading = ref(false)
  const error = ref('')

  const load = async () => {
    loading.value = true
    error.value = ''
    try {
      const objects: AzionStorageObject[] = []
      let token: string | null = null
      do {
        const query = new URLSearchParams({ prefix: path.value, max_object_count: '1000' })
        if (token) query.set('continuation_token', token)
        const body = await api.listObjects(bucket, query)
        objects.push(...body.results)
        token = body.continuation_token
      } while (token)
      entries.value = toFileBrowserEntries(objects, path.value)
    } catch {
      entries.value = []
      error.value = "Could not load the files in this folder. Check your connection and retry."
    } finally {
      loading.value = false
    }
  }

  watch(path, load, { immediate: true })

  const deleting = ref(false)
  const deleteError = ref('')
  const onDelete = async (_event: Event, entry: FileBrowserEntry) => {
    deleting.value = true
    deleteError.value = ''
    try {
      await api.deleteObject(bucket, path.value + entry.name)
      await load()
    } catch {
      deleteError.value = 'Could not delete the file. Try again.'
    }
    deleting.value = false
  }
</script>

<template>
  <ViewFileBrowser
    v-model:path="path"
    :storage-name="bucket"
    :entries="entries"
    :loading="loading"
    :error="error"
    @refresh="load"
    :deleting="deleting"
    :delete-error="deleteError"
    @retry="load"
    @delete="onDelete"
  />
</template>
```

`api.listObjects` and `api.deleteObject` stand for the app's own authenticated client (the list returns the response body, `AzionStorageObjectsResponse`). Then you may delete `sample.ts` with the variants: the page imports neither.

### When a value is missing

`azion-storage.ts` maps one page of an Object Storage listing to entries:

| Block field (`FileBrowserEntry`) | Listing (`AzionStorageObject`) | When it is missing |
| --- | --- | --- |
| `name` | `key`, less the open folder's prefix | always present |
| `kind` | a slash in the rest of `key`, or `is_folder` | a key with no slash is a file |
| `bytes` | `size` | the Size cell stays empty |
| `modifiedAt` | `last_modified` | the Last modified cell stays empty |
| `editor` | none | the time renders without an avatar |

A folder row shows no size and no editor, never a sum the page did not get. A folder is a key prefix, so `create-folder` needs no request until the first upload puts an object under it.

## Copy

- **Translate or reword through `labels`:** every string lives in `lib/file-browser-copy.ts`; pass `labels` with any key (`{ addToFiles: 'Adicionar arquivos' }`) to replace it.
- **Storage name:** the resource name as created, e.g. "acme-assets"; never prefixed with the type.
- **Filter:** placeholder and name "Filter files".
- **Add action:** "Add to files", with options "Upload file" and "New folder".
- **Row menu:** one verb per option, e.g. "Open", "Download", "Delete"; the trigger is named "Actions for <file>".
- **Delete dialog:** title and confirm `Delete file` or `Delete folder`, consequence `The selected folder will be deleted, along with all its files.`, prompt `Type <name> to confirm.`
- **Column headers:** short fragments, e.g. "Name", "Size", "Last modified"; the bucket list says "Name", "Size", "Region", "Created".
- **Bucket list:** title `Object Storage`, primary `Create bucket`, empty `No buckets yet`, no match `No matching buckets`, delete title and confirm `Delete bucket`; every string lives in `lib/bucket-list-copy.ts`.
- **Empty folder:** title states the fact, e.g. "This folder is empty"; description is one sentence, e.g. "Upload files or create a folder to get started."
- **Upload drawer:** title `Upload files`, primary `Upload file` or `Upload 3 files`, refusal `Larger than 300 MB, the limit per file`.
- **Drop overlay:** `Drop files to upload them to <folder>`, description `Up to 300 MB per file.`
- **Move drawer:** title `Move <name>` or `Move 2 files`, field `Destination folder`, placeholder `/ (storage root)`, errors `Use letters, numbers, dots, hyphens and slashes only.`, `A destination cannot go up with "..". Type the full path.`, `The files are already in this folder. Pick another one.`
- **New folder drawer:** title `New folder`, field `Folder name`, primary `Create folder`, errors `Enter a folder name.` and `A folder name can't contain a slash.`
- **Toasts:** `5 files uploaded to acme-assets.` with Open folder; `1 of 5 files weren't uploaded.` with Try failed again; `2 files moved to logs/.` with Open folder.
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no "please", no exclamation marks.

## Variants

- `Default` — primary (the files of the block page)
- `InsideAFolder` — Use to open the page on a folder: pass its `path` and its entries. A .. row leads back up.
- `Uploading` — Use while files upload: pass them in `transfers`, and a floating card shows the progress of each one.
- `Loading` — Use while the first listing loads: pass `loading` with no entries.
- `Empty` — Use when the open folder holds nothing: pass `[]`. The empty state offers Add to files.
- `NoMatch` — Use to check a filter that hides every file: Clear filters brings them back.
- `Error` — Use when the folder could not load: pass the message in `error`, and answer `retry`.
- `MoveObject` — Use when people can move files: set `movable`, and the selection bar and each file's menu offer Move.
- `Buckets` — Use for the page above this one: the list of buckets, with Create bucket and Delete.

Each variant is the same screen in another state: `get_block("view/view-file-browser", { variant })`, or the file under `blocks/view/view-file-browser/variants/`.
