# DetailSource (`detail/detail-source`)

> The source files of a version or deployment, laid out like a code host: full width, a collapsible `ResizablePane` on the left holds the file `Tree` (medium rows, scrolling with faded edges) with a Go to file search, and the right pane holds the open file under a bar with the files toggle, the path as a `Breadcrumb` whose crumbs open their folder as a bucket-style list, the line count and size and the file's actions. The root carries `data-layout-fill`, so it takes the height under a console layout header and its panes scroll. The primary reads the file in a `CodeBlock` with line numbers, with Copy and an Edit button; Edit opens the file in a `CodeEditor` with Cancel and Save changes, drafts kept per file and marked Edited in the tree; Diff lists only the changed files with their added and removed line counts and reads the open one as a unified or split diff in the `CodeBlock`. When files carry an earlier version, View changes and View files switch between Read and Diff; `readonly` drops Edit for a version that cannot change. Built from `ResizableRoot`, `ResizablePane`, `ResizableHandle`, `Tree`, `Input`, `ScrollArea`, `Breadcrumb`, `IconButton`, `CopyButton`, `Button`, `ToggleGroup`, `Table`, `TableCellLink`, `CodeBlock`, `CodeEditor`, `Skeleton` and `EmptyState`.

- Surface: app
- Source: `blocks/detail/detail-source/detail-source.vue` in `@aziontech/ui`
- MCP: `get_block("detail/detail-source")`
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- Components: [Breadcrumb](../../components/breadcrumb.md), [Button](../../components/button.md), [CodeBlock](../../components/code-block.md), [CodeEditor](../../components/code-editor.md), [CopyButton](../../components/copy-button.md), [EmptyState](../../components/empty-state.md), [IconButton](../../components/icon-button.md), [Input](../../components/input.md), `ResizableHandle`, `ResizablePane`, `ResizableRoot`, [ScrollArea](../../components/scroll-area.md), [Skeleton](../../components/skeleton.md), [Table](../../components/table.md), `TableCellLink`, [ToggleGroup](../../components/toggle-group.md), [Tree](../../components/tree.md)
- Skills: `azion-ui-layout`, `azion-ui-navigation`, `azion-ui-states`

## Asked as

source files; source code viewer; file browser; file tree with code; code explorer; repository files; version source; deployment source; edit source file; code editor page; source diff; changed files; compare versions; unified diff; split diff; arquivos do código; visualizador de código; árvore de arquivos; editar arquivo; diff do código; arquivos alterados

The source files of a version or a deployment, laid out like a code host. The user is here to read a file, change one and save it, or see what this version changes against the one before it. The page is full width: the file tree on the left, in a pane they can resize or close, and the open file on the right, under a bar that names its path and holds its actions. It is a page body for `ConsoleLayout`: the root carries `data-layout-fill`, so the layout's `main` stops scrolling, the root fills it (`h-dvh` only sizes a standalone preview) and the tree and the file scroll on their own.

## When to use

- A version, a deployment or a function whose code the console keeps and shows as files.
- The Source tab of `detail/detail-version` grows past a list of files and needs to show their contents.
- Reviewing what a new version changes before it is deployed.

## When not to use

- Files in a storage bucket, with uploads, folders and metadata: use `view/view-file-browser`.
- One function's code with its arguments and a test run: use the function's own edit page.
- One snippet of code on a settings page: use `CodeBlock` or `CodeEditor` on their own.

## Building blocks

### A. Workspace — `ResizableRoot`, `ResizablePane`, `ResizableHandle` (required)

A horizontal `Resizable` named "Source": the files pane (`basis` 288px, from 200px to 480px, collapsible, named "Files"), a handle named "Resize the files pane", and the file pane named "File". The files pane opens by default and closes below md, where picking a file closes it again; below md the panes take turns (the files toggle switches them), so the handle is not drawn there and its 44 px touch area never covers the files toggle.

### B. Files pane — `Tree`, `Input`, `ScrollArea` (required)

A heading with the source name (Changed files in Diff), a Go to file `Input` with a search glyph, and a selectable medium `Tree` with folders first, in a `ScrollArea` with `fade`: only the tree scrolls, and an edge fades while more files lie beyond it. The search keeps the files whose path holds the query and opens every folder on the way to them. A file's description reads Edited after a change in the editor, and its added and removed line counts in Diff. The tree draws its own loading, failed, empty and no-match states.

