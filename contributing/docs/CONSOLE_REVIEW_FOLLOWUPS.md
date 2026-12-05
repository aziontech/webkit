# Console review follow-ups

Proposals that came out of a conformance review of a console built on `@aziontech/ui` 5.13.0 by a
coding agent (2026-12-05). The agent built one generic engine over an API contract, adapted three
blocks by hand, and delegated every form to `SchemaForm`; the strict lint preset and `doctor` found
nothing structural. The review asked why an agent that did read the docs would end in the same
place.

The documentation part of the answer is done on branch `run/console-docs` (the `SchemaForm` scope,
the product-to-block map in `skills/azion-ui-azion-resources`, "One engine, many resources", "From
an API schema to controls", the Nuxt sections, whole-page states, the server mode contract and the
contradictions the repo itself settles). This file holds what that branch did not do: code, checks,
components, block variants, and the decisions only maintainers can take. Nothing here is decided.

Each item says what was observed, where, and the proposed change. "Review" is the conformance
review; "verified here" means the claim was checked against this repository while writing the
documentation.

## P0: nothing fails when a screen does not come from a block

1. **`check` and `doctor` pass with no blocks file.**
   - Observed: the app never ran `init`; it had no `azion-ui.blocks.json`, no lint config and no
     agent files. The `check` "blocks" step only reports drift of recorded copies, so a missing or
     empty file passes (`packages/ui/docs/toolkit/CLI.md`, `check`).
   - Proposal: `doctor` and `check` fail when routed pages exist and `azion-ui.blocks.json` is
     missing or empty; the Vite plugin warns at dev time when the lint preset or the blocks file is
     absent.
2. **No runtime trace of a block.**
   - Proposal: every block root carries `data-block="<id>"`; `check --url` lists the routes with
     none, unless a waiver file names them.
3. **Cheap runtime assertions for `check --url`**, each of which would have fired on the reviewed
   console:
   - a create route that renders the rail;
   - a `textarea` whose label is Name, or any JSON textarea;
   - an option whose text equals its value and contains `_`;
   - a table cell matching `^[a-z]+(_[a-z0-9]+)+$` (a raw API code);
   - a column named after another resource that prints digits only (a bare reference ID);
   - two visible Create buttons;
   - a lone breadcrumb on a route that matches a rail row;
   - focus on `BODY` after a create page opens;
   - `html[lang]` missing;
   - an unknown path that renders no `StatusCode` or no rail.
4. **Lint rules.** The rules that pick controls (`prefer-value-control`, `prefer-date-picker`,
   `no-raw-id-input`) read template literals, so a data-driven form has nothing for them to read.
   Proposed rules:
   - `SchemaForm` in a file under `pages/`, or beside a `SaveBar`;
   - `PageTabs` inside `PageHeader`;
   - `.toLowerCase()` / `.toUpperCase()` inside a label binding;
   - a `Tag` in a table cell with no `severity`;
   - a revert, archive or delete handler with no `ConfirmDialog`.

## P0: `SchemaForm` cannot meet the form pattern

- Verified here (`packages/ui/src/components/input/schema-form/lib/schema-nodes.ts`, `widgetOf`, and
  the imports of its parts): it renders `Input`, `Textarea`, `Select`, `Switch`, `PasswordInput`,
  `Combobox`, `MultiSelect` and `AttributeEditor`. It never renders `NumberInput`, `DatePicker`,
  `RadioGroup`, `Checkbox` or `CodeEditor`. An `enum` is a `Select` of the raw values; `format:
date-time` is an unchecked text field; an array of objects or a free-form object is a JSON
  `Textarea`; a string with `maxLength` over 200 is a `Textarea`.
- Done in docs: the scope is now "schemas known only at run time", and the form pattern lists each
  limit with its repair.
- Proposal (a decision): either keep it as a run-time-only component and leave the limits
  documented, or give it the right controls (`NumberInput`, `DatePicker`, enum labels through an
  `x-enum-labels` keyword or `ui`, `CodeEditor` for JSON, a rows layout). The spec's "Decisions"
  section records why numbers and dates are text today.
- Proposal: `packages/ui/scripts/build-llms.mjs` renders only the sections in `SPEC_SECTIONS`, so the
  spec's "Schema mapping" and "ui options" tables never reach `llms/components/schema-form.md`. A
  consumer could not see what the component renders. Add those two headings to the page.
- Small: the `RequestSchema` example summary in `packages/ui/examples/schema-form/examples.json`
  still opens with "An OpenAPI request body", which reads as the use case the spec no longer names.

## P0: product names do not resolve to blocks

- Observed: block names and variants are generic (`Service`, `Policy`, `DeployableSettings`); the
  API and the rail say Workload, Firewall, Application. Verified here: of the variants a console
  needs, the Workload, Firewall and deploy rows fit only by shape (their summaries never name the
  product).
