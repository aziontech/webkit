# AccountActivityHistory (`account/account-activity-history`)

> The account's audit log: a `PageHeader` with Documentation over one controls row (`PropertyFilter` on event, category, user and IP address; a `DateRangePicker` for the period, last 30 days by default; Refresh, Download CSV and `CollectionPreferences`) and a `DataTable` of events, newest first: Event, Date as `TableCellTime`, Category as a `TableCellCategory`, User, and IP address with a `CopyButton`. One `useCollection` holds filter, sort, page and saved preferences; the period narrows the items before it. An empty period offers a longer one, filters that match nothing offer Clear filters, and a failed load is a danger `Alert` with Retry. A page body for ConsoleLayout, rendered in its default slot.

- Surface: app
- Source: `blocks/account/account-activity-history/account-activity-history.vue` in `@aziontech/ui`
- MCP: `get_block("account/account-activity-history")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [CollectionPreferences](../../components/collection-preferences.md), [ConfigProvider](../../components/config-provider.md), [CopyButton](../../components/copy-button.md), [DataTable](../../components/data-table.md), `DataTablePagination`, [DateRangePicker](../../components/date-range-picker.md), [EmptyState](../../components/empty-state.md), [IconButton](../../components/icon-button.md), [ListState](../../components/list-state.md), [PageHeader](../../components/page-header.md), [PropertyFilter](../../components/property-filter.md), [ScrollArea](../../components/scroll-area.md), [Table](../../components/table.md), `TableCellCategory`, `TableCellTime`, [Tag](../../components/tag.md), [Timeline](../../components/timeline.md), [Tooltip](../../components/tooltip.md), `use-collection`, `use-locale`, `utils/csv`, `utils/resource-error`
- Skills: `azion-ui-lists`, `azion-ui-tables`, `azion-ui-states`, `azion-ui-microcopy`

## Asked as

activity history; audit log; audit trail; account activity; security log; who did what; user activity; event history; histórico de atividades; log de auditoria; trilha de auditoria; atividade da conta

The account's audit log. An admin or a security reviewer answers "who did this, from where, and when": a token that was revoked, a role that changed, a sign-in that failed, a plan that was upgraded. They narrow the log by period, category, person and address, read the newest events first, copy an IP address into another tool, and export what they found. It is a page body for `ConsoleLayout`: the app renders it in the layout's default slot, and the layout owns the rail, the header and the `main`.

## When to use

- The account or organization audit log: sign-ins, security changes, member and role changes, billing changes, deploys.
- Any append-only list of events people search by who, what, where and when.

## When not to use

- Request logs or metrics explored over time with a chart: use `view/view-events-explorer`.
- The deploy history of one resource: use `detail/detail-deployment-logs` or the details page's history tab.
- A short "recent activity" card on a dashboard: use `Item` rows in a `Card` and link here with View all.

## Building blocks

### A. Page heading — `ConfigProvider`, `PageHeader`, `Button` (required)

Title `Activity history` and one sentence that says what is logged and how long it is kept. The only action is the outlined Documentation button: the log is read-only. `ConfigProvider` only fixes the clock (`now`) for the sample, a test or a server render, so the relative periods and times read the same everywhere; with live data and no `now` they read the real clock.

### B. Filter — `PropertyFilter` (required)

Bound with `v-bind="propertyFilterProps"`. Properties: Event (free text), Category and User (with options), IP address. Free text searches every column.

### C. Period — `DateRangePicker` (required)

The period comes first in the reader's mind and is filtered before the collection: relative ranges from the last 15 minutes to the last 90 days, the retention limit (last 30 days by default), or absolute dates. It is a separate control because time is not a property token.

### D. Listing actions — `Tooltip`, `IconButton`, `CollectionPreferences` (required)

Refresh and Download CSV as outlined icon buttons in tooltips, then `CollectionPreferences` (page size 25, 50 or 100; columns), saved under `storageKey`.

### E. Event table — `Card`, `DataTable`, `DataTablePagination`, `TableCellTime`, `Tag`, `CopyButton`, `useCollection` (required)

One `useCollection` over the events in the period, sorted by Date descending, `DataTable` bound with `v-bind="tableProps"` in a flush `Card`. Columns: Event (sentence in past tense naming the object; the one flexible column, so it fills the card at the same width whether the rows are loading, filtered out or shown, and wraps to two lines on a phone), Date through `TableCellTime` (relative, exact time on the tooltip; second, so the sorted column and the time each event happened stay in view on a tablet without scrolling sideways), Category as a `TableCellCategory` with one icon per category (Sign-in, Security, Deploy, Users, Billing): a category is not a status, so it never borrows the info, warning, success or brand colours, User, and IP address (left to right, with a `CopyButton` named `Copy IP address`). The pager shows only while rows match: a no-match table shows its empty state alone.

### E2. Event timeline — `ScrollArea`, `Timeline`, `Button`, `CopyButton` (optional)

`view="timeline"` reads the same matching events as a `Timeline` grouped by day, newest first, for a reader who follows a sequence rather than sorting columns. Each item shows the event as its title, the user as the actor, the time of day, the category icon as the marker, and a line with the category and the IP address with `Copy IP address`. The timeline sits on the page, not in a card, and fills the height left under the controls: the page root carries `data-layout-fill`, so `ConsoleLayout` gives it the main's height, and a `ScrollArea` with `fade` scrolls the events, fading the top and bottom edges only while there is more to scroll. The first 20 events show; while more match, an outlined Load more at the end of the list adds the next 20. The filter and the period still apply, Download CSV still exports every matching event, and `CollectionPreferences` goes, since a timeline has no columns or page size.

### F. No match and empty period — `ListState`, `EmptyState` (required)

Filters that hide every event fill the table's `#empty` slot with a `ListState` (`size="medium"`): `No matching events` and Clear filters. A period with no events at all replaces the table with `No activity in this period` and a button that widens it to the next longer preset (`Show the last hour`, … `Show the last 90 days`). At 90 days, the retention limit, the button goes and the description says events are kept for 90 days.

