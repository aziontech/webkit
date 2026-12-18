# DashboardScanResults (`dashboard/dashboard-scan-results`)

> A scan results dashboard: items sent for analysis, the verdict each one received and what is still waiting. A page heading with a Refresh IconButton sits over a row of six StatTiles (submitted, in analysis, last 24 hours, flagged, held for a verdict and open alerts), each with a Hint that defines it. Below, three cards share a row: a DonutChart of the verdicts (Clean, Suspicious, Flagged and Pending, in their status hues) with the item count in its center, a BarList of the sources the items came from, and a Card that sums up the deliveries held for a verdict and the items delivered before they were flagged, each with a link-styled Button that emits view-held or view-alerts. A Submissions card across the full width holds a PropertyFilter (free text plus status, verdict, source, name and first submitter, as in the Applications list) over a paginated DataTable: name, the verdict Tag, category, score, type, size, source, first submitter and last seen. Built from `PageHeader`, `StatTile`, `DonutChart`, `BarList`, `ChartCard`, `Card`, `DataTable`, `Tag`, `Button`, `PropertyFilter`, `Hint`, `IconButton`, `Skeleton`, `EmptyState` and `ListState`. A page body: render it in the default slot of ConsoleLayout, which owns the rail, the header and the main.

- Surface: app
- Source: `blocks/dashboard/dashboard-scan-results/dashboard-scan-results.vue` in `@aziontech/ui`
- MCP: `get_block("dashboard/dashboard-scan-results")`
- Components: [Alert](../../components/alert.md), [BarList](../../components/bar-list.md), [Button](../../components/button.md), [Card](../../components/card.md), [ChartCard](../../components/chart-card.md), [DataTable](../../components/data-table.md), `DataTablePagination`, [DonutChart](../../components/donut-chart.md), [EmptyState](../../components/empty-state.md), [FileSize](../../components/file-size.md), [Hint](../../components/hint.md), [IconButton](../../components/icon-button.md), [ListState](../../components/list-state.md), [PageHeader](../../components/page-header.md), [PropertyFilter](../../components/property-filter.md), [Skeleton](../../components/skeleton.md), [StatTile](../../components/stat-tile.md), `TableCellTime`, [Tag](../../components/tag.md), `use-collection`, `use-locale`
- Skills: `azion-ui-data-viz`, `azion-ui-tables`, `azion-ui-states`

## Asked as

scan results; scan dashboard; analysis verdicts; malware scan; flagged items; submissions in analysis; resultados da análise; painel de varredura; itens sinalizados; waiting for a verdict; asynchronous analysis results

The page for a pipeline that sends items (files, attachments, packages) for analysis and gives each a
verdict. The reader checks what was submitted, what is still waiting, what was flagged, and above all
two exceptions: deliveries held until a verdict arrives, and items that were delivered before they
were flagged. It ends in the submissions table, where the reader finds a specific item.

This block is a page body: render it in the default slot of `ConsoleLayout` (`shell/shell-console`), which owns the rail, the header and the `main`.

## When to use

- Use dashboard-scan-results when items wait for a verdict from an asynchronous analysis.
- Items get a verdict from an asynchronous analysis (Clean, Suspicious, Flagged, Pending).
- Some items are held or released depending on that verdict, and the exceptions need follow-up.
- The reader needs to look up a specific item by name or submitter.

## When not to use

- A continuous score rather than a verdict per item: use `dashboard/dashboard-health-score`.
- Alerts triaged by severity: use `dashboard/dashboard-alerts`.
- Requests decided by rules in real time: use `dashboard/dashboard-security`.

## Building blocks

### A. Page heading — `PageHeader` (required)

Title `Scan results` with one sentence on what it covers.

### B. Refresh — `IconButton` (optional)

Re-reads the results, `aria-label="Refresh"`. Analysis is asynchronous, so the reader needs a way to
pull new verdicts without reloading the page.

### C. Summary tiles — `StatTile` (required)

Six tiles in a region labelled `Summary`: `Submitted`, `In analysis`, `Last 24 hours`, `Flagged`,
`Held for a verdict`, `Open alerts`.

### D. Definitions — `Hint` (required)

One sentence on every tile and card title.

### E. Verdicts and sources — `ChartCard` (required)

Two cards in a row with the summary card: verdicts and sources.

### F. Verdicts — `DonutChart` (required)

Clean, Suspicious and Flagged in the success, warning and danger status hues (the color means the
verdict) and Pending in the neutral Other hue, with the
item count in the center (`Items`).

