# ViewTable API (`view/view-table`)

> The sections of [ViewTable](../view-table.md) this page holds in full: Data, Live on API v6.

## Data

The block takes its records through props, or a `fetch` function in server mode, and emits every action; it calls no API of its own. `TableViewRow`, `TableViewResource`, `TableViewNoun`, `TableViewLabels` and `TableViewProps` are exported from `view-table.vue`, and `sample.ts` holds the sample rows the block renders when `resources` is left out (and never while `loading` or `error` is set). With the sample (no `resources`), a confirmed delete drops the sample row itself so the preview works; with `resources`, the row stays until the app passes the list without it. The filter row (the `PropertyFilter`, Refresh, Download CSV, the Columns menu and View settings) is the public `CollectionControls` component, and the row menu is `parts/resource-row-actions.vue` (`ViewTableRowActionsProps`), so a shared engine that renders many resources on this page passes each its own label and menu; the Deployments state is `parts/deployments-page.vue`, which renders `parts/deployments-table.vue` with the columns, properties and statuses of `lib/deployments.ts` and the sample runs `sampleDeployments` of `sample.ts`. `DeploymentsPage` takes the same contract: `deployments`, `loading`, `error` (the danger `Alert` with Retry), `promoting` and `promoteError` (the Promote dialog spins, shows the refusal, and closes when `promoting` ends with no error), and emits `refresh`, `retry`, `open`, `redeploy` and `promote` with the DOM event first and the run second; it queues, promotes and navigates nothing itself. Its status labels and the reasons Promote to production is unavailable (`disabledReason`) come from the copy catalog. The Deployments variant plays the app: it answers Refresh, Redeploy and Promote from the sample runs in memory and says so in a toast.

| Prop | Type | What it does |
| --- | --- | --- |
| `resources` | `TRow[]` | The rows, any type with an `id` and a `name`; the filter, the sort and the pages run on them in the browser. Pass `[]` for an account with none. |
| `title` | `string` | The page title, also the Name link's destination and the not-found title; empty, the catalog's `title`. |
| `description` | `string` | The line under the title; empty, the catalog's `description`. |
| `noun` | `TableViewNoun \| string` | What a row is called, used as written in Create, the filter, the empty states and the delete dialog: a noun object (`{ singular: 'WAF rule', plural: 'WAF rules' }`) or the singular as a string (`noun="DNS zone"`). |
| `plural` | `string` | The plural of `noun`; left out, the noun object's plural, or the string plus `s` (`certificate` gives `certificates`). |
| `basePath` | `string` | Create links to `basePath/create` and a row to `basePath/id`; default `/resources`. |
| `hrefFor` | `(row) => string` | The page a row's name links to, in place of `basePath/id`. |
| `firstUse` | `boolean` | The collection has never had an item: the `#first-use` slot replaces the table. |
| `docsHref` | `string` | The Documentation link; empty hides it. |
| `columns` | `TableColumn[]` | The columns; left out, Name, ID and actions, plus Status, Domains and Last modified when the rows carry them. |
| `properties` | `FilteringProperty[]` | The filter properties; left out, Name plus Author, Status and Domain when the rows carry them. |
| `loading` | `boolean` | A request is in flight. With no rows it is the first load (the controls disable, the table shows skeleton rows); with rows it is a refresh. |
| `error` | `string \| ResourceError` | Why the load failed: a 401 or 403 shows the permission state, a 404 the not-found state, anything else the danger `Alert` with Retry. |
| `defaultText` | `string` | Search text the filter starts with, shown as a free-text token. |
| `deleting` | `boolean` | The delete request is in flight: the dialog stays open and Delete spins; when it ends with no `deleteError`, the dialog closes. |
| `deleteError` | `string` | Why the delete was refused, shown in a danger `Alert` in place of the warning; the dialog stays open and the row stays. |
| `fetch` | `(params) => Promise<{ items, total }>` | Server mode, in place of `resources`: `useCollection` calls it with the filter, the sort, the page and an abort signal; Refresh, Retry and a finished delete call it again, and a rejected promise shows the error alert. |
| `exportAll` | `(params) => Promise<TRow[]>` | Server mode: every matching row, for Download CSV; left out, Download writes the loaded page only. |
| `filterableKeys` | `string[]` | Server mode: the properties the endpoint filters; a note names the others. |
| `labels` | `TableViewLabels` | Copy that replaces the catalog defaults, key by key. |

