# API v6 gaps

What a console built on Azion UI needs from the Azion API v6 and does not get, sorted into the
gaps the interface must handle well and the gaps that belong to the API roadmap. Source: the
console conformance review of 2026-12-05 (`CONSOLE_REVIEW_FOLLOWUPS.md`, P1 and the second pass),
which pinned a v6 contract of 156 paths. This repository holds no pinned v6 contract yet (ROADMAP
row 96), so every fact about v6 below is stated **per the review** and is re-checked when the
contract is pinned.

The owner's rule for the split (2026-12-09): Azion UI keeps the highest UI standard and is not
degraded because the API does not do its job. Only what makes sense to live in a UI is handled
here; the rest is a request to the API team. A block keeps the screen its pattern needs; where v6
has no field, the block degrades gracefully (a hidden column, a placeholder, an explicit "not
available" state) and never drops good UI to mirror the gap. A block's guidelines document its own data
contract and what the page shows when a value is missing, never an endpoint; the endpoint behind
each prop and event and the field mapping are in section (c).

## (a) Gaps the UI handles

| Gap (per the review) | Block or part | What the UI renders | Status |
| --- | --- | --- | --- |
| Every list is paged on the server | `view/view-table` and every list block | Server mode from the first line: `useCollection({ fetch })`, the filter offers only what the endpoint applies (`skills/azion-ui-lists`, Server mode contract). A refresh keeps the rows on screen and spins Refresh; skeleton rows only on a first load. | Refresh fixed in `view/view-table` and `edit/edit-variables` (F12-P12-3); a `Server` variant of `view/view-table` is a P0 item of the follow-ups |
| No OR between filters | every `PropertyFilter` on a server list | `useCollection({ propertyFiltering: { showOperations: false } })`: Match any is not offered and the tokens stay AND. | Implemented (F12-P12-4) |
| `search` exists on 26 of 56 lists; `data_sources` ignores it | every `PropertyFilter` on a server list | `propertyFiltering.freeText: false` where the endpoint has no working `search`: text with no property is not accepted, so the filter never pretends to search. | Implemented (F12-P12-4) |
| `ordering` exists on 21 lists | every server table | A column is `sortable` only when the endpoint orders by it; the others keep their header without a sort button. | Documented (`skills/azion-ui-lists`) |
| Ten version states, none named `deployed`, three lifecycle models | `detail/detail-version` | An adapter maps each v6 state onto `draft`, `ready` or the new neutral `unknown` ("Unknown state", read-only, no Redeploy or Revert), with the state lists supplied by the app; `deployed` comes from what the environment serves, never from a state name. | Adapter and section in the block (F12-P12-5) |
| An application has `id`, `name`, `modules`, `debug`, `last_editor`, `last_modified` only | `detail/detail-resource` | The facts v6 does not supply (domain, deployment, environment) read "Not available", Framework is hidden; `last_modified` and `last_editor` fill the modified row. Tab routes use `id`. | Adapter and section in the block (F12-P12-5) |
| Request and response rules are two endpoints with an `order` field and `last_editor` | `view/view-rule-list` | One list with the phase taken from the endpoint, ordered by `order`, author from `last_editor`. Nothing is locked; with no `active` in the answer the copied page drops the Status switch instead of drawing a false state. A version that cannot change renders the list with `readonly` and `readonlyReason` (Readonly, F12-BS-2). | Adapter and section in the block (F12-P12-5) |
| Storage objects live under `/v6/workspace/storage/buckets/{bucket_name}/objects` | `view/view-file-browser` | The existing adapter `azion-storage.ts`, with the v6 path. | Path fixed (F12-P12-5) |
| A database has only `POST .../databases/{id}/query`, no tables listing | `view/view-query-editor` | The tables come from a schema-catalog query the app runs; when it fails the page opens on the Editor tab and never passes `[]`, which would claim "No tables yet". The block draws it: `tablesUnavailableReason` shows Tables not available with Open editor and Try again (TablesUnavailable, F12-BS-1). | Section in the block |
| The purge layer enum is `cache` only | `create/create-page` `CreatePurge` | The form offers no tiered cache layer. | Fixed (F12-P12-5) |
| A data stream is `inputs[]`, `transform[]`, `outputs[]` with discriminated output types | `edit/edit-resource` `DataStream` | The form keeps its rows; an adapter maps the v6 record to and from the form record. | Adapter and section in the block (F12-P12-5) |
| Projects and Domains are not v6 resources; usage figures come from GraphQL | `dashboard/dashboard-home` | A panel with no source is passed as `null` and hidden, never drawn empty; a tile with no figure reads as a dash. Recents are the app's own record and never take the remote skeleton or error band. | Recents fixed (F12-P12-6); `null` panels in the block |
| The name behind a reference (`id__in` exists on 2 list endpoints) | every table cell and summary row with a reference | One batched lookup per referenced resource per page where the endpoint allows it; otherwise the ID with the noun (`Unknown origin (ID 1042)`), never a blank cell (`skills/azion-ui-api-data`). | Documented; a shared `useReferenceLabels` is a recommendation (below) |
| Enum labels exist only as prose | every form and status cell | The app's resource definition holds one label per enum value; a raw value (`nearest_region`) never reaches the screen. | Documented (the console screens map of `azion-ui-product-screens`) |
| No identity or permissions endpoint | every page | Nothing is hidden or disabled on a guess. A 403 answer renders `state/state-error-page` `Forbidden` inside the shell (or an `Alert` on the one action) and keeps the session. | Decided (F12-P12-1) |
| No function test run or logs, no WAF tuning, no version diff, no invocations | `edit/edit-function`, `view/view-waf-tuning`, version pages | The block keeps its surface. A live console with no source renders that region's "not available" state and never fills it with sample data. | Section (c); the block's guidelines say what to pass |
| CORS answers "PATH" instead of "PATCH" in `Access-Control-Allow-Methods` | every write from the browser | The browser calls its own origin through the same-origin proxy (`skills/azion-ui-azion-api`), so no preflight reaches the API. | Documented |
| `traffic_role` is case-sensitive | any filter or form with that field | The value sent is the option's value verbatim, never typed text or a lower-cased label. | Documented here |
| `id` is typed as a string and returned as an integer | every adapter | Adapters normalise every key with `String(id)`, so row keys, selections and routes stay strings. | Adapters (F12-P12-5) |
| No export of a whole result: every list is paged on the server | `view/view-table` | `exportAll` walks every page of the query for Download CSV; without it the button reads Download this page as CSV and writes the loaded page only, never passing it off as the list. | Implemented (F12-RS-2) |
| A list filters only some of the columns it shows | `view/view-table` | `filterableKeys` keeps in the `PropertyFilter` only what the endpoint filters; a note under the controls names the rest, and their columns stay. | Implemented (F12-RS-3) |
| No field says which version an environment serves | `detail/detail-version` | With no `liveVersionId`, `liveUnknownReason` makes a built version read Viewing a built version with Deploy behind a confirmation, never a Revert against an unnamed version or a Deployed tag (LiveUnknown). | Implemented (F12-RS-4) |
| A resource kind with no create endpoint, or no form in the app yet | every create route | `state/state-create-unavailable` keeps the route's heading and says what cannot be done, why, and what is still possible; NoEndpoint drops the CLI row. | Implemented (F12-RS-5) |
| No CRL path: no revoked entries, no list of the workloads that use a CRL | `view/view-revocation-lists` | Issuer, last and next update, CRL number, revoked count and the revoked entries are read from the stored PEM with `parsePemRevocationList` (`@aziontech/ui/utils/pem`); Used by is computed from the workloads whose mutual TLS names the list. No column, check or band is dropped. | Section in the block (F12-BC-3); request 19 below |
| No environment path, no environment filter on deployments and domains | `detail/detail-environment` | The app reads the deployments and domains lists and keeps the rows of this environment (or of the workload routes to it); the Deployments and Domains bands stay. | Section in the block (F12-BC-3); request 20 below |
| No purge history: no list of the purge requests an account sent | the demos Real-time Purge page | The page sends a purge and shows its own result; it draws no history screen until the API lists them (F12-OD-12). |

## (b) Requests for the API roadmap

Each request names the problem, what to add, and how the console will use it. They are written for
the API team; none of them blocks Azion UI, which renders the degraded state of section (a) until
they land.

1. **Usage figures for Home.** Problem: Home's usage band (data transferred, requests per second,
   bandwidth saving, data offload) has no REST source; the figures exist only through GraphQL queries an app
   must assemble per tile. Request: one account usage summary endpoint (current period and the
   previous one, per metric) or a documented GraphQL query per tile. Use: the four tiles and their
   deltas of `dashboard/dashboard-home`.