### G. Sources — `BarList` (required)

Where the items came from (`Inline scan`, `API submission`, `Manual upload`, `Scheduled scan`), largest
first.

### H. Held and flagged — `Card` (required)

Two sentences with counts: deliveries held for a verdict, and alerts for items delivered before they
were flagged. Each is followed by a link-styled button to its list. A card, not a chart, because these are
exceptions to act on.

### I. Loading lines — `Skeleton` (required)

Holds the summary card's sentences while the results load.

### J. Exception links — `Button` (required)

`Held deliveries` and `Early delivery alerts`, each a `Button variant="link"` that emits `view-held` or
`view-alerts`, so the app routes to the list that resolves it. Never a `Link` with a placeholder
`href="#…"`: a link the block cannot point anywhere real is an event.

### K. Filter — `PropertyFilter` (required)

`Filter submissions`, alone in the Submissions card's filter row and growing to its width, the
same model as the Applications list. Free text searches name, first submitter, category and type;
the properties are Status (`In analysis`, `Completed`), Verdict, Source, Name and First submitter.
Tokens filter the rows in the browser; the count and Clear filters sit beside the tokens.

### L. Filter properties — `PropertyFilter` (required)

Each property lists its values with labels, so the reader picks a verdict or a source instead of
typing it. The whole set shows while no token is applied.

### M. Submissions — `DataTable` (required)

Paginated: name, verdict, category, score, type, size, source, first submitter and last seen. Score,
size and dates in tabular figures. The table sets `stackable`: on a phone each submission becomes a
card of label and value lines, so the verdict is never cut off.

### N. Empty regions — `EmptyState`, `ListState` (required)

`No verdict yet` / `Verdicts appear once the first item finishes its analysis.` in the donut,
`No items yet` in sources, and `No matching items` / `Change or clear the filters.` in the table.

### O. Verdict — `Tag` (required)

The verdict of each row, a medium `Tag` in the same hue as its donut slice. A verdict is a result, not a
state the item moves through, so it is a `Tag`, never a `TableCellStatus`.

### P. Load failure — `Alert` (required)

When `error` is set, one danger `Alert` under the page heading says `Couldn't load <page>.` followed by the message, with Retry, which emits `retry`. Every region keeps its header and shows a quiet gray band in place of its content, with no words: the one page alert carries the message (OD-1129-10), and each tile shows a dash over a neutral `Couldn't load` band, so one failed request reads as one problem instead of a wall of red banners.

## Data

The block takes its records through props and emits every action; it fetches nothing. `ScanResultsSubmission`, `ScanResultsSummary`, `ScanResultsVerdict`, `ScanResultsSource` and `ScanResultsDashboardProps` are exported from `dashboard-scan-results.vue`, and `sample.ts` holds the sample figures, splits and submissions the block renders when a data prop is left out (and never while `loading` or `error` is set).

| Prop            | Type                      | What it does                                                                                                                    |
| --------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `summary`       | `ScanResultsSummary`      | The six tiles and the Held and flagged card. All zeros is the nothing-submitted state.                                          |
| `verdictSplit`  | `ChartSeries[]`           | One donut slice per verdict, each with its status color. `[]` shows `No verdict yet`.                                           |
| `sources`       | `BarListItem[]`           | One bar per source. `[]` shows `No items yet`.                                                                                  |
| `submissions`   | `ScanResultsSubmission[]` | The Submissions rows; the filter tokens run on them in the browser. `[]` shows `No items yet`.                                  |
| `loading`       | `boolean`                 | The period is loading: every region shows its Skeleton.                                                                         |
| `error`         | `string`                  | Why the period could not load; one danger `Alert` under the heading shows it with Retry, and the regions show a quiet gray band |
| `defaultSearch` | `string`                  | The free-text filter token the Submissions table opens with.                                                                    |

| Event         | Payload   | When                                                  |
| ------------- | --------- | ----------------------------------------------------- |
| `refresh`     | `(event)` | Refresh in the page heading.                          |
| `retry`       | `(event)` | Retry in the page's error alert.                      |
| `view-held`   | `(event)` | `Held deliveries` in the Held and flagged card.       |
| `view-alerts` | `(event)` | `Early delivery alerts` in the Held and flagged card. |

Route `@view-held` and `@view-alerts` to your held deliveries and alerts lists. To go live, render the block from a page that owns the request and pass what it returns:

