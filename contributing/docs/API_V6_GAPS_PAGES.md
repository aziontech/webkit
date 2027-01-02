# API v6 gaps, block by block

Section (c) of [`API_V6_GAPS.md`](./API_V6_GAPS.md): what each block's page will call. Open it when you wire a
block to the API; the gaps themselves and the requests to the API team are in sections (a) and (b).

## (c) What each block's page will call

Per block, the endpoint behind each prop and event and the field each value comes from, as the
review found them. The public guidelines hold none of this: they document the block's own data
contract and what the page shows when a value is missing. Nothing here is confirmed: check each row
against the pinned contract before wiring it, and move the confirmed ones to the console's adapters.
The public v6 specification, read on 2026-12-31, has paths for environments, CRLs, connectors, custom
pages and the rename of an object, which the rows below call not pinned:
[`API_REQUESTS_PAGES.md`](./API_REQUESTS_PAGES.md) says what each page gets from it.

### `create/create-page`

| Variant / event | API v6 (per the review) | Method |
| --- | --- | --- |
| CreatePurge submit | the purge endpoint, one request per purge | `POST`, path not pinned yet |
| CreateService submit | the resource's create endpoint | `POST`, path not pinned yet |
| CreateZone submit | the zone's create endpoint | `POST`, path not pinned yet |
| CreateOrganization submit | the organization's create endpoint | `POST`, path not pinned yet |
| Cancel, Back | leave the route | none |

| Form field | v6 field (per the review) | Notes |
| --- | --- | --- |
| `layer` | the purge layer; its enum is `cache` only | fixed to `cache`, so the form has no Layer control; a second layer brings the choice back |
| `type` | the purge type (Cache key, URL, Wildcard) | value names not pinned yet |
| `arguments` | the list of keys, URLs or expressions, one per line | name not pinned yet |

### `dashboard/dashboard-home`

Home gathers several sources, and per the review only some of them are v6 REST resources: the
usage figures come from GraphQL, and Domains is not a v6 resource.

| Prop / event | Source (per the review) | Method |
| --- | --- | --- |
| `metrics` | the GraphQL metrics API, one query for the period | GraphQL query, not pinned yet |
| `workloads` | the v6 workloads list, first page | `GET`, path not pinned yet |
| `applications` | the v6 applications list, first page | `GET`, path not pinned yet |
| `domains` | not a v6 resource | none: pass `null` |
| `recents` | the app's own record of what the person opened | local only |
| `userName` | the signed-in account; identity is not a v6 resource | the app's session, not pinned yet |
| `check-domain` | a domain availability check | not pinned yet |
| `register-domain` | a domain registration | not pinned yet |
| `retry` | every request above again | as above |

| Block field | Source | When there is no source |
| --- | --- | --- |
| `metrics[tile].value`, `.delta` | GraphQL | leave the tile out of `metrics`: it reads as a dash, never a zero |
| `HomeDashboardResource.name`, `href` | the resource's `name` and its route | always present for a listed row |
| `icon` | the resource's product | left out: the panel's product icon |
| `typeLabel` (Recents) | the app's own record | local only |
| Domains panel | none in v6 | pass `null`: the panel is hidden and the grid closes up; `[]` would claim No domains yet |

**No v6 source: usage figures.** The figures are GraphQL, not v6. A tile the query cannot fill
stays a dash with its `Hint`; while the query fails, the usage band and the remote panels show
the unavailable band under the one Try again alert, and Recents stays on screen because it is local.

### `detail/detail-resource`

| Prop / event | API v6 (per the review) | Method |
| --- | --- | --- |
| `resource` | the application item | `GET`, path not pinned yet |
| `retry` | the same item again | `GET` |
| `resource-action` | Copy URL copies; Settings opens its route | none |
| `connect-repository` | opens the Build tab | none |
| `v-model:tab` | the open child route | none |

An application in v6 has `id`, `name`, `modules`, `debug`, `last_editor` and `last_modified`. The
summary card keeps every fact the pattern needs; `azion-application.ts` fills what v6 supplies
and lists the rest in `unavailable`, so each reads Not available instead of a claim:

