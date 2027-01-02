# ViewEventsExplorer (`view/view-events-explorer`)

> A log people explore over time: a filter and a period drive the totals, a volume chart and the rows, and one event opens beside the log in full. It is a page, or a panel of the console filtered to a resource. For the log of one build or deployment, use `detail/detail-deployment-logs`.

- Surface: app
- Source: `blocks/view/view-events-explorer/view-events-explorer.vue` in `@aziontech/ui`
- MCP: `get_block("view/view-events-explorer")`
- Components: [Accordion](../../components/accordion.md), [Alert](../../components/alert.md), [AppLayout](../../components/app-layout.md), [Button](../../components/button.md), [Card](../../components/card.md), [Chart](../../components/chart.md), [Checkbox](../../components/checkbox.md), [CodeBlock](../../components/code-block.md), [CopyButton](../../components/copy-button.md), [DataTable](../../components/data-table.md), `DataTableLoadMore`, `DataTablePagination`, [DateRangePicker](../../components/date-range-picker.md), [DockedPanel](../../components/docked-panel.md), `DrawerContent`, [Drawer](../../components/drawer.md), `DrawerTitle`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Item](../../components/item.md), [KeyValueList](../../components/key-value-list.md), [ListState](../../components/list-state.md), [PageHeader](../../components/page-header.md), `PanelHeader`, [Popover](../../components/popover.md), [PropertyFilter](../../components/property-filter.md), [Resizable](../../components/resizable.md), [ResourceActions](../../components/resource-actions.md), [ScrollArea](../../components/scroll-area.md), [Select](../../components/select.md), [Skeleton](../../components/skeleton.md), [Tabs](../../components/tabs.md), [Tag](../../components/tag.md), [Toast](../../components/toast.md), [Tooltip](../../components/tooltip.md), [Trace](../../components/trace.md), `use-announcer`, `use-collection`, `use-locale`, `utils/csv`, `utils/resource-error`
- Skills: `azion-ui-data-viz`, `azion-ui-tables`, `azion-ui-states`

## Asked as