2. **Identity and permissions.** Problem: no endpoint says who the token belongs to or what it may
   do, so a console can only learn a permission from a 403 after the fact. Request: `GET` the
   current identity (name, account, roles) and the permissions it holds, per resource type and
   action. Use: hide or disable an action with its reason before the click, and name the person in
   the shell.
3. **A database's tables.** Problem: a database exposes only `POST .../databases/{id}/query`, so
   listing tables, columns and keys means sending SQL against internal catalogs. Request: list the
   tables of a database with their columns, types and keys. Use: the schema panel of
   `view/view-query-editor`.
4. **Function test runs and logs.** Problem: there is no way to run a function with a sample
   request or to read its recent invocations and logs. Request: a test-run endpoint (request in,
   response, status, duration and logs out) and an invocations listing with logs. Use: the TestRun state of `edit/edit-function`
   (the Test run pane and its logs).
5. **WAF tuning.** Problem: the firewall's tuning (false positives to allow, per rule) has no
   source. Request: list the WAF events that would be blocked, grouped by rule and path, with an
   action to add an exception. Use: `view/view-waf-tuning`.
6. **Version diff.** Problem: a console cannot show what changed between two versions of a
   resource. Request: a diff between two versions (or between a version and the current
   configuration), field by field. Use: Review changes before a deploy or a revert.