### C. File bar — `IconButton`, `Breadcrumb`, `CopyButton`, `Button`, `ToggleGroup` (required)

One row: a toggle for the files pane, the path as a `Breadcrumb` that starts with the source name (every ancestor links to its folder), the line count and size (the change summary in Diff, hidden below md), then the actions of the view. Read has Copy and an outlined Edit; Edit has Cancel and the primary Save changes, disabled with a reason until a file differs; Diff has a Unified and Split `ToggleGroup`. When some file differs from its `original`, Read leads its actions with a ghost View changes that opens Diff, and Diff always holds View files back to Read. With `readonly` (a deployed or archived version) Read has no Edit, and an `edit` view falls back to `read`.

### D. File body — `CodeBlock`, `CodeEditor`, `Table`, `TableCellLink`, `Skeleton`, `EmptyState` (required)

A folder opens as a list, like a storage bucket: a `Table` with Name, Lines (Changes in Diff) and Size, folders first, a `..` row up to the parent, and every name a `TableCellLink` `clickable` (default text, a muted glyph, underlined on hover; never the link colour) that opens the folder or the file. A crumb, a folder in the tree or a folder in the list opens it; only a file opens the code. Read shows the file in a borderless `CodeBlock` with line numbers that fills the pane. Edit opens it in a borderless `CodeEditor` with `fill`, loaded on demand. Diff shows the `CodeBlock` with the earlier version as `original`, in the layout the toggle picks. While loading, `Skeleton` lines take the body; with no file to open, an `EmptyState`.

## Data

The block takes its files through props and emits Save changes; it fetches nothing. `DetailSourceFile`, `DetailSourceChange`, `DetailSourceProps`, `DetailSourceLabels` and the view types are exported from `detail-source.vue`, and `sample.ts` holds the sample files and changes the block renders when `files` is left out. A file's `original` decides its place in Diff: left out (or equal to `code`) it is unchanged and hidden, empty it is added, any other text it is modified.

| Prop / model           | Type                   | What it does                                                                      |
| ---------------------- | ---------------------- | --------------------------------------------------------------------------------- |
| `files`                | `DetailSourceFile[]`   | Every file by path (`src/index.js`), with its code and, for Diff, its `original`. |
| `name`                 | `string`               | The source root, first in the path and heading the files pane.                    |
| `loading`              | `boolean`              | The files are loading: the tree and the body draw their loading state.            |
| `error`                | `string`               | Why the files failed to load; the tree shows it with Retry.                       |
| `saving`               | `boolean`              | Save changes is running: the button loads, Cancel and the editor lock.            |
| `readonly`             | `boolean`              | The source cannot change: no Edit, the files read and compare only.               |
| `labels`               | `DetailSourceLabels`   | Copy that replaces the English defaults, key by key.                              |
| `v-model:view`         | `DetailSourceView`     | `read`, `edit` or `diff`; Edit, Cancel, View changes and View files switch it.    |
| `v-model:diff-view`    | `DetailSourceDiffView` | `unified` or `split`.                                                             |
| `v-model:selected-key` | `string`               | The path of the open file; empty opens the first file the view lists.             |

| Event   | Payload                                              | When                                               |
| ------- | ---------------------------------------------------- | -------------------------------------------------- |
| `save`  | `(event: MouseEvent, changes: DetailSourceChange[])` | Save changes, with every file whose draft differs. |
| `retry` | `(event: MouseEvent)`                                | Retry in the tree's failed state.                  |

## Do

- Keep the path in the bar: the user always sees which file is open, starting from the source name.
- Keep every draft until Save or Cancel, so switching files never loses a change.
- In Diff, list only the files the version changes, with their line counts.
- Hand the app's Monaco to `CodeEditor` through `loader`, so the editor loads only when Edit opens.

## Don't

- Don't put the tree and the file in tabs or stack them on a wide screen; they sit side by side.
- Don't open the editor by default on a version that is deployed; read first, Edit on purpose. Pass `readonly` for a version that cannot change at all.
- Don't draw your own diff; `CodeBlock` takes the earlier version as `original`.
- Don't wrap the panes in a card or a border; the page is full width and the pane edges are the frame.