37 request phrases: [view-events-explorer/api.md](view-events-explorer/api.md#asked-as).

The events explorer. The user comes here to answer what happened on their traffic: how many events, how many errors, when they spiked, and what one event looked like in full. They narrow the log by fields and time, scan the rows, and open one event beside the log without losing their place. The fields, the log and the event document are three panes of one workspace, and every filter acts on all of them at once.

This block is a page body: render it in the default slot of `ConsoleLayout` (`shell/shell-console`), which owns the rail, the header and the `main`. The explorer is a workspace: its root carries `data-layout-fill`, so the layout's `main` stops scrolling, the root fills it, and the fields panel, the log and the event document each scroll on their own (`h-dvh` only sizes a standalone preview). On a phone (the explorer under 480 px, or a root lower than 480 px, outside a panel) the whole explorer scrolls as one page instead: see section M.

## When to use

- Events or logs explored over time, where the volume chart and the rows must agree on one period and one set of filters.
- The events of the resource on screen (a workload, an application, a function), read without leaving its page: the Panel variant.
- Users pivot on field values (status, host, path, address) to find a pattern, then read one event's full document.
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
- L. Events panel — `DockedPanel`, `Button` (optional)
- M. Phone layout — `DataTable`, `PropertyFilter`, `Select` (required)

What each part takes: [view-events-explorer/api.md](view-events-explorer/api.md#building-blocks).

## Data

The block takes its events through props and emits every action; it fetches nothing. `EventsExplorerEvent`, `EventsExplorerField`, `EventsExplorerBucket`, `EventsExplorerProps` and the other types are exported from `view-events-explorer.vue`, and `sample.ts` holds the events, fields and clock the preview and the variants pass; the block never reads it. With `events` left out the log says No events yet; with `fields` left out it shows the fields every request has: Time, Status, Remote address, Method, Path and Host. The filters (the period included), the search and the page are models the page can own, so it can run them on the server.

Prop / model: `events`, `fields`, `categories`, `buckets`, `summary`, `total`, `now`, `paging`, `moreRows`, `loadingMore`, `loading`, `error`, `v-model:filters`, `v-model:search`, `v-model:page`, `v-model:page-size`, `timeZone`, `contained`, `match`, `v-model:exclusions`, `v-model:chart-open`, `v-model:selected-key`, `labels`.

Slot: `toolbar`, `document-fields`.

Event: `refresh`, `retry`, `select`, `load-more`.

Pass `events` and `fields` (its own list), then you may delete `sample.ts` with the variants: the page imports neither. A log that streams instead of paging passes `paging="more"` with `moreRows`, and appends the next events on `load-more`; it never shows page numbers too.

**Only fields the API has.** The block adds no field of its own. The ids are the field names of the Events API (`workloadEvents`), so a column, a filter and a query name the same thing; a dataset with no such field gets no column for it. Requests have no message, level or source: the line is the request itself. Mark the ones the log always shows `core: true`:

Field id: `time`, `status`, `requestMethod`, `requestUri`.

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
- Open the events of a resource in the panel on a desktop and on the Events page on a phone, from the same link.
- Mark the page root with `data-layout-fill`, so the panes scroll on their own instead of the page.
- Store `v-model:chart-open` for the page and for the panel apart; they are different places.

## Don't

- Don't navigate away to read one event; the document opens beside the log.
- Don't add a second filter surface (a row of `Select`s, a filter bar in the fields panel) beside the property filter.
- Don't open the panel with no filter from a resource, or hide the filter it came with.
- Don't render the panel inside a page; a page unmounts when the route changes.
- Don't hide the controls row or the summary when the log is empty.
- Don't encode status by colour alone; the chart's legend names each group, its tooltip counts them, and the table shows the status as text.
- Don't add a field the API does not return, such as a message, a level or a source for a request.
- Don't let a wide log scroll the page sideways, and don't give the log its own up and down scroller inside a page on a phone.
- Don't show the time zone as a line of its own on a phone; keep it in the Period list.
- Don't size the root with `calc(100dvh - …)`; `data-layout-fill` fits it to the layout's `main`.
- Don't offer the query bar and the property filter at once; pick the one that fits the users.
- Don't guess the meaning of a query that mixes AND and OR; say so and let the user fix it.
- Don't let investigation tabs grow without a limit, and never close the last one.

## Copy

In full on the API page: [view-events-explorer/api.md](view-events-explorer/api.md#copy).

## Accessibility

- The explorer sits in the layout's one `main` landmark; each `Resizable.Pane` is named (Fields, Events, Event document), and each handle and toggle has its own label.
- The chart is `Chart`'s one tab stop with an `aria-label` that carries the summary (busiest bucket) and the instruction; arrow keys move between buckets, Shift extends a span, Enter commits it, and the tooltip follows keyboard focus as it follows the pointer.
- The chart button carries `aria-expanded` and `aria-controls`; its name stays Volume chart, so the state is announced once.
- The Errors value carries an `aria-label` with its share of all events.
- Every icon-only button has an `aria-label`; decorative glyphs are `aria-hidden="true"`. The row detail button names its event and carries `aria-expanded`.
- Value options in the fields-panel popovers are buttons with `aria-pressed`, so applied values are announced; the filter's suggestions come from `PropertyFilter`.
- The log rows are one tab stop: Arrow Up and Arrow Down move between rows, Home and End jump to the first and last, and Enter opens the focused event's document, as a click on the row does.
- The document drawer traps focus while open and closes on Escape; motion is turned off under `prefers-reduced-motion`.
- Query: `/` focuses the query bar from anywhere on the page, except while typing in a field; the bar is a `combobox` whose invalid state sets `aria-invalid` and points `aria-describedby` at the reason; the mixed AND / OR message is `role="status"`, and the saved-query confirmations are announced through the page announcer (`useAnnouncer`).
- Sessions: the tabs follow the `Tabs` keyboard map (arrows, Home, End); F2 renames and Delete closes the focused tab, and the same actions sit in a named menu for pointer and screen-reader users; focus returns to the tab after rename or close.
- EventDocument: Filter by and Exclude are toggle buttons (`aria-pressed`) named with the field and value; the match count of the document search is announced through the page announcer (`useAnnouncer`).

## States

- Default: `events` and `fields` given; live traffic with the summary, the chart and the log filled, and no filters applied; while the page refreshes (`loading` with `events`) the summary values and the chart show `Skeleton`s and the table its loading rows.
- Loading: the first load (`loading` with no `events`); `Skeleton`s hold the summary values and the chart band and the table shows its loading rows.
- Filtered: requests with the statuses `variants/filtered.vue` seeds in `v-model:filters`; each applied value shows as a `Field = value` token of the filter.
- Empty: a workspace with no traffic yet (`events` is `[]`); the summary reads zero, the chart is flat and the log shows No events yet.
- Error: the event request failed (`error` is set); the fields panel stays and the log pane shows the permission or not-found `EmptyState` for a 401/403 or 404/410, else a danger `Alert` with the message and Try again, which emits `retry`. The filter and the Period `Select` stay, disabled, Download CSV is disabled and Refresh stays live. Every view block's error state follows one rule: the filter or search stays in place, disabled; Download CSV and the preferences are disabled; Refresh stays live.
- Query: `status = 504 AND host = api.example.com` over the last 15 minutes, with two saved and two recent queries.
- Sessions: three investigation tabs, API errors active; the tabs sit above the block, which each tab feeds through `v-model:filters` and `v-model:search`.
- EventDocument: an error event's document open, with Host is not legacy.example.com applied.
- Panel: the events of the workload storefront at the bottom of the console, pinned, with the filter as a token.
- PanelSide: the same panel at the side, where each event takes two lines and an open event covers the log.
- NoMatch: `v-model:search` seeded with "kubernetes", a free-text token that matches no event in the period; the table says No events match these filters with Clear filters.

## Related

- `view/view-table`: the same controls row over a resource list.
- `detail/detail-deployment-logs`: logs of one deployment run.
- `dashboard/dashboard-analytics`: the metrics view for the same traffic.
- `shell/shell-console`: the layout this explorer renders in.
- `ai/ai-chat-drawer`: the AI assistant in the same kind of panel; both may be open, one per side.
- `DataTable`: the log table; see `skills/azion-ui-tables`, `skills/azion-ui-data-viz` and `skills/azion-ui-states`.

## Variants

`Default` (primary) · `Filtered` · `Empty` · `NoMatch` · `Loading` · `Error` · `Query` · `Sessions` · `EventDocument` · `Panel` · `PanelSide`. What each one shows: [view-events-explorer/api.md](view-events-explorer/api.md#variants).

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add view/view-events-explorer`, or read every file on [view-events-explorer/code.md](view-events-explorer/code.md).