- Done in docs: the map in `skills/azion-ui-azion-resources`.
- Proposals:
  - a `products` field in `block.json` (and per variant), indexed by `search` and `search_blocks`,
    so "workload settings" or "firewall page" resolves;
  - rename or alias the generic variants once the product names are stable;
  - blocks or variants for the products with none: Connectors, Custom Pages, certificate revocation
    lists, an environment's own page;
  - done on the branch: `packages/ui/test/standards/product-map.test.mjs` fails when the map, the
    states pattern or the fragment names a block id or a variant no `block.json` has.

## P0: a shared engine has nothing to import

- Done in docs: "One engine, many resources" (the fragment and `azion-ui-azion-resources`).
- Proposals:
  - ship the type of the resource definition the section describes (noun forms, column kinds
    `link` / `id` / `status` / `time` / `reference` / `domain` / `tags`, `narrow`, hidden by
    default, the status map, row actions, the empty sentence, first-use methods, the delete
    consequence);
  - export the block parts an engine needs (the controls row of `view/view-table`, for one);
  - a `Server` variant of `view/view-table` built on `useCollection({ fetch })`.

## P1: block contracts against API v6

Reported by the review against its pinned v6 contract (156 paths). Not re-verified here, since this
repository holds no v6 contract; the first proposal is to pin one.

| Block                              | The block assumes                                                 | API v6 (per the review)                                                             |
| ---------------------------------- | ----------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `view/view-table`                  | `resources` in props; filter, sort and pages in the browser       | every list is paged on the server                                                   |
| `detail/detail-version`            | states `draft`, `deployed`, `ready`                               | ten version states, none named `deployed`; three lifecycle models                   |
| `detail/detail-resource`           | `domain`, `deploymentId`, `environment`, `createdBy`, `framework` | an application has `id`, `name`, `modules`, `debug`, `last_editor`, `last_modified` |
| `view/view-rule-list`              | `phase`, `locked`, `author` on one list                           | two endpoints (request and response rules), an `order` field, `last_editor`         |
| `view/view-file-browser`           | a `/v4/storage/...` path in its example                           | `/v6/workspace/storage/buckets/{bucket_name}/objects`                               |
| `view/view-query-editor`           | a tables listing with columns and keys                            | only `POST .../databases/{id}/query`                                                |
| `create/create-page` `CreatePurge` | a `tiered_cache` layer                                            | the layer enum is `cache` only                                                      |
| `edit/edit-resource` `DataStream`  | one flat form record                                              | `inputs[]`, `transform[]`, `outputs[]` with discriminated output types              |
| `dashboard/dashboard-home`         | usage metrics, Projects, Domains, Recents, a first name           | metrics come from GraphQL; Projects and Domains are not v6 resources                |

Proposals:

- A "Live on API v6" section in each block's guidelines: the endpoint behind every prop and event, a
  field-mapping table, and what to render when the API has no such field.
- An adapter beside each block, as storage already has.
- Mark the blocks with no v6 source (WAF tuning, invocations, function test run).
- A CI check that every endpoint a block's docs name exists in the pinned contract.
- `skills/azion-ui-azion-api` has one `/v4/` example and never names v6 (verified here).

What the API cannot supply (for the API team, from the review): usage figures for Home, identity
and permissions (so no `Forbidden` page can be decided client-side), a database's tables, function
test runs and logs, WAF tuning, a version diff, the name behind most references (`id__in` exists on
2 list endpoints), `search` on 26 of 56 lists and `ordering` on 21, no OR between filters, enum
labels only as prose.

## P1: the toolkit on Nuxt

- Verified here: `packages/ui/src/cli/doctor.js` reads `src/azion-ui.css` by a fixed path; nothing
  under `packages/ui/src/cli/` reads `nuxt.config` (a search for "nuxt" finds only ignore lists).
- Done in docs: the Vite-to-Nuxt table in the fragment and in `packages/ui/docs/toolkit/CLI.md`.
- Proposals: `init`, `add`, `css` and `doctor` detect `nuxt.config` and resolve `srcDir`; `add`
  prints no route for a file-routed app; a check that cannot run prints "not checked" instead of
  FAIL, WARN or silence.

## P1: decisions for maintainers (contradictions the repo does not settle)

