# SettingsCannedResponses API (`settings/settings-canned-responses`)

> The sections of [SettingsCannedResponses](../settings-canned-responses.md) this page holds in full: Data.

## Data

The block takes its responses through props and emits every action; it fetches nothing and saves nothing. `CannedResponsesResponse`, `CannedResponsesPlaceholder`, `CannedResponsesValues`, `CannedResponsesVisibility`, `CannedResponsesTicketStatus` and `CannedResponsesProps` are exported from `settings-canned-responses.vue`, and `sample.ts` holds the six sample responses, the placeholders and the clock the preview passes; the page never imports it.

| Prop | Type | What it does |
| --- | --- | --- |
| `responses` | `CannedResponsesResponse[]` | The rows; search, filters, sort and pages run on them in the browser. Left out or `[]`, the first-use state. |
| `placeholders` | `CannedResponsesPlaceholder[]` | What Insert placeholder offers: `{ value, label, group }`, `value` being the path between the double braces. Left out, the editor has no Insert placeholder menu. |
| `loading` | `boolean` | A request is in flight. With no rows it is the first load; with rows Refresh spins. |
| `error` | `ResourceErrorInput` | Why the load failed: 403 the permission state, 404 not found, anything else the danger `Alert` with Try again. |
| `saving` | `boolean` | The save request is in flight; the drawer locks. Back to false with no `saveError`, the drawer closes. |
| `saveError` | `string` | Why the save failed, shown at the top of the drawer; the values stay. |
| `now` | `Date` | The moment Last used counts from; left out, the real clock. |
| `defaultQuery` | `PropertyFilterQuery` | Filter tokens applied on mount, for a link that opens the list filtered by a folder. |
| `editorOpen` | `boolean` | `v-model:editorOpen`: whether the drawer is open. |
| `editingKey` | `string \| null` | `v-model:editingKey`: the id of the response the drawer edits; `null` for a new one. |
| `labels` | `CannedResponsesLabels` | Copy that replaces the English defaults, key by key. |

| Event | Payload | When |
| --- | --- | --- |
| `create` | `(event, { title, folder, visibility, body, status })` | A new response passed validation; the page saves it. |
| `update` | `(event, response, { title, folder, visibility, body, status })` | An edited response passed validation; the page saves it. |
| `duplicate` | `(event, response)` | Duplicate in the row menu. |
| `remove` | `(event, response)` | The delete dialog was confirmed; the row is already gone. |
| `refresh` | `(event)` | Refresh. |
| `retry` | `(event)` | Try again in the error alert. |

A folder typed in the Combobox that is not in the list arrives as `values.folder`; the server creates it. To go live, render the block from a page that owns the requests:

```vue
<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'
  import {
    createResponse,
    deleteResponse,
    duplicateResponse,
    ticketPlaceholders,
    updateResponse,
    useCannedResponses
  } from '@/api'
  import SettingsCannedResponses, {
    type CannedResponsesResponse,
    type CannedResponsesValues
  } from './settings-canned-responses.vue'

  const { data, pending, error, refresh } = useCannedResponses()
  const saving = ref(false)
  const saveError = ref('')
  const loadError = 'The canned responses could not be loaded. Nothing was changed; try again.'
  const updateError =
    "The response wasn't saved. Agents still insert the previous version; save again to apply your changes."
  const createError = "The response wasn't saved. Save again to create it."

  const save = async (request: Promise<unknown>, title: string, failure: string) => {
    saving.value = true
    saveError.value = ''
    try {
      await request
      toast.success(`Response “${title}” saved.`)
      refresh()
    } catch {
      saveError.value = failure
    }
    saving.value = false
  }

  const duplicate = async (_event: Event, response: CannedResponsesResponse) => {
    await duplicateResponse(response.id)
    toast.success(`Copy of “${response.title}” created.`)
    refresh()
  }

  const remove = async (_event: Event, response: CannedResponsesResponse) => {
    try {
      await deleteResponse(response.id)
      toast.success(`Response “${response.title}” deleted.`)
    } catch {
      toast.error(`“${response.title}” wasn't deleted. It is back in the list.`)
    }
    refresh()
  }
</script>

<template>
  <SettingsCannedResponses
    :responses="data ?? []"
    :placeholders="ticketPlaceholders"
    :loading="pending"
    :error="error ? loadError : ''"
    :saving="saving"
    :save-error="saveError"
    @create="
      (_event, values: CannedResponsesValues) =>
        save(createResponse(values), values.title, createError)
    "
    @update="
      (_event, response: CannedResponsesResponse, values) =>
        save(updateResponse(response.id, values), values.title, updateError)
    "
    @duplicate="duplicate"
    @remove="remove"
    @refresh="refresh"
    @retry="refresh"
  />
</template>
```

Delete removes the row at once; when the request fails, the page says so in a toast and refreshes, and the fresh `responses` array brings the row back. Then delete `sample.ts`; the page never imports it.
