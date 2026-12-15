# ViewFileBrowser (`view/view-file-browser`)

> The file browser a storage resource opens on. A header row carries the folder path as a `Breadcrumb` that starts at the storage name, with the primary Add to files `SplitButton` (Upload file, Upload folder, New folder) aligned to it; below it the controls row every list uses: the table's `PropertyFilter`, the Refresh and Download CSV IconButtons, the Columns menu and the view settings, all on `useCollection` preferences. Then one flush `Card` holding a borderless `DataTable`. Folders stay first under any sort with a link-coloured folder glyph and a link-button name that opens them, a .. row leads back up once inside a folder, Size sorts on bytes and Last modified on the timestamp, the rows page at 50, files take a glyph by extension, Size is muted and Last modified is `TableCellTime` (the editor's avatar and a relative time); folders carry Open and files Download in their row menu, with Delete below, which opens a `ConfirmDialog` (a warning `Alert` and its typed confirmation phrase, the name). An empty folder renders the table’s empty slot: an `EmptyState` (This folder is empty) with a secondary Add to files split button, and a filter that matches nothing shows No matching files with Clear filters; inside a folder the .. row always remains. New folder opens a medium drawer with one field that names the folder and reports a create error under the field. Selected files show a `SelectionBar` docked at the bottom of the page. Built from `Card`, `DataTable`, `PropertyFilter`, `IconButton`, `Tooltip`, `DropdownMenu`, `Popover`, `Breadcrumb`, `SplitButton`, `SelectionBar`, `TableCellTime`, `TableCellActions` and `EmptyState`. A page body: render it in the default slot of ConsoleLayout, which owns the rail, the header and the main. Its Buckets part is the Object Storage list page a bucket is opened from: a `PageHeader` with Create bucket, the `CollectionControls` row and a `DataTable` of buckets with name (a link to the bucket's files), size, region and created date, a row menu with Open and Delete behind a `ConfirmDialog`, and the no-match and empty states.

- Surface: app
- Source: `blocks/view/view-file-browser/view-file-browser.vue` in `@aziontech/ui`
- MCP: `get_block("view/view-file-browser")`
- Components: [Alert](../../components/alert.md), [Breadcrumb](../../components/breadcrumb.md), [Button](../../components/button.md), [Card](../../components/card.md), [CollectionControls](../../components/collection-controls.md), [Combobox](../../components/combobox.md), [ConfirmDialog](../../components/confirm-dialog.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DrawerContent`, `DrawerDescription`, [Drawer](../../components/drawer.md), `DrawerTitle`, [DropdownMenu](../../components/dropdown-menu.md), `DropdownMenuGroup`, `DropdownMenuItem`, [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), [FileDropzone](../../components/file-dropzone.md), [FileSize](../../components/file-size.md), [FileTokenGroup](../../components/file-token-group.md), [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Kbd](../../components/kbd.md), [PageHeader](../../components/page-header.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [Popover](../../components/popover.md), [PropertyFilter](../../components/property-filter.md), [Select](../../components/select.md), [SelectionBar](../../components/selection-bar.md), [SplitButton](../../components/split-button.md), [Switch](../../components/switch.md), `TableCellActions`, `TableCellLink`, `TableCellTime`, [Toast](../../components/toast.md), [Tooltip](../../components/tooltip.md), [UploadProgress](../../components/upload-progress.md), `use-collection`, `use-file-picker`, `use-leave-guard`, `use-locale`, `use-media-query`, `use-shortcuts`
- Skills: `azion-ui-tables`, `azion-ui-lists`, `azion-ui-states`

## Asked as

file browser; file manager; storage browser; bucket browser; object storage; folders and files; upload files; navegador de arquivos; gerenciador de arquivos; arquivos do bucket; upload progress; move files; move objects; drag and drop upload; enviar arquivos; mover arquivos; file preview; preview a file; object preview; visualizar arquivo; bucket list; buckets; list buckets; lista de buckets; listar buckets; lista de buckets de almacenamiento

The contents of one storage resource. The user opens a bucket to find a file, walk into a folder and back out, upload something or add a folder, and download or delete what is there. The page opens on the folder path with Add to files beside it, then the controls row every list uses, then the files. The bucket opens from the list of storages, a `view/view-table` page.

Object Storage opens on its bucket list first, the Buckets part (`parts/bucket-list.vue`): a table of buckets with name, size, region and created date. Opening a bucket opens this file browser on it, and its storage name and breadcrumb lead back to the list.

This block is a page body: render it in the default slot of `ConsoleLayout` (`shell/shell-console`), which owns the rail, the header and the `main`.

## When to use

- A storage resource (an Object Storage bucket, a build output) opens on its files and folders.
- Users move through a folder tree and need to know where they are and how to go back up.
- Files are compared by name, size and last change, and acted on one at a time: open, download, delete.
- The storage holds several buckets: the Buckets part lists them, and a bucket's name opens its files.

## When not to use

- A first-level list of resources of one type that are not storage buckets: use `view/view-table`.
- Buckets as folders at the top of one file browser: a bucket is a resource with a region and a size, so list buckets with the Buckets part.
- Rows of one resource that are records, not files (database rows, variables): use `detail/detail-dns-zone`.
- Events or logs explored over time: use `view/view-events-explorer`.
- Tables and queries of a database: use `view/view-query-editor`.
- Picking an existing resource inside a create form: use `create/create-resource-picker`.

## Building blocks

### A. Surface — `Card`, `DataTable`, `DataTablePagination` (required)

One `Card :padded="false"` around a `DataTable :bordered="false"` with `row-key`, `sortable` with `manual-sorting` and `v-model:sorting` (the block orders the rows so `..` and the folders stay first: Size sorts on a numeric `bytes` field and Last modified on the `modifiedAt` timestamp, within folders and within files), the filter bound to the toolbar `PropertyFilter` `v-model:query` (through `FolderSearchRow` `v-model:query`; the page filters the rows it passes the table), `DataTablePagination` in the `pagination` slot at 50 rows (25, 50, 100), shown only while a row is listed (an empty folder or a search with no match prints no `0 of 0` pager), and `:loading`; Download CSV calls `exportCsv({ filename: 'files.csv' })`. Name is the `principal` column; actions are `type: 'action'` and not hideable. The path header and the controls row sit above the card, as on every list, and the table has no toolbar.

### B. Filter — `PropertyFilter` (required)

Under the path header, the controls row of every list: a `PropertyFilter` (placeholder "Filter in folder") grows to fill the row, with free text and the Name, Type and Last modified properties, then Refresh, Download CSV, Columns and the view settings; it filters the current folder, not the whole bucket. There is no visible storage title: the path already names the storage, and the page's `h1` is the storage name for assistive technology only.

### C. Toolbar actions — `Tooltip`, `IconButton` (optional)

Medium outlined `IconButton`s for Refresh (`:loading` while the listing reloads) and Download CSV (`exportCsv` on the table ref), each named by a `Tooltip` and an `aria-label` with the same words. They sit on the controls row and act on the listing.

### D. Columns and view settings — `DropdownMenu`, `Popover`, `Select`, `Switch` (optional)

The row ends with the same two controls as every list: the Columns `DropdownMenu` (Toggle columns, Name locked; a labelled outline button on wide screens, an icon button below 40rem) and the view settings `Popover` (density, column lines, row stripes, wrap lines, resizable and movable columns, Reset columns). Both read and write `useCollection` preferences (`storageKey: 'view-file-browser'`), and the page passes the ordered columns, widths, visibility and appearance from `tableProps` to the `DataTable`; the block keeps its own sort and filter, so folders stay first. Every control of the row is medium, so it reads as one height.

### E. Path header — `Breadcrumb`, `SplitButton` (required)

The page opens on its header row: a `Breadcrumb` of the folder path, named `aria-label="Folder path"` so its landmark never shares the name of the layout's own breadcrumb, that starts at the storage name (each crumb jumps back to that depth), and the primary medium Add to files `SplitButton` (Upload file, Upload folder, New folder) aligned with it at the inline end, where a list page puts its create action. While the row is narrower than `--container-md` the breadcrumb takes its own row above the button, so the current folder is never cut to a few letters. It is the page's only primary action; while the folder could not load it is disabled.

### F. Cell recipes — `TableCellTime`, `FileSize` (optional)

Folders sort first with a link-coloured folder glyph; the folder name is a `Button variant="link"` that opens it (a row click does the same for a pointer), and the `..` name is a link button named Go up to the parent folder; a `..` row leads back up once inside a folder; files take a glyph by extension (`az-json` for JSON, the generic `az-file` for a font or any type without its own glyph). Size (96 px) is a muted `FileSize` from the `bytes` field, so the byte count is formatted in the reader's locale and kept as the `value` of a `data` element; a folder shows a dash. Last modified (176 px) is `TableCellTime`: the editor's avatar and a relative time that updates every minute, with the absolute time in its tooltip; both columns have fixed widths, so the loading rows lay out like the loaded table. While the table is narrower than `--container-sm` both columns hide (`narrow: false`) and a file's size and relative time move under its name, so the frozen actions column never covers half a cell.

### G. Row actions — `TableCellActions`, `DropdownMenuGroup`, `DropdownMenuItem` (required)

`TableCellActions`, named after the file ("Actions for logo.svg"), opens a menu placed `bottom-end`: Open for a folder or Download for a file in the first group, Delete alone in the last group. The `..` row has no menu.

### H. Delete confirmation — `ConfirmDialog`, `Alert` (required)

The root's `select` event hands the option and the row to the page: Open enters the folder, Delete opens the `edit/edit-delete-dialog` dialog without a trigger of its own. A medium `ConfirmDialog` titled `Delete file` or `Delete folder`, a warning `Alert` (`Once confirmed, this action can't be reversed.`), one sentence of consequence (a folder goes with all its files), and the typed confirmation `ConfirmDialog` draws from `confirmation-phrase` (`Type <name> to confirm.`, exact and case-sensitive); the danger confirm repeats the title and enables only when the typed text matches the name. The typed text resets each time it opens.

### I. Empty folder — `EmptyState`, `SplitButton` (required)

When the search is set, the table's `#empty` slot holds a medium `EmptyState`, No matching files, with an outlined Clear filters; otherwise it holds a medium `EmptyState` with one sentence and a secondary Add to files `SplitButton` with the same options as the toolbar's. Inside a folder the `..` row always remains, so the user can still go back up.

### J. Upload — `Drawer`, `DrawerContent`, `DrawerTitle`, `DrawerDescription`, `PanelHeader`, `PanelBody`, `PanelFooter`, `FileDropzone`, `FileTokenGroup` (required)

Add to files and its Upload file option open a medium `Drawer` (adding files is not a delete or a confirmation, so it is never a dialog) titled Upload files whose description names the destination folder and that a file with the same name is replaced. Inside: an inline `FileDropzone` (`Up to 300 MB per file.`) with a secondary Browse files `Button` that opens the system picker through `useFilePicker` (several files; Browse folder picks a folder), then a `FileTokenGroup` (`limit` 5) of the picked files. A file over the limit stays in the group with its reason (`Larger than 300 MB, the limit per file`), an empty file with a warning, and both are left out of the count: the primary button reads `Upload 3 files` and is disabled while nothing can be sent. Upload emits `upload` with the files and the folder path and closes the drawer; the drawer does not wait for the transfer. Once a file is picked the drawer registers with the app's leave guard (`useLeaveGuard`): Cancel, Escape, the overlay or a route change asks Keep editing or Discard changes in the unsaved-changes `ConfirmDialog` before the picked files go. Upload folder opens the same drawer titled Upload folder, a `FileDropzone` with `directories` (a dropped folder is walked) and a Browse folder `Button` wired to a hidden `<input type="file" webkitdirectory>`; each file keeps its path inside the folder in `webkitRelativePath` (`site/css/main.css`). New folder opens a medium `Drawer` (an item is created in a drawer, never a dialog) titled New folder whose description names the folder it is created in, with a Folder name `Field` and `Input`, Cancel and the primary Create folder. Validation runs on Create folder: an empty name reads `Enter a folder name.` and a name with a slash (a trailing one is dropped) reads `A folder name can't contain a slash.`; a valid name emits `create-folder` with the name and the open path. The page sends the request and reports it through `creatingFolder` (the fieldset locks, Create folder spins) and `folderError` (shown under the name when the request ends, the drawer stays open for a fix); a request that ends with no `folderError` closes the drawer, and the page adds the folder to `entries`.

A second `FileDropzone variant="overlay"` sits inside the `section` that holds the card (made `relative`), so dragging files anywhere over the page shows `Drop files to upload them to <folder>` over the listing; a drop emits `upload` for the folder in view and refuses files over the limit with a danger toast.

### K. Transfer card — `UploadProgress`, `Button` (optional)

Shown while `transfers` holds files; `transferOperation` says whether they upload or move.

Every transfer (upload, move) runs in one floating `UploadProgress` at the inline-end bottom corner, so the person can keep browsing, change folder or open another resource while it runs. While it shows, the page reserves its height below the table (`use-transfer-space.ts` measures the card), so the pagination and the last rows are never under it, on a phone above all. The header counts finished files over one overall bar (`Uploading 2 of 5 files`), each row carries its bar, Cancel while it runs or waits (uploads only), Retry when it failed with the reason under the name; Cancel, Retry and Close emit `cancel-transfer`, `retry-transfer` and `close-transfer`, and the page updates `transfers`. Files land in the table as the page adds them to `entries`, not at the end. Close appears when everything finished and returns focus to Add to files (or to the toolbar, after a move). After an upload the card offers Open folder, which opens the `target` of the finished files.

When a transfer finishes the page reports it with a toast as well as the card, because the card may be collapsed or the person may be elsewhere. Its actions fit the files, never a deploy action: after a clean upload or move, `Open folder` (sets `path` to the destination); after a partial upload, a danger toast `1 of 5 files weren't uploaded.` that says where the rest went and offers `Retry failed`. Storage objects are not deployed, so the state-async-submit Edit and Redeploy pair does not apply. Each of these toasts passes `position: 'top-end'` so it never covers the transfer card, whatever corner the app's region defaults to.

### L. Selection and Move — `DataTable`, `SelectionBar`, `DropdownMenuItem`, `Field`, `Combobox` (optional)

With `movable`, `selectable` with `v-model:selected-keys` adds the checkbox column, and `:row-selectable="(row) => row.kind === 'file'"` keeps it to files: folders and the `..` row draw no checkbox and Select all skips them; while files are selected, a `SelectionBar`, the last child of the page column, docks at the bottom of the page on the inverted surface (`2 selected`, Clear selection, and an outlined Move, disabled with a reason when only folders are picked); Clear selection empties `selectedKeys` and returns focus to the table's header checkbox, and the selected names are the `selection` model. Every file's row menu gains Move between Download and Delete. Move opens a medium `Drawer` titled `Move index.html` or `Move 2 files`, with focus on the list of files (`data-autofocus`), so the destination list opens only when the person clicks or types in the field; its description gives the count, the total size and the folder they leave, the files are listed by name and size, and one `Field` holds a large clearable `Combobox` of the `destinations` (the root first, as `/`) that also accepts a new path (`A folder that does not exist yet is created with the move.`). On Move the path is normalised (one slash between segments, no leading slash, a trailing slash) and validated: printable ASCII only, no `..`, not the folder the files are in; each failure is a `Field.Error` under the field and nothing moves. A valid path emits `move` with the files and the destination. A typed destination registers with the app's leave guard (`useLeaveGuard`), so leaving the drawer with one asks first.

### M. Bucket list — `PageHeader`, `CollectionControls`, `Card`, `DataTable`, `TableCellLink`, `FileSize`, `TableCellTime`, `ConfirmDialog` (optional)

The Buckets part is the Object Storage list page, the same shape as `view/view-table`: a medium `PageHeader` with Documentation and Create bucket, the `CollectionControls` row (a `PropertyFilter` over Name and Region, Refresh, Download CSV, the column preferences) on one `useCollection` with the filter, the sort and the page in the URL, then a flush `Card` with a borderless `DataTable`. Columns: Name, a `TableCellLink` to `bucketsHref` plus the bucket name with the bucket glyph and the tooltip `Open <name> in Object Storage`; Size, a muted `FileSize` sorted on bytes; Region; Created, a `TableCellTime` sorted on the timestamp. The row menu holds Open, then Delete in its own group, which opens a `ConfirmDialog` with a warning `Alert` and the bucket name as its typed confirmation phrase. A filter with no match shows No matching buckets with Clear filters in the table; an account with no buckets keeps the heading and the controls row, and a flush `Card` holds a medium `EmptyState` with the only Create bucket.

## Data

The block takes the open folder through props and emits every action; it fetches nothing. `FileBrowserEntry`, `FileBrowserTransfer` and `FileBrowserProps` are exported from `view-file-browser.vue`, and `sample.ts` holds a sample storage the block browses when `entries` is left out (and never while `loading` or `error` is set). `azion-storage.ts` maps an Azion Object Storage listing to entries. `lib/file-rows.ts` turns entries into table rows (glyph, size, sort, folders first) and checks a Move destination, `use-view-file-browser.ts` holds the listing and the dialog state, `composables/use-file-table-view.ts` holds the table preferences, `composables/use-file-filter.ts` the filter and `composables/use-add-to-files.ts` the Add to files dialogs, and `use-transfer-space.ts` measures the transfer card so the page keeps clear of it; the regions are private parts in `parts/`: the path header, the page drop zone, the search row with its columns menu and view settings, the selection bar, the name cell, the row menu, the empty folder, the error card, the upload, move and delete dialogs, the new folder drawer and the transfer card.

The Buckets part takes `buckets` (`StorageBucket` from `lib/buckets.ts`: `name`, `bytes`, `region`, `createdAt`), `loading`, `error`, `deleting`, `deleteError`, `bucketsHref` (default `/object-storage`) and `labels` (`lib/bucket-list-copy.ts`), and emits `create`, `refresh`, `retry`, `open (event, bucket)` and `delete (event, bucket)`. Left out, `buckets` renders `sampleBuckets` and a confirmed delete removes the row; passed, the parent removes it and closes the dialog by ending `deleting` with no `deleteError`.

| Prop / model            | Type                    | What it does                                                                                                            |
| ----------------------- | ----------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `storageName`           | `string`                | The storage name: the page heading, the first crumb and the default destination in the drawers.                         |
| `v-model:path`          | `string`                | The open folder as a key prefix (`site/css/`, empty for the root). The block sets it; the page loads that folder.       |
| `entries`               | `FileBrowserEntry[]`    | The open folder's folders (name ending in `/`) and files (`bytes`, `modifiedAt`, `editor`). Pass `[]` for an empty one. |
| `loading`               | `boolean`               | The listing is loading: the table shows its loading rows and Refresh spins.                                             |
| `error`                 | `string`                | Why the folder could not load, shown in the danger `Alert` with Retry that replaces the table.                          |
| `destinations`          | `string[]`              | Every folder path the Move drawer offers; left out, the folders among `entries`.                                        |
| `movable`               | `boolean`               | Files can be selected and moved.                                                                                        |
| `v-model:selected-keys` | `string[]`              | The selected file names.                                                                                                |
| `defaultMoveOpen`       | `boolean`               | Opens the Move drawer on mount for the selected files.                                                                  |
| `transfers`             | `FileBrowserTransfer[]` | The files in the transfer card (`UploadProgressItem` plus the `target` folder); empty hides it.                         |
| `transferOperation`     | `'upload' \| 'move'`    | What the transfer card is running.                                                                                      |
| `defaultSearch`         | `string`                | The free-text filter token the table opens with.                                                                        |
| `creatingFolder`        | `boolean`               | The create-folder request is in flight: the New folder drawer locks and Create folder spins.                            |
| `folderError`           | `string`                | Why the folder was not created; shown under the name when the request ends, and the drawer stays open.                  |
| `labels`                | `FileBrowserLabels`     | Copy that replaces the English defaults of `lib/file-browser-copy.ts`, key by key.                                      |

| Event             | Payload                             | When                                                                     |
| ----------------- | ----------------------------------- | ------------------------------------------------------------------------ |
| `open`            | `(event, entry)`                    | A folder is opened (after `path` changes) or a file row is clicked.      |
| `download`        | `(event, entry)`                    | Download in a file's row menu.                                           |
| `delete`          | `(event, entry)`                    | The delete dialog was confirmed; the row is already gone from the table. |
| `upload`          | `(event, { files, path })`          | Upload in the upload drawer, or files dropped on the page.               |
| `create-folder`   | `(event, { name, path })`           | Create folder in the New folder drawer, with a valid name.               |
| `move`            | `(event, { entries, destination })` | Move in the Move drawer, with a valid destination.                       |
| `refresh`         | `(event)`                           | Refresh.                                                                 |
| `retry`           | `(event)`                           | Retry in the error alert.                                                |
| `cancel-transfer` | `(event, id?)`                      | Cancel on one file, or on the whole card without an id.                  |
| `retry-transfer`  | `(event, id?)`                      | Retry on one file, or on the whole card without an id.                   |
| `close-transfer`  | `(event)`                           | Close on the finished card; clear `transfers`.                           |

A file's object key is `path + entry.name`. To go live on Azion Object Storage, the page fetches `GET /v6/workspace/storage/buckets/{bucket_name}/objects` with its own client and passes the entries:

```vue
<script setup lang="ts">
  import { ref, watch } from 'vue'

  import { type AzionStorageObject, toFileBrowserEntries } from './azion-storage'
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
      error.value = "Couldn't load the files in this folder. Check your connection and retry."
    } finally {
      loading.value = false
    }
  }

  watch(path, load, { immediate: true })
</script>

<template>
  <ViewFileBrowser
    v-model:path="path"
    :storage-name="bucket"
    :entries="entries"
    :loading="loading"
    :error="error"
    @refresh="load"
    @retry="load"
  />
</template>
```

`api.listObjects` stands for the app's own authenticated client (it returns the response body, `AzionStorageObjectsResponse`). Then delete `sample.ts` and its import.

## Live on API v6

This repository holds no pinned API v6 contract. Every mapping below is per the console review;
a path written as not pinned yet waits on the roadmap item "pin the API v6 contract". What the
API cannot supply is listed in the API v6 gaps list (`API_V6_GAPS.md` in the Azion UI repository).

| Prop / event        | API v6 (per the review)                                        | Method                        |
| ------------------- | -------------------------------------------------------------- | ----------------------------- |
| `buckets` (Buckets) | `/v6/workspace/storage/buckets`                                | `GET`                         |
| `entries`           | `/v6/workspace/storage/buckets/{bucket_name}/objects`          | `GET`, paged on the server    |
| `refresh`, `retry`  | the same listing again                                         | `GET`                         |
| `v-model:path`      | the same listing, narrowed to the folder's key prefix          | `GET`                         |
| `download`          | the object under the listing path                              | `GET`, path not pinned yet    |
| `delete`            | the object under the listing path                              | `DELETE`, path not pinned yet |
| `upload`            | the object under the listing path                              | path not pinned yet           |
| `move`              | no move operation is named; a copy then a delete per object    | not pinned yet                |
| `create-folder`     | a folder is a key prefix; it exists once an object is under it | none until the first upload   |

`azion-storage.ts` maps one listing to entries:

| Block field (`FileBrowserEntry`) | v6 field (`AzionStorageObject`)              | When v6 has no such field          |
| -------------------------------- | -------------------------------------------- | ---------------------------------- |
| `name`                           | `key`, less the open folder's prefix         | always present                     |
| `kind`                           | a slash in the rest of `key`, or `is_folder` | a key with no slash is a file      |
| `bytes`                          | `size`                                       | the Size cell stays empty          |
| `modifiedAt`                     | `last_modified`                              | the Last modified cell stays empty |
| `editor`                         | none                                         | the time renders without an avatar |

The names inside a listing page (`results`, `continuation_token`, `key`, `size`, `last_modified`,
`is_folder`) and the query names of the example (`prefix`, `max_object_count`) are the ones the
adapter already used; they are not pinned yet against v6, so check them when the contract lands.
A folder's size and editor have no source: the folder row shows neither, never a sum the page
did not get.

## Do

- Keep the storage name, search, path and Add to files inside the table toolbar, on the same surface as the rows.
- Sort folders before files, keep `..` first under any sort, and sort Size and Last modified on numbers, never on display strings.
- Show the path as a `Breadcrumb` and keep the `..` row while inside a folder.
- Use one Add to files `SplitButton` for every way of adding content.
- Put Delete last in the row menu, in its own group, and confirm it with `edit/edit-delete-dialog`.
- Give every icon-only control a `Tooltip` and an `aria-label` with the same words.
- Keep refused files in the upload drawer with their reason, and leave them out of the upload count.
- Run every transfer in the one floating `UploadProgress` card and let the person keep working.
- End every transfer with a toast whose action fits the files: Open folder or Retry failed.
- Raise toasts with `toast` only; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root, as `shell/shell-console` does), so this page body never renders a `Toaster`.

## Don't

- Don't add a `PageHeader` above the card; the toolbar is the header. Only the Buckets list page has one.
- Don't list buckets as folders of one file browser; a bucket has a region and a size the folder row cannot show.
- Don't split Upload file and New folder into two primary buttons.
- Don't give the `..` row a row menu, a size or an author.
- Don't let the table scroll the page sideways; on a phone the grid scrolls sideways inside its card, never the page.
- Don't replace the toolbar with a full-page empty state when a folder is empty; only the table area changes.
- Don't block the page with a modal progress dialog while files upload or move.
- Don't offer View deployments, Edit or Redeploy after a storage transfer; nothing is deployed.
- Don't drop a refused file silently, and don't send a file the drawer marked as refused.

## Copy

- **Translate or reword through `labels`:** every string lives in `lib/file-browser-copy.ts`; pass `labels` with any key (`{ addToFiles: 'Adicionar arquivos' }`) to replace it.
- **Storage name:** the resource name as created, e.g. "acme-assets"; never prefixed with the type.
- **Search:** placeholder names the scope, e.g. "Search in folder".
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
- **Toasts:** `5 files uploaded to acme-assets.` with Open folder; `1 of 5 files weren't uploaded.` with Retry failed; `2 files moved to logs/.` with Open folder.
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no "please", no exclamation marks.

## Accessibility

- The card sits in the layout's one `main` landmark; the storage name is the page's `h1`.
- Every icon-only button has an `aria-label`; file and folder glyphs carry `aria-hidden="true"`, so the name cell reads as the name alone.
- The `Breadcrumb` crumbs are links the keyboard reaches in order; the last crumb is the current folder.
- Folder and `..` names are buttons, so a keyboard user opens a folder or goes up with Tab and Enter; the row click is the pointer shortcut and the Open option in the row menu repeats it.
- Focus order follows reading order: search, Refresh, Download CSV, Columns, path, Add to files, the rows.
- `/` focuses the folder search from anywhere on the page, except while typing in a field.
- The rows are one tab stop: Arrow Up and Arrow Down move between rows, Home and End jump to the first and last, Enter opens the focused folder or file (or goes up from `..`), Space selects a file when moving is on, and Delete or Backspace opens the delete dialog for a file or folder. After a delete, focus lands on the next row.
- `TableCellTime` names the author and reads the absolute time to screen readers.
- The drop overlay is `aria-hidden`: dragging is a pointer path, and Add to files with Browse files is the keyboard path to the same upload.
- `UploadProgress` is a region named File transfers with a polite status that announces each file finishing and the outcome; percentages are not announced. The toast repeats the outcome for people who collapsed the card.
- In the upload drawer each refused file's reason is the `aria-describedby` of its Remove button, and removing a file moves focus to the next one.
- The Move drawer's `Field` wires the label, description and error to the `Combobox`; the error is read when focus returns to it.
- `⌘ Enter` (`Ctrl Enter` off Apple) submits the Move drawer from any field, the same as Move file; Move file carries `aria-keyshortcuts` and a `Kbd` keycap.

## States

- Default: the storage root (`path` is empty) with folders first, then files, and the full toolbar.
- InsideAFolder: `path` is a build folder; the crumb gains the folder, a `..` row leads back up and files show glyph, size, editor and age.
- Uploading: `transfers` holds a running upload in the floating card; Add to files opens the upload drawer and the page drop overlay adds more.
- Empty: `entries` is `[]` inside `assets/` of a build; the `..` row stays and the empty state offers Add to files.
- Error: `error` is set; the path and the controls row (filter, Download CSV and the column settings disabled, Refresh live) stay, Add to files is disabled and a danger `Alert` with the message and Retry takes the table's place. Every view block's error state follows one rule: the filter or search stays in place, disabled; Download CSV and the preferences are disabled; Refresh stays live.
- MoveObject: `movable` with two files in `selectedKeys` and `defaultMoveOpen`; the Move drawer is open and Move emits `move`.
- Loading: `loading` with no `entries`; the path and the controls row stay, Refresh spins and the table shows its loading rows.
- New folder (any variant): New folder in Add to files opens the drawer; `creatingFolder` spins Create folder, `folderError` keeps it open with the reason under the name, and a clean end closes it.
- Buckets: the bucket list part with the sample buckets; a name opens the bucket's files at `bucketsHref` plus the name.
- NoMatch: `defaultSearch="kubernetes"`, a filter that matches nothing in the folder; the table says No matching files with Clear filters.

## Related

- `view/view-table`: the list page shape the Buckets part follows.
- `edit/edit-delete-dialog`: the dialog behind Delete on a file or folder.
- `detail/detail-resource`: the storage resource's own details and settings.
- `detail/detail-dns-zone`: records of a resource, not files.
- `FileTokenGroup`, `FileDropzone` and `UploadProgress`: the upload pieces; see their component docs.
- `state/state-async-submit`: the rule for long actions; storage transfers follow it with item actions instead of Edit and Redeploy.
- `DataTable`: the data-driven table this page wraps; see `skills/azion-ui-tables` and `skills/azion-ui-lists`.

## Variants

- `Default` — primary (the files below)
- `InsideAFolder` — Inside a build folder: the crumb gains the folder, a .. row leads back up, and the files carry their glyph, size, editor and age.
- `Uploading` — An upload into the storage root is running: the floating `UploadProgress` card counts finished files over one bar, gives each file its bar, Cancel and, when a file fails, Retry, and finished files join the table as they land. Add to files opens the Upload files drawer (`FileDropzone` plus a `FileTokenGroup` that keeps files over 300 MB in the list with the reason and leaves them out of the upload); dragging files anywhere over the page shows the drop overlay for the folder in view. Upload folder opens the same drawer for a folder (`FileDropzone directories` and a Browse folder picker); each file keeps its path and its folders appear in the table as files land. The outcome is reported by a toast whose actions fit the files: Open folder after a clean upload, Retry failed after a partial one.
- `Loading` — The first load of the folder: the breadcrumb and the controls row stay, Refresh spins, and the table shows its loading rows with aria-busy.
- `Empty` — An empty folder inside a build: the crumb names it, the .. row stays, and the table's empty slot holds This folder is empty with a secondary Add to files split button.
- `NoMatch` — A filter that matches nothing in the folder: the filter keeps its token and the table's empty slot says No matching files with Clear filters, the only Clear on the page.
- `Error` — The folder could not load: the path and the controls row stay, Add to files is disabled, and a danger Alert with Retry takes the table's place.
- `MoveObject` — Two files of a build folder are selected and the Move drawer is open: it names the files, their total size and the folder they leave, and the Destination folder `Combobox` offers every folder in the storage and accepts a new path. A path with characters outside printable ASCII, with `..`, or equal to the current folder is refused under the field. Move runs in the floating `UploadProgress` card (`operation="move"`) and ends in a toast with Open folder. Selecting rows shows the `SelectionBar` docked at the bottom with Move, and every file's row menu has Move.
- `Buckets` — The Object Storage bucket list, the page a bucket is opened from: a `PageHeader` with Documentation and Create bucket, a `PropertyFilter` over Name and Region with Refresh, Download CSV and the column preferences, and a table of buckets with Name (a `TableCellLink` to the bucket's files, with the bucket glyph), Size (`FileSize`, sorted on bytes), Region and Created (`TableCellTime`). The row menu holds Open and Delete, which asks in a `ConfirmDialog` for the bucket name. A filter with no match shows No matching buckets with Clear filters; an account with no buckets shows the flush empty card with the only Create bucket. The part emits `create`, `refresh`, `retry`, `open` and `delete`.

Each variant is the same screen in another state: `get_block("view/view-file-browser", { variant })`, or the file under `blocks/view/view-file-browser/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add view/view-file-browser`.

- `blocks/view/view-file-browser/view-file-browser.vue` (`Default`)
- `blocks/view/view-file-browser/sample.ts`
- `blocks/view/view-file-browser/azion-storage.ts`
- `blocks/view/view-file-browser/lib/file-rows.ts`
- `blocks/view/view-file-browser/lib/file-browser-copy.ts`
- `blocks/view/view-file-browser/parts/delete-entry-dialog.vue`
- `blocks/view/view-file-browser/parts/file-name-cell.vue`
- `blocks/view/view-file-browser/parts/file-row-actions.vue`
- `blocks/view/view-file-browser/parts/folder-empty.vue`
- `blocks/view/view-file-browser/parts/folder-error-card.vue`
- `blocks/view/view-file-browser/parts/folder-search-row.vue`
- `blocks/view/view-file-browser/parts/move-drawer.vue`
- `blocks/view/view-file-browser/parts/new-folder-drawer.vue`
- `blocks/view/view-file-browser/parts/transfer-card.vue`
- `blocks/view/view-file-browser/parts/upload-drawer.vue`
- `blocks/view/view-file-browser/parts/page-drop-zone.vue`
- `blocks/view/view-file-browser/use-transfer-space.ts`
- `blocks/view/view-file-browser/use-view-file-browser.ts`
- `blocks/view/view-file-browser/lib/buckets.ts`
- `blocks/view/view-file-browser/lib/bucket-list-copy.ts`
- `blocks/view/view-file-browser/parts/bucket-list.vue`
- `blocks/view/view-file-browser/parts/bucket-table.vue`
- `blocks/view/view-file-browser/parts/columns-menu.vue`
- `blocks/view/view-file-browser/parts/path-header.vue`
- `blocks/view/view-file-browser/parts/view-settings.vue`
- `blocks/view/view-file-browser/composables/use-add-to-files.ts`
- `blocks/view/view-file-browser/composables/use-file-filter.ts`
- `blocks/view/view-file-browser/composables/use-file-table-view.ts`
- `blocks/view/view-file-browser/parts/move-selection-bar.vue`