| Block field (`ResourceDetailResource`) | v6 field (`AzionApplication`) | When v6 has no such field |
| --- | --- | --- |
| `name` | `name` | always present |
| `modifiedAt`, `modifiedBy` | `last_modified`, `last_editor` | always present; the card shows Last modified in place of Created |
| `createdAt`, `createdBy` | none | `created` unavailable: the Last modified fact takes its place |
| `domain` | none | the subject reads Address not available; Visit is hidden |
| `deploymentId`, `environment` | none | Deployment reads Not available, never None |
| `status`, `statusSeverity` | none | Status reads Not available, never Not deployed |
| `framework`, `frameworkIcon` | none | the Framework fact is hidden |

Addresses: the block builds the tab addresses from `name` by default; a v6 page passes `tabHref`
to build them from the application `id` (`/resources/1774/build`), because a name can change. `modules` and `debug` belong to the
version Settings tab (`detail/detail-version`), not to this summary.

### `detail/detail-version`

| Prop / event | API v6 (per the review) | Method |
| --- | --- | --- |
| `versions` | the resource's versions list, paged on the server | `GET`, path not pinned yet |
| `settings` | the viewed version's settings | `GET`, path not pinned yet |
| `environments` | the environments the resource deploys to | `GET`, path not pinned yet |
| `save` | the draft version, then its build or deploy | write methods and paths not pinned yet |
| `save-description` | the version's description | not pinned yet |
| `add-version` | a new version copied from the viewed one | `POST`, path not pinned yet |
| `redeploy`, `revert` | a deploy of the version | not pinned yet |
| `revertDiff` | No v6 source: v6 has no version diff | see below |

API v6 versions have ten states, none of them named `deployed`, under three lifecycle models.
`azion-version.ts` maps them onto these block states:

| Block state | v6 (per the review) | What the page shows |
| --- | --- | --- |
| `draft` | a state the app lists in `states.editable` | the editable page and the Save split button |
| `deployed` | a built state, and the version the open environment serves (`liveVersionId`) | read-only, Redeploy |
| `ready` | a built state the environment does not serve | read-only, Revert |
| `unknown` | any state the app has not listed | read-only, a neutral Unknown state tag, no action |

The ten state names and which lifecycle model a resource follows are not pinned yet, so the app
passes them (`AzionVersionStates`, one set per lifecycle model). `deployed` is never read from a
state: it comes from the environment that serves the version (`VersionDetailEnvironment.serves`).
When the app cannot tell which version is live, it passes no `liveVersionId` and every built
version reads as `ready`; the page never calls a version deployed on a guess. It also passes `liveUnknownReason`: a built version then offers Deploy, never a Revert against a version it cannot name.

| Block field (`VersionDetailVersion`) | v6 field | When v6 has no such field |
| --- | --- | --- |
| `id` | `id` | always present |
| `state` | `state`, through the adapter | `unknown` |
| `name`, `comment`, `author`, `createdAt` | not pinned yet; the app maps them in `toVersionDetailVersions` | empty text; the history shows no author |

**No v6 source: version diff.** The revert dialog lists a diff against the deployed version, and
v6 has none. Until it does, pass a `revertDiff` with no settings and no rules and a `rulesNote`
that says the changes cannot be listed; Revert still asks for confirmation.

### `detail/detail-environment`

Not pinned yet: the console review names no environment path in the v6 contract, so no request here is tied to an endpoint. When one is pinned, map it like this and keep the page as it is:

| Block | API v6 | When the API has no such field |
| --- | --- | --- |
| `environment` | not pinned yet | Required; render `notFound` on a 404. |
| `deploymentPolicy`, `robotsPolicy`, `ipAllowlist`, `branchTracking` | not pinned yet | Use the create-drawer's values (`single_version`, `versioned_urls`; `preserve_origin`, `index`, `noindex`; `branch_is`, `branch_starts_with`, `branch_ends_with`). |
| `deploymentSetting` | not pinned yet | Pass `null` and the summary says None. |
| `deployments` | not pinned yet | Query the deployments list filtered by environment; the block takes the result as is. |
| `domains` | not pinned yet | Query the domains filtered by environment, or by the workload's routes to it. |
| `save`, `delete` | not pinned yet | Send `values` as one update; send the delete by ID. |

The API has no environment filter on deployments and no list of domains; the page keeps every band.

### `edit/edit-resource`

