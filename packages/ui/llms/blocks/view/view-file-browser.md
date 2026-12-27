# ViewFileBrowser (`view/view-file-browser`)

> The files and folders of a storage resource: a folder path, one filter, a table, and Add to files for uploads and new folders. Its Buckets part is the list a bucket opens from. Use it for object storage. For records with their own fields and settings, use `view/view-table`.

- Surface: app
- Source: `blocks/view/view-file-browser/view-file-browser.vue` in `@aziontech/ui`
- MCP: `get_block("view/view-file-browser")`
- Components: [Alert](../../components/alert.md), [Breadcrumb](../../components/breadcrumb.md), [Button](../../components/button.md), [Card](../../components/card.md), [CollectionControls](../../components/collection-controls.md), [Combobox](../../components/combobox.md), [ConfirmDialog](../../components/confirm-dialog.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DrawerContent`, `DrawerDescription`, [Drawer](../../components/drawer.md), `DrawerTitle`, `DropdownMenuGroup`, `DropdownMenuItem`, [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), [FileDropzone](../../components/file-dropzone.md), [FileSize](../../components/file-size.md), [FileTokenGroup](../../components/file-token-group.md), [Input](../../components/input.md), [Kbd](../../components/kbd.md), [ListState](../../components/list-state.md), [PageHeader](../../components/page-header.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [SelectionBar](../../components/selection-bar.md), [SplitButton](../../components/split-button.md), `TableCellActions`, `TableCellLink`, `TableCellTime`, [Toast](../../components/toast.md), [UploadProgress](../../components/upload-progress.md), `use-collection`, `use-file-picker`, `use-leave-guard`, `use-locale`, `use-shortcuts`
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

- A. Surface — `Card`, `DataTable`, `DataTablePagination` (required)
- B. Filter — `CollectionControls` (required)
- C. Toolbar actions — `CollectionControls` (optional)
- D. Columns and view settings — `CollectionControls` `preferences-type="menus"` (optional)
- E. Path header — `Breadcrumb`, `SplitButton` (required)
- F. Cell recipes — `TableCellTime`, `FileSize` (optional)
- G. Row actions — `TableCellActions`, `DropdownMenuGroup`, `DropdownMenuItem` (required)
- H. Delete confirmation — `ConfirmDialog`, `Alert` (required)
- I. Empty folder — `EmptyState`, `SplitButton` (required)
- J. Upload — `Drawer`, `DrawerContent`, `DrawerTitle`, `DrawerDescription`, `PanelHeader`, `PanelBody`, `PanelFooter`, `FileDropzone`, `FileTokenGroup` (required)
- K. Transfer card — `UploadProgress`, `Button` (optional)
- L. Selection and Move — `DataTable`, `SelectionBar`, `DropdownMenuItem`, `Field`, `Combobox` (optional)
- M. Bucket list — `PageHeader`, `CollectionControls`, `Card`, `DataTable`, `TableCellLink`, `FileSize`, `TableCellTime`, `ConfirmDialog` (optional)

What each part takes: [view-file-browser/api.md](view-file-browser/api.md#building-blocks).

## Data

The block takes the open folder through props and emits every action; it fetches nothing. `FileBrowserEntry`, `FileBrowserTransfer` and `FileBrowserProps` are exported from `view-file-browser.vue`, and `sample.ts` holds the storage the preview and the variants browse. With `entries` left out the folder is empty, never a sample; the page owns `path` and passes the entries of each folder as it opens. `azion-storage.ts` maps an Azion Object Storage listing to entries. `lib/file-rows.ts` turns entries into table rows (glyph, size, sort, folders first) and checks a Move destination, `use-view-file-browser.ts` holds the listing and the dialog state, `composables/use-file-table-view.ts` holds the table preferences, `composables/use-file-filter.ts` the filter and `composables/use-add-to-files.ts` the Add to files dialogs, and `use-transfer-space.ts` measures the transfer card so the page keeps clear of it; the regions are private parts in `parts/`: the path header, the page drop zone, the search row with its columns menu and view settings, the selection bar, the name cell, the row menu, the empty folder, the upload, move and delete dialogs, the new folder drawer and the transfer card.

The Buckets part takes `buckets` (`StorageBucket` from `lib/buckets.ts`: `name`, `bytes`, `region`, `createdAt`), `loading`, `error`, `deleting`, `deleteError`, `bucketsHref` (default `/object-storage`) and `labels` (`lib/bucket-list-copy.ts`), and emits `create`, `refresh`, `retry`, `open (event, bucket)` and `delete (event, bucket)`. Left out, the page says there are no buckets yet. After a confirmed delete the parent removes the row and closes the dialog by ending `deleting` with no `deleteError`.

Prop / model: `storageName`, `v-model:path`, `entries`, `loading`, `error`, `destinations`, `movable`, `v-model:selected-keys`, `defaultMoveOpen`, `transfers`, `transferOperation`, `defaultSearch`, `creatingFolder`, `folderError`, `labels`.

Event: `open`, `download`, `delete`, `upload`, `create-folder`, `move`, `refresh`, `retry`, `cancel-transfer`, `retry-transfer`, `close-transfer`.

`api.listObjects` stands for the app's own authenticated client (it returns the response body, `AzionStorageObjectsResponse`). Then you may delete `sample.ts` with the variants: the page imports neither.

Every prop, event and type, with the go-live code: [view-file-browser/api.md](view-file-browser/api.md#data).

## Live on API v6

In full on the API page: [view-file-browser/api.md](view-file-browser/api.md#live-on-api-v6).

## Do

- Keep the path and Add to files in the header row, and the filter in the controls row under it, both above the card, as on every list.
- Sort folders before files, keep `..` first under any sort, and sort Size and Last modified on numbers, never on display strings.
- Show the path as a `Breadcrumb` and keep the `..` row while inside a folder.
- Use one Add to files `SplitButton` for every way of adding content.
- Put Delete last in the row menu, in its own group, and confirm it with `edit/edit-delete-dialog`.
- Give every icon-only control a `Tooltip` and an `aria-label` with the same words.
- Keep refused files in the upload drawer with their reason, and leave them out of the upload count.
- Run every transfer in the one floating `UploadProgress` card and let the person keep working.
- End every transfer with a toast whose action fits the files: Open folder or Try failed again.
- Raise toasts with `toast` only; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root, as `shell/shell-console` does), so this page body never renders a `Toaster`.

## Don't

- Don't add a `PageHeader` above the card; the path row is the header. Only the Buckets list page has one.
- Don't list buckets as folders of one file browser; a bucket has a region and a size the folder row cannot show.
- Don't split Upload file and New folder into two primary buttons.
- Don't give the `..` row a row menu, a size or an author.
- Don't let the table scroll the page sideways; on a phone the grid scrolls sideways inside its card, never the page.
- Don't replace the header and controls rows with a full-page empty state when a folder is empty; only the table area changes.
- Don't block the page with a modal progress dialog while files upload or move.
- Don't offer View deployments, Edit or Redeploy after a storage transfer; nothing is deployed.
- Don't drop a refused file silently, and don't send a file the drawer marked as refused.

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

## Accessibility

- The card sits in the layout's one `main` landmark; the storage name is the page's `h1`.
- Every icon-only button has an `aria-label`; file and folder glyphs carry `aria-hidden="true"`, so the name cell reads as the name alone.
- The `Breadcrumb` crumbs are links the keyboard reaches in order; the last crumb is the current folder.
- Folder and `..` names are buttons, so a keyboard user opens a folder or goes up with Tab and Enter; the row click is the pointer shortcut and the Open option in the row menu repeats it.
- Focus order follows reading order: path, Add to files, filter, Refresh, Download CSV, Columns, view settings, the rows.
- `/` focuses the filter from anywhere on the page, except while typing in a field.
- The rows are one tab stop: Arrow Up and Arrow Down move between rows, Home and End jump to the first and last, Enter opens the focused folder or file (or goes up from `..`), Space selects a file when moving is on, and Delete or Backspace opens the delete dialog for a file or folder. After a delete, focus lands on the next row.
- `TableCellTime` names the author and reads the absolute time to screen readers.
- The drop overlay is `aria-hidden`: dragging is a pointer path, and Add to files with Browse files is the keyboard path to the same upload.
- `UploadProgress` is a region named File transfers with a polite status that announces each file finishing and the outcome; percentages are not announced. The toast repeats the outcome for people who collapsed the card.
- In the upload drawer each refused file's reason is the `aria-describedby` of its Remove button, and removing a file moves focus to the next one.
- The Move drawer's `Field` wires the label, description and error to the `Combobox`; the error is read when focus returns to it.
- `⌘ Enter` (`Ctrl Enter` off Apple) submits the Move drawer from any field, the same as Move file; Move file carries `aria-keyshortcuts` and a `Kbd` keycap.

## States

- Default: the storage root (`path` is empty) with folders first, then files, with the header and controls rows.
- InsideAFolder: `path` is a build folder; the crumb gains the folder, a `..` row leads back up and files show glyph, size, editor and age.
- Uploading: `transfers` holds a running upload in the floating card; Add to files opens the upload drawer and the page drop overlay adds more.
- Empty: `entries` is `[]` inside `assets/` of a build; the `..` row stays and the empty state offers Add to files.
- Error: `error` is set; the path and the controls row (filter, Download CSV and the column settings disabled, Refresh live) stay, Add to files is disabled and a danger `Alert` with the message and Try again takes the table's place. Every view block's error state follows one rule: the filter or search stays in place, disabled; Download CSV and the preferences are disabled; Refresh stays live.
- MoveObject: `movable` with two files in `selectedKeys` and `defaultMoveOpen`; the Move drawer is open and Move emits `move`.
- Loading: `loading` with no `entries`; the path and the controls row stay, Refresh spins and the table shows its loading rows.
- New folder (any variant): New folder in Add to files opens the drawer; `creatingFolder` spins Create folder, `folderError` keeps it open with the reason under the name, and a clean end closes it.
- Buckets: the bucket list part with its `buckets`; a name opens the bucket's files at `bucketsHref` plus the name.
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
- `InsideAFolder` — Use to open the page on a folder: pass its `path` and its entries. A .. row leads back up.
- `Uploading` — Use while files upload: pass them in `transfers`, and a floating card shows the progress of each one.
- `Loading` — Use while the first listing loads: pass `loading` with no entries.
- `Empty` — Use when the open folder holds nothing: pass `[]`. The empty state offers Add to files.
- `NoMatch` — Use to check a filter that hides every file: Clear filters brings them back.
- `Error` — Use when the folder could not load: pass the message in `error`, and answer `retry`.
- `MoveObject` — Use when people can move files: set `movable`, and the selection bar and each file's menu offer Move.
- `Buckets` — Use for the page above this one: the list of buckets, with Create bucket and Delete.

Each variant is the same screen in another state: `get_block("view/view-file-browser", { variant })`, or the file under `blocks/view/view-file-browser/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add view/view-file-browser`, or read every file on [view-file-browser/code.md](view-file-browser/code.md).

- `blocks/view/view-file-browser/view-file-browser.vue` (`Default`)
- `blocks/view/view-file-browser/sample.ts`
- `blocks/view/view-file-browser/azion-storage.ts`
- `blocks/view/view-file-browser/lib/file-rows.ts`
- `blocks/view/view-file-browser/lib/file-browser-copy.ts`
- `blocks/view/view-file-browser/parts/delete-entry-dialog.vue`
- `blocks/view/view-file-browser/parts/file-name-cell.vue`
- `blocks/view/view-file-browser/parts/file-row-actions.vue`
- `blocks/view/view-file-browser/parts/folder-empty.vue`
- `blocks/view/view-file-browser/parts/move-drawer.vue`
- `blocks/view/view-file-browser/parts/new-folder-drawer.vue`
- `blocks/view/view-file-browser/parts/transfer-card.vue`
- `blocks/view/view-file-browser/parts/upload-drawer.vue`
- `blocks/view/view-file-browser/parts/file-leave-dialog.vue`
- `blocks/view/view-file-browser/parts/page-drop-zone.vue`
- `blocks/view/view-file-browser/use-transfer-space.ts`
- `blocks/view/view-file-browser/use-view-file-browser.ts`
- `blocks/view/view-file-browser/lib/buckets.ts`
- `blocks/view/view-file-browser/lib/bucket-list-copy.ts`
- `blocks/view/view-file-browser/parts/bucket-list.vue`
- `blocks/view/view-file-browser/parts/bucket-table.vue`
- `blocks/view/view-file-browser/parts/path-header.vue`
- `blocks/view/view-file-browser/composables/use-add-to-files.ts`
- `blocks/view/view-file-browser/composables/use-file-filter.ts`
- `blocks/view/view-file-browser/composables/use-file-table-view.ts`
- `blocks/view/view-file-browser/parts/move-selection-bar.vue`