### G. Load failure — `Alert` (conditional)

A danger `Alert` with Retry takes the table's place; the controls stay so the reader can change the period.

## Data

The block takes its records through props and emits every action; it fetches nothing. `ActivityHistoryEvent` and `ActivityHistoryProps` are exported from `account-activity-history.vue`, and `sample.ts` holds the sample events and the fixed clock the block renders when `events` and `now` are left out (the events never show while `loading` or `error` is set).

| Prop          | Type                     | What it does                                                                                                                                                                                                                                                 |
| ------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `events`      | `ActivityHistoryEvent[]` | The log; the period, the filter, the sort and the pages run on it in the browser. Pass `[]` for none.                                                                                                                                                        |
| `now`         | `Date`                   | The moment relative periods count back from; pass the request time.                                                                                                                                                                                          |
| `range`       | `DateRangeValue`         | The selected period, two-way with `v-model:range` (the last 30 days by default); fetch the period it names.                                                                                                                                                  |
| `loading`     | `boolean`                | A request is in flight. With no events it is the first load (the table's loading rows); with events a refresh.                                                                                                                                               |
| `error`       | `ResourceErrorInput`     | Why the load failed, shown in the danger `Alert` with Retry that replaces the table. A typed `ResourceError` with 401 or 403 shows a lock `EmptyState` (no Retry), 404 or 410 a not-found one (`resourceErrorKind` of `@aziontech/ui/utils/resource-error`). |
| `defaultText` | `string`                 | Search text the filter starts with, shown as a free-text token.                                                                                                                                                                                              |
| `view`        | `'table' \| 'timeline'`  | `table` (default) sorts and pages the events; `timeline` groups them by day with Load more.                                                                                                                                                                  |

| Event          | Payload   | When                                                  |
| -------------- | --------- | ----------------------------------------------------- |
| `refresh`      | `(event)` | Refresh.                                              |
| `retry`        | `(event)` | Retry in the error alert.                             |
| `update:range` | `(range)` | The period changed in the picker or the widen button. |

To go live, render the block from a page that owns the request and pass what it returns:

```vue
<script setup lang="ts">
  import AccountActivityHistory from './account-activity-history.vue'

  const { data, range, requestedAt, pending, error, refresh } = useActivity()
  const loadError = 'The activity could not be loaded. Nothing was changed; try again.'
</script>

<template>
  <AccountActivityHistory
    v-model:range="range"
    :events="data ?? []"
    :now="requestedAt"
    :loading="pending"
    :error="error ? loadError : ''"
    @refresh="refresh"
    @retry="refresh"
  />
</template>
```

Then delete `sample.ts` and its import.

## Do

- Write each event as a past-tense sentence with the object's name: `Revoked personal token “Nightly export”`.
- Show the newest first and keep the exact time on the tooltip.
- Keep IP addresses left to right and copyable.
- Keep the period and the filters in the controls row, the export last but one, preferences last.

## Don't

- Don't let anyone edit or delete an event from this page.
- Don't put the period in the property filter, or show a period with no events as an error.
- Don't truncate the event sentence without the full text on the row.

## Copy

- **Translate or reword through `labels`:** every string lives in `activity-history-copy.ts`; pass `labels` with any key (`{ title: 'Histórico de atividades' }`) to replace it.
- **Title:** `Activity history`. **Filter:** `Filter activity`. **Period:** `Activity period`.
- **Categories:** `Sign-in`, `Security`, `Users`, `Billing`, `Deploy`.
- **Empty period:** `No activity in this period`, then `Nothing happened in the account in the selected period. Select a longer period to see older events.` and `Show the last <next preset>`; at 90 days, `Nothing happened in the account in the last 90 days, the longest period events are kept.` with no action.
- **No match:** `No matching events`, `No event in this period matches these filters.`, `Clear filters`.
- Follow `skills/azion-ui-microcopy`: sentence case, no "please", no exclamation marks.

## Accessibility

- No `main` of its own (the layout's is the only one); the `PageHeader` title is the only `h1`; the table is named `Activity history`.
- The filter and the period picker carry `aria-label`s; icon buttons have names that match their tooltips.
- Category is text in a tag, never colour alone; the relative date has the exact time on its tooltip.
- User and IP cells keep their own direction (`dir="auto"`, `dir="ltr"`) inside a right-to-left page.
- `/` focuses the property filter from anywhere on the page, except while typing in a field.

## States

- Default: ten events over three weeks, the last 30 days selected, with filter, period, refresh, export, preferences, sorting and paging wired.
- Timeline: `view="timeline"` over 34 events; filling the height, grouped by day in a fading scroll area, the first 20 shown, an outlined Load more at the end of the list for the rest.
- Empty: the period (`range`, the last 15 minutes) holds no event; a flush empty state offers the next longer period, the last hour.
- Loading: the first load (`loading` with no `events`); the controls and the table's loading rows.
- Error: the log did not load (`error` is set); a danger Alert with the message and Retry.
- NoMatch: `defaultText="kubernetes"`, a search that matches no event in the period; the table says No matching events with Clear filters.

## Related

- `view/view-table`: the list page this one follows.
- `account/account-personal-tokens` and `account/account-team-permissions`: the screens whose changes are logged here.
- `view/view-events-explorer`: events over time with a chart and a document pane.

## Variants

- `Default` — primary (the files below)
- `Timeline` — The same events read as a `Timeline` grouped by day, newest first, filling the height under the controls (`data-layout-fill`) in a `ScrollArea` that fades the edges with more to scroll: each item has the event, the user, the time, the category and the IP address with a `CopyButton`. Here 34 events match: the first 20 show, and an outlined Load more at the end of the list adds the rest. Set with `view="timeline"`.
- `Empty` — No event in the selected period (the last 15 minutes): the controls stay, and a flush EmptyState offers the next longer period, Show the last hour.
- `NoMatch` — A search that matches no event in the period: the filter keeps the token, the period and the toolbar stay, and the table's ListState says No matching events with Clear filters.
- `Loading` — The first load: the controls and the table's loading rows.
- `Error` — The log did not load: a danger Alert with Retry replaces the table; Retry loads the events.

Each variant is the same screen in another state: `get_block("account/account-activity-history", { variant })`, or the file under `blocks/account/account-activity-history/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add account/account-activity-history`.

- `blocks/account/account-activity-history/account-activity-history.vue` (`Default`)
- `blocks/account/account-activity-history/sample.ts`
- `blocks/account/account-activity-history/activity-history-copy.ts`
- `blocks/account/account-activity-history/use-account-activity-history.ts`
- `blocks/account/account-activity-history/lib/category-icons.ts`
- `blocks/account/account-activity-history/parts/activity-controls.vue`
- `blocks/account/account-activity-history/parts/activity-empty-period.vue`
- `blocks/account/account-activity-history/parts/activity-table.vue`
- `blocks/account/account-activity-history/parts/activity-timeline.vue`
