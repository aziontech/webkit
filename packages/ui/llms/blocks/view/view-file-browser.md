# ViewFileBrowser (`view/view-file-browser`)

> The file browser a storage resource opens on: one flush `Card` holding a borderless `DataTable` whose toolbar is the whole page header. The toolbar stacks the storage name beside the storage glyph, a large row of the table’s own search plus the refresh and download IconButtons and the `CollectionPreferences` (columns section), then a `Breadcrumb` of the folder path beside the Add to files `SplitButton` (Upload file, Add folder). Folders stay first under any sort with a link-coloured folder glyph and a link-button name that opens them, a .. row leads back up once inside a folder, Size sorts on bytes and Last modified on the timestamp, the rows page at 50, files take a glyph by extension, Size is muted and Last modified is `TableCellTime` (the editor's avatar and a relative time); folders carry Open and files Download in their row menu, with Delete below, which opens a `ConfirmDialog` (a warning `Alert` and its typed confirmation phrase, the name). An empty folder renders the table’s empty slot: an `EmptyState` (This folder is empty) with a secondary Add to files split button, and a search that matches nothing shows No matching files with Clear search; inside a folder the .. row always remains. Built from `Card`, `DataTable` with `TableSearch`, `IconButton`, `Tooltip`, `CollectionPreferences` (columns section), `Breadcrumb`, `SplitButton`, `TableCellTime`, `TableCellActions` and `EmptyState`. A page body: render it in the default slot of ConsoleLayout, which owns the rail, the header and the main.

- Surface: app
- Source: `blocks/view/view-file-browser/view-file-browser.vue` in `@aziontech/ui`
- MCP: `get_block("view/view-file-browser")`
- Components: [Alert](../../components/alert.md), [Breadcrumb](../../components/breadcrumb.md), [Button](../../components/button.md), [Card](../../components/card.md), [CollectionPreferences](../../components/collection-preferences.md), [Combobox](../../components/combobox.md), [ConfirmDialog](../../components/confirm-dialog.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DialogContent`, `DialogDescription`, [Dialog](../../components/dialog.md), `DialogTitle`, `DropdownMenuGroup`, `DropdownMenuItem`, [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), [FileDropzone](../../components/file-dropzone.md), [FileTokenGroup](../../components/file-token-group.md), [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Kbd](../../components/kbd.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [SplitButton](../../components/split-button.md), `TableCellActions`, `TableCellTime`, `TableSearch`, [Toast](../../components/toast.md), [Tooltip](../../components/tooltip.md), [UploadProgress](../../components/upload-progress.md), `use-collection`, `use-file-picker`, `use-locale`, `use-shortcuts`
- Skills: `azion-ui-tables`, `azion-ui-lists`, `azion-ui-states`

## Asked as

file browser; file manager; storage browser; bucket browser; object storage; folders and files; upload files; navegador de arquivos; gerenciador de arquivos; arquivos do bucket; upload progress; move files; move objects; drag and drop upload; enviar arquivos; mover arquivos; file preview; preview a file; object preview; visualizar arquivo

The contents of one storage resource. The user opens a bucket to find a file, walk into a folder and back out, upload something or add a folder, and download or delete what is there. The table's toolbar is the whole page header, so the storage name, search, the folder path and Add to files all sit on the one surface the files live on.

This block is a page body: render it in the default slot of `ConsoleLayout` (`shell/shell-console`), which owns the rail, the header and the `main`.

## When to use

- A storage resource (an Object Storage bucket, a build output) opens on its files and folders.
- Users move through a folder tree and need to know where they are and how to go back up.
- Files are compared by name, size and last change, and acted on one at a time: open, download, delete.

## When not to use

- A first-level list of resources of one type: use `view/view-table`.
- Rows of one resource that are records, not files (database rows, variables): use `detail/detail-dns-zone`.
- Events or logs explored over time: use `view/view-events-explorer`.
- Tables and queries of a database: use `view/view-query-editor`.
- Picking an existing resource inside a create form: use `create/create-resource-picker`.

## Building blocks

### A. Surface — `Card`, `DataTable`, `DataTablePagination` (required)

One `Card :padded="false"` around a `DataTable :bordered="false"` with `row-key`, `sortable` with `manual-sorting` and `v-model:sorting` (the block orders the rows so `..` and the folders stay first: Size sorts on a numeric `bytes` field and Last modified on the `modifiedAt` timestamp, within folders and within files), the search text bound to the toolbar `TableSearch` `v-model` (through `FolderSearchRow` `v-model:search`), `DataTablePagination` in the `pagination` slot at 50 rows (25, 50, 100), shown only while a row is listed (an empty folder or a search with no match prints no `0 of 0` pager), and `:loading`; Download CSV calls `exportCsv({ filename: 'files.csv' })`. Name is the `principal` column; actions are `type: 'action'` and not hideable. Everything above the rows lives in the table's `#toolbar` slot, so there is no separate page heading.

### B. Storage title and search — `TableSearch` (required)

The toolbar opens with the storage glyph and the storage name, the page's `h1`, truncated on one line. Below it a medium `TableSearch` fills the row, searching inside the table with the placeholder "Search in folder"; it searches the current folder, not the whole bucket.

### C. Toolbar actions — `Tooltip`, `IconButton` (optional)

Medium outlined `IconButton`s for Refresh (`:loading` while the listing reloads) and Download CSV (`exportCsv` on the table ref), each named by a `Tooltip` and an `aria-label` with the same words. They sit on the search row and act on the listing.

### D. Columns — `CollectionPreferences` (optional)

The last toolbar control is `CollectionPreferences` with only its columns section (`:sections="['columns']"`), which reads the table's columns from context: one switch per column with its order, Name locked, and Confirm writes them back to the table. Its trigger is medium, so every control of the search row is medium and the row reads as one height. Do not build a popover of `Switch`es by hand.

### E. Path and create — `Breadcrumb`, `SplitButton` (required)

A `Breadcrumb` of the folder path, named `aria-label="Folder path"` so its landmark never shares the name of the layout's own breadcrumb, starts at the storage name; each crumb jumps back to that depth. Beside it the primary medium Add to files `SplitButton` offers Upload file and Add folder; while the toolbar is narrower than `--container-md` the breadcrumb takes its own row above it, so the current folder is never cut to a few letters. It is the page's only primary action.

### F. Cell recipes — `TableCellTime` (optional)

Folders sort first with a link-coloured folder glyph; the folder name is a `Button variant="link"` that opens it (a row click does the same for a pointer), and the `..` name is a link button named Go up to the parent folder; a `..` row leads back up once inside a folder; files take a glyph by extension (`az-json` for JSON, the generic `az-file` for a font or any type without its own glyph). Size (96 px) is muted. Last modified (176 px) is `TableCellTime`: the editor's avatar and a relative time that updates every minute, with the absolute time in its tooltip; both columns have fixed widths, so the loading rows lay out like the loaded table. While the table is narrower than `--container-sm` both columns hide (`narrow: false`) and a file's size and relative time move under its name, so the frozen actions column never covers half a cell.

### G. Row actions — `TableCellActions`, `DropdownMenuGroup`, `DropdownMenuItem` (required)

`TableCellActions`, named after the file ("Actions for logo.svg"), opens a menu placed `bottom-end`: Open for a folder or Download for a file in the first group, Delete alone in the last group. The `..` row has no menu.

### H. Delete confirmation — `ConfirmDialog`, `Alert` (required)

The root's `select` event hands the option and the row to the page: Open enters the folder, Delete opens the `edit/edit-delete-dialog` dialog without a trigger of its own. A medium `ConfirmDialog` titled `Delete file` or `Delete folder`, a warning `Alert` (`Once confirmed, this action can't be reversed.`), one sentence of consequence (a folder goes with all its files), and the typed confirmation `ConfirmDialog` draws from `confirmation-phrase` (`Type <name> to confirm.`, exact and case-sensitive); the danger confirm repeats the title and enables only when the typed text matches the name. The typed text resets each time it opens.

### I. Empty folder — `EmptyState`, `SplitButton` (required)

When the search is set, the table's `#empty` slot holds a medium `EmptyState`, No matching files, with an outlined Clear search; otherwise it holds a medium `EmptyState` with one sentence and a secondary Add to files `SplitButton` with the same options as the toolbar's. Inside a folder the `..` row always remains, so the user can still go back up.

### J. Upload — `Dialog`, `DialogContent`, `DialogTitle`, `DialogDescription`, `PanelHeader`, `PanelBody`, `PanelFooter`, `FileDropzone`, `FileTokenGroup` (required)

Add to files and its Upload file option open a medium `Dialog` titled Upload files whose description names the destination folder and that a file with the same name is replaced. Inside: an inline `FileDropzone` (`Up to 300 MB per file.`) with a secondary Browse files `Button` that opens the system picker through `useFilePicker` (several files; Browse folder picks a folder), then a `FileTokenGroup` (`limit` 5) of the picked files. A file over the limit stays in the group with its reason (`Larger than 300 MB, the limit per file`), an empty file with a warning, and both are left out of the count: the primary button reads `Upload 3 files` and is disabled while nothing can be sent. Upload emits `upload` with the files and the folder path and closes the dialog; the dialog does not wait for the transfer. Upload folder opens the same dialog titled Upload folder, a `FileDropzone` with `directories` (a dropped folder is walked) and a Browse folder `Button` wired to a hidden `<input type="file" webkitdirectory>`; each file keeps its path inside the folder in `webkitRelativePath` (`site/css/main.css`). Add folder emits `add-folder`; the page asks for the name.

A second `FileDropzone variant="overlay"` sits inside the `section` that holds the card (made `relative`), so dragging files anywhere over the page shows `Drop files to upload them to <folder>` over the listing; a drop emits `upload` for the folder in view and refuses files over the limit with a danger toast.

### K. Transfer card — `UploadProgress`, `Button` (optional)

Shown while `transfers` holds files; `transferOperation` says whether they upload or move.

Every transfer (upload, move) runs in one floating `UploadProgress` at the inline-end bottom corner, so the person can keep browsing, change folder or open another resource while it runs. The header counts finished files over one overall bar (`Uploading 2 of 5 files`), each row carries its bar, Cancel while it runs or waits (uploads only), Retry when it failed with the reason under the name; Cancel, Retry and Close emit `cancel-transfer`, `retry-transfer` and `close-transfer`, and the page updates `transfers`. Files land in the table as the page adds them to `entries`, not at the end. Close appears when everything finished and returns focus to Add to files (or to the toolbar, after a move). After an upload the card offers Open folder, which opens the `target` of the finished files.

When a transfer finishes the page reports it with a toast as well as the card, because the card may be collapsed or the person may be elsewhere. Its actions fit the files, never a deploy action: after a clean upload or move, `Open folder` (sets `path` to the destination); after a partial upload, a danger toast `1 of 5 files weren't uploaded.` that says where the rest went and offers `Retry failed`. Storage objects are not deployed, so the state-async-submit Edit and Redeploy pair does not apply. Each of these toasts passes `position: 'top-end'` so it never covers the transfer card, whatever corner the app's region defaults to.

### L. Selection and Move — `DataTable`, `DropdownMenuItem`, `Field`, `Combobox` (optional)

With `movable`, `selectable` with `v-model:selected-keys` adds the checkbox column, and `:row-selectable="(row) => row.kind === 'file'"` keeps it to files: folders and the `..` row draw no checkbox and Select all skips them; the toolbar slot's `selectedCount`, `selectedRows` and `clearSelection` drive a selection bar (`2 selected`, Clear selection, Move), and the selected names are the `selection` model. Every file's row menu gains Move between Download and Delete. Move opens a medium `Dialog` titled `Move index.html` or `Move 2 files`, with focus on the list of files (`data-autofocus`), so the destination list opens only when the person clicks or types in the field; its description gives the count, the total size and the folder they leave, the files are listed by name and size, and one `Field` holds a large clearable `Combobox` of the `destinations` (the root first, as `/`) that also accepts a new path (`A folder that does not exist yet is created with the move.`). On Move the path is normalised (one slash between segments, no leading slash, a trailing slash) and validated: printable ASCII only, no `..`, not the folder the files are in; each failure is a `Field.Error` under the field and nothing moves. A valid path emits `move` with the files and the destination.

## Data

The block takes the open folder through props and emits every action; it fetches nothing. `FileBrowserEntry`, `FileBrowserTransfer` and `FileBrowserProps` are exported from `view-file-browser.vue`, and `sample.ts` holds a sample storage the block browses when `entries` is left out (and never while `loading` or `error` is set). `azion-storage.ts` maps an Azion Object Storage listing to entries. `lib/file-rows.ts` turns entries into table rows (glyph, size, sort, folders first) and checks a Move destination, and `use-view-file-browser.ts` holds the listing and the dialog state; the regions are private parts in `parts/`: the storage title, the toolbar, the page drop zone, the search row, the selection bar, the name cell, the row menu, the empty folder, the error card, the upload, move and delete dialogs and the transfer card.

| Prop / model            | Type                    | What it does                                                                                                            |
| ----------------------- | ----------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `storageName`           | `string`                | The storage name: the page heading, the first crumb and the default destination in the dialogs.                         |
| `v-model:path`          | `string`                | The open folder as a key prefix (`site/css/`, empty for the root). The block sets it; the page loads that folder.       |
| `entries`               | `FileBrowserEntry[]`    | The open folder's folders (name ending in `/`) and files (`bytes`, `modifiedAt`, `editor`). Pass `[]` for an empty one. |
| `loading`               | `boolean`               | The listing is loading: the table shows its loading rows and Refresh spins.                                             |
| `error`                 | `string`                | Why the folder could not load, shown in the danger `Alert` with Retry that replaces the table.                          |
| `destinations`          | `string[]`              | Every folder path the Move dialog offers; left out, the folders among `entries`.                                        |
| `movable`               | `boolean`               | Files can be selected and moved.                                                                                        |
| `v-model:selected-keys` | `string[]`              | The selected file names.                                                                                                |
| `defaultMoveOpen`       | `boolean`               | Opens the Move dialog on mount for the selected files.                                                                  |
| `transfers`             | `FileBrowserTransfer[]` | The files in the transfer card (`UploadProgressItem` plus the `target` folder); empty hides it.                         |
| `transferOperation`     | `'upload' \| 'move'`    | What the transfer card is running.                                                                                      |
| `defaultSearch`         | `string`                | The search the table opens with.                                                                                        |

| Event             | Payload                             | When                                                                     |
| ----------------- | ----------------------------------- | ------------------------------------------------------------------------ |
| `open`            | `(event, entry)`                    | A folder is opened (after `path` changes) or a file row is clicked.      |
| `download`        | `(event, entry)`                    | Download in a file's row menu.                                           |
| `delete`          | `(event, entry)`                    | The delete dialog was confirmed; the row is already gone from the table. |
| `upload`          | `(event, { files, path })`          | Upload in the upload dialog, or files dropped on the page.               |
| `add-folder`      | `(event)`                           | Add folder in Add to files.                                              |
| `move`            | `(event, { entries, destination })` | Move in the Move dialog, with a valid destination.                       |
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

| Prop / event       | API v6 (per the review)                                        | Method                        |
| ------------------ | -------------------------------------------------------------- | ----------------------------- |
| `entries`          | `/v6/workspace/storage/buckets/{bucket_name}/objects`          | `GET`, paged on the server    |
| `refresh`, `retry` | the same listing again                                         | `GET`                         |
| `v-model:path`     | the same listing, narrowed to the folder's key prefix          | `GET`                         |
| `download`         | the object under the listing path                              | `GET`, path not pinned yet    |
| `delete`           | the object under the listing path                              | `DELETE`, path not pinned yet |
| `upload`           | the object under the listing path                              | path not pinned yet           |
| `move`             | no move operation is named; a copy then a delete per object    | not pinned yet                |
| `add-folder`       | a folder is a key prefix; it exists once an object is under it | none until the first upload   |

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
- Keep refused files in the upload dialog with their reason, and leave them out of the upload count.
- Run every transfer in the one floating `UploadProgress` card and let the person keep working.
- End every transfer with a toast whose action fits the files: Open folder or Retry failed.
- Raise toasts with `toast` only; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root, as `shell/shell-console` does), so this page body never renders a `Toaster`.

## Don't

- Don't add a `PageHeader` above the card; the toolbar is the header.
- Don't split Upload file and Add folder into two primary buttons.
- Don't give the `..` row a row menu, a size or an author.
- Don't let the table scroll the page sideways; on a phone the grid scrolls sideways inside its card, never the page.
- Don't replace the toolbar with a full-page empty state when a folder is empty; only the table area changes.
- Don't block the page with a modal progress dialog while files upload or move.
- Don't offer View deployments, Edit or Redeploy after a storage transfer; nothing is deployed.
- Don't drop a refused file silently, and don't send a file the dialog marked as refused.

## Copy

- **Translate or reword through `labels`:** every string lives in `lib/file-browser-copy.ts`; pass `labels` with any key (`{ addToFiles: 'Adicionar arquivos' }`) to replace it.
- **Storage name:** the resource name as created, e.g. "acme-assets"; never prefixed with the type.
- **Search:** placeholder names the scope, e.g. "Search in folder".
- **Add action:** "Add to files", with options "Upload file" and "Add folder".
- **Row menu:** one verb per option, e.g. "Open", "Download", "Delete"; the trigger is named "Actions for <file>".
- **Delete dialog:** title and confirm `Delete file` or `Delete folder`, consequence `The selected folder will be deleted, along with all its files.`, prompt `Type <name> to confirm.`
- **Column headers:** short fragments, e.g. "Name", "Size", "Last modified".
- **Empty folder:** title states the fact, e.g. "This folder is empty"; description is one sentence, e.g. "Upload files or create a folder to get started."
- **Upload dialog:** title `Upload files`, primary `Upload file` or `Upload 3 files`, refusal `Larger than 300 MB, the limit per file`.
- **Drop overlay:** `Drop files to upload them to <folder>`, description `Up to 300 MB per file.`
- **Move dialog:** title `Move <name>` or `Move 2 files`, field `Destination folder`, placeholder `/ (storage root)`, errors `Use letters, numbers, dots, hyphens and slashes only.`, `A destination cannot go up with "..". Type the full path.`, `The files are already in this folder. Pick another one.`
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
- In the upload dialog each refused file's reason is the `aria-describedby` of its Remove button, and removing a file moves focus to the next one.
- The Move dialog's `Field` wires the label, description and error to the `Combobox`; the error is read when focus returns to it.
- `⌘ Enter` (`Ctrl Enter` off Apple) submits the Move dialog from any field, the same as Move file; Move file carries `aria-keyshortcuts` and a `Kbd` keycap.

## States

- Default: the storage root (`path` is empty) with folders first, then files, and the full toolbar.
- InsideAFolder: `path` is a build folder; the crumb gains the folder, a `..` row leads back up and files show glyph, size, editor and age.
- Uploading: `transfers` holds a running upload in the floating card; Add to files opens the upload dialog and the page drop overlay adds more.
- Empty: `entries` is `[]` inside `assets/` of a build; the `..` row stays and the empty state offers Add to files.
- Error: `error` is set; the storage name, the search row (search, Download CSV and the column settings disabled, Refresh live) and the path stay, Add to files is disabled and a danger `Alert` with the message and Retry takes the table's place. Every view block's error state follows one rule: the filter or search stays in place, disabled; Download CSV and the preferences are disabled; Refresh stays live.
- MoveObject: `movable` with two files in `selectedKeys` and `defaultMoveOpen`; the Move dialog is open and Move emits `move`.
- Loading: `loading` with no `entries`; the storage name, the search row and the path stay, Refresh spins and the table shows its loading rows.
- NoMatch: `defaultSearch="kubernetes"`, a search that matches nothing in the folder; the table says No matching files with Clear search.

## Related

- `view/view-table` — the first-level list a storage resource is opened from.
- `edit/edit-delete-dialog` — the dialog behind Delete on a file or folder.
- `detail/detail-resource` — the storage resource's own details and settings.
- `detail/detail-dns-zone` — records of a resource, not files.
- `FileTokenGroup`, `FileDropzone` and `UploadProgress` — the upload pieces; see their component docs.
- `state/state-async-submit` — the rule for long actions; storage transfers follow it with item actions instead of Edit and Redeploy.
- `DataTable` — the data-driven table this page wraps; see `skills/azion-ui-tables` and `skills/azion-ui-lists`.

## Variants

- `Default` — primary (the code below)
- `InsideAFolder` — Inside a build folder: the crumb gains the folder, a .. row leads back up, and the files carry their glyph, size, editor and age.
- `Uploading` — An upload into the storage root is running: the floating `UploadProgress` card counts finished files over one bar, gives each file its bar, Cancel and, when a file fails, Retry, and finished files join the table as they land. Add to files opens the Upload files dialog (`FileDropzone` plus a `FileTokenGroup` that keeps files over 300 MB in the list with the reason and leaves them out of the upload); dragging files anywhere over the page shows the drop overlay for the folder in view. Upload folder opens the same dialog for a folder (`FileDropzone directories` and a Browse folder picker); each file keeps its path and its folders appear in the table as files land. The outcome is reported by a toast whose actions fit the files: Open folder after a clean upload, Retry failed after a partial one.
- `Loading` — The first load of the folder: the heading, the search row and the breadcrumb stay, Refresh spins, and the table shows its loading rows with aria-busy.
- `Empty` — An empty folder inside a build: the crumb names it, the .. row stays, and the table's empty slot holds This folder is empty with a secondary Add to files split button.
- `NoMatch` — A search that matches nothing in the folder: the search keeps its text and the table's empty slot says No matching files with Clear search.
- `Error` — The folder could not load: the storage name, the path and Refresh stay, Add to files is disabled, and a danger Alert with Retry takes the table's place.
- `MoveObject` — Two files of a build folder are selected and the Move dialog is open: it names the files, their total size and the folder they leave, and the Destination folder `Combobox` offers every folder in the storage and accepts a new path. A path with characters outside printable ASCII, with `..`, or equal to the current folder is refused under the field. Move runs in the floating `UploadProgress` card (`operation="move"`) and ends in a toast with Open folder. Selecting rows shows a selection bar with Move, and every file's row menu has Move.

Each variant is the same screen in another state: `get_block("view/view-file-browser", { variant })`, or the file under `blocks/view/view-file-browser/variants/`.

## Code (`Default`)

```vue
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

  import { FILE_BROWSER_COPY, type FileBrowserCopy } from './lib/file-browser-copy'
  import { fileColumnsOf, type FileRow } from './lib/file-rows'
  import DeleteEntryDialog from './parts/delete-entry-dialog.vue'
  import FileNameCell from './parts/file-name-cell.vue'
  import FileRowActions from './parts/file-row-actions.vue'
  import FilesToolbar from './parts/files-toolbar.vue'
  import FolderEmpty from './parts/folder-empty.vue'
  import FolderErrorCard from './parts/folder-error-card.vue'
  import MoveDialog from './parts/move-dialog.vue'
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
    /** The search the table opens with. */
    defaultSearch?: string
    /** The files in the floating transfer card; empty hides it. */
    transfers?: FileBrowserTransfer[]
    /** What the transfer card is running. */
    transferOperation?: FileBrowserTransferOperation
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
    labels: () => ({})
  })

  const emit = defineEmits<{
    open: [event: Event, entry: FileBrowserEntry]
    download: [event: Event, entry: FileBrowserEntry]
    delete: [event: Event, entry: FileBrowserEntry]
    upload: [event: Event, payload: FileBrowserUpload]
    'add-folder': [event: MouseEvent | KeyboardEvent]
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
  const fileColumns = computed(() => fileColumnsOf(copy.value))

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

  const hasSelectedFiles = (selectedRows: FileRow[]) =>
    selectedRows.some((item) => item.kind === 'file')

  const uploadOpen = ref(false)
  const uploadMode = ref<UploadMode>('files')

  const openUpload = (mode: UploadMode = 'files') => {
    uploadMode.value = mode
    uploadOpen.value = true
  }
  const onAddClick = () => openUpload()
  const onAddItem = (event: MouseEvent | KeyboardEvent, item: SplitButtonItem) => {
    if (item.value === 'upload') openUpload()
    if (item.value === 'upload-folder') openUpload('folder')
    if (item.value === 'folder') emit('add-folder', event)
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
          :labels="labels"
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
          :title="copy.dropTitle(folderPath.at(-1) ?? rootName)"
          :labels="labels"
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
                  :labels="labels"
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
                  :labels="labels"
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
                  :labels="labels"
                  @select="(event, { value }) => onRowAction(event, value, item)"
                />
              </template>

              <template #empty>
                <FolderEmpty
                  :search="search"
                  :labels="labels"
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
```

## `sample.ts`

```ts
import type { FileBrowserEntry, FileBrowserTransfer } from './view-file-browser.vue'

const KB = 1024
const MB = 1024 * 1024
const modifiedAt = '2026-06-22T19:21:21Z'

const editors = [
  'Ethan Brooks',
  'Jordan Kim',
  'Taylor Reed',
  'John Smith',
  'Sam Lee',
  'Priya Patel',
  'Chris Taylor',
  'Riley Carter'
]

const folder = (name: string): FileBrowserEntry => ({ name, kind: 'folder' })

const files = (sizes: Record<string, number>): FileBrowserEntry[] =>
  Object.keys(sizes)
    .sort((a, b) => a.localeCompare(b))
    .map((name, index) => ({
      name,
      kind: 'file',
      bytes: Math.round(sizes[name]),
      modifiedAt,
      editor: editors[index % editors.length]
    }))

const BUILD_FOLDERS = ['assets/', 'css/', 'images/', 'js/']

const build: FileBrowserEntry[] = [
  ...BUILD_FOLDERS.map(folder),
  ...files({
    'favicon.svg': 1.25 * KB,
    '404.html': 17.75 * KB,
    'index.html': 6.03 * KB,
    'index.json': 183.1 * KB,
    'nunito-sans-bold-italic.woff2': 49.46 * KB,
    'nunito-sans-bold.woff2': 47.14 * KB,
    'nunito-sans-italic.woff2': 49.62 * KB,
    'nunito-sans-regular.woff2': 47.07 * KB,
    'project.json': 1.01 * KB
  })
]

const buildFolders = (prefix: string): Record<string, FileBrowserEntry[]> => ({
  [prefix]: build,
  ...Object.fromEntries(BUILD_FOLDERS.map((name) => [prefix + name, []]))
})

export const sampleStorageName = 'acme-assets'

export const sampleFolders: Record<string, FileBrowserEntry[]> = {
  '': [
    folder('20260622162046/'),
    folder('20260610093012/'),
    folder('logs/'),
    ...files({ 'robots.txt': 64 })
  ],
  ...buildFolders('20260622162046/'),
  ...buildFolders('20260610093012/'),
  'logs/': files({ 'access.log': 2.4 * MB, 'error.log': 128 * KB })
}

export const sampleTransfers: FileBrowserTransfer[] = [
  { id: 'u-1', name: 'index.html', size: 6175, status: 'success', target: '' },
  { id: 'u-2', name: 'app.js', size: 248_320, status: 'running', progress: 46, target: '' },
  { id: 'u-3', name: 'styles.css', size: 52_100, status: 'running', progress: 12, target: '' },
  { id: 'u-4', name: 'intro.mp4', size: 96_400_000, status: 'pending', target: '' },
  { id: 'u-5', name: 'hero.webp', size: 1_482_000, status: 'pending', target: '' }
]
```

## `azion-storage.ts`

```ts
import type { FileBrowserEntry } from './view-file-browser.vue'

/** One object of a bucket listing; the key is its full path. */
export interface AzionStorageObject {
  /** Full path of the object; a folder key ends in a slash. */
  key: string
  /** When the object changed last, as an ISO time. */
  last_modified: string
  /** Size in bytes. */
  size: number
  /** Whether the key is a folder marker. */
  is_folder?: boolean
}

/** The body of GET /v6/workspace/storage/buckets/{bucket_name}/objects: one page of the listing. */
export interface AzionStorageObjectsResponse {
  /** Pass it back as continuation_token for the next page; null on the last page. */
  continuation_token: string | null
  /** The objects of this page. */
  results: AzionStorageObject[]
}

export const toFileBrowserEntries = (
  listing: AzionStorageObjectsResponse | AzionStorageObject[],
  prefix = ''
): FileBrowserEntry[] => {
  const objects = Array.isArray(listing) ? listing : listing.results
  const folders = new Set<string>()
  const files: FileBrowserEntry[] = []
  for (const object of objects) {
    if (!object.key.startsWith(prefix)) continue
    const rest = object.key.slice(prefix.length)
    if (!rest) continue
    const slash = rest.indexOf('/')
    if (slash >= 0) folders.add(rest.slice(0, slash + 1))
    else if (object.is_folder) folders.add(`${rest}/`)
    else
      files.push({
        name: rest,
        kind: 'file',
        bytes: object.size,
        modifiedAt: object.last_modified
      })
  }
  return [...[...folders].map((name): FileBrowserEntry => ({ name, kind: 'folder' })), ...files]
}
```

## `lib/file-rows.ts`

```ts
import type { TableColumn } from '@aziontech/ui/data-table'

import type { FileBrowserEntry, FileBrowserEntryKind } from '../view-file-browser.vue'
import type { FileBrowserCopy } from './file-browser-copy'

/** What a row of the listing is: an entry, or the parent folder link. */
export type FileRowKind = FileBrowserEntryKind | 'parent'

/** One row of the listing table. */
export interface FileRow {
  /** The name shown; a folder ends in a slash, the parent link is two dots. */
  name: string
  /** The row key. */
  id: string
  /** Entry or parent link. */
  kind: FileRowKind
  /** The file glyph. */
  icon?: string
  /** The size as shown. */
  size: string
  /** The size in bytes, for sorting. */
  bytes: number
  /** When the file changed last. */
  modifiedAt?: string
  /** Who changed the file last. */
  author?: string
  /** The entry the row shows. */
  entry?: FileBrowserEntry
}

const GLYPHS: Record<string, string> = {
  svg: 'az az-image',
  webp: 'az az-image',
  png: 'az az-image',
  mp4: 'az az-video',
  html: 'az az-code',
  js: 'az az-code',
  css: 'az az-code',
  json: 'az az-json',
  woff2: 'az az-file',
  log: 'az az-align-left',
  txt: 'az az-file'
}

export const fileColumnsOf = (copy: FileBrowserCopy): TableColumn[] => [
  {
    accessorKey: 'name',
    header: copy.columnName,
    sortable: true,
    principal: true,
    hideable: false,
    grow: 3
  },
  { accessorKey: 'bytes', header: copy.columnSize, sortable: true, width: 96, narrow: false },
  {
    accessorKey: 'modifiedAt',
    header: copy.columnModified,
    sortable: true,
    width: 176,
    narrow: false
  },
  { id: 'actions', type: 'action', hideable: false }
]

export const addToFilesActionsOf = (copy: FileBrowserCopy) => [
  { label: copy.uploadFile, value: 'upload', icon: 'az az-upload' },
  { label: copy.uploadFolder, value: 'upload-folder', icon: 'az az-folder-open' },
  { label: copy.addFolder, value: 'folder', icon: 'az az-folder-plus' }
]

export const UPLOAD_LIMIT = 300 * 1024 * 1024

type FormatSize = (bytes: number) => string

const extensionOf = (name: string) => name.split('.').pop()?.toLowerCase() ?? ''

const folderName = (name: string) => (name.endsWith('/') ? name : `${name}/`)

const fileRow = (name: string, formatSize: FormatSize, entry?: FileBrowserEntry): FileRow => {
  const bytes = entry?.bytes ?? 0
  return {
    name,
    id: name,
    kind: 'file',
    icon: GLYPHS[extensionOf(name)] ?? 'az az-file',
    size: formatSize(bytes),
    bytes,
    modifiedAt: entry?.modifiedAt,
    author: entry?.editor,
    entry
  }
}

const toRow = (
  kind: FileRowKind,
  name: string,
  formatSize: FormatSize,
  entry?: FileBrowserEntry
): FileRow => {
  if (kind === 'file') return fileRow(name, formatSize, entry)
  return {
    name,
    id: name,
    kind,
    icon: undefined,
    size: '-',
    bytes: 0,
    modifiedAt: undefined,
    author: undefined,
    entry
  }
}

export const listRows = (
  entries: FileBrowserEntry[],
  nested: boolean,
  formatSize: FormatSize
): FileRow[] => {
  const ofKind = (kind: FileBrowserEntryKind) =>
    entries
      .filter((entry) => entry.kind === kind)
      .map((entry) =>
        toRow(kind, kind === 'folder' ? folderName(entry.name) : entry.name, formatSize, entry)
      )
      .sort((a, b) => a.name.localeCompare(b.name))
  const list: FileRow[] = [...ofKind('folder'), ...ofKind('file')]
  if (nested && list.length) list.unshift(toRow('parent', '..', formatSize))
  return list
}

const compareFiles = (id: string) => (a: FileRow, b: FileRow) => {
  if (id === 'bytes') return a.bytes - b.bytes
  if (id === 'modifiedAt') return Date.parse(a.modifiedAt ?? '') - Date.parse(b.modifiedAt ?? '')
  return a.name.localeCompare(b.name)
}

export const sortRows = (rows: FileRow[], sort?: { desc: boolean; id: string }): FileRow[] => {
  if (!sort) return rows
  const direction = sort.desc ? -1 : 1
  const ordered = (kind: FileRowKind, id: string) =>
    rows.filter((item) => item.kind === kind).sort((a, b) => direction * compareFiles(id)(a, b))
  return [
    ...rows.filter((item) => item.kind === 'parent'),
    ...ordered('folder', sort.id === 'name' ? 'name' : ''),
    ...ordered('file', sort.id)
  ]
}

export const normalizeDestination = (raw: string) => {
  const target = raw.trim().replace(/\/+/g, '/').replace(/^\//, '')
  return target && !target.endsWith('/') ? `${target}/` : target
}

export const destinationProblem = (raw: string, path: string, copy: FileBrowserCopy) => {
  const target = normalizeDestination(raw)
  if (/[^ -~]/.test(raw.trim())) return copy.destinationInvalidCharacters
  if (target.split('/').includes('..')) return copy.destinationGoesUp
  if (target === path) return copy.destinationSameFolder
  return ''
}

export const folderPathsIn = (entries: FileBrowserEntry[], path: string): string[] =>
  entries.filter((entry) => entry.kind === 'folder').map((entry) => path + folderName(entry.name))

export const destinationOptionsOf = (paths: string[], copy: FileBrowserCopy) => [
  { value: '/', label: '/', description: copy.storageRoot },
  ...paths.map((value) => ({ value }))
]
```

## `lib/file-browser-copy.ts`

```ts
export const FILE_BROWSER_COPY = {
  columnName: 'Name',
  columnSize: 'Size',
  columnModified: 'Last modified',

  addToFiles: 'Add to files',
  uploadFile: 'Upload file',
  uploadFolder: 'Upload folder',
  addFolder: 'Add folder',
  folderPath: 'Folder path',
  searchPlaceholder: 'Search in folder',
  searchAriaLabel: 'Search the table',
  refresh: 'Refresh',
  downloadCsv: 'Download CSV',
  retry: 'Retry',
  goUp: 'Go up to the parent folder',

  selectedCount: (count: number) => `${count} selected`,
  clearSelection: 'Clear selection',
  move: 'Move',

  open: 'Open',
  download: 'Download',
  delete: 'Delete',

  noMatchTitle: 'No matching files',
  noMatchDescription: (search: string) => `Nothing in this folder matches “${search}”.`,
  clearSearch: 'Clear search',
  emptyTitle: 'This folder is empty',
  emptyDescription: 'Upload files or create a folder to get started.',

  deleteFolder: 'Delete folder',
  deleteFile: 'Delete file',
  deleteWarning: "Once confirmed, this action can't be reversed.",
  deleteFolderConsequence: 'The selected folder will be deleted, along with all its files.',
  deleteFileConsequence: 'The selected file will be deleted.',

  dropTitle: (folder: string) => `Drop files to upload them to ${folder}`,
  uploadLimit: 'Up to 300 MB per file.',
  tooLargeToast: (name: string) => `${name} is larger than 300 MB.`,
  tooLargeToastDescription: 'Files over the limit per file were left out of the upload.',

  uploadFilesTitle: 'Upload files',
  uploadFolderTitle: 'Upload folder',
  uploadFilesDescription: (folder: string) =>
    `Files go to ${folder}. A file with the same path is replaced.`,
  uploadFolderDescription: (folder: string) =>
    `The folder and its subfolders go to ${folder}. A file with the same path is replaced.`,
  dropFolder: 'Drop a folder to upload',
  browseFolder: 'Browse folder',
  browseFiles: 'Browse files',
  filesToUpload: 'Files to upload',
  fileTooLarge: 'Larger than 300 MB, the limit per file',
  fileEmpty: 'This file is empty',
  uploadCount: (count: number) => (count > 1 ? `Upload ${count} files` : 'Upload file'),
  cancel: 'Cancel',

  moveTitleOne: (name: string) => `Move ${name}`,
  moveTitleMany: (count: number) => `Move ${count} files`,
  moveLabel: (count: number) => (count === 1 ? 'Move file' : `Move ${count} files`),
  moveDescription: (count: number, size: string, folder: string) =>
    `${count === 1 ? '1 file' : `${count} files`}, ${size}, from ${folder}. Pick a folder or type a new path; leave it empty for the storage root.`,
  filesToMove: 'Files to move',
  destinationFolder: 'Destination folder',
  destinationPlaceholder: '/ (storage root)',
  destinationDescription: 'A folder that does not exist yet is created with the move.',
  storageRoot: 'Storage root',
  destinationInvalidCharacters: 'Use letters, numbers, dots, hyphens and slashes only.',
  destinationGoesUp: 'A destination cannot go up with "..". Type the full path.',
  destinationSameFolder: 'The files are already in this folder. Pick another one.',
  dialogShortcutGroup: 'Dialog',

  openFolder: 'Open folder'
}

export type FileBrowserCopy = typeof FILE_BROWSER_COPY
```

## `parts/delete-entry-dialog.vue`

```ts
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import { computed } from 'vue'

  import { FILE_BROWSER_COPY, type FileBrowserCopy } from '../lib/file-browser-copy'
  import type { FileRow } from '../lib/file-rows'

  const props = withDefaults(
    defineProps<{
      pending: FileRow | null
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<FileBrowserCopy>
    }>(),
    { labels: () => ({}) }
  )

  const copy = computed<FileBrowserCopy>(() => ({ ...FILE_BROWSER_COPY, ...props.labels }))

  const emit = defineEmits<{
    confirm: [event: Event]
  }>()

  const open = defineModel<boolean>('open', { default: false })
</script>

<template>
  <ConfirmDialog
    v-model:open="open"
    :title="pending?.kind === 'folder' ? copy.deleteFolder : copy.deleteFile"
    size="medium"
    :confirm-label="pending?.kind === 'folder' ? copy.deleteFolder : copy.deleteFile"
    :confirmation-phrase="pending?.name ?? ''"
    @confirm="(event: Event) => emit('confirm', event)"
  >
    <div class="flex flex-col gap-(--spacing-md)">
      <Alert
        severity="warning"
        :label="copy.deleteWarning"
      />
      <p class="m-0 text-body-sm text-(--text-muted)">
        {{ pending?.kind === 'folder' ? copy.deleteFolderConsequence : copy.deleteFileConsequence }}
      </p>
    </div>
  </ConfirmDialog>
</template>
```

## `parts/file-name-cell.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import { computed } from 'vue'

  import { FILE_BROWSER_COPY, type FileBrowserCopy } from '../lib/file-browser-copy'
  import type { FileRow } from '../lib/file-rows'

  const props = withDefaults(
    defineProps<{
      item: FileRow
      value: string
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<FileBrowserCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{
    'go-up': [event: MouseEvent]
    open: [event: MouseEvent, item: FileRow]
  }>()

  const copy = computed<FileBrowserCopy>(() => ({ ...FILE_BROWSER_COPY, ...props.labels }))
</script>

<template>
  <div class="flex min-w-0 items-center gap-(--spacing-xs)">
    <i
      v-if="item.kind === 'parent'"
      class="az az-folder-open shrink-0 text-body-lg text-(--text-muted)"
      aria-hidden="true"
    />
    <i
      v-else-if="item.kind === 'folder'"
      class="az az-folder shrink-0 text-body-lg text-(--text-link)"
      aria-hidden="true"
    />
    <i
      v-else
      :class="item.icon"
      class="shrink-0 text-body-lg text-(--text-muted)"
      aria-hidden="true"
    />
    <Button
      key="button-1"
      v-if="item.kind === 'parent'"
      variant="link"
      label=".."
      :aria-label="copy.goUp"
      @click.stop="(event: MouseEvent) => emit('go-up', event)"
    />
    <Button
      key="button-2"
      v-else-if="item.kind === 'folder'"
      variant="link"
      :label="value"
      dir="ltr"
      class="min-w-0"
      @click.stop="(event: MouseEvent) => emit('open', event, item)"
    />
    <div
      v-else
      class="flex min-w-0 flex-col"
    >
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
```

## `parts/file-row-actions.vue`

```ts
<script setup lang="ts">
  import type { DropdownMenuItemValue } from '@aziontech/ui/data-table'
  import DropdownMenuGroup from '@aziontech/ui/dropdown-menu-group'
  import DropdownMenuItem from '@aziontech/ui/dropdown-menu-item'
  import TableCellActions from '@aziontech/ui/table-cell-actions'
  import { computed } from 'vue'

  import { FILE_BROWSER_COPY, type FileBrowserCopy } from '../lib/file-browser-copy'
  import type { FileRow } from '../lib/file-rows'

  const props = withDefaults(
    defineProps<{
      item: FileRow
      movable: boolean
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<FileBrowserCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{
    select: [event: Event, payload: { value: DropdownMenuItemValue; item: FileRow }]
  }>()

  const copy = computed<FileBrowserCopy>(() => ({ ...FILE_BROWSER_COPY, ...props.labels }))
</script>

<template>
  <TableCellActions
    v-if="item.kind !== 'parent'"
    :name="item.name"
    @select="(event, value) => emit('select', event, { value, item })"
  >
    <DropdownMenuGroup>
      <DropdownMenuItem
        v-if="item.kind === 'folder'"
        key="open"
        value="open"
        :label="copy.open"
      >
        <template #leading
          ><i
            class="az az-folder-open"
            aria-hidden="true"
        /></template>
      </DropdownMenuItem>
      <DropdownMenuItem
        v-else
        key="download"
        value="download"
        :label="copy.download"
      >
        <template #leading
          ><i
            class="az az-download"
            aria-hidden="true"
        /></template>
      </DropdownMenuItem>
      <DropdownMenuItem
        v-if="movable && item.kind === 'file'"
        key="move"
        value="move"
        :label="copy.move"
      >
        <template #leading
          ><i
            class="az az-arrow-right-left"
            aria-hidden="true"
        /></template>
      </DropdownMenuItem>
    </DropdownMenuGroup>
    <DropdownMenuGroup>
      <DropdownMenuItem
        value="delete"
        :label="copy.delete"
        severity="danger"
      >
        <template #leading
          ><i
            class="az az-trash"
            aria-hidden="true"
        /></template>
      </DropdownMenuItem>
    </DropdownMenuGroup>
  </TableCellActions>
</template>
```

## `parts/folder-empty.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'
  import SplitButton, { type SplitButtonItem } from '@aziontech/ui/split-button'
  import { computed } from 'vue'

  import { FILE_BROWSER_COPY, type FileBrowserCopy } from '../lib/file-browser-copy'
  import { addToFilesActionsOf } from '../lib/file-rows'

  const props = withDefaults(
    defineProps<{
      search: string
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<FileBrowserCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{
    'clear-search': [event: MouseEvent]
    add: [event: MouseEvent]
    'add-item': [event: MouseEvent | KeyboardEvent, item: SplitButtonItem]
  }>()

  const copy = computed<FileBrowserCopy>(() => ({ ...FILE_BROWSER_COPY, ...props.labels }))
</script>

<template>
  <EmptyState
    key="empty-state-1"
    v-if="search"
    size="medium"
    icon="az az-search"
    :title="copy.noMatchTitle"
    :description="copy.noMatchDescription(search)"
  >
    <template #actions>
      <Button
        :label="copy.clearSearch"
        variant="outline"
        size="small"
        @click="(event: MouseEvent) => emit('clear-search', event)"
      />
    </template>
  </EmptyState>
  <EmptyState
    key="empty-state-2"
    v-else
    size="medium"
    :title="copy.emptyTitle"
    :description="copy.emptyDescription"
  >
    <template #actions>
      <SplitButton
        :label="copy.addToFiles"
        icon="az az-plus"
        variant="secondary"
        size="medium"
        :items="addToFilesActionsOf(copy)"
        @click="(event: MouseEvent) => emit('add', event)"
        @item-click="(event, item) => emit('add-item', event, item)"
      />
    </template>
  </EmptyState>
</template>
```

## `parts/folder-error-card.vue`

```ts
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Breadcrumb from '@aziontech/ui/breadcrumb-root'
  import Card from '@aziontech/ui/card'
  import SplitButton from '@aziontech/ui/split-button'
  import { computed } from 'vue'

  import { FILE_BROWSER_COPY, type FileBrowserCopy } from '../lib/file-browser-copy'
  import { addToFilesActionsOf } from '../lib/file-rows'
  import FolderSearchRow from './folder-search-row.vue'
  import StorageTitle from './storage-title.vue'

  const props = withDefaults(
    defineProps<{
      rootName: string
      crumbs: { label: string; href: string }[]
      error: string
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<FileBrowserCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{
    navigate: [event: MouseEvent, href: string]
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
  }>()

  const copy = computed<FileBrowserCopy>(() => ({ ...FILE_BROWSER_COPY, ...props.labels }))
</script>

<template>
  <Card>
    <template #default>
      <div class="flex w-full flex-col gap-(--spacing-sm)">
        <StorageTitle :name="rootName" />
        <FolderSearchRow
          :loading="false"
          :exportable="false"
          disabled
          :labels="labels"
          @refresh="(event: MouseEvent) => emit('refresh', event)"
        />
        <div class="flex w-full items-center justify-between gap-(--spacing-xs)">
          <div class="min-w-0 flex-1">
            <Breadcrumb
              :aria-label="copy.folderPath"
              :items="crumbs"
              class="w-full"
              @navigate="(event: MouseEvent, href: string) => emit('navigate', event, href)"
            />
          </div>
          <div class="flex shrink-0 items-center gap-(--spacing-xs)">
            <SplitButton
              :label="copy.addToFiles"
              icon="az az-plus"
              variant="primary"
              size="medium"
              :items="addToFilesActionsOf(copy)"
              disabled
            />
          </div>
        </div>
        <Alert
          severity="danger"
          :label="error"
          :action-label="copy.retry"
          @action="(event) => emit('retry', event)"
        />
      </div>
    </template>
  </Card>
</template>
```

## `parts/folder-search-row.vue`

```ts
<script setup lang="ts">
  import CollectionPreferences from '@aziontech/ui/collection-preferences'
  import IconButton from '@aziontech/ui/icon-button'
  import Input from '@aziontech/ui/input'
  import TableSearch from '@aziontech/ui/table-search'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed } from 'vue'

  import { FILE_BROWSER_COPY, type FileBrowserCopy } from '../lib/file-browser-copy'

  const props = withDefaults(
    defineProps<{
      loading: boolean
      exportable: boolean
      disabled?: boolean
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<FileBrowserCopy>
    }>(),
    { disabled: false, labels: () => ({}) }
  )

  const search = defineModel<string>('search', { default: '' })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    download: [event: MouseEvent]
  }>()

  const copy = computed<FileBrowserCopy>(() => ({ ...FILE_BROWSER_COPY, ...props.labels }))
</script>

<template>
  <div class="flex w-full items-center gap-(--spacing-xs)">
    <div class="flex flex-1">
      <Input
        v-if="disabled"
        size="medium"
        :placeholder="copy.searchPlaceholder"
        :aria-label="copy.searchAriaLabel"
        disabled
        class="w-full"
      >
        <template #leading>
          <i
            class="az az-search text-button-md"
            aria-hidden="true"
          />
        </template>
      </Input>
      <TableSearch
        v-else
        v-model="search"
        size="medium"
        :placeholder="copy.searchPlaceholder"
        class="w-full"
      />
    </div>
    <Tooltip
      :content="copy.refresh"
      class="shrink-0"
    >
      <IconButton
        icon="az az-refresh"
        variant="outline"
        size="medium"
        :loading="loading"
        :aria-label="copy.refresh"
        @click="(event: MouseEvent) => emit('refresh', event)"
      />
    </Tooltip>
    <Tooltip
      :content="copy.downloadCsv"
      class="shrink-0"
    >
      <IconButton
        icon="az az-download"
        variant="outline"
        size="medium"
        :disabled="disabled || !exportable"
        :aria-label="copy.downloadCsv"
        @click="(event: MouseEvent) => emit('download', event)"
      />
    </Tooltip>
    <CollectionPreferences
      :sections="['columns']"
      :disabled="disabled"
      class="shrink-0"
    />
  </div>
</template>
```

## `parts/move-dialog.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Combobox from '@aziontech/ui/combobox'
  import DialogContent from '@aziontech/ui/dialog-content'
  import DialogDescription from '@aziontech/ui/dialog-description'
  import Dialog from '@aziontech/ui/dialog-root'
  import DialogTitle from '@aziontech/ui/dialog-title'
  import Field from '@aziontech/ui/field'
  import Kbd from '@aziontech/ui/kbd'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import { useLocale } from '@aziontech/ui/use-locale'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { computed, ref, watch } from 'vue'

  import { FILE_BROWSER_COPY, type FileBrowserCopy } from '../lib/file-browser-copy'
  import { destinationProblem, type FileRow, normalizeDestination } from '../lib/file-rows'

  const props = withDefaults(
    defineProps<{
      moving: FileRow[]
      path: string
      rootName: string
      destinationOptions: { value: string; label?: string; description?: string }[]
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<FileBrowserCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{
    move: [event: Event, destination: string]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  const { formatFileSize } = useLocale()

  const copy = computed<FileBrowserCopy>(() => ({ ...FILE_BROWSER_COPY, ...props.labels }))

  const destination = ref('')
  const destinationError = ref('')
  const formEl = ref<HTMLFormElement | null>(null)
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  const moveTitle = computed(() =>
    props.moving.length === 1
      ? copy.value.moveTitleOne(props.moving[0].name)
      : copy.value.moveTitleMany(props.moving.length)
  )
  const moveLabel = computed(() => copy.value.moveLabel(props.moving.length))
  const movingSize = computed(() =>
    formatFileSize(props.moving.reduce((sum, item) => sum + item.bytes, 0))
  )

  watch(open, (now) => {
    if (!now) return
    destination.value = ''
    destinationError.value = ''
  })

  const confirmMove = (event: Event) => {
    destinationError.value = destinationProblem(destination.value, props.path, copy.value)
    if (destinationError.value) return
    emit('move', event, normalizeDestination(destination.value))
  }

  useShortcuts({
    keys: 'meta+enter',
    label: () => moveLabel.value,
    group: copy.value.dialogShortcutGroup,
    element: formEl,
    when: () => open.value,
    handler: () => formEl.value?.requestSubmit()
  })
</script>

<template>
  <Dialog
    v-model:open="open"
    size="medium"
  >
    <DialogContent>
      <PanelHeader class="w-full">
        <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
          <DialogTitle>{{ moveTitle }}</DialogTitle>
          <DialogDescription>{{
            copy.moveDescription(moving.length, movingSize, path || rootName)
          }}</DialogDescription>
        </div>
      </PanelHeader>
      <PanelBody>
        <form
          ref="formEl"
          class="flex flex-col gap-(--spacing-md)"
          novalidate
          @submit.prevent="confirmMove"
        >
          <ul
            :aria-label="copy.filesToMove"
            tabindex="-1"
            data-autofocus
            class="m-0 flex list-none flex-col gap-(--spacing-2xs) p-0 outline-none"
          >
            <li
              v-for="item in moving"
              :key="item.name"
              class="flex min-w-0 items-center gap-(--spacing-xs) text-body-sm text-(--text-default)"
            >
              <i
                class="az az-file shrink-0 text-(--text-muted)"
                aria-hidden="true"
              />
              <span class="min-w-0 truncate">{{ item.name }}</span>
              <span class="ms-auto shrink-0 text-(--text-muted)">{{ item.size }}</span>
            </li>
          </ul>
          <Field :invalid="!!destinationError">
            <Field.Label>{{ copy.destinationFolder }}</Field.Label>
            <Combobox
              v-model="destination"
              :options="destinationOptions"
              :placeholder="copy.destinationPlaceholder"
              size="large"
              clearable
              @update:model-value="destinationError = ''"
            />
            <Field.Description>{{ copy.destinationDescription }}</Field.Description>
            <Field.Error v-if="destinationError">{{ destinationError }}</Field.Error>
          </Field>
        </form>
      </PanelBody>
      <PanelFooter>
        <div class="flex w-full justify-end gap-(--spacing-xs)">
          <Button
            :label="copy.cancel"
            variant="outline"
            size="medium"
            @click="open = false"
          />
          <Button
            variant="primary"
            size="medium"
            :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
            @click="confirmMove"
          >
            {{ moveLabel }}
            <Kbd
              meta
              key-name="enter"
              size="small"
              aria-hidden="true"
            />
          </Button>
        </div>
      </PanelFooter>
    </DialogContent>
  </Dialog>
</template>
```

## `parts/selection-bar.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import { computed } from 'vue'

  import { FILE_BROWSER_COPY, type FileBrowserCopy } from '../lib/file-browser-copy'

  const props = withDefaults(
    defineProps<{
      selectedCount: number
      movableSelection: boolean
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<FileBrowserCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{
    clear: [event: MouseEvent]
    move: [event: MouseEvent]
  }>()

  const copy = computed<FileBrowserCopy>(() => ({ ...FILE_BROWSER_COPY, ...props.labels }))
</script>

<template>
  <div
    class="flex w-full flex-wrap items-center gap-(--spacing-xs) rounded-(--shape-control) bg-(--bg-surface-raised) px-(--spacing-sm) py-(--spacing-xs)"
  >
    <span class="text-label-sm text-(--text-default)">{{ copy.selectedCount(selectedCount) }}</span>
    <Button
      :label="copy.clearSelection"
      variant="ghost"
      size="small"
      @click="(event: MouseEvent) => emit('clear', event)"
    />
    <div class="ms-auto flex items-center gap-(--spacing-xs)">
      <Button
        :label="copy.move"
        icon="az az-arrow-right-left"
        variant="outline"
        size="small"
        :disabled="!movableSelection"
        @click="(event: MouseEvent) => emit('move', event)"
      />
    </div>
  </div>
</template>
```

## `parts/storage-title.vue`

```ts
<script setup lang="ts">
  defineProps<{ name: string }>()
</script>

<template>
  <div class="flex min-w-0 items-center gap-(--spacing-xs)">
    <i
      class="az az-database shrink-0 text-body-lg text-(--text-muted)"
      aria-hidden="true"
    />
    <h1 class="min-w-0 truncate text-heading-2xs text-(--text-default)">
      {{ name }}
    </h1>
  </div>
</template>
```

## `parts/transfer-card.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import UploadProgress from '@aziontech/ui/upload-progress'
  import { computed, ref } from 'vue'

  import { FILE_BROWSER_COPY, type FileBrowserCopy } from '../lib/file-browser-copy'
  import type { FileBrowserTransfer, FileBrowserTransferOperation } from '../view-file-browser.vue'

  const props = withDefaults(
    defineProps<{
      transferItems: FileBrowserTransfer[]
      transferOperation: FileBrowserTransferOperation
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<FileBrowserCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{
    cancel: [event: MouseEvent, id?: string]
    retry: [event: MouseEvent, id?: string]
    close: [event: MouseEvent]
    'open-folder': [event: MouseEvent, target: string]
  }>()

  const copy = computed<FileBrowserCopy>(() => ({ ...FILE_BROWSER_COPY, ...props.labels }))

  const transferExpanded = ref(true)
  const lastTarget = computed(
    () => props.transferItems.find((item) => item.status === 'success')?.target ?? ''
  )
</script>

<template>
  <UploadProgress
    v-model:open="transferExpanded"
    :items="transferItems"
    :operation="transferOperation"
    :cancelable="transferOperation === 'upload'"
    @cancel="(event, id) => emit('cancel', event, id)"
    @retry="(event, id) => emit('retry', event, id)"
    @close="(event) => emit('close', event)"
  >
    <template
      v-if="transferOperation === 'upload'"
      #actions
    >
      <Button
        v-if="transferItems.some((item) => item.status === 'success')"
        :label="copy.openFolder"
        variant="secondary"
        size="small"
        @click="(event: MouseEvent) => emit('open-folder', event, lastTarget)"
      />
    </template>
  </UploadProgress>
</template>
```

## `parts/upload-dialog.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DialogContent from '@aziontech/ui/dialog-content'
  import DialogDescription from '@aziontech/ui/dialog-description'
  import Dialog from '@aziontech/ui/dialog-root'
  import DialogTitle from '@aziontech/ui/dialog-title'
  import FileDropzone from '@aziontech/ui/file-dropzone'
  import FileTokenGroup, { type FileTokenGroupItem } from '@aziontech/ui/file-token-group'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import { useFilePicker } from '@aziontech/ui/use-file-picker'
  import { computed, ref, watch } from 'vue'

  import { FILE_BROWSER_COPY, type FileBrowserCopy } from '../lib/file-browser-copy'
  import { UPLOAD_LIMIT } from '../lib/file-rows'

  type PickedFile = FileTokenGroupItem & { file: File }

  const props = withDefaults(
    defineProps<{
      uploadMode: 'files' | 'folder'
      path: string
      rootName: string
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<FileBrowserCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{
    upload: [event: MouseEvent, files: File[]]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  const copy = computed<FileBrowserCopy>(() => ({ ...FILE_BROWSER_COPY, ...props.labels }))

  const picked = ref<PickedFile[]>([])
  const filePicker = useFilePicker({ multiple: true })
  const folderPicker = useFilePicker({ directory: true })

  const toPicked = (file: File): PickedFile => ({
    file,
    error: file.size > UPLOAD_LIMIT ? copy.value.fileTooLarge : undefined,
    warning: file.size === 0 ? copy.value.fileEmpty : undefined
  })
  const pickable = computed(() => picked.value.filter((item) => !item.error))
  const addPicked = (files: FileList | File[]) => {
    picked.value = [...picked.value, ...Array.from(files).map(toPicked)]
  }
  const pickFrom = async (picker: typeof filePicker) => addPicked(await picker.open())
  const removePicked = (index: number) => {
    picked.value = picked.value.filter((_, position) => position !== index)
  }

  watch(open, (now) => {
    if (now) picked.value = []
  })

  const startUpload = (event: MouseEvent) => {
    if (!pickable.value.length) return
    emit(
      'upload',
      event,
      pickable.value.map((item) => item.file)
    )
  }
</script>

<template>
  <Dialog
    v-model:open="open"
    size="medium"
  >
    <DialogContent>
      <PanelHeader class="w-full">
        <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
          <DialogTitle>{{
            uploadMode === 'folder' ? copy.uploadFolderTitle : copy.uploadFilesTitle
          }}</DialogTitle>
          <DialogDescription>{{
            uploadMode === 'folder'
              ? copy.uploadFolderDescription(path || rootName)
              : copy.uploadFilesDescription(path || rootName)
          }}</DialogDescription>
        </div>
      </PanelHeader>
      <PanelBody>
        <div class="flex flex-col gap-(--spacing-md)">
          <FileDropzone
            :directories="uploadMode === 'folder'"
            :title="uploadMode === 'folder' ? copy.dropFolder : undefined"
            :description="copy.uploadLimit"
            @drop="(_event, files) => addPicked(files)"
          >
            <Button
              key="button-1"
              v-if="uploadMode === 'folder'"
              :label="copy.browseFolder"
              variant="secondary"
              size="medium"
              icon="az az-folder-open"
              @click="pickFrom(folderPicker)"
            />
            <Button
              key="button-2"
              v-else
              :label="copy.browseFiles"
              variant="secondary"
              size="medium"
              @click="pickFrom(filePicker)"
            />
          </FileDropzone>
          <FileTokenGroup
            v-if="picked.length"
            :items="picked"
            :limit="5"
            :aria-label="copy.filesToUpload"
            @remove="(_event, { index }) => removePicked(index)"
          />
        </div>
      </PanelBody>
      <PanelFooter>
        <div class="flex w-full justify-end gap-(--spacing-xs)">
          <Button
            :label="copy.cancel"
            variant="outline"
            size="medium"
            @click="open = false"
          />
          <Button
            :label="copy.uploadCount(pickable.length)"
            variant="primary"
            size="medium"
            icon="az az-upload"
            :disabled="!pickable.length"
            @click="startUpload"
          />
        </div>
      </PanelFooter>
    </DialogContent>
  </Dialog>
</template>
```

## `parts/files-toolbar.vue`

```ts
<script setup lang="ts">
  import Breadcrumb from '@aziontech/ui/breadcrumb-root'
  import SplitButton, { type SplitButtonItem } from '@aziontech/ui/split-button'
  import { computed, ref } from 'vue'

  import { FILE_BROWSER_COPY, type FileBrowserCopy } from '../lib/file-browser-copy'
  import { addToFilesActionsOf } from '../lib/file-rows'
  import type { FileBrowserCrumb } from '../use-view-file-browser'
  import FolderSearchRow from './folder-search-row.vue'
  import SelectionBar from './selection-bar.vue'
  import StorageTitle from './storage-title.vue'

  export interface FilesToolbarProps {
    /** The storage name, the page heading. */
    rootName: string
    /** The crumbs of the folder path. */
    crumbs: FileBrowserCrumb[]
    /** The listing is loading: Refresh spins. */
    loading: boolean
    /** Download CSV is available. */
    exportable: boolean
    /** Files can be selected and moved. */
    movable: boolean
    /** How many rows are selected; zero hides the selection bar. */
    selectedCount: number
    /** The selection holds at least one file. */
    movableSelection: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<FileBrowserCopy>
  }

  const props = withDefaults(defineProps<FilesToolbarProps>(), {
    labels: () => ({})
  })

  const search = defineModel<string>('search', { default: '' })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    download: [event: MouseEvent]
    navigate: [event: MouseEvent, href: string]
    add: [event: MouseEvent]
    'add-item': [event: MouseEvent | KeyboardEvent, item: SplitButtonItem]
    clear: [event: MouseEvent]
    move: [event: MouseEvent]
  }>()

  const copy = computed<FileBrowserCopy>(() => ({ ...FILE_BROWSER_COPY, ...props.labels }))

  const selectionHostEl = ref<HTMLElement | null>(null)
  const addHostEl = ref<HTMLElement | null>(null)

  defineExpose({
    /** Focuses the first toolbar control after a move, or Add to files after an upload. */
    focusAfterTransfer: (moved: boolean) => {
      const host = moved ? selectionHostEl.value : addHostEl.value
      host?.querySelector<HTMLElement>(moved ? 'input, button' : 'button')?.focus()
    }
  })
</script>

<template>
  <div
    ref="selectionHostEl"
    class="@container/files-toolbar flex w-full flex-col gap-(--spacing-sm)"
  >
    <StorageTitle :name="rootName" />

    <FolderSearchRow
      v-model:search="search"
      :loading="loading"
      :exportable="exportable"
      :labels="labels"
      @refresh="(event) => emit('refresh', event)"
      @download="(event) => emit('download', event)"
    />

    <div class="flex w-full flex-wrap items-center justify-between gap-(--spacing-xs)">
      <div class="min-w-0 basis-full @md/files-toolbar:basis-0 @md/files-toolbar:grow">
        <Breadcrumb
          :aria-label="copy.folderPath"
          :items="crumbs"
          class="w-full"
          @navigate="(event, href) => emit('navigate', event, href)"
        />
      </div>
      <div
        ref="addHostEl"
        class="shrink-0"
      >
        <SplitButton
          :label="copy.addToFiles"
          icon="az az-plus"
          variant="primary"
          size="medium"
          :items="addToFilesActionsOf(copy)"
          @click="(event) => emit('add', event)"
          @item-click="(event, item) => emit('add-item', event, item)"
        />
      </div>
    </div>

    <SelectionBar
      v-if="movable && selectedCount"
      :selected-count="selectedCount"
      :movable-selection="movableSelection"
      :labels="labels"
      @clear="(event) => emit('clear', event)"
      @move="(event) => emit('move', event)"
    />
  </div>
</template>
```

## `parts/page-drop-zone.vue`

```ts
<script setup lang="ts">
  import FileDropzone from '@aziontech/ui/file-dropzone'
  import { toast } from '@aziontech/ui/toast'
  import { computed } from 'vue'

  import { FILE_BROWSER_COPY, type FileBrowserCopy } from '../lib/file-browser-copy'
  import { UPLOAD_LIMIT } from '../lib/file-rows'

  export interface PageDropZoneProps {
    /** The overlay title, naming the folder the files go to. */
    title: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<FileBrowserCopy>
  }

  const props = withDefaults(defineProps<PageDropZoneProps>(), {
    labels: () => ({})
  })

  const emit = defineEmits<{
    upload: [event: DragEvent, files: File[]]
  }>()

  const copy = computed<FileBrowserCopy>(() => ({ ...FILE_BROWSER_COPY, ...props.labels }))

  const onDrop = (event: DragEvent, files: File[]) => {
    const accepted = files.filter((file) => file.size <= UPLOAD_LIMIT)
    if (accepted.length) emit('upload', event, accepted)
    const refused = files.filter((file) => file.size > UPLOAD_LIMIT)
    if (refused.length) {
      toast.error(copy.value.tooLargeToast(refused[0].name), {
        description: copy.value.tooLargeToastDescription,
        position: 'top-end'
      })
    }
  }
</script>

<template>
  <FileDropzone
    variant="overlay"
    :title="title"
    :description="copy.uploadLimit"
    @drop="onDrop"
  />
</template>
```

## `use-view-file-browser.ts`

```ts
import { useLocale } from '@aziontech/ui/use-locale'
import {
  computed,
  type ComputedRef,
  type MaybeRefOrGetter,
  type Ref,
  ref,
  toValue,
  watchEffect,
  type WritableComputedRef
} from 'vue'

import type { FileBrowserCopy } from './lib/file-browser-copy'
import {
  destinationOptionsOf,
  type FileRow,
  folderPathsIn,
  listRows,
  sortRows
} from './lib/file-rows'
import { sampleFolders, sampleStorageName } from './sample'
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
  /** The storage name; left out, the sample name. */
  storageName: MaybeRefOrGetter<string | undefined>
  /** The entries of the open folder; left out, the sample folder at the path. */
  entries: MaybeRefOrGetter<FileBrowserEntry[] | undefined>
  /** Every folder path the Move dialog offers. */
  destinations: MaybeRefOrGetter<string[] | undefined>
  /** The listing is loading. */
  loading: MaybeRefOrGetter<boolean>
  /** Why the folder could not load. */
  error: MaybeRefOrGetter<string>
  /** The sort of the table. */
  sorting: MaybeRefOrGetter<FileBrowserSort[]>
  /** The open folder path. */
  path: Ref<string>
  /** The selected row keys; opening a folder clears them. */
  selectedKeys: Ref<string[]>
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
  /** The row the delete dialog asks about. */
  pending: ComputedRef<FileRow | null>
  /** Whether the delete dialog is open. */
  deleteOpen: WritableComputedRef<boolean>
  /** Opens the delete dialog on a row. */
  requestDelete: (item: FileRow) => void
  /** Drops the pending entry and sends the delete. */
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
  | 'pending'
  | 'deleteOpen'
  | 'requestDelete'
  | 'confirmDelete'
  | 'moving'
  | 'moveOpen'
  | 'openMove'
  | 'confirmMove'
>

const writable = (state: Ref<boolean>) =>
  computed({ get: () => state.value, set: (next: boolean) => (state.value = next) })

const entryDialogs = (
  options: UseViewFileBrowserOptions,
  removeEntry: (entry: FileBrowserEntry) => void
): EntryDialogs => {
  const pending = ref<FileRow | null>(null)
  const deleteOpen = ref(false)
  const requestDelete = (item: FileRow) => {
    pending.value = item
    deleteOpen.value = true
  }
  const confirmDelete = (event: Event) => {
    const entry = pending.value?.entry
    if (!entry) return
    removeEntry(entry)
    deleteOpen.value = false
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
    pending: computed(() => pending.value),
    deleteOpen: writable(deleteOpen),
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
  const { formatFileSize } = useLocale()

  const rootName = computed(() => toValue(options.storageName) ?? sampleStorageName)
  const folderPath = computed(() => path.value.match(/[^/]+\//g) ?? [])

  const source = computed<FileBrowserEntry[]>(
    () =>
      toValue(options.entries) ??
      (toValue(options.loading) || toValue(options.error) ? [] : (sampleFolders[path.value] ?? []))
  )
  const items = ref<FileBrowserEntry[]>([])
  watchEffect(() => {
    items.value = [...source.value]
  })

  const rows = computed<FileRow[]>(() =>
    listRows(items.value, folderPath.value.length > 0, formatFileSize)
  )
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

  const removeEntry = (entry: FileBrowserEntry) => {
    items.value = items.value.filter((item) => item !== entry)
  }
  const dialogs = entryDialogs(options, removeEntry)

  const destinationOptions = computed(() => {
    const entries = toValue(options.entries)
    return destinationOptionsOf(
      toValue(options.destinations) ??
        (entries ? folderPathsIn(entries, path.value) : Object.keys(sampleFolders).filter(Boolean)),
      toValue(options.copy)
    )
  })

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
```
