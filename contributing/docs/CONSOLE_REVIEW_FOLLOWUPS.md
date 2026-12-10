# Console review follow-ups

Proposals that came out of a conformance review of a console built on `@aziontech/ui` 5.13.0 by a
coding agent (2026-12-05). The agent built one generic engine over an API contract, adapted three
blocks by hand, and delegated every form to `SchemaForm`; the strict lint preset and `doctor` found
nothing structural. The review asked why an agent that did read the docs would end in the same
place.

The documentation part of the answer is on the 6.0 branch since 2026-12-08 (the `SchemaForm` scope,
the product-to-block map (now `skills/azion-ui-product-screens/references/console-screens.md`), "One engine, many resources", "From
an API schema to controls", the Nuxt sections, whole-page states, the server mode contract and the
contradictions the repo itself settles). This file holds what that branch did not do: code, checks,
components, block variants, and the decisions only maintainers can take. The four P0 groups were
decided on 2026-12-10 (F12-P0-1 to F12-P0-4) and their Azion UI part is done; the P1 and P2 items
are not decided.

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

**Done 2026-12-10 (F12-P0-1, ROADMAP M2.10 row 94).** `doctor` and `check` fail when routed pages
exist and `azion-ui.blocks.json` is missing or empty, and the Vite plugin warns at dev time about it
and a missing lint config. Every block root carries `data-block="<id>"` (`check:blocks` fails a
root without it). `check --url` lists routes with no block unless `azion-ui.waivers.json` names
them, and runs the assertions above: the failing ones are errors, the heuristic ones (bare
reference, create route with the rail, lone breadcrumb) warnings. The five lint rules ship as
warnings in `recommended`. Left: row 100 (block findings of the new rules) and row 101 (the console
adopts the checks).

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

**Done 2026-12-10 (F12-P0-2).** `SchemaForm` stays a run-time-only component. An `enum` takes its
option text from `x-enum-labels`, `ui[path].labels` or a `oneOf` of `{ const, title }`, and a JSON
field is a `CodeEditor` loaded on demand. Numbers and dates keep the spec's Decisions (a
`NumberInput` would hide a missing required number; a `DatePicker` would weigh on every form); the
rows layout waits for a design sample (row 99). `llms/components/schema-form.md` now carries Schema
mapping and ui options, and the `RequestSchema` summary no longer reads as a use case.

## P0: product names do not resolve to blocks

- Observed: block names and variants are generic (`Service`, `Policy`, `DeployableSettings`); the
  API and the rail say Workload, Firewall, Application. Verified here: of the variants a console
  needs, the Workload, Firewall and deploy rows fit only by shape (their summaries never name the
  product).
- Done in docs: the map, now `skills/azion-ui-product-screens/references/console-screens.md`.
- Proposals:
  - a `products` field in `block.json` (and per variant), indexed by `search` and `search_blocks`,
    so "workload settings" or "firewall page" resolves;
  - rename or alias the generic variants once the product names are stable;
  - blocks or variants for the products with none: Connectors, Custom Pages, certificate revocation
    lists, an environment's own page;
  - done on the branch: `packages/ui/test/standards/product-map.test.mjs` fails when the map, the
    states pattern or the fragment names a block id or a variant no `block.json` has.

**Done 2026-12-10 (F12-P0-3).** `block.json` and each variant carry `products` (official names,
checked by `test/catalog/block-products.test.mjs`); `search`, `search_blocks` and the CLI score a
product like an intent and point the card at its variant. Generic variants keep their names and
take aliases: `Workload`, `WorkloadOverview`, `Firewall`, `WorkloadSettings`, `FirewallSettings`
and `CreateWorkload`, read by `get_block` and `add --variant`. Left: blocks for Connectors, Custom
Pages, CRLs and an environment's page (row 98).

## P0: a shared engine has nothing to import

- Done in docs: "One engine, many resources" (the fragment and the console screens map).
- Proposals:
  - ship the type of the resource definition the section describes (noun forms, column kinds
    `link` / `id` / `status` / `time` / `reference` / `domain` / `tags`, `narrow`, hidden by
    default, the status map, row actions, the empty sentence, first-use methods, the delete
    consequence);
  - export the block parts an engine needs (the controls row of `view/view-table`, for one);
  - a `Server` variant of `view/view-table` built on `useCollection({ fetch })`.

**Done 2026-12-10 (F12-P0-4).** `@aziontech/ui/utils/resource-definition` exports
`ResourceDefinition` and `defineResource`; `view/view-table` exports its controls row and row menu
as typed parts and takes an optional `fetch`, shown by its `Server` variant. A public
`CollectionControls` component was not added: the row is a block part an engine copies. Left: the
API's labels per status code (row 102).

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

