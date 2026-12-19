# ViewFileBrowser API (`view/view-file-browser`)

> The sections of [ViewFileBrowser](../view-file-browser.md) this page holds in full: Data, Live on API v6.

## Data

The block takes the open folder through props and emits every action; it fetches nothing. `FileBrowserEntry`, `FileBrowserTransfer` and `FileBrowserProps` are exported from `view-file-browser.vue`, and `sample.ts` holds a sample storage the block browses when `entries` is left out (and never while `loading` or `error` is set). `azion-storage.ts` maps an Azion Object Storage listing to entries. `lib/file-rows.ts` turns entries into table rows (glyph, size, sort, folders first) and checks a Move destination, `use-view-file-browser.ts` holds the listing and the dialog state, `composables/use-file-table-view.ts` holds the table preferences, `composables/use-file-filter.ts` the filter and `composables/use-add-to-files.ts` the Add to files dialogs, and `use-transfer-space.ts` measures the transfer card so the page keeps clear of it; the regions are private parts in `parts/`: the path header, the page drop zone, the search row with its columns menu and view settings, the selection bar, the name cell, the row menu, the empty folder, the error card, the upload, move and delete dialogs, the new folder drawer and the transfer card.

The Buckets part takes `buckets` (`StorageBucket` from `lib/buckets.ts`: `name`, `bytes`, `region`, `createdAt`), `loading`, `error`, `deleting`, `deleteError`, `bucketsHref` (default `/object-storage`) and `labels` (`lib/bucket-list-copy.ts`), and emits `create`, `refresh`, `retry`, `open (event, bucket)` and `delete (event, bucket)`. Left out, `buckets` renders `sampleBuckets` and a confirmed delete removes the row; passed, the parent removes it and closes the dialog by ending `deleting` with no `deleteError`.

| Prop / model | Type | What it does |
| --- | --- | --- |
| `storageName` | `string` | The storage name: the page heading, the first crumb and the default destination in the drawers. |
| `v-model:path` | `string` | The open folder as a key prefix (`site/css/`, empty for the root). The block sets it; the page loads that folder. |
| `entries` | `FileBrowserEntry[]` | The open folder's folders (name ending in `/`) and files (`bytes`, `modifiedAt`, `editor`). Pass `[]` for an empty one. |
| `loading` | `boolean` | The listing is loading: the table shows its loading rows and Refresh spins. |
| `error` | `string` | Why the folder could not load, shown in the danger `Alert` with Retry that replaces the table. |
| `destinations` | `string[]` | Every folder path the Move drawer offers; left out, the folders among `entries`. |
| `movable` | `boolean` | Files can be selected and moved. |
| `v-model:selected-keys` | `string[]` | The selected file names. |
| `defaultMoveOpen` | `boolean` | Opens the Move drawer on mount for the selected files. |
| `transfers` | `FileBrowserTransfer[]` | The files in the transfer card (`UploadProgressItem` plus the `target` folder); empty hides it. |
| `transferOperation` | `'upload' \| 'move'` | What the transfer card is running. |
| `defaultSearch` | `string` | The free-text filter token the table opens with. |
| `creatingFolder` | `boolean` | The create-folder request is in flight: the New folder drawer locks and Create folder spins. |
| `folderError` | `string` | Why the folder was not created; shown under the name when the request ends, and the drawer stays open. |
| `labels` | `FileBrowserLabels` | Copy that replaces the English defaults of `lib/file-browser-copy.ts`, key by key. |

| Event | Payload | When |
| --- | --- | --- |
| `open` | `(event, entry)` | A folder is opened (after `path` changes) or a file row is clicked. |
| `download` | `(event, entry)` | Download in a file's row menu. |
| `delete` | `(event, entry)` | The delete dialog was confirmed; the row is already gone from the table. |
| `upload` | `(event, { files, path })` | Upload in the upload drawer, or files dropped on the page. |
| `create-folder` | `(event, { name, path })` | Create folder in the New folder drawer, with a valid name. |
| `move` | `(event, { entries, destination })` | Move in the Move drawer, with a valid destination. |
| `refresh` | `(event)` | Refresh. |
| `retry` | `(event)` | Retry in the error alert. |
| `cancel-transfer` | `(event, id?)` | Cancel on one file, or on the whole card without an id. |
| `retry-transfer` | `(event, id?)` | Retry on one file, or on the whole card without an id. |
| `close-transfer` | `(event)` | Close on the finished card; clear `transfers`. |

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

This repository holds no pinned API v6 contract. Every mapping below is per the console review; a path written as not pinned yet waits on the roadmap item "pin the API v6 contract". What the API cannot supply is listed in the API v6 gaps list (`API_V6_GAPS.md` in the Azion UI repository).

| Prop / event | API v6 (per the review) | Method |
| --- | --- | --- |
| `buckets` (Buckets) | `/v6/workspace/storage/buckets` | `GET` |
| `entries` | `/v6/workspace/storage/buckets/{bucket_name}/objects` | `GET`, paged on the server |
| `refresh`, `retry` | the same listing again | `GET` |
| `v-model:path` | the same listing, narrowed to the folder's key prefix | `GET` |
| `download` | the object under the listing path | `GET`, path not pinned yet |
| `delete` | the object under the listing path | `DELETE`, path not pinned yet |
| `upload` | the object under the listing path | path not pinned yet |
| `move` | no move operation is named; a copy then a delete per object | not pinned yet |
| `create-folder` | a folder is a key prefix; it exists once an object is under it | none until the first upload |

`azion-storage.ts` maps one listing to entries:

| Block field (`FileBrowserEntry`) | v6 field (`AzionStorageObject`) | When v6 has no such field |
| --- | --- | --- |
| `name` | `key`, less the open folder's prefix | always present |
| `kind` | a slash in the rest of `key`, or `is_folder` | a key with no slash is a file |
| `bytes` | `size` | the Size cell stays empty |
| `modifiedAt` | `last_modified` | the Last modified cell stays empty |
| `editor` | none | the time renders without an avatar |

The names inside a listing page (`results`, `continuation_token`, `key`, `size`, `last_modified`, `is_folder`) and the query names of the example (`prefix`, `max_object_count`) are the ones the adapter already used; they are not pinned yet against v6, so check them when the contract lands. A folder's size and editor have no source: the folder row shows neither, never a sum the page did not get.
