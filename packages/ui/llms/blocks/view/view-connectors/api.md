# ViewConnectors API (`view/view-connectors`)

> The sections of [ViewConnectors](../view-connectors.md) this page holds in full: Data, Live on API v6.

## Data

The block calls no API. `view-connectors.vue` exports `ViewConnectorsRecord`, `ViewConnectorsType`, `ViewConnectorsStatus` and `ViewConnectorsProps`; `parts/connector-form.vue` exports `ViewConnectorsFormValues`, `ViewConnectorsAddress`, `ViewConnectorsRole`, `ViewConnectorsTransport`, `ViewConnectorsBalanceMethod` and `ViewConnectorsFormProps`. `sample.ts` holds the rows, the buckets and the two saved connectors the variants show; the page and the form never read it. With `connectors` left out the list is empty; the form in edit mode with no `connector` and nothing loading opens blank, so check that the connector exists before you render it. `lib/connector-resource.ts` holds `connectorResourceOf(copy)` and `connectorResource` (the definition, built from `lib/connectors-copy.ts`), the checks (`connectorErrors`, `addressErrors`) and `blankConnector`, the values the API applies when a field is left out.

| Prop | Type | What it does |
| --- | --- | --- |
| `connectors` | `ViewConnectorsRecord[]` | The rows, filtered, sorted and paged in the browser. `[]` is an account with none. |
| `loading` | `boolean` | A request is in flight: with no rows the first load, with rows a refresh. |
| `error` | `string` | Why the load failed; the danger `Alert` with Try again replaces the table. |
| `defaultText` | `string` | Search text the filter starts with. |
| `deleting` | `boolean` | The delete is in flight; the dialog stays open and Delete spins. |
| `deleteError` | `string` | Why the delete was refused; the dialog stays open and the row stays. |
| `fetch` | `(params) => Promise<{ items, total }>` | Server mode, in place of `connectors`: the server filters, sorts and pages; Refresh calls it again. |
| `labels` | `ViewConnectorsLabels` | Copy that replaces the English defaults, key by key. |

| Event | Payload | When |
| --- | --- | --- |
| `create` | `(event)` | Create connector, in the heading or the empty card. |
| `refresh` | `(event)` | Refresh. |
| `retry` | `(event)` | Try again in the error alert. |
| `row-action` | `(event, { value, connector })` | Edit or Clone in the row menu, or Enter on a focused row. |
| `delete` | `(event, connector)` | The delete dialog was confirmed. |

The form, `parts/connector-form.vue`, takes:

| Prop | Type | What it does |
| --- | --- | --- |
| `mode` | `'create' \| 'edit'` | The create page or the settings page. |
| `connector` | `ViewConnectorsFormValues` | The saved connector (edit) or the starting values (create). A new value resets the form. |
| `connectorId` | `string` | The ID shown beside the title. |
| `buckets` | `string[]` | The account's buckets, for an Object Storage connector. |
| `loading` | `boolean` | The connector is loading: skeleton bands. |
| `error` | `string` | Why it could not load: a danger `Alert` with Try again. |
| `saving` | `boolean` | The save is in flight: the fields lock and the primary action spins. |
| `saveError` | `string` | Why the save failed, under the title with Try again. |

The form emits `submit(event, values)` only once the values pass `connectorErrors`, `cancel(event)` after the unsaved-changes guard lets the person leave, and `retry(event)` from the load error.

## Live on API v6

The review of the console against API v6 names no path for Connectors, so every path below is not pinned yet. Take each one from the API reference before the screen goes live.

| Block surface | Request | Path |
| --- | --- | --- |
| List (`connectors`, `fetch`) | List connectors, paged on the server | not pinned yet |
| Delete (`delete`) | Delete one connector | not pinned yet |
| Settings (`connector`) | Read one connector | not pinned yet |
| Create (`submit`, `create`) | Create a connector | not pinned yet |
| Settings (`submit`, `edit`) | Update a connector | not pinned yet |
| Buckets (`buckets`) | List the account's Object Storage buckets | not pinned yet |

The record and the form keep their own shape; an adapter beside the page maps the API onto it. The field names in the second column are the workspace API's names before v6 and must be checked against the pinned contract.

| Block field | API field (to confirm on v6) | When the API has no such field |
| --- | --- | --- |
| `id`, `name`, `active` → `status` | `id`, `name`, `active` | Required; without them there is no row. |
| `type` | `type` (`http`, `storage`, `live_ingest`) | An unknown code prints its definition label or, if there is none, the code; add it to `codes`. |
| `addresses[]` | `attributes.addresses[]` | Required for HTTP. |
| `addresses[].role`, `addresses[].weight` | the address's server role and weight | Keep the column; record the gap. The block does not drop a column to match the API. |
| `loadBalancer`, `balanceMethod`, `maxRetries` | `attributes.modules.load_balancer` | Keep the band; record the gap. |
| `transport`, `hostHeader`, `pathPrefix`, `followRedirects`, timeouts | `attributes.connection_options` | Send nothing for a field the API lacks; the default is what the API applies. |
| `bucket`, `prefix` | `attributes.bucket`, `attributes.prefix` | Required for Object Storage. |
| `endpoint` | the Live Ingest endpoint | Required for Live Ingest. |
| `target`, `targets` | derived: the addresses, the bucket or the endpoint | Derived in the adapter, never typed by the API. |
| `lastEditor`, `modifiedAt` | `last_editor`, `last_modified` | Show the muted dash of `TableCellTime`; do not hide the column. |

The screen keeps its full standard when the API lacks a field; it does not degrade to mirror the gap.