| Event | Payload | When |
| --- | --- | --- |
| `create` | `(event)` | Create resource, in the heading or the empty card. |
| `refresh` | `(event)` | Refresh. |
| `retry` | `(event)` | Retry in the error alert. |
| `row-action` | `(event, { value, resource })` | Deploy, View details or Clone in the row menu. |
| `delete` | `(event, resource)` | The delete dialog was confirmed: run the request, drive `deleting` and `deleteError`, then pass `resources` without the row. |

To go live, render the block from a page that owns the request and pass what it returns:

```vue
<script setup lang="ts">
  import ViewTable, { type TableViewResource } from './view-table.vue'

  const { data, pending, error, refresh } = useResources()
  const { run: removeResource, pending: deleting, error: deleteError } = useDeleteResource()
  const loadError = "Couldn't load the resources. Check your connection and retry."

  const onDelete = async (_event: Event, resource: TableViewResource) => {
    await removeResource(resource.id)
    if (!deleteError.value) await refresh()
  }
</script>

<template>
  <ViewTable
    :resources="data ?? []"
    :loading="pending"
    :error="error ? loadError : ''"
    :deleting="deleting"
    :delete-error="deleteError?.message ?? ''"
    @refresh="refresh"
    @retry="refresh"
    @delete="onDelete"
  />
</template>
```

Then delete `sampleResources` and its import (keep `sample.ts` only if you copied the Deployments state, which reads `sampleDeployments` from it). A list too large for the browser passes `fetch` instead of `resources` (the Server state): the server pages, filters and sorts, offers in the filter only what it applies, and the page keeps every state. A console with many resources builds each one's `fetch`, noun, columns and copy from one `ResourceDefinition` (`@aziontech/ui/utils/resource-definition`), written by a person per resource.

## Live on API v6

This repository holds no pinned API v6 contract. Every mapping below is per the console review (156 paths); a path written as not pinned yet waits on the roadmap item "pin the API v6 contract". What the API cannot supply is listed in the API v6 gaps list (`API_V6_GAPS.md` in the Azion UI repository).

Every v6 list is paged on the server, so a live index binds the table through `useCollection` in server mode (`fetch`), which sends the filter, the sort and the page and renders the page it gets back. The block keeps its filter row, its sort and its pagination footer; only where they run moves.

| Prop / event | API v6 (per the review) | Method |
| --- | --- | --- |
| `resources` | the resource's list endpoint, one page per request | `GET`, path not pinned yet |
| `refresh` | the same page again | `GET` |
| `retry` | the same page again | `GET` |
| `delete` | the resource's item endpoint | `DELETE`, path not pinned yet |
| `row-action` | Deploy and Clone: not pinned yet; View details opens the route | none for View details |
| `create` | opens the create route | none |

| Block field | v6 field (per the review) | When v6 has no such field |
| --- | --- | --- |
| `id` | `id` | always present |
| `name` | `name` | always present |
| `owner` | `last_editor`, where the resource carries it | the cell renders empty; the Last modified time still reads |
| `modifiedAt` | `last_modified`, where the resource carries it | drop the Last modified column from the copied `columns` |
| `domain`, `domains` | no field on the application record | drop the Domains column from the copied `columns`; never show a guessed host |
| `status` | not named by the review | drop the Status column and its filter property until the contract names one |

Reduced states the page handles:

- **A column the list cannot filter or sort.** Search exists on 26 of 56 v6 lists and ordering on 21, with no OR between filters. Pass `filterableKeys`: the filter offers only those properties and a note under the controls names the rest; their columns stay. Set `sortable` only where the endpoint orders, and free text only where it has `search`. Never filter one page in the browser and call it a result.
- **Download CSV in server mode.** Pass `exportAll`, which walks every page of the query. Without it, the button reads Download this page as CSV and writes the loaded page only.
- **A reference by id with no name.** Most v6 references carry only an id (`id__in` exists on 2 list endpoints), so resolve the names with `useReferenceLabels`: it batches the ids on the page into one lookup, shows the id while it runs, and tells an id that does not exist (`Unknown <noun> (ID n)`) from a lookup that failed (`Name unavailable (ID n)`), never Unknown for a lookup that has not run. The Environment column is a `TableCellCategory`.