```vue
<script setup lang="ts">
  import DashboardScanResults from './dashboard-scan-results.vue'

  const { data, pending, error, refresh } = useScanResults()
</script>

<template>
  <DashboardScanResults
    :summary="data?.summary"
    :verdict-split="data?.verdicts ?? []"
    :sources="data?.sources ?? []"
    :submissions="data?.submissions ?? []"
    :loading="pending"
    :error="error ? 'Check your connection and retry.' : ''"
    @refresh="refresh"
    @retry="refresh"
  />
</template>
```

Then delete `sample.ts` and its import.

## Do

- Keep verdict colors identical in the donut and the table.
- Put the exceptions (held, delivered then flagged) in sentences with links, so each leads to an action.
- Use one `PropertyFilter` for the search and every filter, as the Applications list does.
- When nothing was ever submitted, replace the filters and the table with one empty state.

## Don't

- Don't show Pending as a failure; it is an unknown, not a verdict.
- Don't use the verdict hues for sources or categories.
- Don't keep filters visible over a table that can never have rows.

## Copy

- **Translate or reword through `labels`:** every string lives in `scan-results-copy.ts`; pass `labels` with any key (`{ title: 'Resultados da análise' }`) to replace it.
- **Title:** `Scan results`.
- **Tile labels:** short noun phrases. `Held for a verdict`, `In analysis`.
- **Verdicts:** one word. `Clean`, `Suspicious`, `Flagged`, `Pending`.
- **Exception sentences:** count first, past tense, period. `12 deliveries held for a verdict now, 4 in the last 24 hours.`
- **Links:** the destination, not "Click here". `Held deliveries`.
- **No-match state:** `No matching items` / `Change or clear the filters.`

## Accessibility

- Refresh and the filter have an `aria-label`.
- The donut and the bar list have `aria-label`s (`Verdicts`, `Sources`).
- Verdicts are words in a `Tag`, never color alone.
- Loading regions set `aria-busy="true"`; figures use `tabular-nums`.

## States

- Default: results with verdicts, exceptions and the submissions table.
- Loading: `loading`; tiles, donut and bar list render their own `Skeleton`, the summary card holds Skeleton lines and the table shows Skeleton rows.
- Empty: nothing submitted yet (a zero `summary`, `[]` splits and `submissions`); tiles read zero, verdicts and sources keep their box with an `EmptyState`, and the Submissions card drops the filters and the table for one `EmptyState`.
- Error: `error` is set; one danger `Alert` under the heading names what did not load, carries the message and offers Retry; tiles show a dash over a quiet band and every region keeps its header over a quiet gray band
- SubmissionsNoMatch: `defaultSearch="kubernetes"`, a Submissions filter token that matches no item; the figures and charts stay and the table's `ListState` says No matching items.

## Related

- `dashboard/dashboard-alerts`: the early delivery alerts as a triage queue.
- `dashboard/dashboard-security`: decisions made in real time.
- `view/view-table`: the submissions table on its own page.

## Variants

- `Default` — primary (the files below)
- `Loading` — While the results load, the tiles, the donut and the bar list render their own Skeleton, the summary holds Skeleton lines and the table shows Skeleton rows, so the page does not reflow when data arrives.
- `Empty` — Nothing has been sent for analysis yet. The tiles read zero, the verdicts and sources keep their box with an EmptyState, and the Submissions card drops the filters and the table for one EmptyState that says what fills it.
- `SubmissionsNoMatch` — A Submissions filter token that matches no item: the figures and charts keep the period, and the table keeps its PropertyFilter over a ListState that says No matching items.
- `Error` — The request for the period failed: one danger `Alert` under the page heading names what did not load and offers Retry; the tiles read as dashes over a quiet band and every card keeps its header over a quiet gray band with no words.

Each variant is the same screen in another state: `get_block("dashboard/dashboard-scan-results", { variant })`, or the file under `blocks/dashboard/dashboard-scan-results/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add dashboard/dashboard-scan-results`.

- `blocks/dashboard/dashboard-scan-results/dashboard-scan-results.vue` (`Default`)
- `blocks/dashboard/dashboard-scan-results/sample.ts`
- `blocks/dashboard/dashboard-scan-results/parts/held-flagged-card.vue`
- `blocks/dashboard/dashboard-scan-results/parts/submissions-table.vue`
- `blocks/dashboard/dashboard-scan-results/scan-results-config.ts`
- `blocks/dashboard/dashboard-scan-results/scan-results-copy.ts`
