# ViewEventsExplorer (`view/view-events-explorer`)

> The events explorer (the app marks its Events navigation entry active): the controls row (a `PropertyFilter` whose tokens are the applied fields, the exclusions and the free-text search, then a bordered Period `Select`, the time zone, Refresh and Download CSV), and the explorer. The explorer is one horizontal `Resizable`: a collapsible fields pane (each field a column checkbox and a popover of its top values, grouped in an `Accordion` by category) beside the log: the Events, Errors and Avg request time summary, the stacked volume chart whose buckets filter the period on click or drag, and the event `DataTable`. Each row's detail `IconButton` (or a row click) opens the event document (its fields, the request's `Trace` with the critical path when the event carries spans, and the JSON) beside the log in the end pane of a `Resizable` when the explorer is wide enough, and in a `Drawer` when it is not. A page body: render it in the default slot of ConsoleLayout, which owns the rail, the header and the main. Its root carries data-layout-fill, so the main stops scrolling and the fields panel, the log and the document scroll on their own.

- Surface: app
- Source: `blocks/view/view-events-explorer/view-events-explorer.vue` in `@aziontech/ui`
- MCP: `get_block("view/view-events-explorer")`
- Components: [Accordion](../../components/accordion.md), [Alert](../../components/alert.md), [Button](../../components/button.md), [Chart](../../components/chart.md), [Checkbox](../../components/checkbox.md), [CodeBlock](../../components/code-block.md), [CopyButton](../../components/copy-button.md), [DataTable](../../components/data-table.md), `DataTableLoadMore`, `DataTablePagination`, [DateRangePicker](../../components/date-range-picker.md), `DrawerContent`, [Drawer](../../components/drawer.md), `DrawerTitle`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Item](../../components/item.md), [ListState](../../components/list-state.md), `PanelHeader`, [Popover](../../components/popover.md), [PropertyFilter](../../components/property-filter.md), [Resizable](../../components/resizable.md), [ScrollArea](../../components/scroll-area.md), [Select](../../components/select.md), [Skeleton](../../components/skeleton.md), [Tabs](../../components/tabs.md), [Tag](../../components/tag.md), [Toast](../../components/toast.md), [Tooltip](../../components/tooltip.md), [Trace](../../components/trace.md), `use-announcer`, `use-collection`, `use-locale`, `utils/resource-error`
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

### A. Filter — `PropertyFilter` (required)