| Variant / event | API v6 (per the review) | Method |
| --- | --- | --- |
| every variant, the record | the resource's item endpoint | `GET`, path not pinned yet |
| every variant, Save | the same item | write method and path not pinned yet |
| DataStream, the record | the data stream item: `inputs[]`, `transform[]`, `outputs[]` | `GET`, path not pinned yet |
| DataStream `submit` | the same three lists, built by `toAzionDataStream` | write method and path not pinned yet |
| WafSettings | No v6 source for WAF tuning | see below |

**DataStream.** API v6 holds a stream as three lists instead of the form's one flat record, and
its outputs are discriminated by type. `azion-data-stream.ts` maps between the two:

| Form field (`DataStreamRecord`) | v6 (`AzionDataStream`) | Notes |
| --- | --- | --- |
| `name`, `active` | the stream | |
| `source`, `scope`, `workloads`, `sampling`, `samplingRate` | `inputs[0]` | `workloads` only with `scope: 'filtered'`, `sampling` only with `'all'` |
| `template`, `templateName`, `dataSet` | `transform[0]` | `templateName` and `dataSet` only for the custom template |
| `connector` | `outputs[0].type` | the discriminator; its name is not pinned yet |
| `url`, `payloadFormat`, `lineSeparator`, `headers` | `outputs[0]` with `type: 'standard'` | |
| `bootstrapServers`, `topic` | `outputs[0]` with `type: 'kafka'` | |
| `bucket`, `region`, `accessKey`, `secretKey` | `outputs[0]` with `type: 's3'` | |
| `analyticsUrl`, `apiKey` | `outputs[0]` with `type: 'analytics'` | |

The names inside each entry are not pinned yet, so the adapter uses the form's own names; rename
them in `azion-data-stream.ts` alone once the contract lands. A save sends only the fields of the
chosen connector, scope and template, so a hidden row never ships a value. The form edits the
first input, transform and output; `toAzionDataStream(record, saved)` keeps every other entry of
the saved stream as it was, so a stream with two outputs never loses one on Save.

**No v6 source: WAF tuning.** The review finds no v6 source for tuning a WAF. WafSettings keeps
its form, because the pattern needs it: while the app has no endpoint, render it with every field
read-only and the SaveBar off, under an info `Alert` that says the settings cannot be changed
here yet, never a form whose Save goes nowhere.

### `view/view-file-browser`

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

| Block field (`FileBrowserEntry`) | v6 field (`AzionStorageObject`) | When v6 has no such field |
| --- | --- | --- |
| `name` | `key`, less the open folder's prefix | always present |
| `kind` | a slash in the rest of `key`, or `is_folder` | a key with no slash is a file |
| `bytes` | `size` | the Size cell stays empty |
| `modifiedAt` | `last_modified` | the Last modified cell stays empty |
| `editor` | none | the time renders without an avatar |

The names inside a listing page (`results`, `continuation_token`, `key`, `size`, `last_modified`,
`is_folder`) and the query names of the example (`prefix`, `max_object_count`) are the ones the
adapter already used; they are not pinned yet against v6, so check them when the contract lands.
A folder's size and editor have no source: the folder row shows neither, never a sum the page
did not get.

### `view/view-query-editor`

API v6 has one operation for a database: `POST .../databases/{id}/query`, which runs a statement.
It has no tables listing, so every table, column and row the block shows comes from a statement
the page runs through that same endpoint.

| Prop / event | API v6 (per the review) | Method |
| --- | --- | --- |
| `run` | the statement in the editor | `POST .../databases/{id}/query` |
| `result` | the answer of the last `run` | from `run` |
| `tables` | a statement against the schema catalog the database exposes, then one per table | `POST .../databases/{id}/query` |
| `refresh-tables` | the schema statement again | `POST` |
| `refresh`, `retry` | the open table's rows statement again | `POST` |
| `delete-table` | a `DROP TABLE` statement | `POST` |
| `delete-rows` | a `DELETE` statement with the rows' keys | `POST` |
| `insert-row`, `add-column`, `import-csv`, `create-table` | open their forms; the statement they build | `POST` |
| `history` | none: the queries the person ran, kept by the app | local only |
| `delete-query` | removes the entry from the app's own history | local only |
| `download-results` | writes the result the page already holds | none |

