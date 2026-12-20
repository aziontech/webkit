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
available" state) and never drops good UI to mirror the gap. Each block's guidelines carry a
"Live on API v6" section with the endpoint behind each prop and event, the field mapping and the
degraded state.

## (a) Gaps the UI handles

| Gap (per the review)                                                                     | Block or part                                               | What the UI renders                                                                                                                                                                                                                                                                                                                  | Status                                                                                                                                           |
| ---------------------------------------------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Every list is paged on the server                                                        | `view/view-table` and every list block                      | Server mode from the first line: `useCollection({ fetch })`, the filter offers only what the endpoint applies (`skills/azion-ui-lists`, Server mode contract). A refresh keeps the rows on screen and spins Refresh; skeleton rows only on a first load.                                                                             | Refresh fixed in `view/view-table` and `edit/edit-variables` (F12-P12-3); a `Server` variant of `view/view-table` is a P0 item of the follow-ups |
| No OR between filters                                                                    | every `PropertyFilter` on a server list                     | `useCollection({ propertyFiltering: { showOperations: false } })`: Match any is not offered and the tokens stay AND.                                                                                                                                                                                                                 | Implemented (F12-P12-4)                                                                                                                          |
| `search` exists on 26 of 56 lists; `data_sources` ignores it                             | every `PropertyFilter` on a server list                     | `propertyFiltering.freeText: false` where the endpoint has no working `search`: text with no property is not accepted, so the filter never pretends to search.                                                                                                                                                                       | Implemented (F12-P12-4)                                                                                                                          |
| `ordering` exists on 21 lists                                                            | every server table                                          | A column is `sortable` only when the endpoint orders by it; the others keep their header without a sort button.                                                                                                                                                                                                                      | Documented (`skills/azion-ui-lists`)                                                                                                             |
| Ten version states, none named `deployed`, three lifecycle models                        | `detail/detail-version`                                     | An adapter maps each v6 state onto `draft`, `ready` or the new neutral `unknown` ("Unknown state", read-only, no Redeploy or Revert), with the state lists supplied by the app; `deployed` comes from what the environment serves, never from a state name.                                                                          | Adapter and section in the block (F12-P12-5)                                                                                                     |
| An application has `id`, `name`, `modules`, `debug`, `last_editor`, `last_modified` only | `detail/detail-resource`                                    | The facts v6 does not supply (domain, deployment, environment) read "Not available", Framework is hidden; `last_modified` and `last_editor` fill the modified row. Tab routes use `id`.                                                                                                                                              | Adapter and section in the block (F12-P12-5)                                                                                                     |
| Request and response rules are two endpoints with an `order` field and `last_editor`     | `view/view-rule-list`                                       | One list with the phase taken from the endpoint, ordered by `order`, author from `last_editor`. Nothing is locked; with no `active` in the answer the copied page drops the Status switch instead of drawing a false state. A version that cannot change renders the list with `readonly` and `readonlyReason` (Readonly, F12-BS-2). | Adapter and section in the block (F12-P12-5)                                                                                                     |
| Storage objects live under `/v6/workspace/storage/buckets/{bucket_name}/objects`         | `view/view-file-browser`                                    | The existing adapter `azion-storage.ts`, with the v6 path.                                                                                                                                                                                                                                                                           | Path fixed (F12-P12-5)                                                                                                                           |
| A database has only `POST .../databases/{id}/query`, no tables listing                   | `view/view-query-editor`                                    | The tables come from a schema-catalog query the app runs; when it fails the page opens on the Editor tab and never passes `[]`, which would claim "No tables yet". The block draws it: `tablesUnavailableReason` shows Tables not available with Open editor and Try again (TablesUnavailable, F12-BS-1).                            | Section in the block                                                                                                                             |
| The purge layer enum is `cache` only                                                     | `create/create-page` `CreatePurge`                          | The form offers no tiered cache layer.                                                                                                                                                                                                                                                                                               | Fixed (F12-P12-5)                                                                                                                                |
| A data stream is `inputs[]`, `transform[]`, `outputs[]` with discriminated output types  | `edit/edit-resource` `DataStream`                           | The form keeps its rows; an adapter maps the v6 record to and from the form record.                                                                                                                                                                                                                                                  | Adapter and section in the block (F12-P12-5)                                                                                                     |
| Projects and Domains are not v6 resources; usage figures come from GraphQL               | `dashboard/dashboard-home`                                  | A panel with no source is passed as `null` and hidden, never drawn empty; a tile with no figure reads as a dash. Recents are the app's own record and never take the remote skeleton or error band.                                                                                                                                  | Recents fixed (F12-P12-6); `null` panels in the block                                                                                            |
| The name behind a reference (`id__in` exists on 2 list endpoints)                        | every table cell and summary row with a reference           | One batched lookup per referenced resource per page where the endpoint allows it; otherwise the ID with the noun (`Unknown origin (ID 1042)`), never a blank cell (`skills/azion-ui-api-data`).                                                                                                                                      | Documented; a shared `useReferenceLabels` is a recommendation (below)                                                                            |
| Enum labels exist only as prose                                                          | every form and status cell                                  | The app's resource definition holds one label per enum value; a raw value (`nearest_region`) never reaches the screen.                                                                                                                                                                                                               | Documented (the console screens map of `azion-ui-product-screens`)                                                                               |
| No identity or permissions endpoint                                                      | every page                                                  | Nothing is hidden or disabled on a guess. A 403 answer renders `state/state-error-page` `Forbidden` inside the shell (or an `Alert` on the one action) and keeps the session.                                                                                                                                                        | Decided (F12-P12-1)                                                                                                                              |
| No function test run or logs, no WAF tuning, no version diff, no invocations             | `edit/edit-function`, `view/view-waf-tuning`, version pages | The block keeps its surface. A live console with no source renders that region's "not available" state and never fills it with sample data.                                                                                                                                                                                          | Marked "No v6 source" in each block's section                                                                                                    |
| CORS answers "PATH" instead of "PATCH" in `Access-Control-Allow-Methods`                 | every write from the browser                                | The browser calls its own origin through the same-origin proxy (`skills/azion-ui-azion-api`), so no preflight reaches the API.                                                                                                                                                                                                       | Documented                                                                                                                                       |
| `traffic_role` is case-sensitive                                                         | any filter or form with that field                          | The value sent is the option's value verbatim, never typed text or a lower-cased label.                                                                                                                                                                                                                                              | Documented here                                                                                                                                  |
| `id` is typed as a string and returned as an integer                                     | every adapter                                               | Adapters normalise every key with `String(id)`, so row keys, selections and routes stay strings.                                                                                                                                                                                                                                     | Adapters (F12-P12-5)                                                                                                                             |
| No export of a whole result: every list is paged on the server                           | `view/view-table`                                           | `exportAll` walks every page of the query for Download CSV; without it the button reads Download this page as CSV and writes the loaded page only, never passing it off as the list.                                                                                                                                                 | Implemented (F12-RS-2)                                                                                                                           |
| A list filters only some of the columns it shows                                         | `view/view-table`                                           | `filterableKeys` keeps in the `PropertyFilter` only what the endpoint filters; a note under the controls names the rest, and their columns stay.                                                                                                                                                                                     | Implemented (F12-RS-3)                                                                                                                           |
| No field says which version an environment serves                                        | `detail/detail-version`                                     | With no `liveVersionId`, `liveUnknownReason` makes a built version read Viewing a built version with Deploy behind a confirmation, never a Revert against an unnamed version or a Deployed tag (LiveUnknown).                                                                                                                        | Implemented (F12-RS-4)                                                                                                                           |
| A resource kind with no create endpoint, or no form in the app yet                       | every create route                                          | `state/state-create-unavailable` keeps the route's heading and says what cannot be done, why, and what is still possible; NoEndpoint drops the CLI row.                                                                                                                                                                              | Implemented (F12-RS-5)                                                                                                                           |
| No CRL path: no revoked entries, no list of the workloads that use a CRL                 | `view/view-revocation-lists`                                | Issuer, last and next update, CRL number, revoked count and the revoked entries are read from the stored PEM with `parsePemRevocationList` (`@aziontech/ui/utils/pem`); Used by is computed from the workloads whose mutual TLS names the list. No column, check or band is dropped.                                                 | Section in the block (F12-BC-3); request 19 below                                                                                                |
| No environment path, no environment filter on deployments and domains                    | `detail/detail-environment`                                 | The app reads the deployments and domains lists and keeps the rows of this environment (or of the workload routes to it); the Deployments and Domains bands stay.                                                                                                                                                                    | Section in the block (F12-BC-3); request 20 below                                                                                                |
| No purge history: no list of the purge requests an account sent                          | the demos Real-time Purge page                              | The page sends a purge and shows its own result; it draws no history screen until the API lists them (F12-OD-12).                                                                                                                                                                                                                    |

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

## Recommendations left open

- A shared `useReferenceLabels` (or `TableCellReference`) that batches the lookups of item 7 and
  renders `Unknown <noun> (ID n)`: a new public part, so it needs its spec and the component flow.
- A CI check that every endpoint a block's guidelines name exists in the pinned contract, once the
  contract is pinned (ROADMAP row 96).