## Copy

- **Translate or reword through `labels`:** every string lives in `lib/source-copy.ts` (counts and summaries are functions); pass `labels` with any key (`{ saveChanges: 'Save files' }`) to replace it. The page hands the same `labels` to every part.
- **Files pane:** the source name as the heading, "Changed files" in Diff; search placeholder "Go to file"; empty "No files" with "This version has no source files."; no match `No files match "<query>".`.
- **Bar actions:** "View changes", "View files", "Edit", "Cancel", "Save changes", "Saving changes…" while `saving`; disabled reason "No changes to save"; toggle "Unified", "Split".
- **After Save changes:** the app confirms through `toast` with the object and the outcome, e.g. "2 files saved.", and reports a failure with what to do next, e.g. "The files were not saved. Retry."
- **Meta:** "<n> lines, <size>"; on a folder "<n> folders, <n> files"; in Diff "Modified: <n> additions, <n> deletions" or "Added: …", singular for one.
- **Tree marks:** "Edited" for a draft; "+<added> −<removed>" in Diff.
- **Folder list:** columns "Name", "Lines" ("Changes" in Diff), "Size"; a folder's size "<n> items"; the up row ".." with "Parent folder" under it.
- **No file:** "No file open" with "Select a file to read it."; in Diff "No changes" with "This version changes no files."
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no "please", no exclamation marks.

## Accessibility

- The body renders no `main`; a visually hidden `h1` names the page, and the files pane heading is an `h2`.
- The resize handle has an `aria-label` and works with arrow keys; the files toggle names what it does (Show files, Hide files) and carries `aria-pressed`.
- The tree is named after its heading and keeps the tree keyboard model (arrows, Home, End, typeahead).
- The Go to file field is named "Go to file"; the editor is named "Edit <path>"; the copy button "Copy file contents"; the toggle group "Diff layout".
- The loading body is a `status` named "Loading the file".
- The folder list is a native table named after the folder's path; its names are buttons that read as links (`TableCellLink` `clickable`), and the crumbs are links with the current one marked `aria-current`.

## States

- Read: the default render, the first file open in the `CodeBlock`, Copy and Edit in the bar.
- Edit: `view="edit"`, the file in the `CodeEditor`, Cancel and Save changes; `saving` locks the editor and loads the button.
- Diff: `view="diff"` with files that carry `original`, the changed files with their counts and the open file as a diff, Unified or Split.
- Readonly: `readonly` with files that carry `original`, Read with Copy and View changes and no Edit.
- Folder: a crumb or a folder clicked, the folder's entries in the list and its counts in the bar.
- Loading: `loading`, the tree and the body draw their loading wires.
- Error: `error` set, the tree shows the message with Retry and the body has no file.

## Related

- `detail/detail-version`: its Source tab is where this page opens from.
- `view/view-file-browser`: the storage page for files with uploads and metadata.
- `state/state-async-submit`: how Save changes locks while it runs.

## Variants

- `Read` — primary (the files below)
- `Edit` — The open file in a `CodeEditor` that fills the pane, with Cancel and Save changes in its bar; Save changes stays disabled until a file differs, and every edited file reads Edited in the tree.
- `Diff` — Only the changed files in the tree, each with its added and removed line counts, and the open file as a diff against the earlier version in the `CodeBlock`, with a Unified and Split `ToggleGroup` in the bar.
- `Readonly` — A version that cannot change: `readonly` drops Edit from the bar, so the files only read, and View changes opens the diff against the earlier version.

Each variant is the same screen in another state: `get_block("detail/detail-source", { variant })`, or the file under `blocks/detail/detail-source/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add detail/detail-source`.

- `blocks/detail/detail-source/detail-source.vue` (`Read`)
- `blocks/detail/detail-source/sample.ts`
- `blocks/detail/detail-source/lib/source-copy.ts`
- `blocks/detail/detail-source/lib/source-files.ts`
- `blocks/detail/detail-source/composables/use-files-pane.ts`
- `blocks/detail/detail-source/composables/use-source-folder.ts`
- `blocks/detail/detail-source/parts/source-file-bar.vue`
- `blocks/detail/detail-source/parts/source-files-pane.vue`
- `blocks/detail/detail-source/parts/source-folder-list.vue`
