# ViewEventsExplorer (`view/view-events-explorer`)

> The events explorer (the app marks its Events navigation entry active): the controls row (a `PropertyFilter` whose tokens are the applied fields, the exclusions and the free-text search, then a bordered Period `Select`, the time zone, Refresh and Download CSV), and the explorer. The explorer is one horizontal `Resizable`: a collapsible fields pane (each field a column checkbox and a popover of its top values, grouped in an `Accordion` by category) beside the log: the Events, Errors and Avg request time summary, the stacked volume chart whose buckets filter the period on click or drag, and the event `DataTable`. Each row's detail `IconButton` (or a row click) opens the event document (its fields, the request's `Trace` with the critical path when the event carries spans, and the JSON) beside the log in the end pane of a `Resizable` when the explorer is wide enough, and in a `Drawer` when it is not. A page body: render it in the default slot of ConsoleLayout, which owns the rail, the header and the main. Its root carries data-layout-fill, so the main stops scrolling and the fields panel, the log and the document scroll on their own.

- Surface: app
- Source: `blocks/view/view-events-explorer/view-events-explorer.vue` in `@aziontech/ui`
- MCP: `get_block("view/view-events-explorer")`
- Components: [Accordion](../../components/accordion.md), [Alert](../../components/alert.md), [Button](../../components/button.md), [Chart](../../components/chart.md), [Checkbox](../../components/checkbox.md), [CodeBlock](../../components/code-block.md), [CopyButton](../../components/copy-button.md), [DataTable](../../components/data-table.md), `DataTableLoadMore`, `DataTablePagination`, [DateRangePicker](../../components/date-range-picker.md), `DrawerContent`, [Drawer](../../components/drawer.md), `DrawerTitle`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Item](../../components/item.md), [ListState](../../components/list-state.md), `PanelHeader`, [Popover](../../components/popover.md), [PropertyFilter](../../components/property-filter.md), [Resizable](../../components/resizable.md), [ScrollArea](../../components/scroll-area.md), [Select](../../components/select.md), [Skeleton](../../components/skeleton.md), [Tabs](../../components/tabs.md), [Tag](../../components/tag.md), [Toast](../../components/toast.md), [Tooltip](../../components/tooltip.md), [Trace](../../components/trace.md), `use-announcer`, `use-collection`, `use-locale`, `utils/csv`, `utils/resource-error`
- Skills: `azion-ui-data-viz`, `azion-ui-tables`, `azion-ui-states`

## Asked as

real-time events; events visualizer; event explorer; log explorer; logs viewer; request logs; events search; eventos em tempo real; visualizador de eventos; explorador de logs; split view; master detail; list and detail panes; visão dividida; query language; events query; saved searches; saved queries; query history; date range; time range picker; investigation tabs; event document; request trace; trace waterfall; critical path; trace de requisição; consulta de eventos; buscas salvas; intervalo de datas

The events explorer. The user comes here to answer what happened on their traffic: how many events, how many errors, when they spiked, and what one event looked like in full. They narrow the log by fields and time, scan the rows, and open one event beside the log without losing their place. The fields, the log and the event document are three panes of one workspace, and every filter acts on all of them at once.

This block is a page body: render it in the default slot of `ConsoleLayout` (`shell/shell-console`), which owns the rail, the header and the `main`. The explorer is a workspace: its root carries `data-layout-fill`, so the layout's `main` stops scrolling, the root fills it, and the fields panel, the log and the event document each scroll on their own at every width (`h-dvh` only sizes a standalone preview).

## When to use

- Events or logs explored over time, where the volume chart and the rows must agree on one period and one set of filters.
- Users pivot on field values (level, source, status, host) to find a pattern, then read one event's full document.
- The record has more fields than a table row can hold, so the full document opens beside the list instead of in a details page.

## When not to use

- A first-level list of resources the user creates and manages: use `view/view-table`.
- The log of one deployment or build run: use `detail/detail-deployment-logs`.
- Metrics and charts without a row-level log: use `dashboard/dashboard-analytics`.
- Files and folders of a storage resource: use `view/view-file-browser`.
- Querying a database with SQL: use `view/view-query-editor`.

## Building blocks