## Second pass: screen-by-screen validation against the baselines (2026-12-05)

After the console was rebuilt from blocks, six agents compared every screen with
`apps/visual/baselines/blocks/<group>/<id>/` (light 1280, dark 1280, dark 390), read each block's
guideline and SFC, and exercised the write paths against the live API v6. The screens match their
blocks; what follows is what the agents could not settle from this repository. Paths are relative to
`packages/ui`. Nothing here is decided.

The documentation items come first because they cost the least; the component and block defects
after them each name the workaround the console carries today.

### V1.1 Contradictions

| Files                                                                                                                                         | Conflict                                                                                                                                                                                                                                                                                                               |
| --------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `blocks/detail/detail-resource/guidelines.md` (Accessibility), `blocks/edit/edit-resource/guidelines.md` §B, `llms/components/page-header.md` | The first says the page's only `h1` is the hidden resource name; the second requires a `PageHeader` in the Settings tab; the third says `PageHeader` renders the page's only `h1`. The variants disagree too (`resource-versions.vue` uses `PageHeader`, the Application variant `Subheader`), and so do the baselines |
| `skills/azion-ui-lists/SKILL.md` §4, `blocks/view/view-table/guidelines.md`, `blocks/state/state-first-use/guidelines.md`                     | The no-match title, whether empty keeps the controls, and whether the error `Alert` sits above the table or replaces it                                                                                                                                                                                                |
| `skills/azion-ui-usage/SKILL.md` ("Showing a value"), `skills/azion-ui-tables/SKILL.md`                                                       | Resource state is `StatusIndicator`, never a coloured `Tag`; `TableCellStatus` is a coloured `Tag` and the default list uses it                                                                                                                                                                                        |
| `blocks/create/create-drawer/guidelines.md` D to G, `skills/azion-ui-form/SKILL.md` (create drawer)                                           | Separate `Field` controls against Cards and rows                                                                                                                                                                                                                                                                       |
| `blocks/create/create-page/guidelines.md` H and its Do list                                                                                   | A failed request shows an `Alert` and nothing only in a toast, against "on failure, an error toast with Retry"                                                                                                                                                                                                         |
| `blocks/edit/edit-variables/guidelines.md` (`loading`), `skills/azion-ui-tables/SKILL.md`                                                     | The table shows its loading state while refreshing, against keeping the rows on screen                                                                                                                                                                                                                                 |
| `blocks/auth/auth-sign-in/guidelines.md`                                                                                                      | RejectedToken: a danger notice under the heading (States) against on the field with no notice (section R). It also forbids a cookie the app's server can read, while `skills/azion-ui-azion-api` describes a same-origin edge proxy                                                                                    |
| `blocks/state/state-page-skeleton/guidelines.md`, `blocks/dashboard/dashboard-home/guidelines.md`                                             | Both claim the Home loading state, and their baselines differ                                                                                                                                                                                                                                                          |
| `blocks/shell/shell-console/guidelines.md` L, the AGENTS block                                                                                | The shell mounts `Toaster`, against `ToastPlugin` mounts the region                                                                                                                                                                                                                                                    |
| `blocks/view/view-query-editor/guidelines.md` §K, `skills/azion-ui-layout/SKILL.md` §2                                                        | The measure and bar position of the create-database page                                                                                                                                                                                                                                                               |

### V1.2 Gaps

- **Reduced states.** No block says what to render when the API lacks its data: the shell without an
  agent or system status, the rule list without `active` or a locked rule, first use with one
  method and no promos, a server-mode list that cannot filter by a column the block names, Download
  CSV in server mode, a version page when the API cannot tell which version is in use.
- **Create route with no form or no create endpoint.** No guideline and no `state/*` block.
- **Read-only.** No read-only state for a rule list whose parent version cannot change, nor for a
  version of a resource whose editing lives on the Settings tab.
- **Loading.** `edit/edit-function` has no page loading state and no word on where its `h1` goes;
  the FunctionInstance drawer has no pending or load-error state for Edit.
- **Shortcuts and editors.** `llms/components/code-editor.md` says nothing about app shortcuts
  against Monaco's keybindings; the query editor and rule builder guidelines promise Ctrl Enter
  "from any field".
- **Breadcrumbs.** Two breadcrumbs on one page need distinct names
  (`llms/components/breadcrumb.md`, `blocks/view/view-file-browser/guidelines.md` §E).
- **Server rendering.** Opening a drawer from a URL flag must happen on mount, never during server
  render (`blocks/edit/edit-variables/guidelines.md`). A `defineProps` type import in Nuxt must be
  relative (Nuxt section of the usage skill).
