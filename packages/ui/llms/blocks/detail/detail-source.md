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

A horizontal `Resizable` named "Source": the files pane (`basis` 288px, from 200px to 480px, collapsible, named "Files"), a handle named "Resize the files pane", and the file pane named "File". The files pane opens by default and closes below md, where picking a file closes it again.

### B. Files pane — `Tree`, `Input`, `ScrollArea` (required)

A heading with the source name (Changed files in Diff), a Go to file `Input` with a search glyph, and a selectable medium `Tree` with folders first, in a `ScrollArea` with `fade`: only the tree scrolls, and an edge fades while more files lie beyond it. The search keeps the files whose path holds the query and opens every folder on the way to them. A file's description reads Edited after a change in the editor, and its added and removed line counts in Diff. The tree draws its own loading, failed, empty and no-match states.

### C. File bar — `IconButton`, `Breadcrumb`, `CopyButton`, `Button`, `ToggleGroup` (required)

One row: a toggle for the files pane, the path as a `Breadcrumb` that starts with the source name (every ancestor links to its folder), the line count and size (the change summary in Diff, hidden below md), then the actions of the view. Read has Copy and an outlined Edit; Edit has Cancel and the primary Save changes, disabled with a reason until a file differs; Diff has a Unified and Split `ToggleGroup`. When some file differs from its `original`, Read leads its actions with a ghost View changes that opens Diff, and Diff always holds View files back to Read. With `readonly` (a deployed or archived version) Read has no Edit, and an `edit` view falls back to `read`.

### D. File body — `CodeBlock`, `CodeEditor`, `Table`, `TableCellLink`, `Skeleton`, `EmptyState` (required)

A folder opens as a list, like a storage bucket: a `Table` with Name, Lines (Changes in Diff) and Size, folders first, a `..` row up to the parent, and every name a `TableCellLink` `clickable` (default text, a muted glyph, underlined on hover; never the link colour) that opens the folder or the file. A crumb, a folder in the tree or a folder in the list opens it; only a file opens the code. Read shows the file in a borderless `CodeBlock` with line numbers that fills the pane. Edit opens it in a borderless `CodeEditor` with `fill`, loaded on demand. Diff shows the `CodeBlock` with the earlier version as `original`, in the layout the toggle picks. While loading, `Skeleton` lines take the body; with no file to open, an `EmptyState`.

## Data

The block takes its files through props and emits Save changes; it fetches nothing. `DetailSourceFile`, `DetailSourceChange`, `DetailSourceProps` and the view types are exported from `detail-source.vue`, and `sample.ts` holds the sample files and changes the block renders when `files` is left out. A file's `original` decides its place in Diff: left out (or equal to `code`) it is unchanged and hidden, empty it is added, any other text it is modified.

| Prop / model           | Type                   | What it does                                                                      |
| ---------------------- | ---------------------- | --------------------------------------------------------------------------------- |
| `files`                | `DetailSourceFile[]`   | Every file by path (`src/index.js`), with its code and, for Diff, its `original`. |
| `name`                 | `string`               | The source root, first in the path and heading the files pane.                    |
| `loading`              | `boolean`              | The files are loading: the tree and the body draw their loading state.            |
| `error`                | `string`               | Why the files failed to load; the tree shows it with Retry.                       |
| `saving`               | `boolean`              | Save changes is running: the button loads, Cancel and the editor lock.            |
| `readonly`             | `boolean`              | The source cannot change: no Edit, the files read and compare only.               |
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

- `Read` — primary (the code below)
- `Edit` — The open file in a `CodeEditor` that fills the pane, with Cancel and Save changes in its bar; Save changes stays disabled until a file differs, and every edited file reads Edited in the tree.
- `Diff` — Only the changed files in the tree, each with its added and removed line counts, and the open file as a diff against the earlier version in the `CodeBlock`, with a Unified and Split `ToggleGroup` in the bar.
- `Readonly` — A version that cannot change: `readonly` drops Edit from the bar, so the files only read, and View changes opens the diff against the earlier version.

Each variant is the same screen in another state: `get_block("detail/detail-source", { variant })`, or the file under `blocks/detail/detail-source/variants/`.

## Code (`Read`)