7. **Names behind references (`id__in`).** Problem: `id__in` exists on 2 list endpoints, so a page
   of rows that references 25 origins needs 25 requests to show names. Request: `id__in` (a
   comma-separated list of IDs) on every list endpoint. Use: one batched lookup per referenced
   resource per page.
8. **`search` and `ordering` coverage.** Problem: `search` exists on 26 of 56 lists and `ordering`
   on 21. Request: `search` (over the name and the other identifying fields) and `ordering` (on
   every column a list shows) on every list endpoint. Use: free text and sortable columns on every
   server table.
9. **OR between filters.** Problem: filters combine only with AND. Request: an OR form of the list
   filters (a grouped filter parameter). Use: Match any on `PropertyFilter`.
10. **Enum labels as data.** Problem: enum values carry their human labels only in the prose of the
    documentation. Request: labels (and a one-line description) per enum value in the schema, for
    example `x-enum-labels`. Use: every select, radio group and status cell, translated per locale
    by the console.
11. **Bug: CORS "PATH".** `Access-Control-Allow-Methods` lists "PATH" instead of "PATCH", so a
    browser preflight for an update fails. Request: send "PATCH".
12. **Bug: `search` ignored on `data_sources`.** The list accepts `search` and returns every row.
    Request: apply it, or reject the parameter with a 400.
13. **Bug: case-sensitive `traffic_role`.** A filter or write with a different case fails or
    matches nothing. Request: accept the value case-insensitively, or document the exact values as
    an enum.