- A. Filter — `PropertyFilter` (required)
- B. Actions — `Select`, `Tooltip`, `IconButton` (required)
- C. Applied filters — `PropertyFilter` tokens (required)
- D. Fields panel — `Resizable.Pane`, `IconButton`, `Input`, `ScrollArea`, `Field`, `Checkbox`, `Popover`, `Item`, `Accordion`, `Tag` (optional)
- E. Log — `Chart`, `Skeleton`, `DataTable`, `Tag`, `EmptyState`, `Alert` (required)
- F. Event document — `Resizable`, `Tooltip`, `IconButton`, `Tag`, `Trace`, `CodeBlock` (required)
- G. Narrow document — `Drawer`, `DrawerContent`, `PanelHeader`, `DrawerTitle`, `Tag`, `Trace`, `CodeBlock` (required)
- H. Query bar — `Tooltip`, `IconButton` (optional)
- I. Saved and recent queries — `Popover`, `IconButton`, `Input`, `Item`, `Tooltip` (optional)
- J. Investigation tabs — `IconButton`, `Input`, `Tooltip` (optional)
- K. Document tools — `Input`, `IconButton`, `Tooltip` (optional)

What each part takes: [view-events-explorer/api.md](view-events-explorer/api.md#building-blocks).

## Data

The block takes its events through props and emits every action; it fetches nothing. `EventsExplorerEvent`, `EventsExplorerField`, `EventsExplorerBucket`, `EventsExplorerProps` and the other types are exported from `view-events-explorer.vue`, and `sample.ts` holds the sample events, fields and clock. The block never imports it statically: only when `events` or `fields` is left out does it load the file with `import('../sample')` (holding its loading state until the sample events arrive, and never rendering them while `loading` or `error` is set), so a page that passes both ships no sample. The variants import the sample and pass it as props. The filters (the period included), the search and the page are models the page can own, so it can run them on the server.

Prop / model: `events`, `fields`, `categories`, `buckets`, `summary`, `total`, `now`, `paging`, `moreRows`, `loadingMore`, `loading`, `error`, `v-model:filters`, `v-model:search`, `v-model:page`, `v-model:page-size`, `timeZone`, `match`, `v-model:exclusions`, `v-model:selected-key`, `labels`.

Slot: `toolbar`, `document-fields`.

Event: `refresh`, `retry`, `select`, `load-more`.

Pass `events` and `fields` (its own list) and the sample never loads; then delete `sample.ts`. A log that streams instead of paging passes `paging="more"` with `moreRows`, and appends the next events on `load-more`; it never shows page numbers too.

**The four core columns.** Every `fields` list starts with these four, marked `core: true`, so the log always says when, how bad, from where and what:

Field id: `time`, `level`, `sourceLabel`, `message`.

The time zones the Query variant's Time zone `Select` offers come from `lib/time-zones.ts` (`defaultTimeZones`, `zoneLabel`), not from `sample.ts`; pass the console's own list through the `timeZones` prop of `parts/query-toolbar.vue`.

Every prop, event and type, with the go-live code: [view-events-explorer/api.md](view-events-explorer/api.md#data).

## Do

- Drive the summary, the chart and the table from one filtered set, so every number agrees.
- Let a click or drag on the chart set the period, and show the period as a filter the user can clear.
- Keep the row selected while its document is open, and switch between pane and drawer by the explorer's width, not the viewport's.
- Let the `PropertyFilter` show every applied field, exclusion and search as a token; keep the period in its own bordered `Select`.
- Pick the empty message that matches why the log is empty.
- In query mode, keep the applied query text as the user typed it, and save and list that text.
- Keep each investigation tab self-contained: its own filters, search and period.
- Let the document act on the log (Filter by, Exclude), so a pivot is one click from the value.
- Mark the page root with `data-layout-fill`, so the panes scroll on their own instead of the page.

## Don't

- Don't navigate away to read one event; the document opens beside the log.
- Don't add a second filter surface (a row of `Select`s, a filter bar in the fields panel) beside the Filter menu.
- Don't hide the controls row or the summary when the log is empty.
- Don't encode level by colour alone; the chart has a card with level names and counts, and the table shows level as text.
- Don't let a wide log scroll the page sideways.
- Don't size the root with `calc(100dvh - …)`; `data-layout-fill` fits it to the layout's `main`.
- Don't offer the query bar and the Filter menu at once; pick the one that fits the users.
- Don't guess the meaning of a query that mixes AND and OR; say so and let the user fix it.
- Don't let investigation tabs grow without a limit, and never close the last one.

## Copy

In full on the API page: [view-events-explorer/api.md](view-events-explorer/api.md#copy).

## Accessibility

- The explorer sits in the layout's one `main` landmark; each `Resizable.Pane` is named (Fields, Events, Event document), and each handle and toggle has its own label.
- The chart is `Chart`'s one tab stop with an `aria-label` that carries the summary (busiest bucket) and the instruction; arrow keys move between buckets, Shift extends a span, Enter commits it, and the tooltip follows keyboard focus as it follows the pointer.
- The Errors value carries an `aria-label` with its share of all events.
- Every icon-only button has an `aria-label`; decorative glyphs are `aria-hidden="true"`. The row detail button names its event and carries `aria-expanded`.
- Value options in the fields-panel popovers are buttons with `aria-pressed`, so applied values are announced; the filter's suggestions come from `PropertyFilter`.
- The log rows are one tab stop: Arrow Up and Arrow Down move between rows, Home and End jump to the first and last, and Enter opens the focused event's document, as a click on the row does.
- The document drawer traps focus while open and closes on Escape; motion is turned off under `prefers-reduced-motion`.
- Query: `/` focuses the query bar from anywhere on the page, except while typing in a field; the bar is a `combobox` whose invalid state sets `aria-invalid` and points `aria-describedby` at the reason; the mixed AND / OR message is `role="status"`, and the saved-query confirmations are announced through the page announcer (`useAnnouncer`).
- Sessions: the tabs follow the `Tabs` keyboard map (arrows, Home, End); F2 renames and Delete closes the focused tab, and the same actions sit in a named menu for pointer and screen-reader users; focus returns to the tab after rename or close.
- EventDocument: Filter by and Exclude are toggle buttons (`aria-pressed`) named with the field and value; the match count of the document search is announced through the page announcer (`useAnnouncer`).

## States

- Default: live traffic with the summary, the chart and the log filled, and no filters applied; while the page refreshes (`loading` with `events`) the summary values and the chart show `Skeleton`s and the table its loading rows.
- Loading: the first load (`loading` with no `events`); `Skeleton`s hold the summary values and the chart band and the table shows its loading rows.
- Filtered: errors from the Security and Access Control sources (`v-model:filters` seeded with them); each applied value shows as a `Field = value` token of the filter.
- Empty: a workspace with no traffic yet (`events` is `[]`); the summary reads zero, the chart is flat and the log shows No events yet.
- Error: the event request failed (`error` is set); the fields panel stays and the log pane shows the permission or not-found `EmptyState` for a 401/403 or 404/410, else a danger `Alert` with the message and Try again, which emits `retry`. The filter and the Period `Select` stay, disabled, Download CSV is disabled and Refresh stays live. Every view block's error state follows one rule: the filter or search stays in place, disabled; Download CSV and the preferences are disabled; Refresh stays live.
- Query: `level = Error AND host = api.example.com` over the last 24 hours, with two saved and two recent queries.
- Sessions: three investigation tabs, API errors active; the tabs sit above the block, which each tab feeds through `v-model:filters` and `v-model:search`.
- EventDocument: an error event's document open, with Host is not legacy.example.com applied.
- NoMatch: `v-model:search` seeded with "kubernetes", a free-text token that matches no event in the period; the table says No events match these filters with Clear filters.

## Related

- `view/view-table`: the same controls row over a resource list.
- `detail/detail-deployment-logs`: logs of one deployment run.
- `dashboard/dashboard-analytics`: the metrics view for the same traffic.
- `shell/shell-console`: the layout this explorer renders in.
- `DataTable`: the log table; see `skills/azion-ui-tables`, `skills/azion-ui-data-viz` and `skills/azion-ui-states`.

## Variants

- `Default` — primary (the files below)
- `Filtered` — Errors from the Security and Access Control sources: each applied value shows as a `Field = value` token of the filter, removable on its own.
- `Empty` — A workspace with no traffic yet: the summary reads zero, the chart is flat and the log shows its No events yet state.
- `NoMatch` — A free-text filter that matches no event in the period: the numbers, the chart and the table's header stay, and the table says No events match these filters with Clear filters.
- `Loading` — The first load: Skeletons hold the Events, Errors and Avg request time values and the chart band, and the event table shows its loading rows.
- `Error` — The event log request failed: the fields panel stays, and the log pane shows a danger Alert that says the events did not load and offers Try again.
- `Query` — A typed query bar: a `DateRangePicker` (relative ranges, an absolute range typed in the chosen time zone, Previous and Next) drives the period beside an always-visible Time zone `Select`, and `PropertyFilter` in query mode takes `level = Error AND host = api.example.com`, suggests fields, operators and values at the caret, explains an invalid query under the field and applies it on Enter. Saved queries (name, apply, delete) and Recent queries sit in two popovers beside the bar; the field values in the fields panel add or remove clauses of the query; the log, chart and times follow the chosen zone.
- `Sessions` — Several investigations open as tabs above the explorer, each keeping its own filters, search and period: API errors is active, with All traffic and Security blocks beside it. New investigation adds a tab (up to five, then a message says to close one); the actions menu renames (also F2 or a double click, with an inline field: Enter keeps, Escape cancels), duplicates or closes the active one (also Delete on the focused tab).
- `EventDocument` — An error event selected with its document open beside the log. The document lists every field of the event with a Search in this event field that narrows and highlights the fields, a Filter by and an Exclude button per value that apply to the log (an exclusion shows as a `Field != value` token of the filter), and Copy that copies the fields shown as JSON; the full JSON document follows.

Each variant is the same screen in another state: `get_block("view/view-events-explorer", { variant })`, or the file under `blocks/view/view-events-explorer/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add view/view-events-explorer`, or read every file on [view-events-explorer/code.md](view-events-explorer/code.md).

- `blocks/view/view-events-explorer/view-events-explorer.vue` (`Default`)
- `blocks/view/view-events-explorer/sample.ts`
- `blocks/view/view-events-explorer/composables/use-event-query-range.ts`
- `blocks/view/view-events-explorer/composables/use-event-query.ts`
- `blocks/view/view-events-explorer/composables/use-events-explorer-columns.ts`
- `blocks/view/view-events-explorer/composables/use-events-explorer-document.ts`
- `blocks/view/view-events-explorer/composables/use-events-explorer-filter.ts`
- `blocks/view/view-events-explorer/composables/use-events-explorer-format.ts`
- `blocks/view/view-events-explorer/composables/use-events-explorer-layout.ts`
- `blocks/view/view-events-explorer/composables/use-events-explorer-log.ts`
- `blocks/view/view-events-explorer/composables/use-events-explorer-selection.ts`
- `blocks/view/view-events-explorer/composables/use-events-explorer-volume.ts`
- `blocks/view/view-events-explorer/composables/use-field-row-focus.ts`
- `blocks/view/view-events-explorer/composables/use-fields-fold.ts`
- `blocks/view/view-events-explorer/composables/use-investigation-sessions.ts`
- `blocks/view/view-events-explorer/composables/use-saved-queries.ts`
- `blocks/view/view-events-explorer/lib/event-filter-query.ts`
- `blocks/view/view-events-explorer/lib/event-log.ts`
- `blocks/view/view-events-explorer/lib/event-query.ts`
- `blocks/view/view-events-explorer/lib/events-explorer-copy.ts`
- `blocks/view/view-events-explorer/lib/time-zones.ts`
- `blocks/view/view-events-explorer/parts/document-panel.vue`
- `blocks/view/view-events-explorer/parts/document-field-search.vue`
- `blocks/view/view-events-explorer/parts/event-document.vue`
- `blocks/view/view-events-explorer/parts/events-table.vue`
- `blocks/view/view-events-explorer/parts/events-toolbar.vue`
- `blocks/view/view-events-explorer/parts/field-row.vue`
- `blocks/view/view-events-explorer/parts/fields-panel.vue`
- `blocks/view/view-events-explorer/parts/investigation-tabs.vue`
- `blocks/view/view-events-explorer/parts/query-toolbar.vue`
- `blocks/view/view-events-explorer/parts/log-summary.vue`
- `blocks/view/view-events-explorer/parts/recent-queries.vue`
- `blocks/view/view-events-explorer/parts/saved-queries.vue`
- `blocks/view/view-events-explorer/parts/events-error.vue`
