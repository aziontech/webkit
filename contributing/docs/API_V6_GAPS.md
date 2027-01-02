# API v6 gaps

What a console built on Azion UI needs from the Azion API v6 and does not get, sorted into the
gaps the interface must handle well and the gaps that belong to the API roadmap. Source: the
console conformance review of 2026-12-05 (`CONSOLE_REVIEW_FOLLOWUPS.md`, P1 and the second pass),
which pinned a v6 contract of 156 paths. This repository holds no pinned v6 contract yet (ROADMAP
row 96), so every fact about v6 below is stated **per the review** and is re-checked when the
contract is pinned. The public v6 specification, read on 2026-12-31, already answers some of these
facts: where it differs, [`API_REQUESTS.md`](./API_REQUESTS.md) is right.

The owner's rule for the split (2026-12-09): Azion UI keeps the highest UI standard and is not
degraded because the API does not do its job. Only what makes sense to live in a UI is handled
here; the rest is a request to the API team. A block keeps the screen its pattern needs; where v6
has no field, the block degrades gracefully (a hidden column, a placeholder, an explicit "not
available" state) and never drops good UI to mirror the gap. A block's guidelines document its own data
contract and what the page shows when a value is missing, never an endpoint; the endpoint behind
each prop and event and the field mapping are in section (c), in
[`API_V6_GAPS_PAGES.md`](./API_V6_GAPS_PAGES.md).

## (a) Gaps the UI handles

| Gap (per the review) | Block or part | What the UI renders | Status |
| --- | --- | --- | --- |
| Every list is paged on the server | `view/view-table` and every list block | Server mode from the first line: `useCollection({ fetch })`, the filter offers only what the endpoint applies (`skills/azion-ui-lists`, Server mode contract). A refresh keeps the rows on screen and spins Refresh; skeleton rows only on a first load. | Refresh fixed in `view/view-table` and `edit/edit-variables` (F12-P12-3); a `Server` variant of `view/view-table` is a P0 item of the follow-ups |
| No OR between filters | every `PropertyFilter` on a server list | `useCollection({ propertyFiltering: { showOperations: false } })`: Match any is not offered and the tokens stay AND. | Implemented (F12-P12-4) |
| `search` is missing on some lists (every list of versions but two); `data_sources` ignores it | every `PropertyFilter` on a server list | `propertyFiltering.freeText: false` where the endpoint has no working `search`: text with no property is not accepted, so the filter never pretends to search. | Implemented (F12-P12-4) |
| `ordering` is missing on some lists (every list of versions but two) | every server table | A column is `sortable` only when the endpoint orders by it; the others keep their header without a sort button. | Documented (`skills/azion-ui-lists`) |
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
| `traffic_role` may be case-sensitive (the public sources disagree) | any filter or form with that field | The value sent is the option's value verbatim, never typed text or a lower-cased label. | Documented here |
| `id` is typed as a string and returned as an integer | every adapter | Adapters normalise every key with `String(id)`, so row keys, selections and routes stay strings. | Adapters (F12-P12-5) |
| No export of a whole result: every list is paged on the server | `view/view-table` | `exportAll` walks every page of the query for Download CSV; without it the button reads Download this page as CSV and writes the loaded page only, never passing it off as the list. | Implemented (F12-RS-2) |
| A list filters only some of the columns it shows | `view/view-table` | `filterableKeys` keeps in the `PropertyFilter` only what the endpoint filters; a note under the controls names the rest, and their columns stay. | Implemented (F12-RS-3) |
| No field says which version an environment serves | `detail/detail-version` | With no `liveVersionId`, `liveUnknownReason` makes a built version read Viewing a built version with Deploy behind a confirmation, never a Revert against an unnamed version or a Deployed tag (LiveUnknown). | Implemented (F12-RS-4) |
| A resource kind with no create endpoint, or no form in the app yet | every create route | `state/state-create-unavailable` keeps the route's heading and says what cannot be done, why, and what is still possible; NoEndpoint drops the CLI row. | Implemented (F12-RS-5) |
| A CRL gives no revoked entries, no number and no list of the workloads that use it | `view/view-revocation-lists` | Issuer, last and next update, CRL number, revoked count and the revoked entries are read from the stored PEM with `parsePemRevocationList` (`@aziontech/ui/utils/pem`); Used by is computed from the workloads whose mutual TLS names the list. No column, check or band is dropped. | Section in the block (F12-BC-3); API-14 and API-2 of `API_REQUESTS.md` |
| No environment filter on deployments, and no list of domains | `detail/detail-environment` | The app reads the deployments and domains lists and keeps the rows of this environment (or of the workload routes to it); the Deployments and Domains bands stay. | Section in the block (F12-BC-3); API-6 of `API_REQUESTS.md` |
| No purge history: no list of the purge requests an account sent | the demos Real-time Purge page | The page sends a purge and shows its own result; it draws no history screen until the API lists them (F12-OD-12). |

## (b) Requests for the API roadmap

The requests now live in [`API_REQUESTS.md`](./API_REQUESTS.md): one list by priority, each with its
screens, its reason and what the public v6 specification gives. The evidence, page by page, is in
[`API_REQUESTS_PAGES.md`](./API_REQUESTS_PAGES.md). None of them blocks Azion UI, which renders the
state of section (a) until they land. Records that name a request by its old number read it here:

| Old | Was | Now |
| --- | --- | --- |
| 1 | Usage figures for Home | API-11 |
| 2 | Identity and permissions | API-3 |
| 3 | A database's tables | API-12 |
| 4 | Function test runs and logs | API-10 |
| 5 | WAF tuning | API-9 |
| 6 | Version diff | API-7 |
| 7 | Names behind references (`id__in`) | API-8 |
| 8 | `search` and `ordering` coverage | API-8 |
| 9 | OR between filters | API-8 |
| 10 | Enum labels as data | API-15 |
| 11 | Bug: CORS "PATH" | API-15 |
| 12 | Bug: `search` ignored on `data_sources` | API-15 |
| 13 | Bug: case-sensitive `traffic_role` | API-15; the public sources disagree |
| 14 | Bug: `id` typed string, returned as integer | Fixed in most of the public schemas; the answers are not confirmed |
| 15 | Export a whole result | API-8 |
| 16 | Filter coverage | API-8 |
| 17 | The version an environment serves | API-6 |
| 18 | Create on every resource kind | API-15 |
| 19 | Certificate revocation lists | The resource exists. Entries and number: API-14. Used by: API-2 |
| 20 | Environments, their deployments and domains | The resource exists. Filters and the list of domains: API-6 |
| 21 | Purge history | API-13 |

## Recommendations left open

- A shared `useReferenceLabels` (or `TableCellReference`) that batches the lookups of API-8 and
  renders `Unknown <noun> (ID n)`: a new public part, so it needs its spec and the component flow.
- A CI check that every endpoint section (c) names exists in the pinned contract, once the contract is
  pinned (ROADMAP row 96).