14. **Bug: `id` typed string, returned as integer.** The schema types `id` as a string and the
    answers carry an integer. Request: one type in the schema and the answers.

15. **Export a whole result.** Problem: every list is paged, so a CSV of every matching row means
    walking the pages from the browser. Request: an export form of each list endpoint (the same
    filters, no paging, CSV or a stream). Use: Download CSV on every server table (`exportAll`).
16. **Filter coverage.** Problem: a list filters by some of the fields it returns, not all. Request:
    a filter parameter for every field a list returns, or the schema listing the filterable ones.
    Use: `filterableKeys` from the schema instead of a hand-kept list.
17. **The version an environment serves.** Problem: no field names the live version, so a version
    page cannot mark Deployed or offer Revert. Request: the serving version id on the environment
    (or the resource). Use: `liveVersionId` of `detail/detail-version`.
18. **Create on every resource kind, or say which cannot.** Problem: a kind with no create endpoint
    is discovered only by its absence. Request: a create endpoint per kind, or the schema marking
    the kinds that cannot be created. Use: Create shown, or `state/state-create-unavailable`.
19. **Certificate revocation lists.** Problem: the review names no CRL path, so a console cannot
    list, upload, replace or delete a CRL, read the certificates it revokes, or see which workloads
    use it. Request: a CRL resource (list, get, create from PEM or DER, replace, delete) that
    returns what the file holds (issuer, last update, next update, CRL number, revoked count), the
    revoked entries (serial number, revocation date, reason), and the workloads whose mutual TLS
    names the list (or a CRL filter on workloads). The API also refuses a duplicate name and checks
    the issuer and signature. Use: the Issuer, Status, Revoked, Next update and Used by columns of
    `view/view-revocation-lists`, its detail page and its delete dialog. Until then the app parses
    the stored PEM in the browser and computes Used by from the workloads' mutual TLS settings
    (F12-BC-3).
20. **Environments, their deployments and domains.** Problem: the review names no environment path,
    and the deployments and domains lists take no environment filter. Request: an environment
    resource (get, update, delete, with its deployment, robots, IP allowlist and branch tracking
    settings) and an `environment` filter on the deployments and domains lists. Use: the page, the
    Deployments and Domains bands and View all of `detail/detail-environment`. Until then the app
    reads the whole lists and keeps this environment's rows (F12-BC-3).
21. **Purge history.** Problem: a purge request is fire-and-forget; nothing lists the purges an
    account sent, so a console cannot show what was purged, when, by whom and whether it finished.
    Request: a list endpoint of purge requests (type, the URLs, cache keys or wildcard it named,
    layer, who sent it, when, and its status), paged and filterable by date and status. Use: a
    purge history table on the Real-time Purge page. Until then the page shows no history: it
    sends a purge and reports that request only (F12-OD-12).

## (c) What each block's page will call

Per block, the endpoint behind each prop and event and the field each value comes from, as the
review found them. The public guidelines hold none of this: they document the block's own data
contract and what the page shows when a value is missing. Nothing here is confirmed: check each row
against the pinned contract before wiring it, and move the confirmed ones to the console's adapters.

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

The API has no environment path and no environment filter on deployments and domains yet; the page keeps every band.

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

The drawer checks the name only against the rows it has loaded, and the issuer by its common name: the API must still refuse a duplicate name and verify the full issuer and signature. In server mode the Status filter is left out and the Status cell is computed from `nextUpdate` on each render. The API has no CRL path, no entries list and no reverse reference to workloads yet; the screen keeps every column and check.

## Recommendations left open

- A shared `useReferenceLabels` (or `TableCellReference`) that batches the lookups of item 7 and
  renders `Unknown <noun> (ID n)`: a new public part, so it needs its spec and the component flow.
- A CI check that every endpoint section (c) names exists in the pinned contract, once the contract is
  pinned (ROADMAP row 96).