One `PropertyFilter` named Filter events grows to fill the controls row. Its query is a view of three models: each value of `v-model:filters` is a `Field = value` token, each value of `v-model:exclusions` a `Field != value` token, and `v-model:search` a free-text token; adding or removing a token writes the models back, and the fields panel and the document write the same models, so their filters show here as tokens. It offers Source, Level and every field of the events with `=` and `!=` and up to 25 suggested values, and `/` focuses it (the filter's own shortcut, named on the field with `aria-keyshortcuts`). The block keeps matching the log itself. Period stays out of the filter: a bordered medium `Select` named Period (Last 15 minutes to Last 24 hours) sits in the action cluster, and a span brushed on the chart shows there as its custom range. Do not build a filter popover, its count badge or its value rows by hand.

### B. Actions — `Select`, `Tooltip`, `IconButton` (required)

After the filter, a cluster that never shrinks: the Period `Select`, the time zone, then outlined medium `IconButton`s for Refresh and Download CSV, each named by a `Tooltip` and an `aria-label` with the same words. A `Select` in this row is always bordered, never `ghost`, and inside the toolbar its outline is the toolbar border `--border-default`, the same as the buttons beside it (the `Select` does this itself), so the row keeps one outline colour.

**The time zone is always visible in the toolbar.** Every time on this page (the log, the chart axis, the document) is in one zone, so the toolbar says which one, beside the time controls, at every width: `Times in UTC` as muted text with a globe glyph when the zone is fixed, or a `Select` named Time zone that reads `UTC−03:00, Sao Paulo` when the person can change it (Query variant). The `DateRangePicker` panel does not repeat it: the picker states the offset of an absolute range on its trigger and leaves the zone to the page. Use the same pattern on every page that shows metrics and logs together. The controls row wraps: when the filter (never under `--container-2xs`) leaves no room for the cluster, the cluster moves to a line of its own at the end, so the zone never sits under the filter.

### C. Applied filters — `PropertyFilter` tokens (required)

The applied fields, the exclusions and the search are the filter's tokens, inside the field, each removable on its own; there is no chip row under the controls. The tokens wrap; they never scroll sideways.

### D. Fields panel — `Resizable.Pane`, `IconButton`, `Input`, `ScrollArea`, `Field`, `Checkbox`, `Popover`, `Item`, `Accordion`, `Tag` (optional)

The start pane of the explorer's horizontal `Resizable`, named Fields: collapsible, 200 to 480 px, with a `Resizable.Handle` named Resize the fields panel, the same layout as the files pane of `detail/detail-source`. Its header holds the Fields heading, a small Hide the fields panel `IconButton` and its own Search fields `Input`; the field list scrolls in a `ScrollArea` under it. A toggle `IconButton` at the start of the summary row (`aria-pressed`, named Hide or Show the fields panel) opens and closes the pane. Core fields sit on top; the rest are grouped by category in an `Accordion`, each category trigger carrying a small `Tag` with its applied count. Each field has a `Checkbox` that shows or hides its column in the log, and a `Popover` of its top values, opened from the field's value count drawn as a framed target of at least 24 px with a hover fill, so it reads as a control and not a stray digit; each value is an option `Item` (`clickable`, `variant="option"`, `aria-pressed` while applied) with its count, that applies the value as a filter. The panel hides when the explorer is narrower than the panel plus the log.

### E. Log — `Chart`, `Skeleton`, `DataTable`, `Tag`, `EmptyState`, `Alert` (required)

Above the table, a summary `dl` of Events, Errors and Avg request time, and the stacked volume `Chart` by level (`Chart.Bar type="histogram" stacked`: solid columns that touch, one per time bucket, with `Chart.Brush`, bound to `v-model:range`). Each level wears its step of the severity ramp (Error `severity-critical`, Warning `severity-medium`, Info `severity-low`, Debug `severity-info`), a `Chart.Legend` under the bars names each level (so a touch reader, who never sees the tooltip, still reads the colours), and `Chart.Tooltip total` lists every level in the bucket with a Total row under them and a footer hint: Click to filter to this bucket, or drag to select a span. Dragging across the chart selects a span and filters the period to it; from the keyboard the arrow keys step through buckets, Shift with the arrows extends a span and Enter applies it. The primary and every variant (Query, Sessions, EventDocument included) use this same `Chart`; no variant draws its own bars. Below it the event `DataTable`, `paginated` at 25 rows, with a detail column first, Level as a small `Tag` in the level's severity, and the columns chosen in the fields panel. While the explorer is too narrow for the document pane, Time, Level and Source fold into the Event cell: Level `Tag`, the clock time and the source on top, the event message wrapped under them, so a phone or tablet reads what happened without scrolling sideways. Its empty slot shows a small `EmptyState` when there is no traffic yet; otherwise a medium `ListState` says there is no match for the filters (with a Clear filters `Button` that removes every token but the period) or nothing in the window; while no event matches, the pagination footer hides. When `error` is set it takes the place of the summary, the chart and the table, and the fields panel stays: a 401 or 403 shows a bordered `EmptyState` saying the role can't view events (no Retry, it would fail again), a 404 or 410 one saying the events are not found, and anything else a danger `Alert` with the message, the request ID when there is one, and Retry.

### F. Event document — `Resizable`, `Tooltip`, `IconButton`, `Tag`, `Trace`, `CodeBlock` (required)

Each row's detail cell is an `IconButton` named from what the reader sees, Open event: <message>, <time>, with `aria-expanded`, so a keyboard user opens an event with Tab and Enter; a row click does the same for a pointer. When the explorer is wide enough for the fields panel, the log and the document, the event opens in the end pane of a horizontal `Resizable` (`Resizable.Handle` named Resize the event panel, the pane 320 to 512 px, collapsed while no event is open), so the handle sits on the inner edge and dragging it inward widens the document. Opening it below 1440 px folds the fields panel, and closing it opens the panel again, so the Event column keeps its width; the Event column is the principal column and grows into every pixel the fixed columns leave, and Host stays at its content width. Its header holds the Event heading and a small Close `IconButton` in a `Tooltip`; the body shows the level and source as small `Tag`s, lists the fields and ends with the full event in a `CodeBlock` that copies it as JSON. When the event carries the `spans` of its request, a Trace section sits between the fields and the JSON: an unbordered `Trace` with `highlight-critical-path`, named Trace of request <request id>, so the reader goes from "this request was slow or failed" to the step that held it up without leaving the log.

### G. Narrow document — `Drawer`, `DrawerContent`, `PanelHeader`, `DrawerTitle`, `Tag`, `Trace`, `CodeBlock` (required)

Below that width the same document opens in a large right `Drawer` titled Event, with `PanelHeader`, `DrawerTitle` and the drawer's own close button. Crossing the breakpoint moves an open event between the pane and the drawer instead of closing it.

The fields panel (D) is the `view-events-explorer#Fields` piece of the inventory; it lives in the primary and every variant, so it has no variant of its own.

### H. Query bar — `Tooltip`, `IconButton` (optional)

Variant Query only; it adds `PropertyFilter` (`mode="query"`), `DateRangePicker` and `Select` to the page, in the block's `toolbar` slot, in place of the filter and the Period `Select`.

For people who type their questions. `DateRangePicker` replaces the Period field of the Filter popover: relative ranges (Last 15 minutes to Last 24 hours), an absolute range typed in the chosen time zone and bounded to the retained days, and Previous and Next, which move the window by its own length. Beside it a `Select` named Time zone shows the zone at all times (`UTC+00:00`, `UTC−03:00, Sao Paulo`) and changes it; the picker binds the same `v-model:time-zone`, so a typed range is read in that zone. The times in the log, the chart axis and the document follow that zone. `PropertyFilter` in query mode replaces both the Filter popover and the search field: one query string (`level = Error AND host = api.example.com`), suggestions for the word at the caret, the reason under the field when the query is invalid, and the match count. Enter applies it; a query that mixes AND and OR shows a message instead of guessing. A value picked in the fields panel adds or removes its `field = value` clause, so the panel and the query never disagree.

### I. Saved and recent queries — `Popover`, `IconButton`, `Input`, `Item`, `Tooltip` (optional)

Variant Query only.

Two outlined `IconButton`s beside the bar open a `Popover` each. Saved queries lists name and query text, applies one on click, deletes one with a small Delete button, and saves the applied query under a typed name. Recent queries lists the last eight queries run, newest first, with Clear history. Applying an entry fills the bar and runs it.

### J. Investigation tabs — `IconButton`, `Input`, `Tooltip` (optional)

Variant Sessions only; it adds `Tabs` and `DropdownMenu` to the page.

Above the controls row, one tab per open investigation; each keeps its own filters, search and period, and switching tabs closes the open document. New investigation (a transparent `IconButton`) adds a tab, up to five; past the limit a status line says to close one. The actions `DropdownMenu` renames, duplicates or closes the active tab. Rename opens an inline `Input` over the tab (also F2 or a double click on it): Enter keeps the name, Escape restores it. Each tab is `closable` while more than one is open: the × on the tab closes it with the pointer, and Delete on the focused tab closes it from the keyboard (the tab announces the shortcut through `aria-keyshortcuts`); focus moves to the tab before it. The last tab cannot be closed, and the disabled Close investigation says why (Keep at least one investigation open). `parts/investigation-tabs.vue` emits `create`, `duplicate` and `close` with the DOM event first and the tab's id second; `useInvestigationSessions({ sessions, active })` keeps the tabs from the investigations the app passes (`sampleInvestigations` in `sample.ts` for the variant). The × is not a separate focusable button: inside a `tablist` anything focusable that is not a tab fails `aria-required-children`, so the keyboard path is Delete, as in the WAI-ARIA tabs pattern, and the actions menu keeps Close investigation for discovery.

### K. Document tools — `Input`, `IconButton`, `Tooltip` (optional)

Variant EventDocument only; it adds `CopyButton` to the page and fills the block's `document-fields` slot.

The document lists every field of the event. Search in this event narrows the list to fields whose name or value matches and highlights the match. Each filterable value has Filter by (keep only events with it) and Exclude (hide them) buttons that apply to the log; an exclusion shows as a `Host != legacy.example.com` token of the filter (the block draws one for any `v-model:exclusions`). Copy copies the fields shown as JSON; the full JSON document stays below.

## Data

The block takes its events through props and emits every action; it fetches nothing. `EventsExplorerEvent`, `EventsExplorerField`, `EventsExplorerBucket`, `EventsExplorerProps` and the other types are exported from `view-events-explorer.vue`, and `sample.ts` holds the sample events, fields and clock. The block never imports it statically: only when `events` or `fields` is left out does it load the file with `import('../sample')` (holding its loading state until the sample events arrive, and never rendering them while `loading` or `error` is set), so a page that passes both ships no sample. The variants import the sample and pass it as props. The filters (the period included), the search and the page are models the page can own, so it can run them on the server.

| Prop / model              | Type                            | What it does                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ------------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `events`                  | `EventsExplorerEvent[]`         | The events: `id`, `at`, `source`, `level`, `message`, optional `spans` (the `TraceSpan`s of the request, shown as its trace in the document) and one key per field. Pass `[]` for a workspace with no traffic.                                                                                                                                                                                                                       |
| `fields`                  | `EventsExplorerField[]`         | The fields, in order; the columns, the fields panel and the document follow them. Core fields stay shown, and the first columns are `host` and `status` when the fields have them, else the first two others, so every shown column keeps its minimum width at 1280 px with the fields panel open (Remote address and the rest are one click away in the fields panel); `time` and `sourceLabel` are derived from `at` and `source`. |
| `categories`              | `EventsExplorerFieldCategory[]` | The groups of the fields panel, in order. Left out with `fields` given, one group per `category` the fields name.                                                                                                                                                                                                                                                                                                                    |
| `buckets`                 | `EventsExplorerBucket[]`        | The volume chart bars, per level. Left out, the block counts them from the events in the period.                                                                                                                                                                                                                                                                                                                                     |
| `summary`                 | `EventsExplorerSummary`         | Events, Errors and Avg request time. Left out, counted from the events that match.                                                                                                                                                                                                                                                                                                                                                   |
| `total`                   | `number`                        | Server mode: every match on the server. `events` is then the page the server filtered, the block does not filter, search or slice it, and the pages follow `page` and `pageSize`.                                                                                                                                                                                                                                                    |
| `now`                     | `Date`                          | Where relative periods end (Last hour ends now). Left out, the sample clock with the sample events, else the time the block mounted; a live page passes the time of its request.                                                                                                                                                                                                                                                     |
| `paging`                  | `'pages' \| 'more'`             | How the log reaches older events, one mode at a time. `pages` (default) shows the pagination footer and follows `page` and `pageSize`; `more` drops the footer and shows one growing list that emits `load-more` at its end.                                                                                                                                                                                                         |
| `moreRows`, `loadingMore` | `boolean`                       | With `paging="more"`: more events exist after the last one, and the next ones are loading; the table offers to load more and emits `load-more`. Ignored with `pages`.                                                                                                                                                                                                                                                                |
| `loading`                 | `boolean`                       | A request is in flight: `Skeleton`s hold the summary and the chart, the table shows its loading rows and Refresh spins.                                                                                                                                                                                                                                                                                                              |
| `error`                   | `ResourceErrorInput`            | Why the events failed to load, a message or a typed API error: 401/403 shows the permission state, 404/410 the not-found state, anything else the danger `Alert` with Retry.                                                                                                                                                                                                                                                         |
| `v-model:filters`         | `EventsExplorerFilters`         | Applied values per field id; each shows as a `Field = value` token. `period` holds the range: `15m`, `1h`, `6h`, `24h` or `{ start, end }` (the chart brush writes one). Starts at `24h`.                                                                                                                                                                                                                                            |
| `v-model:search`          | `string`                        | The search text.                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `v-model:page`            | `number`                        | The table page, 1-based, back to `1` when the filters or the search change.                                                                                                                                                                                                                                                                                                                                                          |
| `v-model:page-size`       | `number`                        | Rows per page, `25` by default.                                                                                                                                                                                                                                                                                                                                                                                                      |
| `timeZone`                | `string`                        | The IANA zone the times, the chart and the period are written in, and the zone the controls row names. `UTC` by default.                                                                                                                                                                                                                                                                                                             |
| `match`                   | `(event) => boolean`            | A test every event must pass besides the filters, such as a typed query (Query passes its `PropertyFilter` query here).                                                                                                                                                                                                                                                                                                              |
| `v-model:exclusions`      | `EventsExplorerFilters`         | Values per field id the log hides; each shows as a removable `Field != value` token of the filter.                                                                                                                                                                                                                                                                                                                                   |
| `v-model:selected-key`    | `string`                        | The id of the event whose document is open; empty for none.                                                                                                                                                                                                                                                                                                                                                                          |
| `labels`                  | `EventsExplorerLabels`          | Copy that replaces the English defaults of `lib/events-explorer-copy.ts`, key by key.                                                                                                                                                                                                                                                                                                                                                |

| Slot              | Props                           | What it replaces                                                                                                                                                         |
| ----------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `toolbar`         | `{ exportCsv, exportDisabled }` | The controls row. Query puts its time range, zone, query bar and saved and recent queries here; `exportCsv` downloads the log shown.                                     |
| `document-fields` | `{ event, fields }`             | The fields of the open event in its document. `fields` lists every field with a value (`EventsExplorerDocumentField`); EventDocument adds search, Filter by and Exclude. |

| Event       | Payload           | When                                                                          |
| ----------- | ----------------- | ----------------------------------------------------------------------------- |
| `refresh`   | `(event)`         | Refresh in the controls row.                                                  |
| `retry`     | `(event)`         | Retry in the error alert.                                                     |
| `select`    | `(event, record)` | An event was opened, from its detail button or a row click.                   |
| `load-more` | `(event)`         | The end of the loaded events neared, with `paging="more"` and `moreRows` set. |

To go live, render the block from a page that owns the query and pass what it returns:

```vue
<script setup lang="ts">
  import { ref } from 'vue'

  import ViewEventsExplorer, { type EventsExplorerFilters } from './view-events-explorer.vue'

  const filters = ref<EventsExplorerFilters>({ period: ['24h'] })
  const search = ref('')
  const page = ref(1)
  const pageSize = ref(25)
  const { data, pending, error, refresh } = useEvents({ filters, search, page, pageSize })
  const loadError = "Couldn't load events. Check your connection and retry."
</script>

<template>
  <ViewEventsExplorer
    v-model:filters="filters"
    v-model:search="search"
    v-model:page="page"
    v-model:page-size="pageSize"
    :events="data?.events ?? []"
    :fields="data?.fields"
    :buckets="data?.buckets"
    :summary="data?.summary"
    :total="data?.total"
    :now="data?.requestedAt"
    :loading="pending"
    :error="error ? loadError : ''"
    @refresh="refresh"
    @retry="refresh"
  />
</template>
```

Pass `events` and `fields` (its own list) and the sample never loads; then delete `sample.ts`. A log that streams instead of paging passes `paging="more"` with `moreRows`, and appends the next events on `load-more`; it never shows page numbers too.

**The four core columns.** Every `fields` list starts with these four, marked `core: true`, so the log always says when, how bad, from where and what:

| Field id      | Column | Read from                                                                                                                                                          |
| ------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `time`        | Time   | Derived from the event's `at`, written in `timeZone`; don't put a `time` key on the event.                                                                         |
| `level`       | Level  | The event's `level` (`Error`, `Warning`, `Info`, `Debug`), drawn as a small `Tag` in its severity.                                                                 |
| `sourceLabel` | Source | Derived from the event's `source` (`http` reads HTTP Requests, `security` Security, `services` Services, `access` Access Control; any other key shows as written). |
| `message`     | Event  | The event's `message`; mark it `principal: true` so it takes the spare width.                                                                                      |

```ts
const fields: EventsExplorerField[] = [
  { id: 'time', label: 'Time', core: true, minWidth: 80, mono: true },
  { id: 'level', label: 'Level', core: true, minWidth: 104 },
  { id: 'sourceLabel', label: 'Source', core: true, minWidth: 80 },
  { id: 'message', label: 'Event', core: true, principal: true, grow: 3 },
  { id: 'host', label: 'Host', category: 'request', minWidth: 160, mono: true }
]
```

The time zones the Query variant's Time zone `Select` offers come from `lib/time-zones.ts` (`defaultTimeZones`, `zoneLabel`), not from `sample.ts`; pass the console's own list through the `timeZones` prop of `parts/query-toolbar.vue`.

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

- **Translate or reword through `labels`:** every string lives in `lib/events-explorer-copy.ts`; pass `labels` with any key (`{ filterAriaLabel: 'Filtrar eventos' }`) to replace it.
- **Filter:** placeholder names what is filtered, e.g. "Filter events, hosts, paths or addresses"; `aria-label` "Filter events". No match: "No events match these filters", "Clear filters".
- **Summary labels:** short nouns, e.g. "Events", "Errors", "Avg request time".
- **Chart hint:** one instruction, e.g. "Drag across the chart, or hold Shift with the arrow keys and press Enter, to filter the log to a span."
- **Empty log:** title states the fact and the description says what to do, e.g. "No events in this window" with "Widen the period or clear a filter to see more of the log."
- **Fields panel:** controls name the panel, e.g. "Hide the fields panel", "Show the fields panel".
- **Document:** drawer title "Event"; close button "Close the event document".
- **Query bar:** `aria-label` "Query events"; placeholder with one real example; the range "Events time range".
- **Saved queries:** "Name the current query", Save, "Delete <name>"; empty "No saved queries yet. Name the current query to keep it."
- **Tabs:** "New investigation", "Actions for <name>", Rename, Duplicate, "Close investigation"; limit "Up to 5 investigations stay open. Close one to start another."
- **Document tools:** "Search in this event", "Filter by <field> <value>", "Exclude <field> <value>", "Copy the fields shown as JSON"; no match "No field matches “<text>”."
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no "please", no exclamation marks.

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
- Error: the event request failed (`error` is set); the fields panel stays and the log pane shows the permission or not-found `EmptyState` for a 401/403 or 404/410, else a danger `Alert` with the message and Retry, which emits `retry`. The filter and the Period `Select` stay, disabled, Download CSV is disabled and Refresh stays live. Every view block's error state follows one rule: the filter or search stays in place, disabled; Download CSV and the preferences are disabled; Refresh stays live.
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
- `Error` — The event log request failed: the fields panel stays, and the log pane shows a danger Alert that says the events did not load and offers Retry.
- `Query` — A typed query bar: a `DateRangePicker` (relative ranges, an absolute range typed in the chosen time zone, Previous and Next) drives the period beside an always-visible Time zone `Select`, and `PropertyFilter` in query mode takes `level = Error AND host = api.example.com`, suggests fields, operators and values at the caret, explains an invalid query under the field and applies it on Enter. Saved queries (name, apply, delete) and Recent queries sit in two popovers beside the bar; the field values in the fields panel add or remove clauses of the query; the log, chart and times follow the chosen zone.
- `Sessions` — Several investigations open as tabs above the explorer, each keeping its own filters, search and period: API errors is active, with All traffic and Security blocks beside it. New investigation adds a tab (up to five, then a message says to close one); the actions menu renames (also F2 or a double click, with an inline field: Enter keeps, Escape cancels), duplicates or closes the active one (also Delete on the focused tab).
- `EventDocument` — An error event selected with its document open beside the log. The document lists every field of the event with a Search in this event field that narrows and highlights the fields, a Filter by and an Exclude button per value that apply to the log (an exclusion shows as a `Field != value` token of the filter), and Copy that copies the fields shown as JSON; the full JSON document follows.

Each variant is the same screen in another state: `get_block("view/view-events-explorer", { variant })`, or the file under `blocks/view/view-events-explorer/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add view/view-events-explorer`.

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
