# ViewCustomPages API (`view/view-custom-pages`)

> The sections of [ViewCustomPages](../view-custom-pages.md) this page holds in full: Data, Live on API v6.

## Data

The block calls no API. `view-custom-pages.vue` exports `ViewCustomPagesRecord`, `ViewCustomPagesStatus` and `ViewCustomPagesProps`; `parts/custom-page-form.vue` exports `ViewCustomPagesFormValues`, `ViewCustomPagesEntry` and `ViewCustomPagesConnectorOption`. `sample.ts` holds the rows, the connector options and the saved custom page the variants show; a left-out prop renders them, never while `loading` or `error` is set. `lib/custom-page-resource.ts` holds `customPageResourceOf` (the resource, built from the copy), the status codes (`ERROR_CODES`), the checks (`customPageErrors`, `entryErrors`) and `blankCustomPage`.

| List prop | Type | What it does |
| --- | --- | --- |
| `customPages` | `ViewCustomPagesRecord[]` | The rows, filtered, sorted and paged in the browser. `[]` is an account with none. |
| `loading` | `boolean` | A request is in flight. |
| `error` | `string` | Why the load failed; the danger `Alert` with Try again replaces the table. |
| `defaultText` | `string` | Search text the filter starts with. |
| `deleting` | `boolean` | The delete is in flight. |
| `deleteError` | `string` | Why the delete was refused. |
| `fetch` | `(params) => Promise<{ items, total }>` | Server mode, in place of `customPages`. |

| List event | Payload | When |
| --- | --- | --- |
| `create` | `(event)` | Create custom page, in the heading or the empty card. |
| `refresh` | `(event)` | Refresh. |
| `retry` | `(event)` | Try again in the error alert. |
| `row-action` | `(event, { value, customPage })` | Edit or Clone in the row menu, or Enter on a focused row. |
| `delete` | `(event, customPage)` | The delete dialog was confirmed. |

| Form prop | Type | What it does |
| --- | --- | --- |
| `mode` | `'create' \| 'edit'` | The create page or the settings page. |
| `customPage` | `ViewCustomPagesFormValues` | The saved page (edit) or the starting values (create). |
| `customPageId` | `string` | The ID shown beside the title. |
| `connectors` | `ViewCustomPagesConnectorOption[]` | The account's connectors, for the connector column. |
| `loading` | `boolean` | The page is loading: skeleton bands. |
| `error` | `string` | Why it could not load: a danger `Alert` with Try again. |
| `saving` | `boolean` | The save is in flight: the fields lock and the primary action spins. |
| `saveError` | `string` | Why the save failed, under the title with Try again. |

The form emits `submit(event, values)` only once the values pass `customPageErrors`, `cancel(event)` after the unsaved-changes guard lets the person leave, and `retry(event)` from the load error.

## Live on API v6

The review of the console against API v6 names no path for Custom Pages, and this repository holds no pinned v6 contract, so every path below is not pinned yet. Pin them from the contract before the screen goes live.

| Block surface | Request | Path |
| --- | --- | --- |
| List (`customPages`, `fetch`) | List custom pages, paged on the server | not pinned yet |
| Delete (`delete`) | Delete one custom page | not pinned yet |
| Settings (`customPage`) | Read one custom page | not pinned yet |
| Create (`submit`, `create`) | Create a custom page | not pinned yet |
| Settings (`submit`, `edit`) | Update a custom page | not pinned yet |
| Connectors (`connectors`) | List the account's connectors | not pinned yet |

An adapter beside the page maps the API onto the block's shape. The field names in the second column are the workspace API's names before v6 and must be checked against the pinned contract.

| Block field | API field (to confirm on v6) | When the API has no such field |
| --- | --- | --- |
| `id`, `name`, `active` → `status` | `id`, `name`, `active` | Required. |
| `pages[].code` | `pages[].code` (`400` … `504`, `default`) | An unknown code prints the code; add it to `ERROR_CODES`. |
| `pages[].connector` | `pages[].page.attributes.connector` | Required. |
| `pages[].path` | `pages[].page.attributes.uri` | Required. |
| `pages[].ttl`, `pages[].responseCode` | `pages[].page.attributes.ttl`, `custom_status_code` | Keep the column; record the gap. The block does not drop a column to match the API. |
| `codes`, `connector`, `connectorId` (list) | derived from `pages[]` and the connector names | Derived in the adapter. |
| `lastEditor`, `modifiedAt` | `last_editor`, `last_modified` | Show the muted dash of `TableCellTime`; do not hide the column. |

The screen keeps its full standard when the API lacks a field: the gap is recorded for the API team, and the UI does not degrade to mirror it (owner rule).