| Block field | Source | When there is no source |
| --- | --- | --- |
| `QueryEditorTable.name`, `id` | the schema catalog statement | see "Database tables" below |
| `QueryEditorColumn` (`name`, `type`, `primaryKey`, `notNull`) | the schema catalog statement for the table | a column the catalog does not describe shows its name with no type or key |
| `QueryEditorTable.rows` | a `SELECT` on the table, one page at a time | the rows table shows its loading and error states |
| `QueryEditorHistoryEntry` | none in v6 | local only: the app keeps it per database and person |

**No v6 source: database tables.** v6 lists no tables. When the database answers the schema
catalog statement, the side panel lists what it returns. When it does not, the Tables tab has no
honest source: pass `tables-unavailable-reason` (TablesUnavailable) so the tab says the tables
are not available, and open the page on the Editor tab (`v-model:tab="editor"`) so the editor and
its history work at once. Do not pass `[]` as if the database were empty, because No tables yet
and Create table would claim a fact the page does not know.

### `view/view-rule-list`

API v6 keeps the rules of an application in two lists, request rules and response rules, each
rule with an `order` field and a `last_editor`; a firewall has request rules only. The block keeps
its one page with a phase per list: `azion-rules.ts` merges the two lists into `rules` and hands
the saved order back per list.

| Prop / event | API v6 (per the review) | Method |
| --- | --- | --- |
| `rules` | the request rules list and the response rules list, both paged | `GET` twice, paths not pinned yet |
| `retry` | both lists again | `GET` |
| `save` | each moved rule's `order` on the list it belongs to | write method and path not pinned yet |
| `edit` | opens the rule's route | none |
| `create` | opens the create route for the phase | none |

| Block field (`RuleListRule`) | v6 field (`AzionRule`) | When v6 has no such field |
| --- | --- | --- |
| `id`, `name` | `id`, `name` | always present |
| `phase` | which of the two lists the rule came from | always known |
| run order | `order`, lower first, sorted per phase | always present |
| `author` | `last_editor` | always present |
| `description` | `description`, when the response carries it | empty; the row shows the name alone |
| `modified` | `last_modified`, when the response carries it | empty; the time cell renders nothing |
| `active` | `active`, when the response carries it | the adapter reads the rule as running; the copied page drops the Status switch column |
| `locked` | none | `false`: no rule is pinned first, so every rule moves |

`toAzionRuleOrder(rules)` returns the rule ids of each phase in run order, so the page writes each
rule's `order` back to the list it came from. A save that reaches one list and fails on the other
keeps the draft: pass `saveError` and the review dialog stays open on Save again.

### `view/view-table`

Every v6 list is paged on the server, so a live index binds the table through `useCollection` in
server mode (`fetch`), which sends the filter, the sort and the page and renders the page it gets
back. The block keeps its filter row, its sort and its pagination footer; only where they run moves.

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

### `view/view-connectors`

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

### `view/view-custom-pages`

The review of the console against API v6 names no path for Custom Pages, so every path below is not pinned yet. Take each one from the API reference before the screen goes live.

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

### `view/view-revocation-lists`

Not pinned yet: the console review names no CRL path in the v6 contract, so no request here is tied to an endpoint. When one is pinned, map it like this and keep the page as it is:

| Block | API v6 | When the API has no such field |
| --- | --- | --- |
| list, `fetch` | not pinned yet | Pass `revocationLists`; the page filters and pages in the browser. |
| `create` | not pinned yet | Send `values.pem`; `issuer`, the dates and the count were read by the browser and need no upload. |
| `replace` | not pinned yet | Send the new PEM for the list's ID. |
| `delete` | not pinned yet | No change. |
| `row-action` Download, detail `download` | not pinned yet | Build the file from the PEM the app keeps. |
| `issuer`, `lastUpdate`, `nextUpdate`, `revokedCount`, `number`, `revoked` | not pinned yet | Read them from the stored PEM with `parsePemRevocationList`; never drop the columns. |
| `usedBy` | not pinned yet | Compute it from the workloads whose mutual TLS names the list; keep the column and the consequence sentence. |

The drawer checks the name only against the rows it has loaded, and the issuer by its common name: the API must still refuse a duplicate name and verify the full issuer and signature. In server mode the Status filter is left out and the Status cell is computed from `nextUpdate` on each render. The API has no entries list and no reverse reference to workloads yet; the screen keeps every column and check.