- **Fieldsets.** Do not render `SettingsGroup` conditionally as a direct child of a `fieldset`
  (`skills/azion-ui-form`, `skills/azion-ui-create-surface`).
- **Plurals.** With vue-i18n the named `n` must equal the plural count (`skills/azion-ui-microcopy`
  or rule `azion-ui-strings`).
- **API data.** No rule separates a reference whose lookup failed from an ID that does not exist;
  both read "Unknown" (`skills/azion-ui-api-data`).
- **Small ones.** The phone behaviour of the creation bar is only in the SFC; the error page does
  not say it centres vertically; the Create action of the shell has no documented handler; the
  header language switch is only in `llms/components/language-select.md`;
  `blocks/edit/edit-function/guidelines.md` names one of the two Monaco worker paths; the first-use
  command `Input` size differs between guideline and part.

### V2.1 Components

| Component                                         | Problem                                                                                                                           | In the console                                                                      |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `PageHeader`                                      | Always renders an `h1`; no way to use it as a tab heading under the page's own `h1`                                               | A tab has the tab name as its `h1`                                                  |
| `Toast` in a Vite dev server                      | The app's `toast()` and the mounted region load two copies of the store (prebundled and source), so no toast renders              | Worked around: `optimizeDeps.exclude: ['@aziontech/ui']`                            |
| `CodeEditor`                                      | An app shortcut such as Ctrl Enter never fires with focus in Monaco; there is no `submit` hook                                    | Worked around: a Monaco command registered on `ready`                               |
| `Select`                                          | Ctrl Enter on a focused trigger opens the list instead of submitting the form                                                     | Open                                                                                |
| `Select.Item`                                     | An icon in the footer slot never renders                                                                                          | Open                                                                                |
| `PropertyFilter`                                  | After a token is added the suggestion list reopens over the token row; Enter on a typed property name makes a free-text token     | Open                                                                                |
| `useCollection` with `routerAdapter`, server mode | Every sort or filter change fetches twice                                                                                         | Open                                                                                |
| `StatTile` in a chartless group                   | A `null` value draws a "No data" chart band and grows the tile; the guideline says it reads as a dash                             | Open                                                                                |
| `LanguageSelect`                                  | Always shows search, against the rule that search starts past 7 options                                                           | Open                                                                                |
| `TableCellStatus`                                 | No loading state                                                                                                                  | Open                                                                                |
| `SettingsGroup`                                   | The copy-link button is named "Copy link to Advanced", colliding with the "Advanced" disclosure by accessible name                | Open                                                                                |
| `ConsoleLayout`                                   | Navigation header, footer and account sit outside a landmark (axe `region`, 48 screens)                                           | Done (F12-KF-3, the Sidebar `nav` landmark); the re-run of F12-AX finds no `region` |
| `DataTable`                                       | The action column `th` has no accessible name (axe `empty-table-header`); `TableBody` warns "Transition renders non-element root" | Header named (F12-KF-3); the Transition warning is not an axe finding               |
| Focused bar account button                        | axe `label-content-name-mismatch`                                                                                                 | Done (F12-AX-1)                                                                     |
| Monaco theme                                      | One token fails contrast (axe `color-contrast`)                                                                                   | Done (F12-AX-3)                                                                     |
| Component                                         | Problem                                                                                                                           | In the console                                           |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| `PageHeader`                                      | Always renders an `h1`; no way to use it as a tab heading under the page's own `h1`                                               | A tab has the tab name as its `h1`                       |
| `Toast` in a Vite dev server                      | The app's `toast()` and the mounted region load two copies of the store (prebundled and source), so no toast renders              | Worked around: `optimizeDeps.exclude: ['@aziontech/ui']` |
| `CodeEditor`                                      | An app shortcut such as Ctrl Enter never fires with focus in Monaco; there is no `submit` hook                                    | Worked around: a Monaco command registered on `ready`    |
| `Select`                                          | Ctrl Enter on a focused trigger opens the list instead of submitting the form                                                     | Open                                                     |
| `Select.Item`                                     | An icon in the footer slot never renders                                                                                          | Open                                                     |
| `PropertyFilter`                                  | After a token is added the suggestion list reopens over the token row; Enter on a typed property name makes a free-text token     | Open                                                     |
| `useCollection` with `routerAdapter`, server mode | Every sort or filter change fetches twice                                                                                         | Open                                                     |
| `StatTile` in a chartless group                   | A `null` value draws a "No data" chart band and grows the tile; the guideline says it reads as a dash                             | Open                                                     |
| `LanguageSelect`                                  | Always shows search, against the rule that search starts past 7 options                                                           | Open                                                     |
| `TableCellStatus`                                 | No loading state                                                                                                                  | Open                                                     |
| `SettingsGroup`                                   | The copy-link button is named "Copy link to Advanced", colliding with the "Advanced" disclosure by accessible name                | Open                                                     |
| `ConsoleLayout`                                   | Navigation header, footer and account sit outside a landmark (axe `region`, 48 screens)                                           | Open                                                     |
| `DataTable`                                       | The action column `th` has no accessible name (axe `empty-table-header`); `TableBody` warns "Transition renders non-element root" | Open                                                     |
| Focused bar account button                        | axe `label-content-name-mismatch`                                                                                                 | Open                                                     |
| Monaco theme                                      | One token fails contrast (axe `color-contrast`)                                                                                   | Done (lane MK, F12-MK-2, F12-MK-3)                       |

