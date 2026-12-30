# ViewEventsExplorer

The events explorer. The user comes here to answer what happened on their traffic: how many events, how many errors, when they spiked, and what one event looked like in full. They narrow the log by fields and time, scan the rows, and open one event beside the log without losing their place. The fields, the log and the event document are three panes of one workspace, and every filter acts on all of them at once.

This block is a page body: render it in the default slot of `ConsoleLayout` (`shell/shell-console`), which owns the rail, the header and the `main`. The explorer is a workspace: its root carries `data-layout-fill`, so the layout's `main` stops scrolling, the root fills it, and the fields panel, the log and the event document each scroll on their own (`h-dvh` only sizes a standalone preview). On a phone (the explorer under 480 px, or a root lower than 480 px, outside a panel) the whole explorer scrolls as one page instead: see section M.

## When to use

- Events or logs explored over time, where the volume chart and the rows must agree on one period and one set of filters.
- The events of the resource on screen (a workload, an application, a function), read without leaving its page: the Panel variant.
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

One `PropertyFilter` named Filter events grows to fill the controls row. Its query is a view of three models: each value of `v-model:filters` is a `Field = value` token, each value of `v-model:exclusions` a `Field != value` token, and `v-model:search` a free-text token; the words of the search may sit in different fields, and an event must hold all of them, so words added one after another read as one token and still narrow the log; adding or removing a token writes the models back, and the fields panel and the document write the same models, so their filters show here as tokens. It offers Source, Level and every field of the events with `=` and `!=` and up to 25 suggested values, and `/` focuses it (the filter's own shortcut, named on the field with `aria-keyshortcuts`). The block keeps matching the log itself. Period stays out of the filter: a bordered medium `Select` named Period (Last 15 minutes to Last 24 hours, starting at Last 15 minutes) sits beside it, and a span brushed on the chart shows there as its custom range. Do not build a filter popover, its count badge or its value rows by hand.

### B. Actions — `Select`, `Tooltip`, `IconButton` (required)

After the filter: the Period `Select`, the time zone, then outlined medium `IconButton`s for Refresh and Download CSV, each named by a `Tooltip` and an `aria-label` with the same words. A `Select` in this row is always bordered, never `ghost`, and inside the toolbar its outline is the toolbar border `--border-default`, the same as the buttons beside it (the `Select` does this itself), so the row keeps one outline colour.

**The time zone is always one step away.** Every time on this page (the log, the chart axis, the document) is in one zone, so the page says which one: `Times in UTC` as muted text with a globe glyph beside the time controls when the zone is fixed, or a `Select` named Time zone that reads `UTC−03:00, Sao Paulo` when the person can change it (Query variant). On a phone and in a narrow panel the text takes no line of its own: it is the last line of the Period list, and the Period `Select` carries it as its accessible description at every width. The `DateRangePicker` panel does not repeat it: the picker states the offset of an absolute range on its trigger and leaves the zone to the page. Use the same pattern on every page that shows metrics and logs together. When the explorer is narrower than `--container-3xl` the controls take two lines that share both edges: the filter fills the first; on the second the Period `Select` starts at the filter's inline-start edge and grows, and the buttons end at its inline-end edge. The order mirrors in right-to-left text.

### C. Applied filters — `PropertyFilter` tokens (required)

The applied fields, the exclusions and the search are the filter's tokens, inside the field, each removable on its own; there is no chip row under the controls. The tokens wrap; they never scroll sideways.

### D. Fields panel — `Resizable.Pane`, `IconButton`, `Input`, `ScrollArea`, `Field`, `Checkbox`, `Popover`, `Item`, `Accordion`, `Tag` (optional)

The start pane of the explorer's horizontal `Resizable`, named Fields: collapsible, 200 to 480 px, with a `Resizable.Handle` named Resize the fields panel, the same layout as the files pane of `detail/detail-source`. Its header holds the Fields heading, a small Hide the fields panel `IconButton` and its own Search fields `Input`; the field list scrolls in a `ScrollArea` under it. A toggle `IconButton` at the start of the summary row (`aria-pressed`, named Hide or Show the fields panel) opens and closes the pane. Core fields sit on top; the rest are grouped by category in an `Accordion`, each category trigger carrying a small `Tag` with its applied count. Each field has a `Checkbox` that shows or hides its column in the log (focus follows the field to its new list, or stays on the next row when it lands in a closed category), and a `Popover` of its top values, opened from the field's value count drawn as a framed target of at least 24 px with a hover fill, so it reads as a control and not a stray digit; each value is an option `Item` (`clickable`, `variant="option"`, `aria-pressed` while applied) with its count, that applies the value as a filter. The panel hides when the explorer is narrower than the panel plus the log.

### E. Log — `Chart`, `Skeleton`, `DataTable`, `Tag`, `EmptyState`, `Alert` (required)

Above the table, a summary `dl` of Events, Errors and Avg request time ends with an outlined chart `IconButton` named Volume chart (`aria-expanded`, `aria-controls`, a `Tooltip` that reads Hide the chart or Show the chart). It hides the chart at every size and in a panel; the numbers stay and the log takes the height. Keep the choice in `v-model:chart-open`; left undefined, the chart follows the height of the explorer. Under the numbers, the stacked volume `Chart` by level (`Chart.Bar type="histogram" stacked`: solid columns that touch, one per time bucket, with `Chart.Brush`, bound to `v-model:range`). Each level wears its step of the severity ramp (Error `severity-critical`, Warning `severity-medium`, Info `severity-low`, Debug `severity-info`), a `Chart.Legend` under the bars names each level (so a touch reader, who never sees the tooltip, still reads the colours), and `Chart.Tooltip total` lists every level in the bucket with a Total row under them and a footer hint: Click to filter to this bucket, or drag to select a span. Dragging across the chart selects a span and filters the period to it; from the keyboard the arrow keys step through buckets, Shift with the arrows extends a span and Enter applies it. The primary and every variant (Query, Sessions, EventDocument included) use this same `Chart`; no variant draws its own bars. Below it the event `DataTable`, `paginated` at 25 rows, with a detail column first, Level as a small `Tag` in the level's severity, and the columns chosen in the fields panel. While the explorer is too narrow for the document pane, Time, Level and Source fold into the Event cell: Level `Tag`, the clock time and the source on top, the event message wrapped under them, so a phone or tablet reads what happened without scrolling sideways. Under 480 px every other shown field folds too, as a line of facts under the message (`Host example.com`, `Status 502`), so the log has one column and a swipe up never moves it sideways. Its empty slot shows a small `EmptyState` when there is no traffic yet; otherwise a medium `ListState` says there is no match for the filters (with a Clear filters `Button` that removes every token but the period, shown too when only `match` rejects the events of the period) or nothing in the window; while no event matches, the pagination footer hides. When `error` is set it takes the place of the summary, the chart and the table, and the fields panel stays: a 401 or 403 shows a bordered `EmptyState` saying the role can't view events (no Try again, it would fail again), a 404 or 410 one saying the events are not found, and anything else a danger `Alert` with the message, the request ID when there is one, and Try again.

### F. Event document — `Resizable`, `Tooltip`, `IconButton`, `Tag`, `Trace`, `CodeBlock` (required)

Each row's detail cell is an `IconButton` named from what the reader sees, Open event: <message>, <time>, with `aria-expanded`, so a keyboard user opens an event with Tab and Enter; a row click does the same for a pointer. When the explorer is wide enough for the fields panel, the log and the document, the event opens in the end pane of a horizontal `Resizable` (`Resizable.Handle` named Resize the event panel, the pane 320 to 512 px, collapsed while no event is open), so the handle sits on the inner edge and dragging it inward widens the document. Opening it below 1440 px folds the fields panel, and closing it opens the panel again, so the Event column keeps its width; the Event column is the principal column and grows into every pixel the fixed columns leave, and Host stays at its content width. Its header holds the Event heading and a small Close `IconButton` in a `Tooltip`; the body shows the level and source as small `Tag`s, lists the fields and ends with the full event in a `CodeBlock` that copies it as JSON. When the event carries the `spans` of its request, a Trace section sits between the fields and the JSON: an unbordered `Trace` with `highlight-critical-path`, named Trace of request <request id>, so the reader goes from "this request was slow or failed" to the step that held it up without leaving the log.

### G. Narrow document — `Drawer`, `DrawerContent`, `PanelHeader`, `DrawerTitle`, `Tag`, `Trace`, `CodeBlock` (required)

Below that width the same document opens in a large right `Drawer` titled Event, with `PanelHeader`, `DrawerTitle` and the drawer's own close button. Crossing the breakpoint moves an open event between the pane and the drawer instead of closing it.

The fields panel (D) is the `view-events-explorer#Fields` piece of the inventory; it lives in the primary and every variant, so it has no variant of its own.

### H. Query bar — `Tooltip`, `IconButton` (optional)

Variant Query only; it adds `PropertyFilter` (`mode="query"`), `DateRangePicker` and `Select` to the page, in the block's `toolbar` slot, in place of the filter and the Period `Select`.

For people who type their questions. `DateRangePicker` replaces the Period `Select` of the action cluster: relative ranges (Last 15 minutes to Last 24 hours), an absolute range typed in the chosen time zone and bounded to the retained days, and Previous and Next, which move the window by its own length. Beside it a `Select` named Time zone shows the zone at all times (`UTC+00:00`, `UTC−03:00, Sao Paulo`) and changes it; the picker binds the same `v-model:time-zone`, so a typed range is read in that zone. The times in the log, the chart axis and the document follow that zone. `PropertyFilter` in query mode replaces the `PropertyFilter` of the controls row: one query string (`level = Error AND host = api.example.com`), suggestions for the word at the caret, the reason under the field when the query is invalid, and the match count. Enter applies it; a query that mixes AND and OR shows a message instead of guessing. A value picked in the fields panel adds or removes its `field = value` clause, so the panel and the query never disagree.

### I. Saved and recent queries — `Popover`, `IconButton`, `Input`, `Item`, `Tooltip` (optional)

Variant Query only.

Two outlined `IconButton`s beside the bar open a `Popover` each. Saved queries lists name and query text, applies one on click, deletes one with a small Delete button, and saves the applied query under a typed name. Recent queries lists the last eight queries run, newest first, with Clear history. Applying an entry fills the bar and runs it.

### J. Investigation tabs — `IconButton`, `Input`, `Tooltip` (optional)

Variant Sessions only; it adds `Tabs` and `DropdownMenu` to the page.

Above the controls row, one tab per open investigation; each keeps its own filters, search and period, and switching tabs closes the open document. New investigation (a ghost `IconButton`) adds a tab, up to five; past the limit a status line says to close one. The actions `DropdownMenu` renames, duplicates or closes the active tab. Rename opens an inline `Input` over the tab (also F2 or a double click on it): Enter keeps the name, Escape restores it. Each tab is `closable` while more than one is open: the × on the tab closes it with the pointer, and Delete on the focused tab closes it from the keyboard (the tab announces the shortcut through `aria-keyshortcuts`); focus moves to the tab before it. The last tab cannot be closed, and the disabled Close investigation says why (Keep at least one investigation open). `parts/investigation-tabs.vue` emits `create`, `duplicate` and `close` with the DOM event first and the tab's id second; `useInvestigationSessions({ sessions, active })` keeps the tabs from the investigations the app passes (`sampleInvestigations` in `sample.ts` for the variant). The × is not a separate focusable button: inside a `tablist` anything focusable that is not a tab fails `aria-required-children`, so the keyboard path is Delete, as in the WAI-ARIA tabs pattern, and the actions menu keeps Close investigation for discovery.

### K. Document tools — `Input`, `IconButton`, `Tooltip` (optional)

Variant EventDocument only; it adds `CopyButton` to the page and fills the block's `document-fields` slot.

The document lists every field of the event. Search in this event narrows the list to fields whose name or value matches and highlights the match. Each filterable value has Filter by (keep only events with it) and Exclude (hide them) buttons that apply to the log; an exclusion shows as a `Host != legacy.example.com` token of the filter (the block draws one for any `v-model:exclusions`). Copy copies the fields shown as JSON; the full JSON document stays below.

### L. Events panel — `DockedPanel`, `Button` (optional)

Variants Panel and PanelSide only; `parts/events-panel.vue` wraps the block.

The explorer in a panel of the console, for a reader who came from a resource and wants its events beside it. The app renders it once in the `docked-panels` slot of `ConsoleLayout` (or `shell/shell-console`), outside the page, so the filters, the open event and the place in the log stay while the reader changes page. It opens at the bottom, floating; the reader pins it, moves it to the side, resizes it or takes it to full screen (`v-model:dock`, `v-model:full-screen`; store `dock`).

- Every resource screen and every resource list row offers View in Events in its … menu (the rule is in `rules/azion-ui-navigation-levels.md`); Metrics keeps it as a button beside its Period. It is a link to the full Events page with the filter and `period=15m` in its query. On a desktop the app stops that link (a click listener on `document`, in the capture phase, that calls `preventDefault()`, so the console's router leaves it alone), sets `v-model:filters` to the same filter and opens the panel; below 1024 px, where there is no room for a panel, the link goes to the page.
- The filter arrives as a token of the filter, such as `Workload = storefront`, which the reader can read and remove. A new View in Events replaces the filter; the panel keeps its place.
- Open page, in the header, goes to the full Events page (`eventsHref`, with the filter applied now). On the Events page itself the app hides the panel.
- Pass `contained` to the block inside it. The fields panel starts closed, an open event stays in the panel (beside the log when there are 828 px, else over it, with Close and Escape back to its row), and under 480 px the log shows the event alone, with its facts folded. With little height the numbers take one line and the chart starts hidden; the chart button brings it back. The panel keeps its own inner scroll.
- The explorer keeps its own controls row; the panel's title is the only heading above the log. Use `paging="more"`, so the footer does not take rows from a low panel.

### M. Phone layout — `DataTable`, `PropertyFilter`, `Select` (required)

Under 480 px, outside a panel, the explorer scrolls as one page: the numbers, the chart and the log move together and the log has no scroller of its own, so a swipe never meets a second scroller. The controls stay at the top while the log moves (they scroll away when the screen is lower than 40rem, such as a phone on its side), the rows fold into one column, and the pagination ends the page. Changing the page brings the head of the log back into view. A panel is different: it is a window over the page, so it keeps its own scroll.

Tools that show logs on a phone either wrap a row or let the table scroll both ways inside a page that does not move; the second is what makes a log feel loose under a finger on iOS. Wrap the row.

## Data

The block takes its events through props and emits every action; it fetches nothing. `EventsExplorerEvent`, `EventsExplorerField`, `EventsExplorerBucket`, `EventsExplorerProps` and the other types are exported from `view-events-explorer.vue`, and `sample.ts` holds the events, fields and clock the preview and the variants pass; the block never reads it. With `events` left out the log says No events yet; with `fields` left out it shows the four fields every event has: Time, Level, Source and Event. The filters (the period included), the search and the page are models the page can own, so it can run them on the server.

| Prop / model              | Type                            | What it does                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ------------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `events`                  | `EventsExplorerEvent[]`         | The events: `id`, `at`, `source`, `level`, `message`, optional `spans` (the `TraceSpan`s of the request, shown as its trace in the document) and one key per field. Pass `[]` for a workspace with no traffic.                                                                                                                                                                                                                       |
| `fields`                  | `EventsExplorerField[]`         | The fields, in order; the columns, the fields panel and the document follow them. Core fields stay shown, and the first columns are `host` and `status` when the fields have them, else the first two others, so every shown column keeps its minimum width at 1280 px with the fields panel open (Remote address and the rest are one click away in the fields panel); `time` and `sourceLabel` are derived from `at` and `source`. |
| `categories`              | `EventsExplorerFieldCategory[]` | The groups of the fields panel, in order. Left out with `fields` given, one group per `category` the fields name.                                                                                                                                                                                                                                                                                                                    |
| `buckets`                 | `EventsExplorerBucket[]`        | The volume chart bars, per level. Left out, the block counts them from the events in the period.                                                                                                                                                                                                                                                                                                                                     |
| `summary`                 | `EventsExplorerSummary`         | Events, Errors and Avg request time. Left out, counted from the events that match.                                                                                                                                                                                                                                                                                                                                                   |
| `total`                   | `number`                        | Server mode: every match on the server. `events` is then the page the server filtered, the block does not filter, search or slice it, and the pages follow `page` and `pageSize`.                                                                                                                                                                                                                                                    |
| `now`                     | `Date`                          | Where relative periods end (Last hour ends now). Left out, the time the block mounted; a live page passes the time of its request.                                                                                                                                                                                                                                                                                                   |
| `paging`                  | `'pages' \| 'more'`             | How the log reaches older events, one mode at a time. `pages` (default) shows the pagination footer and follows `page` and `pageSize`; `more` drops the footer and shows one growing list that emits `load-more` at its end.                                                                                                                                                                                                         |
| `moreRows`, `loadingMore` | `boolean`                       | With `paging="more"`: more events exist after the last one, and the next ones are loading; the table offers to load more and emits `load-more`. Ignored with `pages`.                                                                                                                                                                                                                                                                |
| `loading`                 | `boolean`                       | A request is in flight: `Skeleton`s hold the summary and the chart, the table shows its loading rows and Refresh spins.                                                                                                                                                                                                                                                                                                              |
| `error`                   | `ResourceErrorInput`            | Why the events failed to load, a message or a typed API error: 401/403 shows the permission state, 404/410 the not-found state, anything else the danger `Alert` with Try again.                                                                                                                                                                                                                                                     |
| `v-model:filters`         | `EventsExplorerFilters`         | Applied values per field id; each shows as a `Field = value` token. `period` holds the range: `15m`, `1h`, `6h`, `24h` or `{ start, end }` (the chart brush writes one). Starts at `15m`.                                                                                                                                                                                                                                            |
| `v-model:search`          | `string`                        | The search text.                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `v-model:page`            | `number`                        | The table page, 1-based, back to `1` when the filters or the search change.                                                                                                                                                                                                                                                                                                                                                          |
| `v-model:page-size`       | `number`                        | Rows per page, `25` by default.                                                                                                                                                                                                                                                                                                                                                                                                      |
| `timeZone`                | `string`                        | The IANA zone the times, the chart and the period are written in, and the zone the controls row names. `UTC` by default.                                                                                                                                                                                                                                                                                                             |
| `contained`               | `boolean`                       | The explorer sits in a panel (section L): the fields panel starts closed and an open event stays inside the panel.                                                                                                                                                                                                                                                                                                                   |
| `match`                   | `(event) => boolean`            | A test every event must pass besides the filters, such as a typed query (Query passes its `PropertyFilter` query here). Clear filters writes `v-model:filters` with the period alone; clear your query then.                                                                                                                                                                                                                         |
| `v-model:exclusions`      | `EventsExplorerFilters`         | Values per field id the log hides; each shows as a removable `Field != value` token of the filter.                                                                                                                                                                                                                                                                                                                                   |
| `v-model:chart-open`      | `boolean`                       | Whether the volume chart shows. Left undefined, it shows when the explorer has the height for it.                                                                                                                                                                                                                                                                                                                                    |
| `v-model:selected-key`    | `string`                        | The id of the event whose document is open; empty for none.                                                                                                                                                                                                                                                                                                                                                                          |
| `labels`                  | `EventsExplorerLabels`          | Copy that replaces the English defaults of `lib/events-explorer-copy.ts`, key by key.                                                                                                                                                                                                                                                                                                                                                |

| Slot              | Props                           | What it replaces                                                                                                                                                         |
| ----------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `toolbar`         | `{ exportCsv, exportDisabled }` | The controls row. Query puts its time range, zone, query bar and saved and recent queries here; `exportCsv` downloads the log shown.                                     |
| `document-fields` | `{ event, fields }`             | The fields of the open event in its document. `fields` lists every field with a value (`EventsExplorerDocumentField`); EventDocument adds search, Filter by and Exclude. |

| Event       | Payload           | When                                                                          |
| ----------- | ----------------- | ----------------------------------------------------------------------------- |
| `refresh`   | `(event)`         | Refresh in the controls row.                                                  |
| `retry`     | `(event)`         | Try again in the error alert.                                                 |
| `select`    | `(event, record)` | An event was opened, from its detail button or a row click.                   |
| `load-more` | `(event)`         | The end of the loaded events neared, with `paging="more"` and `moreRows` set. |

To go live, render the block from a page that owns the query and pass what it returns:

```vue
<script setup lang="ts">
  import { ref } from 'vue'

  import { useEvents } from '@/api'
  import ViewEventsExplorer, { type EventsExplorerFilters } from './view-events-explorer.vue'

  const filters = ref<EventsExplorerFilters>({ period: ['15m'] })
  const search = ref('')
  const page = ref(1)
  const pageSize = ref(25)
  const { data, pending, error, refresh } = useEvents({ filters, search, page, pageSize })
  const loadError = "Could not load events. Check your connection and retry."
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

Pass `events` and `fields` (its own list), then you may delete `sample.ts` with the variants: the page imports neither. A log that streams instead of paging passes `paging="more"` with `moreRows`, and appends the next events on `load-more`; it never shows page numbers too.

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
- Open the events of a resource in the panel on a desktop and on the Events page on a phone, from the same link.
- Mark the page root with `data-layout-fill`, so the panes scroll on their own instead of the page.
- Store `v-model:chart-open` for the page and for the panel apart; a low panel and a page are different places.

## Don't

- Don't navigate away to read one event; the document opens beside the log.
- Don't add a second filter surface (a row of `Select`s, a filter bar in the fields panel) beside the property filter.
- Don't open the panel with no filter from a resource, or hide the filter it came with.
- Don't render the panel inside a page; a page unmounts when the route changes.
- Don't hide the controls row or the summary when the log is empty.
- Don't encode level by colour alone; the chart's legend names each level, its tooltip counts them, and the table shows level as text.
- Don't let a wide log scroll the page sideways, and don't put a log that scrolls both ways inside a page on a phone.
- Don't show the time zone as a line of its own on a phone; keep it in the Period list.
- Don't size the root with `calc(100dvh - …)`; `data-layout-fill` fits it to the layout's `main`.
- Don't offer the query bar and the property filter at once; pick the one that fits the users.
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
- **Chart button:** named Volume chart; its tooltip says what a press does, Hide the chart or Show the chart.
- **Panel:** title "Events", link "Open page"; every entry to it reads "View in Events".
- **Document tools:** "Search in this event", "Filter by <field> <value>", "Exclude <field> <value>", "Copy the fields shown as JSON"; no match "No field matches “<text>”."
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no "please", no exclamation marks.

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
- Filtered: errors from the Security and Access Control sources (`v-model:filters` seeded with them); each applied value shows as a `Field = value` token of the filter.
- Empty: a workspace with no traffic yet (`events` is `[]`); the summary reads zero, the chart is flat and the log shows No events yet.
- Error: the event request failed (`error` is set); the fields panel stays and the log pane shows the permission or not-found `EmptyState` for a 401/403 or 404/410, else a danger `Alert` with the message and Try again, which emits `retry`. The filter and the Period `Select` stay, disabled, Download CSV is disabled and Refresh stays live. Every view block's error state follows one rule: the filter or search stays in place, disabled; Download CSV and the preferences are disabled; Refresh stays live.
- Query: `level = Error AND host = api.example.com` over the last 15 minutes, with two saved and two recent queries.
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