The branch fixed the three the repository itself settles: the create button in a `PageHeader` is
`medium` (lint `azion-ui/consistent-header-action-size`, the `view/view-table` SFC, and the
navigation skill's own description), the create label is `Create <Object>` in the microcopy summary
(its rule 2 and table), and a failed create is the danger `Alert` of `create/create-page` section H
(its SFC renders no error toast). These are left:

| Topic                      | One place says                                                                                                | Another says                                                                                                    |
| -------------------------- | ------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Detail page header         | `.specs/page-header.md`: `PageHeader` has a `tabs` slot and a DetailPage example for a resource detail page   | `skills/azion-ui-navigation`: "A tabbed page renders no `PageHeader`"; `detail/detail-resource` uses `PageTabs` |
| Active tab                 | `skills/azion-ui-navigation`: "The active tab lives in the URL (`?tab=`)"                                     | the same skill and `detail/detail-resource`: each tab is its own page, its own route                            |
| A 403                      | `skills/azion-ui-azion-api`: "A 401 or 403 signs the person out"                                              | `state/state-error-page` `Forbidden`: a page inside the shell                                                   |
| An ended session           | `state/state-error-page` `SessionExpired`                                                                     | `auth/auth-sign-in` `SessionExpired` (the card notice), and the `Session` wires of `state/state-page-skeleton`  |
| Token storage              | `auth/auth-sign-in` guidelines: never a cookie the app's server can read                                      | `skills/azion-ui-azion-api`: a server-readable cookie is right with a backend session                           |
| A refresh                  | `skills/azion-ui-tables`, Refresh: keep the rows on screen while refreshing                                   | `view/view-table` passes `loading \|\| fetching` to `DataTable`, which draws skeleton rows on every fetch       |
| Create label in block copy | `skills/azion-ui-microcopy`: `Create Network List`                                                            | block copy: "Create domain", "Create resource", "Create database"                                               |
| Empty list                 | `skills/azion-ui-lists` and the `view/view-table` SFC: `empty` is an `EmptyState` card with the create action | `view/view-table` guidelines: an account that never created the resource uses `state/state-first-use`           |
| Validation timing          | `skills/azion-ui-form`: on submit                                                                             | `SchemaForm` default: `validate-on="blur"`                                                                      |
| Rail depth                 | rule `azion-ui-navigation-levels`: a product with more than three resources drills                            | `shell/shell-console` sample lists five or more flat rows under a group (per the review; not re-verified)       |

For the session row, one paragraph repeated in the three blocks should say which surface is used
when. The states pattern currently tells the reader the 403 and session answers are open.

## P1: variants the detail blocks lack

- `detail/detail-resource` ships no Loading, LoadError or NotFound variant (verified here: its
  variants are Resource, Service, Policy, ResourceVersions, ResourceBuild, ServiceOverview,
  Application, NoDeployment, FirstDeploy, ResourceBuildConnected, ApplicationBuild). A detail page
  therefore has no drawn loading or failed state; the reviewed console drew five bars.
- `detail/detail-version` has `NotFound` and `Creating` but no Loading or LoadError; its first paint
  is `state/state-page-skeleton` `VersionDetail`.

## P2: rules that exist only as prose

| Rule                                         | Why it was missed                                                    | Proposal                                                                              |
| -------------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| A reference shows its name                   | the api-data pattern sketches the lookup and ships nothing           | `TableCellReference` or `useReferenceLabels`, batched, with `Unknown <noun> (ID n)`   |
| One status chip per row; a category is quiet | `Tag` defaults to the primary variant                                | `TableCellCategory`; the lint rule on a `Tag` in a cell with no severity              |
| Focus the `h1` on a browse page              | the example is a per-page `onMounted`, wrong for a shared page       | `ConsoleLayout` focuses the first `h1` on route change, or ship `useRouteFocus()`     |
| A first-level page passes no trail           | the breadcrumb accepts one item silently                             | a dev warning in `ConsoleLayout.Breadcrumb`                                           |
| Shell regions marked required                | Create, Agent and System status have no stated target or data source | state the wiring of each and the allowed omission in `shell/shell-console` guidelines |
| `PropertyFilter` in server mode              | `propertyFilterProps` does not carry `showOperations` or `freeText`  | options on `useCollection` (`propertyFiltering.operations`, `freeText`) that set both |

The last row corrects the review, which asked for new options to hide Match any and free text:
`PropertyFilter` already has `showOperations` and `freeText` (`.specs/property-filter.md`). What is
missing is a way to set them once on the collection.

## P2: blocks hard-code English copy

- Observed by the review: `auth/auth-sign-in` keeps every string of its token card inline, its frame
  exposes `labels` without saying they are required, and `dashboard/dashboard-home` keeps its tile
  labels in the SFC, while rule `azion-ui-strings` asks for locale-aware copy. Adapting a block for
  three locales meant retyping it, which is where an untranslated top bar came from.
- Proposal: every block takes a typed `labels` prop or ships its own catalog, documented under
  "Data"; lint literal user-facing strings in files recorded in `azion-ui.blocks.json`.

## P2: findings on the design system itself

- axe `region` on the navigation header of `ConsoleLayout` (63 of 72 screens in the review).
- axe `empty-table-header` on the `DataTable` action column (23 screens).
- `azion-ui/require-authoring-standards` produced 94 of the 102 problems the strict preset reported
  on the app, 91 of them "Comment in implementation code". It reads as a rule for component
  authors: decide whether the consumer preset should carry it.
- `sync` and `init` copy only `skills/*/SKILL.md`, so a skill cannot ship a reference file beside
  it; the product map had to be a skill of its own.