### V2.2 Blocks

| Block                                                                                        | Problem                                                                                                                                                                            | In the console                                                                                  |
| -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `create/create-drawer` `form-drawer.vue`, and every `fieldset` with `SettingsGroup` children | In Chromium 159 a child inserted into a `fieldset` in the same frame as a text change inside a `@container` child loses its layout box: fields vanish                              | Worked around in the function instance drawer (a wrapper `div`); the block should wrap its slot |
| `edit/edit-function` `lib/function-editor.ts`                                                | `structuredClone` on reactive data throws `DataCloneError`                                                                                                                         | Worked around: JSON clone                                                                       |
| `view/view-query-editor`                                                                     | `useShortcuts('meta+enter')` never fires inside Monaco; `create-database-page.vue` does not put its `SaveBar` at the bottom and uses a different measure from `create/create-page` | Worked around                                                                                   |
| `view/view-file-browser`                                                                     | Its path `Breadcrumb` uses the default landmark name and duplicates the layout's breadcrumb                                                                                        | Worked around: its own name                                                                     |
| `view/view-file-browser` `upload-dialog.vue`                                                 | The label breaks once translated with vue-i18n plurals ("Upload 1 files" with no file)                                                                                             | Worked around                                                                                   |
| `state/state-error-page`                                                                     | The reference line assumes a short ID; a UUID leaves the separator hanging at 1280 and breaks mid-value at 390                                                                     | Open                                                                                            |
| `dashboard/dashboard-home`                                                                   | Recents show a skeleton and an error band with the remote panels although they are local                                                                                           | Open                                                                                            |
| `create/create-drawer` `rules-page.vue`                                                      | Uses the `Select.Item` footer icon that never renders                                                                                                                              | Open                                                                                            |

### V2.3 Tooling and gates

- Lint (`azion-ui/require-authoring-standards`) forbids every comment in implementation code, which
  rules out the file header a project may require (`@never`, `@adr`). Allow a file-level JSDoc
  header.
- The Vue SFC compiler cannot resolve a `defineProps<Imported>()` type through the `~` alias in a
  Nuxt app; three field parts crashed at run time while `vue-tsc` was clean. Nothing in the docs or
  lint warns.
- `azion-ui.blocks.json` checksums go stale as soon as a copied part is fixed; `check` then reports
  drift for a fix the block itself needs.
- The visual baselines cover only the default state of most blocks (no Empty, Loading, Error,
  NoMatch, RequiredFields, leave dialog, DangerZone, PersonalToken sign-in, CreatePurge, query
  editor, file selection). Agents judged those states from the SFC alone.

## Status after the P1 and P2 lane (2026-12-10)

Done (decisions F12-P12-1 to F12-P12-12 in `DECISIONS.md`): the "Live on API v6" sections and
adapters of the P1 table, the `/v6/` paths in `skills/azion-ui-azion-api`, the CreatePurge layer
and the file-browser path; the Nuxt toolkit; the detail variants; the 403 and session rows of the
decisions table; the refresh row; the `useCollection` options for `PropertyFilter`; the `DataTable`
action column name; the `Select.Item` footer icon; the V2.2 defects of edit-function, the file
browser breadcrumb, the error page reference line, the Home Recents and the create drawer
fieldset; the sign-in and create-page contradictions of V1.1; the vue-i18n plural note. The API
gaps are split in `API_V6_GAPS.md`.

Left, each with a recommendation for the maintainers:

| Item                                                 | Recommendation                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Detail page header and active tab                    | A tabbed detail page keeps one `h1` (the resource name, in `PageTabs`' heading row) and each tab is its own route; `PageHeader` gains a heading level option for a tab heading (V2.1), so the Settings tab of `edit/edit-resource` stops drawing a second `h1`.                                                                                                                                                                                   |
| Create label in block copy                           | Follow the microcopy rule (`Create <Object>`, sentence case for the object: "Create domain") and fix the skill's `Create Network List` example, not the blocks.                                                                                                                                                                                                                                                                                   |
| Empty list                                           | Keep both and say when: `state/state-first-use` when the account never created the resource (a first visit), the table's `EmptyState` card when the list was emptied or the filter set holds nothing.                                                                                                                                                                                                                                             |
| Validation timing                                    | Keep "on submit" for forms built from blocks; `SchemaForm` defaults to `blur` because its schema is unknown at build time. State the exception in its spec rather than change the default.                                                                                                                                                                                                                                                        |
| Rail depth                                           | Re-check the `shell/shell-console` sample against `azion-ui-navigation-levels`; drill any product group over three resources.                                                                                                                                                                                                                                                                                                                     |
| `TableCellStatus` against `StatusIndicator` (V1.1)   | Resource state is `StatusIndicator`; `TableCellStatus` renders a `StatusIndicator` for a resource state and keeps the `Tag` only for a job outcome. Needs a spec change of the table cell presets.                                                                                                                                                                                                                                                |
| Shell regions marked required                        | State in `shell/shell-console` guidelines the data source of Create, Agent and System status and that a console with no source omits the region.                                                                                                                                                                                                                                                                                                  |
| Blocks hard-code English copy                        | A typed `labels` prop per block, with English defaults in its own catalog, starting with `auth/auth-sign-in` and `dashboard/dashboard-home`; lint literal user-facing strings in files recorded in `azion-ui.blocks.json`. A cross-block change: its own lane.                                                                                                                                                                                    |
| axe `region` on `ConsoleLayout`                      | Make the sidebar root a landmark (`aside` with the navigation name) so its brand header and account footer sit in it. It changes the landmark tree of every console screen and their ARIA snapshots: do it with the snapshot refresh.                                                                                                                                                                                                             |
| `require-authoring-standards` in the consumer preset | Done 2026-12-10 (F12-CL-4): the rule stays in the presets, because ten shipped consumer rules name it as their gate; the consumer rule accepts one tagged, file-level JSDoc header (V2.3).                                                                                                                                                                                                                                                        |
| Skills that ship reference files                     | Let `sync` and `init` copy a skill's whole folder, so the product map can live beside `azion-ui-azion-resources`.                                                                                                                                                                                                                                                                                                                                 |
| Remaining V2.1 components                            | `CodeEditor` `submit` hook (Ctrl Enter inside Monaco), `Select` trigger passing Ctrl Enter to the form, `PropertyFilter` suggestion reopening, double fetch with `routerAdapter`, `StatTile` dash for `null`, `LanguageSelect` search threshold, `TableCellStatus` loading, `SettingsGroup` copy-link name: each is a spec change of its component.                                                                                               |
| Remaining V1.2 gaps and V2.3                         | The read-only rule list, the edit-function loading state and the query editor's tables not available state are done (see below). Left: a read-only version of a resource whose editing lives on the Settings tab, the FunctionInstance drawer's pending and load-error states, the `defineProps` type import through `~` in Nuxt (a doctor check), checksums that go stale after a fix in a copied part, and baselines of the non-default states. |

## Status after the console-shell lane (2026-12-10)

Done (decisions F12-CS-1 to F12-CS-4 in `DECISIONS.md`):

- Route focus: `ConsoleLayout` focuses the new page's first `h1` after every route path change, in one place; pages no longer do it in `onMounted` (`rules/azion-ui-keyboard.md` says so). Tests: `console-layout.test.ts` › focus on route change.
- One-crumb trail: `ConsoleLayout.Breadcrumb` warns in development when its trail holds one crumb and no control. Tests: `console-layout.test.ts` › one-crumb trail in development.
- Toast region: `shell/shell-console` renders no `Toaster`; the app's `ToastPlugin` mounts the one region, and a second `Toaster` no longer changes the plugin's `duration`. Tests: `toast.test.ts` › a second Toaster beside the plugin; `shell-console.test.ts` › mounts no toast region of its own.

Not done here: the axe `region` row is lane `fase12/kit-fixes` (the Sidebar root as a named `nav` landmark); re-run the a11y harness over the console blocks after the lanes merge, and refresh the ARIA snapshots there.

## Status after lane NP (2026-12-10)

Done (decisions F12-NP-1 to F12-NP-6 in `DECISIONS.md`, contract and review in
`packages/ui/docs/reviews/new-parts-np.md`): the two P2 rows "A reference shows its name" and "One
status chip per row; a category is quiet" ship as parts. `useReferenceLabels`
(`@aziontech/ui/use-reference-labels`) batches the lookup of the ids on screen and tells a missing
id (`Unknown <noun> (ID n)`) from a failed lookup (`Name unavailable (ID n)`); no
`TableCellReference` (F12-NP-4). `TableCellCategory` (`@aziontech/ui/table-cell-category`) draws a
category in one neutral colour; ten blocks use it, and `detail/detail-version` resolves its Function
column through `useReferenceLabels`. `skills/azion-ui-api-data` § 2 and `skills/azion-ui-tables`
teach both.

Left:

| Item                                    | Recommendation                                                                                                                                             |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Lint rule on a category `Tag` in a cell | `azion-ui/prefer-table-cell-category`: a `Tag` with no `severity` (or a constant one) inside a `#cell-*` slot of `DataTable` suggests `TableCellCategory`. |
| Visual baselines of the touched screens | Regenerate with `baselines-regenerate` once the branch is pushed: the CellPresets example and the eleven blocks changed pixels (F12-NP-6).                 |
| Recorded block copies in `apps/demos`   | `apps/demos/src/blocks/table-view.deployments.ts` still maps `environmentSeverity`; re-record the demos from the blocks when the lane merges.              |
| Raises of `config-provider` and pt-BR   | The two `referenceLabels` strings raise `config-provider` and `locales-pt-BR` by 0.1 KB each; the `Budget-raise:` lines wait for the owner (R4-OD-3).      |

## Status after the CLI leftovers lane (2026-12-10)

Done (decisions F12-CL-1 to F12-CL-5 in `DECISIONS.md`): the pre-commit hook `init` writes lints the
resolved app source (`src/`, the Nuxt `srcDir`, `app/` or the root) and an earlier hook is pointed
there; the Vite plugin's default sources file is `<src>/azion-ui.sources.css` of the project, so
Nuxt takes `azionUi()`; `init` edits a plain `nuxt.config` (with a dry-run diff) and refuses any
other shape with the lines to merge; `require-authoring-standards` stays in the consumer presets
and accepts a tagged file header; `apps/icons-gallery` passes its own lint.

## Status after the block-states lane (2026-12-10)

Done (decisions F12-BS-1 to F12-BS-4 in `DECISIONS.md`):

- **Query editor, tables not available (V1.2 reduced states).** `view/view-query-editor` takes
  `tablesUnavailableReason` and draws Tables not available with Open editor and Retry, in the
  pane and the side panel, instead of No tables yet (variant TablesUnavailable).
- **Read-only rule list (V1.2 read-only).** `view/view-rule-list` takes `readonly` and
  `readonlyReason`: a Read-only tag and notice, no reorder, switch, edit or Add rule (variant
  Readonly).
- **Function editor loading (V1.2 loading).** `edit/edit-function` has Loading and LoadError on
  the block data contract (`loading`, `error`, `retry`; the save flags are now `saving` and
  `saveError`), and its guidelines say where the `h1` goes.

Still open from V1.2 and V2.3: the read-only version of a resource whose editing lives on the
Settings tab, the FunctionInstance drawer's pending and load-error states, and the V2.3 tooling
items (the Nuxt `~` type import, stale checksums, baselines of the non-default states).

## Status after the block-states-2 lane (2026-12-10)

Done (decisions F12-BS2-1 to F12-BS2-5 in `DECISIONS.md`):

- **Read-only version settings (V1.2 read-only).** `detail/detail-version` draws the Settings tab of
  a version that is not a draft as values with a Read-only tag and a notice (`readonlyReason`), not
  as disabled controls (variants Deployed, UnknownState).
- **FunctionInstance drawer (V1.2 loading).** `create/create-drawer` takes `edit-key`,
  `instance-loading` and `instance-error` and emits `edit` and `retry`: skeletons, or a danger
  alert with Retry, and Save disabled with its reason (variants InstanceLoading, InstanceError).
- **V2.3 tooling.** `doctor` warns on a `defineProps` type imported through a Nuxt alias; `check`
  ignores a copy already equal to the canonical block, and `diff --accept` refreshes the recorded
  checksums; a variant marked `"visual": true` gets styled baselines at light 1280 and dark 390.
  Left: the baselines of the 28 marked states are recorded only by `/baselines-regenerate` on a
  pushed branch (until then those shots report as pending, not failed), and the other non-default
  states wait to be marked.

## Status after the console-calls lane (2026-12-10)

Decided by the best recommendation and built (decisions F12-CC-1 to F12-CC-7 in `DECISIONS.md`);
`contributing/docs/reviews/console-calls-memo.md` gives one paragraph per call (what, why, how to
revert) for the owner to confirm. These are the rows of "Left" in the P1 and P2 lane status, and
the matching rows of "P1: decisions for maintainers":

- Detail page header (F12-CC-1): one `h1` per tabbed page, the resource name, before the tabs (screen-reader only where the breadcrumb shows it); a tab's heading is a level 2 through the new `PageHeader` `headingLevel`, so the Settings tab of `edit/edit-resource` no longer draws a second `h1`. Test: `src/test/blocks/tabbed-page-headings.test.ts`.
- Active tab (F12-CC-2): the tab lives in `?tab=`, not in a path segment, because a path change runs the shell's route focus (F12-CS-1) and would pull focus off the tab list. This departs from the earlier recommendation of one route per tab, for that reason.
- Create label (F12-CC-3): sentence case everywhere (`Create function`); the skills now match the blocks.
- Empty list (F12-CC-4): `state/state-first-use` for an empty first-level module list with ways to start, the empty card for every other list.
- Validation timing (F12-CC-5): `SchemaForm` validates on submit by default; the earlier recommendation (keep `blur`, state the exception) was not taken, because the form pattern's own timing is the better default and SchemaForm is unreleased.
- Rail depth (F12-CC-6): the sample conforms; the rule now says a group title is a category and the threshold counts one product's resources.
- `TableCellStatus` against `StatusIndicator` (F12-CC-7): `TableCellStatus` renders a `StatusIndicator`, gains `loading` (the V2.1 "`TableCellStatus` loading" item) and drops `icon`; a category is a `Tag`. A job outcome is a status too, so the earlier split (a `Tag` for a job outcome) was not kept: one look per fact.
  Not done here: `useReferenceLabels` / `TableCellReference` / `TableCellCategory`, the shell regions, the block copy catalogs, the axe `region` row, the consumer preset, skill reference files and the other V2.1 and V1.2 rows stay as listed above. The visual baselines of the tabbed blocks (screen-reader headings only, no pixel change expected) and of every status column (dot instead of chip) need a refresh after merge.

## Status after lane PV (2026-12-10)

Done (decisions F12-PV-1 to F12-PV-13 in `DECISIONS.md`):

- V2.1 components: `CodeEditor` emits `submit` on Ctrl or Cmd Enter, inside Monaco too (F12-PV-1);
  a closed `Select` or `MultiSelect` trigger passes Ctrl or Cmd Enter to the page instead of opening
  (F12-PV-2); `PropertyFilter` closes its list after a token is added, and Enter on a whole property
  name starts a filter on that property (F12-PV-3); `useCollection` with `routerAdapter` fetches once
  per change (F12-PV-9); `StatTile` with no trend values reads as a dash, with no chart band
  (F12-PV-4); `LanguageSelect` shows search only past seven options (F12-PV-5); `TableCellStatus`
  `loading` comes from lane console-calls (F12-CC-7), so this lane's own version is reverted (F12-PV-6); `SettingsGroup` names its button "Copy section link", described by the
  heading (F12-PV-7); `PageHeader` takes `headingLevel` (F12-PV-8).
- P2 "blocks hard-code English copy": `auth/auth-sign-in`, its token card and
  `dashboard/dashboard-home` read every string from a typed catalog and take `labels` (F12-PV-13).
- `azion-ui/prefer-table-cell-category` flags a `Tag` that is the whole content of a table cell and
  has no or a constant severity (F12-PV-11).
- `sync` and `init` ship every Markdown file of a skill's folder, so a skill can keep reference
  files beside `SKILL.md` (F12-PV-12).
- `apps/demos/src/blocks/table-view.deployments.ts` is re-recorded from the block (F12-PV-10).

Left:

| Item                                       | Recommendation                                                                                                                                                                 |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Product map as a reference file            | `skills/azion-ui-azion-resources` stays a skill: the docs site renders only `SKILL.md`, so a reference file would drop off its page. Move it once the site renders references. |
| Lint of literal strings in recorded blocks | Not built: the catalogs come first; lint a block once every block carries one.                                                                                                 |
| `labels` on the other blocks               | Every other block takes a catalog when its copy is next touched (`contributing/rules/blocks.md`).                                                                              |
| `MultiSelect` Ctrl Enter                   | Covered by the shared trigger composable and the `Select` test; no test of its own.                                                                                            |
| Visual baselines of the touched screens    | Regenerate with `baselines-regenerate` once the branch is pushed (StatTile empty, the three blocks).                                                                           |

## Status after the followups-sweep lane (2026-12-10)

Every item still open in this file, in ROADMAP and in the lanes not merged yet is now one list,
classified, in `contributing/docs/reviews/f12-open-items.md` (decisions F12-FU-1 to F12-FU-4). Done
here: the shell's Create links to the create hub, and its guidelines name the source of Create,
Agent and the status foot (the P2 row "Shell regions marked required"); the first-use command size,
Home's loading owner, the drawer opened from a URL flag, two breadcrumbs on one page and the
`fieldset` wrapper (V1.1 and V1.2). The account button's initials against its name (V2.1) was tried
and left for the owner: axe compares the visible text, so hiding the avatar does not satisfy it.

## Status after the a11y-sweep lane (2026-12-10)

Done (decisions F12-AX-1 to F12-AX-12 in `DECISIONS.md`): the a11y harness now also runs axe
`label-content-name-mismatch` (label in name, WCAG 2.5.3), which axe marks experimental and the tag
filter had skipped. The sweep over every block and example, light and dark, found that rule on the
focused bar account button, the Sources and Citation chips, the LogViewer level toggles, the
ConversationHistory group headers, the Trace timeline bars, the story card links of
`StoryIndexSection` and `ClientStoryColumnsSection` and the `+N` hostnames button of
`detail/detail-resource`, and `color-contrast` on the Monaco bracket colours and on a Meter value
past its limit. Each is fixed in the component or block, with a test that fails without the fix.

- Keyboard: focus reaches the page heading after a route change from the command palette or the
  compact drawer (F12-CS-1), immediate or late; a row menu's Delete confirmation closes on `Esc` and
  focus returns to the row's actions trigger; tabs follow the shared tabs pattern check; dialogs and
  drawers return focus to their trigger.
- The `region` and `empty-table-header` rows were fixed by lane kit-fixes (F12-KF-3); the re-run finds
  neither.

What the harness does not count as a finding, and why (F12-AX-8, F12-AX-12):

| Case                                                                      | Reason                                                                                                                             |
| ------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| A tree parent row                                                         | axe reads the child rows inside it as its label; the row's own words are in its name                                               |
| A conversation row with its metadata                                      | the metadata is the row's `aria-describedby` description, not its label                                                            |
| A link around an illustration (`MediaSplit` media link)                   | the words drawn in the `svg` or `role=img` are part of a picture, not the link's label                                             |
| A media link around an inert console mock-up (`MediaSplitSection` widget) | the mock-up is an `inert`, `aria-hidden` picture of a console; the link repeats the band's primary action and takes no focus       |
| The account switcher of `shell/shell-console`                             | the initials belong to the `Avatar`, a `role=img` already named by the account; the account name it shows is in the button's name  |
| Monaco view lines reported `incomplete` for contrast                      | the layered DOM defeats axe's background lookup; `code-editor-monaco.test.ts` measures every token at 4.5:1 in both themes instead |
| A middle dot between two words                                            | axe keeps `·` as text, so the dot is drawn as generated content                                                                    |

## Status after lane MK (2026-12-10)

Done (decisions F12-MK-1 to F12-MK-3 in `DECISIONS.md`):

- V1.2 "Shortcuts and editors": `edit/edit-rule-builder` runs Save on Ctrl or Cmd Enter pressed
  inside a Monaco `CodeEditor` placed in its form, once and without a new line, through the press
  `CodeEditor` hands on (F12-PV-1); the guidelines say not to bind `submit` to Save as well
  (F12-MK-1). A real Monaco test proves it.
- V2.1 "Monaco theme": the failing token was Monaco's own `operator.sql` (`#778899`, 3.64:1 on the
  light editor), inherited from the base theme because it is more specific than our `operator`
  rule; the theme now overrides it and every other base rule under WCAG AA, and a test checks every
  token in both themes (F12-MK-2, F12-MK-3).

Left:

| Item                                          | Recommendation                                                                                                     |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| APCA of the dark code colours                 | Dark `--code-syntax-function` (brand orange) and `--code-syntax-comment` are Lc 44 to 47, under Lc 60: owner call. |
| `view/view-query-editor` Ctrl Enter in Monaco | Its own item (FU V1.1), after lanes block-states and console-calls merge.                                          |
| Item                                       | Recommendation                                                                                                                                               |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Product map as a reference file            | Done in lane SR (F12-SR-1, F12-SR-2): the docs site renders reference files, and the map is `skills/azion-ui-product-screens/references/console-screens.md`. |
| Lint of literal strings in recorded blocks | Not built: the catalogs come first; lint a block once every block carries one.                                                                               |
| `labels` on the other blocks               | Every other block takes a catalog when its copy is next touched (`contributing/rules/blocks.md`).                                                            |
| `MultiSelect` Ctrl Enter                   | Covered by the shared trigger composable and the `Select` test; no test of its own.                                                                          |
| Visual baselines of the touched screens    | Regenerate with `baselines-regenerate` once the branch is pushed (StatTile empty, the three blocks).                                                         |