```vue
<script setup lang="ts">
  import CodeBlock from '@aziontech/ui/code-block'
  import CodeEditor from '@aziontech/ui/code-editor'
  import EmptyState from '@aziontech/ui/empty-state'
  import IconButton from '@aziontech/ui/icon-button'
  import ResizableHandle from '@aziontech/ui/resizable-handle'
  import ResizablePane from '@aziontech/ui/resizable-pane'
  import ResizableRoot from '@aziontech/ui/resizable-root'
  import Skeleton from '@aziontech/ui/skeleton'
  import type { TreeItem } from '@aziontech/ui/tree'
  import { computed, ref, watch } from 'vue'

  import { useFilesPane } from './composables/use-files-pane'
  import { useSourceFolder } from './composables/use-source-folder'
  import {
    ancestorsOf,
    buildTree,
    countOf,
    diffStats,
    fileName,
    languageOf,
    lineCount,
    loadMonaco,
    parentOf,
    sizeOf,
    statsLabel,
    statusOf
  } from './lib/source-files'
  import SourceFileBar from './parts/source-file-bar.vue'
  import SourceFilesPane from './parts/source-files-pane.vue'
  import SourceFolderList, { type SourceFolderEntry } from './parts/source-folder-list.vue'
  import { sampleSourceFiles, sampleSourceName } from './sample'

  /** One file of the source. */
  export interface DetailSourceFile {
    /** Path from the root, folders split by a slash (src/index.js). */
    path: string
    /** Contents of the file in this version. */
    code: string
    /** Contents in the version compared against: empty for a file this version adds; left out for a file the diff does not touch. */
    original?: string
  }

  /** A file the person changed in the editor, as Save changes sends it. */
  export interface DetailSourceChange {
    /** Path of the changed file. */
    path: string
    /** Its new contents. */
    code: string
  }

  /** How the open file reads: read-only, editable, or as a diff against the earlier version. */
  export type DetailSourceView = 'read' | 'edit' | 'diff'

  /** Layout of the diff: one column or side by side. */
  export type DetailSourceDiffView = 'unified' | 'split'

  export interface DetailSourceProps {
    /** The files; left out, the sample files render. */
    files?: DetailSourceFile[]
    /** Name of the source root, first in the path and heading the files pane. */
    name?: string
    /** The files are loading. */
    loading?: boolean
    /** Why the files failed to load. */
    error?: string
    /** Save changes is in flight. */
    saving?: boolean
    /** The source cannot be changed (a deployed or archived version): the files read and compare, with no Edit. */
    readonly?: boolean
  }

  const props = withDefaults(defineProps<DetailSourceProps>(), {
    files: undefined,
    name: '',
    loading: false,
    error: '',
    saving: false,
    readonly: false
  })

  const emit = defineEmits<{
    retry: [event: MouseEvent]
    save: [event: MouseEvent, changes: DetailSourceChange[]]
  }>()

  const view = defineModel<DetailSourceView>('view', { default: 'read' })
  const diffView = defineModel<DetailSourceDiffView>('diffView', { default: 'unified' })
  const selectedKey = defineModel<string>('selectedKey', { default: '' })

  const allFiles = computed(
    () => props.files ?? (props.loading || props.error ? [] : sampleSourceFiles)
  )
  const rootName = computed(() => props.name || (props.files ? 'Files' : sampleSourceName))
  const comparable = computed(() => allFiles.value.some((file) => statusOf(file) !== 'unchanged'))
  const listedFiles = computed(() =>
    view.value === 'diff'
      ? allFiles.value.filter((file) => statusOf(file) !== 'unchanged')
      : allFiles.value
  )

  const drafts = ref<Record<string, string>>({})
  const changes = computed<DetailSourceChange[]>(() =>
    allFiles.value.flatMap((file) => {
      const draft = drafts.value[file.path]
      return draft !== undefined && draft !== file.code ? [{ path: file.path, code: draft }] : []
    })
  )
  const edited = computed(() => new Set(changes.value.map((change) => change.path)))

  const describe = (file: DetailSourceFile) => {
    if (view.value === 'diff') return statsLabel(diffStats(file))
    return edited.value.has(file.path) ? 'Edited' : ''
  }
  const items = computed<TreeItem[]>(() => buildTree(listedFiles.value, describe))

  const file = computed(
    () =>
      listedFiles.value.find((entry) => entry.path === selectedKey.value) ?? listedFiles.value[0]
  )
  const folder = useSourceFolder(items, listedFiles, view)

  const openKeys = ref<string[]>([])
  const reveal = (paths: string[]) => {
    openKeys.value = [...new Set([...openKeys.value, ...paths])]
  }
  watch(
    () => file.value?.path,
    (path) => {
      if (path) reveal(ancestorsOf(path))
    },
    { immediate: true }
  )

  const openFile = (path: string) => {
    folder.closeFolder()
    selectedKey.value = path
  }
  const openFolder = (path: string) => {
    folder.openFolder(path)
    if (path) reveal([...ancestorsOf(path), path])
  }

  const activeKey = computed({
    get: () => (folder.shown.value ? (folder.folder.value ?? '') : (file.value?.path ?? '')),
    set: (key: string) => {
      if (listedFiles.value.some((entry) => entry.path === key)) openFile(key)
      else if (key) openFolder(key)
    }
  })

  const { open: filesOpen, compact, onFilePick } = useFilesPane()
  const filesOnly = computed(() => compact.value && filesOpen.value)

  const editorValue = computed({
    get: () => (file.value ? (drafts.value[file.value.path] ?? file.value.code) : ''),
    set: (code: string) => {
      if (file.value) drafts.value = { ...drafts.value, [file.value.path]: code }
    }
  })

  const location = computed(() =>
    folder.shown.value ? (folder.folder.value ?? '') : (file.value?.path ?? '')
  )
  const crumbs = computed(() => {
    const segments = location.value ? location.value.split('/') : []
    return [
      { label: rootName.value, href: '#/' },
      ...segments.map((label, index) => ({
        label,
        href: `#${segments.slice(0, index + 1).join('/')}`
      }))
    ]
  })
  const onNavigate = (event: MouseEvent, href: string) => {
    event.preventDefault()
    openFolder(href.replace(/^#\/?/, ''))
  }
  const onEntryOpen = (_event: MouseEvent, entry: SourceFolderEntry) =>
    entry.folder ? openFolder(entry.path) : openFile(entry.path)

  const meta = computed(() => {
    if (folder.shown.value) return folder.summary.value
    if (!file.value) return ''
    if (view.value === 'diff') {
      const stats = diffStats(file.value)
      const status = statusOf(file.value) === 'added' ? 'Added' : 'Modified'
      return `${status}: ${countOf(stats.added, 'addition')}, ${countOf(stats.removed, 'deletion')}`
    }
    const code = view.value === 'edit' ? editorValue.value : file.value.code
    return `${countOf(lineCount(code), 'line')}, ${sizeOf(code)}`
  })

  const tabs = computed(() =>
    file.value
      ? [
          {
            label: fileName(file.value.path),
            value: file.value.path,
            code: file.value.code,
            language: languageOf(file.value.path),
            ...(view.value === 'diff' ? { original: file.value.original ?? '' } : {})
          }
        ]
      : []
  )

  const cancel = () => {
    drafts.value = {}
    view.value = 'read'
  }
  const save = (event: MouseEvent) => emit('save', event, changes.value)

  watch(
    [() => props.readonly, view],
    ([locked, shown]) => {
      if (locked && shown === 'edit') cancel()
    },
    { immediate: true }
  )
</script>

<template>
  <div
    data-layout-fill
    class="flex h-dvh min-h-0 w-full flex-col"
  >
    <h1 class="sr-only">{{ rootName }} source</h1>
    <ResizableRoot
      class="min-h-0 w-full flex-1"
      aria-label="Source"
    >
      <ResizablePane
        v-model:open="filesOpen"
        :basis="compact ? undefined : 288"
        :min="200"
        :max="480"
        collapsible
        aria-label="Files"
      >
        <SourceFilesPane
          v-model:selected-key="activeKey"
          v-model:open-keys="openKeys"
          :items="items"
          :title="view === 'diff' ? 'Changed files' : rootName"
          :loading="loading"
          :error="error"
          @retry="(event: MouseEvent) => emit('retry', event)"
          @item-click="(_event, item) => onFilePick(Boolean(item.children))"
        >
          <template
            v-if="filesOnly"
            #actions
          >
            <IconButton
              icon="az az-x"
              variant="ghost"
              size="small"
              aria-label="Hide files"
              @click="filesOpen = false"
            />
          </template>
        </SourceFilesPane>
      </ResizablePane>
      <ResizableHandle
        v-if="!filesOnly"
        aria-label="Resize the files pane"
      />
      <ResizablePane
        v-if="!filesOnly"
        aria-label="File"
      >
        <div class="flex min-h-0 min-w-0 flex-1 flex-col">
          <SourceFileBar
            v-model:files-open="filesOpen"
            v-model:diff-view="diffView"
            :crumbs="crumbs"
            :meta="meta"
            :code="folder.shown.value ? '' : (file?.code ?? '')"
            :view="view"
            :changed="changes.length > 0"
            :saving="saving"
            :readonly="readonly"
            :comparable="comparable"
            @show-changes="view = 'diff'"
            @show-files="view = 'read'"
            @edit="view = 'edit'"
            @cancel="cancel"
            @save="save"
            @navigate="onNavigate"
          />
          <div
            v-if="loading"
            role="status"
            aria-label="Loading the file"
            class="flex flex-col gap-(--spacing-xs) p-(--spacing-md)"
          >
            <Skeleton
              v-for="width in ['40%', '72%', '64%', '30%', '80%', '56%']"
              :key="width"
              :width="width"
            />
          </div>
          <SourceFolderList
            v-else-if="folder.shown.value"
            :entries="folder.entries.value"
            :title="location || rootName"
            :detail-label="view === 'diff' ? 'Changes' : 'Lines'"
            :nested="location !== ''"
            @open="onEntryOpen"
            @go-up="openFolder(parentOf(location))"
          />
          <div
            v-else-if="!file"
            class="flex min-h-0 flex-1 items-center justify-center p-(--spacing-md)"
          >
            <EmptyState
              icon="az az-file"
              :title="view === 'diff' ? 'No changes' : 'No file open'"
              :description="
                view === 'diff' ? 'This version changes no files.' : 'Select a file to read it.'
              "
            />
          </div>
          <div
            v-else-if="view === 'edit'"
            class="flex min-h-0 flex-1 flex-col"
          >
            <CodeEditor
              :key="file.path"
              v-model="editorValue"
              :language="languageOf(file.path)"
              :path="file.path"
              :readonly="saving"
              :loader="loadMonaco"
              :bordered="false"
              :aria-label="`Edit ${file.path}`"
              pad-line-numbers
              fill
            />
          </div>
          <div
            v-else
            class="flex min-h-0 flex-1 flex-col overflow-hidden"
          >
            <CodeBlock
              :key="`${view}-${file.path}`"
              :tabs="tabs"
              :diff-view="diffView"
              :bordered="false"
              :copyable="false"
              show-line-numbers
              fill
              class="min-h-0 flex-1"
            />
          </div>
        </div>
      </ResizablePane>
    </ResizableRoot>
  </div>
</template>
```

## `sample.ts`

```ts
import type { DetailSourceFile } from './detail-source.vue'

const indexBefore = `import { route } from './router.js'

export default {
  async fetch(request, env) {
    const response = await route(request, env)
    response.headers.set('x-powered-by', 'acme-store')
    return response
  }
}
`

const indexAfter = `import { route } from './router.js'
import { withCache } from './lib/cache.js'

export default {
  async fetch(request, env) {
    const response = await withCache(request, () => route(request, env))
    response.headers.set('x-powered-by', 'acme-store')
    response.headers.set('x-version', env.VERSION)
    return response
  }
}
`

const routerCode = `const routes = {
  '/': () => fetch('https://origin.example.com/index.html'),
  '/api/products': () => fetch('https://api.example.com/products'),
  '/api/cart': (request) => fetch('https://api.example.com/cart', request)
}

export function route(request) {
  const { pathname } = new URL(request.url)
  const handler = routes[pathname]
  if (!handler) return new Response('Not found', { status: 404 })
  return handler(request)
}
`

const cacheCode = `const TTL_SECONDS = 300

export async function withCache(request, load) {
  if (request.method !== 'GET') return load()
  const cache = await caches.open('acme-store')
  const hit = await cache.match(request)
  if (hit) return hit
  const response = await load()
  if (response.ok) {
    const copy = new Response(response.body, response)
    copy.headers.set('cache-control', \`public, max-age=\${TTL_SECONDS}\`)
    await cache.put(request, copy.clone())
    return copy
  }
  return response
}
`

const configBefore = `export default {
  build: {
    entry: 'src/index.js',
    preset: 'javascript'
  },
  cache: [
    { name: 'static', browser: { maxAgeSeconds: 3600 }, edge: { maxAgeSeconds: 3600 } }
  ]
}
`

const configAfter = `export default {
  build: {
    entry: 'src/index.js',
    preset: 'javascript'
  },
  cache: [
    { name: 'static', browser: { maxAgeSeconds: 86400 }, edge: { maxAgeSeconds: 86400 } },
    { name: 'api', browser: { maxAgeSeconds: 0 }, edge: { maxAgeSeconds: 300 } }
  ]
}
`

const packageCode = `{
  "name": "acme-store",
  "version": "1.4.0",
  "private": true,
  "type": "module",
  "scripts": {
    "build": "azion build",
    "dev": "azion dev"
  },
  "devDependencies": {
    "azion": "^2.0.0"
  }
}
`

const stylesCode = `:root {
  color-scheme: light dark;
  font-family: system-ui, sans-serif;
}

body {
  margin: 0;
  line-height: 1.5;
}

.product-card {
  display: grid;
  gap: 0.75rem;
  padding: 1rem;
  border-radius: 0.5rem;
}
`

const readmeCode = `# acme-store

The storefront of Acme, served from Azion.

## Develop

Run \`npm run dev\` and open http://localhost:3333.

## Deploy

Push to main; the version builds and deploys on its own.
`

const handler = (name: string, url: string) => `export async function ${name}(request) {
  const response = await fetch('${url}', request)
  if (!response.ok) throw new Error('${name} failed: ' + response.status)
  return response
}
`

const testCode = (subject: string) => `import { describe, expect, it } from 'vitest'

import { ${subject} } from '../src/${subject === 'route' ? 'router' : 'lib/cache'}.js'

describe('${subject}', () => {
  it('is a function', () => {
    expect(typeof ${subject}).toBe('function')
  })
})
`

const projectFiles: DetailSourceFile[] = [
  {
    path: '.github/workflows/deploy.yml',
    code: `name: Deploy
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci
      - run: npx azion deploy
`
  },
  {
    path: 'public/index.html',
    code: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Acme store</title>
    <link rel="stylesheet" href="/styles.css" />
  </head>
  <body>
    <main id="app"></main>
  </body>
</html>
`
  },
  {
    path: 'public/favicon.svg',
    code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><circle cx="8" cy="8" r="7" /></svg>
`
  },
  { path: 'public/robots.txt', code: 'User-agent: *\nAllow: /\n' },
  {
    path: 'scripts/seed.js',
    code: `const products = [
  { id: 'p-100', name: 'Desk lamp', price: 49 },
  { id: 'p-101', name: 'Notebook', price: 12 }
]

console.log(JSON.stringify(products, null, 2))
`
  },
  {
    path: 'src/config.js',
    code: `export const config = {
  origin: 'https://origin.example.com',
  api: 'https://api.example.com',
  cacheTtl: 300
}
`
  },
  {
    path: 'src/errors.js',
    code: `export const notFound = () => new Response('Not found', { status: 404 })

export const failed = (error) =>
  new Response(error.message, { status: 502, headers: { 'content-type': 'text/plain' } })
`
  },
  {
    path: 'src/headers.js',
    code: `export const securityHeaders = {
  'strict-transport-security': 'max-age=31536000',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin'
}
`
  },
  {
    path: 'src/logger.js',
    code: `export const log = (request, response) =>
  console.log(request.method, new URL(request.url).pathname, response.status)
`
  },
  {
    path: 'src/analytics.js',
    code: `export const track = (event, data) =>
  fetch('https://api.example.com/events', { method: 'POST', body: JSON.stringify({ event, data }) })
`
  },
  {
    path: 'src/i18n.js',
    code: `export const locales = ['en-US', 'es', 'pt-BR']

export const localeOf = (request) =>
  locales.find((locale) => request.headers.get('accept-language')?.startsWith(locale)) ?? 'en-US'
`
  },
  {
    path: 'src/images.js',
    code: `export const resize = (url, width) => \`\${url}?ims=\${width}x\`
`
  },
  {
    path: 'src/redirects.js',
    code: `export const redirects = {
  '/shop': '/products',
  '/basket': '/cart'
}
`
  },
  {
    path: 'src/sitemap.js',
    code: `export const sitemap = (paths) =>
  paths.map((path) => \`<url><loc>https://example.com\${path}</loc></url>\`).join('')
`
  },
  {
    path: 'src/types.ts',
    code: `export interface Product {
  id: string
  name: string
  price: number
}
`
  },
  {
    path: 'src/handlers/products.js',
    code: handler('products', 'https://api.example.com/products')
  },
  { path: 'src/handlers/cart.js', code: handler('cart', 'https://api.example.com/cart') },
  {
    path: 'src/handlers/checkout.js',
    code: handler('checkout', 'https://api.example.com/checkout')
  },
  {
    path: 'src/middleware/auth.js',
    code: `export const requireSession = (request) => {
  const session = request.headers.get('cookie')?.includes('session=')
  return session ? null : new Response('Sign in to continue', { status: 401 })
}
`
  },
  {
    path: 'src/middleware/cors.js',
    code: `export const cors = (response) => {
  response.headers.set('access-control-allow-origin', 'https://example.com')
  return response
}
`
  },
  {
    path: 'src/lib/kv.js',
    code: `const store = new Map()

export const get = (key) => store.get(key)
export const set = (key, value) => store.set(key, value)
`
  },
  { path: 'tests/router.test.js', code: testCode('route') },
  { path: 'tests/cache.test.js', code: testCode('withCache') },
  { path: '.editorconfig', code: 'root = true\n\n[*]\nindent_style = space\nindent_size = 2\n' },
  { path: '.gitignore', code: 'node_modules\n.edge\ndist\n' },
  { path: '.nvmrc', code: '24\n' },
  {
    path: 'CHANGELOG.md',
    code: `# Changelog

## 1.4.0

- Cache product pages at the edge.
- Send the version in a response header.
`
  },
  { path: 'LICENSE', code: 'MIT License\n\nCopyright (c) 2026 Acme Inc.\n' },
  {
    path: 'tsconfig.json',
    code: `{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "checkJs": true,
    "noEmit": true
  },
  "include": ["src", "tests"]
}
`
  },
  {
    path: 'vitest.config.js',
    code: `import { defineConfig } from 'vitest/config'

export default defineConfig({ test: { include: ['tests/**/*.test.js'] } })
`
  }
]

export const sampleSourceName = 'acme-store'

export const sampleSourceFiles: DetailSourceFile[] = [
  { path: 'src/index.js', code: indexAfter },
  { path: 'src/router.js', code: routerCode },
  { path: 'src/lib/cache.js', code: cacheCode },
  { path: 'public/styles.css', code: stylesCode },
  { path: 'azion.config.js', code: configAfter },
  { path: 'package.json', code: packageCode },
  { path: 'README.md', code: readmeCode },
  ...projectFiles
]

export const sampleSourceChanges: DetailSourceFile[] = [
  { path: 'src/index.js', code: indexAfter, original: indexBefore },
  { path: 'src/router.js', code: routerCode, original: routerCode },
  { path: 'src/lib/cache.js', code: cacheCode, original: '' },
  { path: 'public/styles.css', code: stylesCode },
  { path: 'azion.config.js', code: configAfter, original: configBefore },
  { path: 'package.json', code: packageCode },
  { path: 'README.md', code: readmeCode },
  ...projectFiles
]

export const sampleSelectedKey = 'src/index.js'
```

## `lib/source-files.ts`

```ts
import type { CodeEditorMonacoModule } from '@aziontech/ui/code-editor'
import type { TreeItem } from '@aziontech/ui/tree'

import type { DetailSourceFile } from '../detail-source.vue'

export type SourceFileStatus = 'unchanged' | 'added' | 'modified'

export interface SourceDiffStats {
  added: number
  removed: number
}

const LANGUAGES: Record<string, string> = {
  js: 'javascript',
  mjs: 'javascript',
  ts: 'typescript',
  json: 'json',
  css: 'css',
  html: 'html',
  md: 'markdown',
  yaml: 'yaml',
  yml: 'yaml'
}

const GLYPHS: Record<string, string> = {
  js: 'az az-code',
  mjs: 'az az-code',
  ts: 'az az-code',
  json: 'az az-code',
  html: 'az az-code',
  css: 'az az-palette',
  svg: 'az az-image',
  png: 'az az-image',
  webp: 'az az-image'
}

const extension = (path: string) => path.split('.').pop()?.toLowerCase() ?? ''

export const languageOf = (path: string) => LANGUAGES[extension(path)] ?? 'plaintext'

export const fileName = (path: string) => path.split('/').pop() ?? path

export const statusOf = (file: DetailSourceFile): SourceFileStatus => {
  if (file.original === undefined) return 'unchanged'
  if (file.original === '') return 'added'
  return file.original === file.code ? 'unchanged' : 'modified'
}

export const lineCount = (code: string) => (code === '' ? 0 : code.split('\n').length)

export const sizeOf = (code: string) => {
  const bytes = new TextEncoder().encode(code).length
  return bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`
}

export const diffStats = (file: DetailSourceFile): SourceDiffStats => {
  const before = file.original ? file.original.split('\n') : []
  const after = file.code ? file.code.split('\n') : []
  const table = Array.from({ length: before.length + 1 }, () =>
    new Array<number>(after.length + 1).fill(0)
  )
  for (let i = before.length - 1; i >= 0; i -= 1) {
    for (let j = after.length - 1; j >= 0; j -= 1) {
      table[i]![j] =
        before[i] === after[j]
          ? table[i + 1]![j + 1]! + 1
          : Math.max(table[i + 1]![j]!, table[i]![j + 1]!)
    }
  }
  const kept = table[0]![0]!
  return { added: after.length - kept, removed: before.length - kept }
}

export const statsLabel = ({ added, removed }: SourceDiffStats) => `+${added} −${removed}`

export const ancestorsOf = (path: string) => {
  const segments = path.split('/').slice(0, -1)
  return segments.map((_, index) => segments.slice(0, index + 1).join('/'))
}

export const countOf = (total: number, noun: string) => `${total} ${noun}${total === 1 ? '' : 's'}`

export const childrenOf = (items: TreeItem[], path: string): TreeItem[] | undefined => {
  if (!path) return items
  const folder = items.find(
    (item) => item.children && (item.id === path || path.startsWith(`${item.id}/`))
  )
  if (!folder?.children) return undefined
  return folder.id === path ? folder.children : childrenOf(folder.children, path)
}

export const parentOf = (path: string) => path.split('/').slice(0, -1).join('/')

const byFolderThenName = (a: TreeItem, b: TreeItem) => {
  const aFolder = a.children ? 0 : 1
  const bFolder = b.children ? 0 : 1
  return aFolder - bFolder || a.label.localeCompare(b.label)
}

export const buildTree = (
  files: DetailSourceFile[],
  describe: (file: DetailSourceFile) => string = () => ''
): TreeItem[] => {
  const root: TreeItem[] = []
  const folders = new Map<string, TreeItem>()
  for (const file of files) {
    const segments = file.path.split('/')
    let level = root
    segments.slice(0, -1).forEach((segment, index) => {
      const id = segments.slice(0, index + 1).join('/')
      let folder = folders.get(id)
      if (!folder) {
        folder = { id, label: segment, icon: 'az az-folder', children: [] }
        folders.set(id, folder)
        level.push(folder)
      }
      level = folder.children!
    })
    level.push({
      id: file.path,
      label: fileName(file.path),
      icon: GLYPHS[extension(file.path)] ?? 'az az-file',
      description: describe(file)
    })
  }
  const sort = (items: TreeItem[]): TreeItem[] =>
    items
      .map((item) => (item.children ? { ...item, children: sort(item.children) } : item))
      .sort(byFolderThenName)
  return sort(root)
}

const WORKERS = {
  json: () => import('monaco-editor/languages/features/json/json.worker?worker'),
  css: () => import('monaco-editor/languages/features/css/css.worker?worker'),
  html: () => import('monaco-editor/languages/features/html/html.worker?worker'),
  typescript: () => import('monaco-editor/languages/features/typescript/ts.worker?worker'),
  editor: () => import('monaco-editor/editor/editor.worker?worker')
}

const WORKER_OF_LABEL: Record<string, keyof typeof WORKERS> = {
  json: 'json',
  css: 'css',
  scss: 'css',
  less: 'css',
  html: 'html',
  handlebars: 'html',
  razor: 'html',
  typescript: 'typescript',
  javascript: 'typescript'
}

export const loadMonaco = async (): Promise<CodeEditorMonacoModule> => {
  const keys = Object.keys(WORKERS) as (keyof typeof WORKERS)[]
  const modules = await Promise.all(keys.map((key) => WORKERS[key]()))
  const workers = Object.fromEntries(keys.map((key, index) => [key, modules[index]!.default]))
  globalThis.MonacoEnvironment = {
    getWorker: (_id, label) => new workers[WORKER_OF_LABEL[label] ?? 'editor']!()
  }
  return (await import('monaco-editor')) as unknown as CodeEditorMonacoModule
}
```

## `composables/use-files-pane.ts`

```ts
import {
  computed,
  onMounted,
  onScopeDispose,
  readonly,
  type Ref,
  ref,
  type WritableComputedRef
} from 'vue'

export interface UseFilesPaneReturn {
  open: WritableComputedRef<boolean>
  compact: Readonly<Ref<boolean>>
  onFilePick: (folder: boolean) => void
}

export function useFilesPane(query = '(max-width: 767px)'): UseFilesPaneReturn {
  const shown = ref(true)
  const open = computed({ get: () => shown.value, set: (value: boolean) => (shown.value = value) })
  const compact = ref(false)
  let media: MediaQueryList | null = null
  const sync = () => {
    compact.value = Boolean(media?.matches)
    shown.value = !compact.value
  }
  onMounted(() => {
    media = globalThis.matchMedia?.(query) ?? null
    sync()
    media?.addEventListener('change', sync)
  })
  onScopeDispose(() => media?.removeEventListener('change', sync))
  const onFilePick = (folder: boolean) => {
    if (compact.value && !folder) shown.value = false
  }
  return { open, compact: readonly(compact), onFilePick }
}
```

## `parts/source-file-bar.vue`

```ts
<script setup lang="ts">
  import Breadcrumb from '@aziontech/ui/breadcrumb-root'
  import Button from '@aziontech/ui/button'
  import CopyButton from '@aziontech/ui/copy-button'
  import IconButton from '@aziontech/ui/icon-button'
  import ToggleGroup from '@aziontech/ui/toggle-group'

  import type { DetailSourceDiffView, DetailSourceView } from '../detail-source.vue'

  export interface SourceFileBarProps {
    /** The path of the open file or folder, from the source name; each ancestor links to its folder. */
    crumbs: { label: string; href: string }[]
    /** Line count and size, or the change summary in Diff. */
    meta?: string
    /** Contents Copy puts on the clipboard; empty hides the file actions. */
    code?: string
    /** How the open file reads. */
    view: DetailSourceView
    /** Some file differs from its saved contents. */
    changed?: boolean
    /** Save changes is in flight. */
    saving?: boolean
    /** The source cannot be changed: Read has no Edit. */
    readonly?: boolean
    /** Some file differs from the version it is compared against: Read offers View changes. */
    comparable?: boolean
  }

  withDefaults(defineProps<SourceFileBarProps>(), {
    meta: '',
    code: '',
    changed: false,
    saving: false,
    readonly: false,
    comparable: false
  })

  const emit = defineEmits<{
    edit: [event: MouseEvent]
    cancel: [event: MouseEvent]
    save: [event: MouseEvent]
    'show-changes': [event: MouseEvent]
    'show-files': [event: MouseEvent]
    navigate: [event: MouseEvent, href: string]
  }>()

  const filesOpen = defineModel<boolean>('filesOpen', { default: true })
  const diffView = defineModel<DetailSourceDiffView>('diffView', { default: 'unified' })

  const diffOptions = [
    { label: 'Unified', value: 'unified' },
    { label: 'Split', value: 'split' }
  ]
</script>

<template>
  <div
    class="flex min-h-12 flex-wrap items-center gap-(--spacing-xs) border-b border-(--border-default) px-(--spacing-sm) py-(--spacing-xs)"
  >
    <IconButton
      icon="az az-folder-open"
      variant="ghost"
      size="small"
      :aria-label="filesOpen ? 'Hide files' : 'Show files'"
      :aria-pressed="filesOpen"
      @click="filesOpen = !filesOpen"
    />
    <Breadcrumb
      :items="crumbs"
      class="min-w-0 flex-1"
      @navigate="(event: MouseEvent, href: string) => emit('navigate', event, href)"
    />
    <span
      v-if="meta"
      class="text-body-sm text-(--text-muted) max-md:hidden"
      >{{ meta }}</span
    >
    <Button
      v-if="comparable && view === 'read'"
      label="View changes"
      icon="az az-git-compare"
      variant="ghost"
      size="small"
      @click="(event: MouseEvent) => emit('show-changes', event)"
    />
    <Button
      key="button-2"
      v-if="view === 'diff'"
      label="View files"
      icon="az az-file"
      variant="ghost"
      size="small"
      @click="(event: MouseEvent) => emit('show-files', event)"
    />
    <template v-if="code && view === 'read'">
      <CopyButton
        :value="code"
        aria-label="Copy file contents"
        variant="ghost"
        size="small"
      />
      <Button
        v-if="!readonly"
        label="Edit"
        icon="az az-pencil"
        variant="outline"
        size="small"
        @click="(event: MouseEvent) => emit('edit', event)"
      />
    </template>
    <template v-else-if="view === 'edit'">
      <Button
        label="Cancel"
        variant="ghost"
        size="small"
        :disabled="saving"
        @click="(event: MouseEvent) => emit('cancel', event)"
      />
      <Button
        label="Save changes"
        variant="primary"
        size="small"
        :loading="saving"
        loading-label="Saving changes…"
        :disabled="!changed"
        disabled-reason="No changes to save"
        @click="(event: MouseEvent) => emit('save', event)"
      />
    </template>
    <ToggleGroup
      v-else-if="code && view === 'diff'"
      v-model="diffView"
      :options="diffOptions"
      size="small"
      aria-label="Diff layout"
    />
  </div>
</template>
```

## `parts/source-files-pane.vue`

```ts
<script setup lang="ts">
  import Input from '@aziontech/ui/input'
  import ScrollArea from '@aziontech/ui/scroll-area'
  import Tree, { type TreeItem } from '@aziontech/ui/tree'
  import { computed, ref } from 'vue'

  export interface SourceFilesPaneProps {
    /** The file tree, folders first. */
    items: TreeItem[]
    /** Heading of the pane. */
    title: string
    /** The tree is loading. */
    loading?: boolean
    /** Why the tree failed to load. */
    error?: string
  }

  const props = withDefaults(defineProps<SourceFilesPaneProps>(), {
    loading: false,
    error: ''
  })

  const emit = defineEmits<{
    retry: [event: MouseEvent]
    'item-click': [event: MouseEvent | KeyboardEvent, item: TreeItem]
  }>()

  defineSlots<{
    /** Controls at the end of the heading row. */
    actions(): unknown
  }>()

  const selectedKey = defineModel<string>('selectedKey', { default: '' })
  const openKeys = defineModel<string[]>('openKeys', { default: () => [] })

  const search = ref('')
  const query = computed(() => search.value.trim().toLowerCase())

  const filter = (items: TreeItem[]): TreeItem[] =>
    items.flatMap((item) => {
      if (item.children) {
        const children = filter(item.children)
        return children.length ? [{ ...item, children }] : []
      }
      return item.id.toLowerCase().includes(query.value) ? [item] : []
    })

  const folderIds = (items: TreeItem[]): string[] =>
    items.flatMap((item) => (item.children ? [item.id, ...folderIds(item.children)] : []))

  const noMatch = computed(() => (query.value ? `No files match "${search.value.trim()}".` : ''))
  const visibleItems = computed(() => (query.value ? filter(props.items) : props.items))
  const visibleOpenKeys = computed({
    get: () => (query.value ? folderIds(visibleItems.value) : openKeys.value),
    set: (keys: string[]) => {
      if (!query.value) openKeys.value = keys
    }
  })
</script>

<template>
  <div class="flex min-h-0 w-full flex-1 flex-col bg-(--bg-surface)">
    <div
      class="flex flex-col gap-(--spacing-sm) border-b border-(--border-default) p-(--spacing-sm)"
    >
      <div class="flex min-h-8 items-center justify-between gap-(--spacing-xs)">
        <h2 class="m-0 text-heading-2xs text-(--text-default)">{{ title }}</h2>
        <slot name="actions" />
      </div>
      <Input
        v-model="search"
        size="medium"
        class="w-full"
        placeholder="Go to file"
        aria-label="Go to file"
        autocomplete="off"
        :spellcheck="false"
      >
        <template #leading>
          <i
            class="az az-search"
            aria-hidden="true"
          />
        </template>
      </Input>
    </div>
    <ScrollArea
      fade
      tabindex="-1"
      class="min-h-0 flex-1"
    >
      <div class="p-(--spacing-xs)">
        <Tree
          v-model:selected-key="selectedKey"
          v-model:open-keys="visibleOpenKeys"
          :items="visibleItems"
          selectable
          size="medium"
          :loading="loading"
          :error="error"
          empty-title="No files"
          empty-description="This version has no source files."
          :no-match="noMatch"
          :aria-label="title"
          @retry="(event: MouseEvent) => emit('retry', event)"
          @item-click="(event, item) => emit('item-click', event, item)"
        />
      </div>
    </ScrollArea>
  </div>
</template>
```
