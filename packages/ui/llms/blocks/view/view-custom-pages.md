# ViewCustomPages (`view/view-custom-pages`)

> The Custom Pages screens of the console: the list page and the create and settings form, driven by one resource definition (`lib/custom-page-resource.ts`, checked by `defineResource`). The list is the `view/view-table` shape with its own columns: a medium `PageHeader` (Custom Pages, its one-line description, the outlined medium Documentation and the primary medium Create custom page), the `CollectionControls` row (its filter over Name, Status and Connector, Refresh, Download CSV and the preferences), and a flush `Card` holding a borderless `DataTable` on `useCollection`: Name as a `TableCellLink`, Status as `TableCellStatus`, the status codes each set replaces as `TableCellTags` with `+N`, the connector that serves them as a `TableCellLink` to Connectors, a hidden ID and Last modified as `TableCellTime`; the row menu from the definition (Edit, Clone, then Delete) and the typed `ConfirmDialog` with the definition's sentence of consequence. Loading, failed load with Retry, no match with Clear filters and the empty card with the only Create custom page follow `view/view-table`. The form (`parts/custom-page-form.vue`) is one page body in two modes: create, with a persistent centred `SaveBar` (Cancel and Create custom page, Escape cancels through the unsaved-changes guard), and settings, titled with the set's name, its status `StatusIndicator` and ID, where a floating `SaveBar` (Discard and Save, ⌘ S) mounts only once a field changes. Two `SettingsGroup` bands: General (Name and Active) and Pages, an `AttributeEditor` with one row per status code: the code (a `Select` of the error codes plus Any other error), the connector that serves the file (a `Select` of the account's connectors), the path, the edge cache TTL and an optional response code that replaces the one the visitor receives. A repeated code, a relative path or a missing connector turn the row invalid after a save press, with a `FieldError` under the band and focus on the first; the block emits `submit` with the typed values.

- Surface: app
- Source: `blocks/view/view-custom-pages/view-custom-pages.vue` in `@aziontech/ui`
- MCP: `get_block("view/view-custom-pages")`
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- Components: [Alert](../../components/alert.md), [AttributeEditor](../../components/attribute-editor.md), [Button](../../components/button.md), [Card](../../components/card.md), [CollectionControls](../../components/collection-controls.md), [ConfirmDialog](../../components/confirm-dialog.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DropdownMenuGroup`, `DropdownMenuItem`, [EmptyState](../../components/empty-state.md), `FieldError`, [Input](../../components/input.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [ListState](../../components/list-state.md), [NumberInput](../../components/number-input.md), [PageHeader](../../components/page-header.md), [SaveBar](../../components/save-bar.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Skeleton](../../components/skeleton.md), [StatusIndicator](../../components/status-indicator.md), [Switch](../../components/switch.md), `TableCellActions`, `TableCellId`, `TableCellLink`, `TableCellStatus`, `TableCellTags`, `TableCellTime`, `use-collection`, `use-escape-to-cancel`, `use-leave-guard`, `utils/focus-invalid`, `utils/resource-definition`
- Skills: `azion-ui-product-screens`, `azion-ui-lists`, `azion-ui-tables`, `azion-ui-form`, `azion-ui-create-surface`, `azion-ui-states`

## Asked as

custom pages; custom error pages; error pages; custom 404 page; custom 500 page; error page list; create custom page; custom page settings; branded error page; maintenance page; status code pages; páginas customizadas; páginas de erro; página de erro personalizada; página 404; criar página customizada; configurações da página de erro; páginas personalizadas; páginas de error; página de error personalizada; crear página personalizada; configuración de páginas de error

The Custom Pages screens of the console: the list of custom pages and the page that creates or edits one. A custom page tells an application what to answer when a request ends in an error: for each status code (400 to 504, or any other error), the connector and path that serve the page, how long it is cached and the response code sent back. Both screens read one typed `ResourceDefinition` (`lib/custom-page-resource.ts`), written by a person and checked by `defineResource`. Both are page bodies for `ConsoleLayout`; the create page is rendered by the app's creation layout, without the rail.

## When to use

- The console's Custom Pages module: the list at `/custom-pages`, the create page at `/custom-pages/new` and the settings page at `/custom-pages/:id`.
- A shared console engine that draws Custom Pages: copy this block once and feed it the API through props.

## When not to use

- Another resource's list: start from `view/view-table` with that resource's own definition.
- The connector that serves the pages: `view/view-connectors`.
- A full-screen error state inside the console itself: `state/*` blocks.

## Building blocks

### A. Page heading — `PageHeader`, `Button` (required)

Medium `PageHeader` with the definition's plural noun (Custom Pages) and description, the outlined medium Documentation (opens in a new tab) and the primary medium Create custom page. While the list is empty the heading hides its own Create; the empty card holds the only one.

### B. Controls row — `CollectionControls` (required)

`CollectionControls`, the controls row of `view/view-table`: a `PropertyFilter` labelled Filter custom pages over Name, Status and Connector, then Refresh, Download CSV and `CollectionPreferences`.

### C. Custom pages table — `Card`, `DataTable`, `DataTablePagination` (required)

A flush `Card` around a borderless `DataTable` bound to `useCollection` (`url: true`, page sizes 10, 25 and 50, preferences saved under `custom-pages-table`). Columns from the definition: Name (principal), Status, Status codes, Connector, ID (hidden by default) and Last modified.

### D. Cell presets — `TableCellLink`, `TableCellStatus`, `TableCellTags`, `TableCellId`, `TableCellTime` (required)

Name links to `/custom-pages/:id`. Status reads its label and severity from the definition. Status codes is a `TableCellTags` of the codes the page answers (Any other error for `default`). Connector is a `TableCellLink` to `/connectors/:id`. Last modified is `TableCellTime` with the last editor.

### E. Row menu and delete — `TableCellActions`, `ConfirmDialog`, `Alert` (required)

`parts/custom-page-row-actions.vue` draws Edit and Clone, then Delete alone in the last group, in danger. Delete opens a `ConfirmDialog` with the definition's sentence of consequence and the page name as the confirmation phrase; `deleting` keeps it open, `deleteError` replaces the warning.

### F. List states — `Alert`, `Card`, `EmptyState`, `ListState`, `Button` (required)

Loading keeps the heading and shows skeleton rows. A failed load swaps the table for a danger `Alert` with Retry. No match fills the table's empty slot with a no-match `ListState` (No matching custom pages) and Clear filters. No custom pages at all shows a flush `Card` with one medium `EmptyState` (the custom pages glyph) and Create custom page.

### G. Create and settings form — `PageHeader`, `SettingsGroup`, `SettingsRow`, `SaveBar` (required)

`parts/custom-page-form.vue`, one page body in two modes. Create: a small `PageHeader` Create custom page and a persistent centred `SaveBar` with Cancel and Create custom page; Escape cancels. Settings: the small `PageHeader` carries the page's name, how many error pages it holds and its status `StatusIndicator` and ID; a floating `SaveBar` with Discard and Save (⌘ S) mounts only once a field changes. Every exit of a changed form asks first through `useLeaveGuard`: Cancel, Escape, and, with `installLeaveGuard(router)` in the app entry, a route change.

### H. General band — `Input`, `Switch` (required)

Name and Active.

### I. Error pages band — `AttributeEditor`, `Select`, `Input`, `NumberInput` (required)

`parts/custom-page-entries-group.vue`: one row per status code, with the code (`Select`, each code once), the connector (`Select` of the account's connectors), the path (starts with `/`), the cache TTL in seconds and the response code sent back. Add page takes the next unused code. At least one row.

### J. Validation and save failure — `FieldError`, `Alert` (required)

Fields turn invalid only after a save press: a `FieldError` under each field, the row cells marked in the `AttributeEditor`, focus on the first. A failed save shows a danger `Alert` under the title (The custom page was not created, or Your changes were not saved) with Retry, and keeps every value.

## Data

The block calls no API. `view-custom-pages.vue` exports `ViewCustomPagesRecord`, `ViewCustomPagesStatus` and `ViewCustomPagesProps`; `parts/custom-page-form.vue` exports `ViewCustomPagesFormValues`, `ViewCustomPagesEntry` and `ViewCustomPagesConnectorOption`. `sample.ts` holds the rows, the connector options and the saved custom page the variants show; a left-out prop renders them, never while `loading` or `error` is set. `lib/custom-page-resource.ts` holds `customPageResourceOf` (the resource, built from the copy), the status codes (`ERROR_CODES`), the checks (`customPageErrors`, `entryErrors`) and `blankCustomPage`.

| List prop     | Type                                    | What it does                                                                       |
| ------------- | --------------------------------------- | ---------------------------------------------------------------------------------- |
| `customPages` | `ViewCustomPagesRecord[]`               | The rows, filtered, sorted and paged in the browser. `[]` is an account with none. |
| `loading`     | `boolean`                               | A request is in flight.                                                            |
| `error`       | `string`                                | Why the load failed; the danger `Alert` with Retry replaces the table.             |
| `defaultText` | `string`                                | Search text the filter starts with.                                                |
| `deleting`    | `boolean`                               | The delete is in flight.                                                           |
| `deleteError` | `string`                                | Why the delete was refused.                                                        |
| `fetch`       | `(params) => Promise<{ items, total }>` | Server mode, in place of `customPages`.                                            |

| List event   | Payload                          | When                                                      |
| ------------ | -------------------------------- | --------------------------------------------------------- |
| `create`     | `(event)`                        | Create custom page, in the heading or the empty card.     |
| `refresh`    | `(event)`                        | Refresh.                                                  |
| `retry`      | `(event)`                        | Retry in the error alert.                                 |
| `row-action` | `(event, { value, customPage })` | Edit or Clone in the row menu, or Enter on a focused row. |
| `delete`     | `(event, customPage)`            | The delete dialog was confirmed.                          |

| Form prop      | Type                               | What it does                                                         |
| -------------- | ---------------------------------- | -------------------------------------------------------------------- |
| `mode`         | `'create' \| 'edit'`               | The create page or the settings page.                                |
| `customPage`   | `ViewCustomPagesFormValues`        | The saved page (edit) or the starting values (create).               |
| `customPageId` | `string`                           | The ID shown beside the title.                                       |
| `connectors`   | `ViewCustomPagesConnectorOption[]` | The account's connectors, for the connector column.                  |
| `loading`      | `boolean`                          | The page is loading: skeleton bands.                                 |
| `error`        | `string`                           | Why it could not load: a danger `Alert` with Retry.                  |
| `saving`       | `boolean`                          | The save is in flight: the fields lock and the primary action spins. |
| `saveError`    | `string`                           | Why the save failed, under the title with Retry.                     |

The form emits `submit(event, values)` only once the values pass `customPageErrors`, `cancel(event)` after the unsaved-changes guard lets the person leave, and `retry(event)` from the load error.

## Live on API v6

The review of the console against API v6 names no path for Custom Pages, and this repository holds no pinned v6 contract, so every path below is not pinned yet. Pin them from the contract before the screen goes live.

| Block surface                 | Request                                | Path           |
| ----------------------------- | -------------------------------------- | -------------- |
| List (`customPages`, `fetch`) | List custom pages, paged on the server | not pinned yet |
| Delete (`delete`)             | Delete one custom page                 | not pinned yet |
| Settings (`customPage`)       | Read one custom page                   | not pinned yet |
| Create (`submit`, `create`)   | Create a custom page                   | not pinned yet |
| Settings (`submit`, `edit`)   | Update a custom page                   | not pinned yet |
| Connectors (`connectors`)     | List the account's connectors          | not pinned yet |

An adapter beside the page maps the API onto the block's shape. The field names in the second column are the workspace API's names before v6 and must be checked against the pinned contract.

| Block field                                | API field (to confirm on v6)                        | When the API has no such field                                                      |
| ------------------------------------------ | --------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `id`, `name`, `active` → `status`          | `id`, `name`, `active`                              | Required.                                                                           |
| `pages[].code`                             | `pages[].code` (`400` … `504`, `default`)           | An unknown code prints the code; add it to `ERROR_CODES`.                           |
| `pages[].connector`                        | `pages[].page.attributes.connector`                 | Required.                                                                           |
| `pages[].path`                             | `pages[].page.attributes.uri`                       | Required.                                                                           |
| `pages[].ttl`, `pages[].responseCode`      | `pages[].page.attributes.ttl`, `custom_status_code` | Keep the column; record the gap. The block does not drop a column to match the API. |
| `codes`, `connector`, `connectorId` (list) | derived from `pages[]` and the connector names      | Derived in the adapter.                                                             |
| `lastEditor`, `modifiedAt`                 | `last_editor`, `last_modified`                      | Show the muted dash of `TableCellTime`; do not hide the column.                     |

The screen keeps its full standard when the API lacks a field: the gap is recorded for the API team, and the UI does not degrade to mirror it (owner rule, F12-BN-3).

## Do

- Read every label, column, filter, menu item and the delete sentence from the definition.
- Print Any other error for the fallback row, never a bare `default`.
- Link each row's connector to its settings page.
- Offer each status code once; Add page takes the next free one.
- Pass `saving` and `saveError`; let the block keep the values on a failure.

## Don't

- Don't generate this page from the API schema or swap the bands for a `SchemaForm`.
- Don't let a person type a connector ID; pick it from the account's connectors.
- Don't show the Save bar on a settings page before a field changes.
- Don't drop the TTL or the response code because an API version lacks them; record the gap.
- Don't create a custom page in a dialog; it creates on a page.

## Copy

- **Title:** Custom Pages; description: one sentence with a period.
- **Actions:** Create custom page, Add page, Documentation, Clear filters, Retry, Cancel, Discard, Save.
- **Statuses:** Active, Inactive.
- **Empty:** No custom pages yet, then one sentence on what a custom page does.
- **Errors:** say what to enter: Enter a name., Select a connector., Start the path with a slash, such as /404.html.
- **Translate or reword through `labels`:** every string lives in `lib/custom-pages-copy.ts`; pass `labels` with any key (`{ title: 'Error pages' }`) to replace it. The page passes them to its parts, and `customPageResourceOf(copy)` builds the definition from the same catalog.
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no "please", no exclamation marks.

## Accessibility

- The layout owns `main`; the `PageHeader` title is the page's only `h1`, and it names the form.
- `/` focuses the filter; the rows are one tab stop with Arrow keys, Enter opens the focused row and Delete opens the delete dialog.
- Every icon-only control has a `Tooltip` and an `aria-label`; every cell of an error page row is named (Status code, Connector, Path, Cache TTL, Response code).
- An invalid field carries `aria-invalid` and `aria-describedby` to its `FieldError`; a save press moves focus to the first one.
- The unsaved-changes and delete dialogs trap focus and return it to their trigger.
- Escape cancels the create page through the guard; on the settings page Escape does nothing.

## States

- List: the sample custom pages, every status, with the filter, Refresh, Download CSV, preferences, sorting and pagination wired.
- Loading: the first load; the heading stays, the controls are disabled, Refresh spins and the table shows its skeleton rows.
- Error: the custom pages could not load; the heading and the disabled controls stay, and a danger `Alert` with Retry takes the table's place.
- Empty: an account with no custom pages (`[]`); a flush card with one `EmptyState` and the only Create custom page.
- NoMatch: `defaultText="kubernetes"`; the table's empty slot says No matching custom pages with Clear filters.
- Create: a blank custom page with one page row and the persistent save bar.
- Settings: a custom page with five error pages.
- SettingsLoading: skeleton bands under the settings heading.
- SaveError: a failed create with Retry and the values kept.

## Related

- `view/view-connectors`: the connectors that serve the pages.
- `view/view-table`: the list shape this block repeats.
- `create/create-page`: the creation layout the create page renders in.

## Variants

- `List` — primary (the files below)
- `Loading` — The first load: the heading stays, the filter, Download CSV and preferences are disabled, Refresh spins and the table shows its skeleton rows.
- `Error` — The custom pages could not load: the heading and the disabled controls row stay, and a danger Alert with Retry takes the table's place.
- `Empty` — An account with no custom pages left: the heading keeps Documentation, and a flush Card with one medium EmptyState holds the only Create custom page.
- `NoMatch` — A search that matches no custom page: the token stays in the filter and the table's empty slot says No matching custom pages with Clear filters.
- `Create` — The create page body: Create custom page with a blank name and one 404 row, the persistent centred SaveBar with Cancel and Create custom page; a save press flags the empty Name and the row with no connector, and emits submit only once the form is valid.
- `Settings` — A custom page set's settings, titled with its name, its Active tag and ID: five rows (404, 500, 502, 503 and 504) served from the site-assets connector, the 404 cached for 300 seconds and two codes answered as 503; Discard and Save appear only once a field changes.
- `SettingsLoading` — The custom page set is still arriving: the settings heading stays and skeleton bands stand in for the form.
- `SaveError` — A create that failed: a danger Alert under the title says the custom page was not created, with Retry, and every row stays as typed.

Each variant is the same screen in another state: `get_block("view/view-custom-pages", { variant })`, or the file under `blocks/view/view-custom-pages/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add view/view-custom-pages`.

- `blocks/view/view-custom-pages/view-custom-pages.vue` (`List`)
- `blocks/view/view-custom-pages/sample.ts`
- `blocks/view/view-custom-pages/lib/custom-page-resource.ts`
- `blocks/view/view-custom-pages/lib/custom-pages-copy.ts`
- `blocks/view/view-custom-pages/parts/custom-page-row-actions.vue`
- `blocks/view/view-custom-pages/parts/custom-page-form.vue`
- `blocks/view/view-custom-pages/parts/custom-page-entries-group.vue`
