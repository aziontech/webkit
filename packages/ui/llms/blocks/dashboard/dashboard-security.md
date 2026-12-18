# DashboardSecurity (`dashboard/dashboard-security`)

> The security dashboard pattern: blocked and allowed requests over time, breakdowns by attack category and origin, the top sources and an attention list, under a PageHeader whose Period Select sets the comparison of every delta and the period in each exported CSV name. A row of three StatTiles (Requests blocked, Requests inspected, Block rate, each with its delta against the previous period and a sparkline) sits over a 12-column grid of ChartCards. Matched requests over time plots blocked and logged requests; Needs attention lists the settings and traffic that ask for a decision, each with a severity Tag and one action Link; attack categories and countries read as ranked BarLists, and the top source IPs as a searchable, paginated DataTable. With no rule set in place the tiles stay as dashes and one setup EmptyState that offers Add rule set replaces the grid. Built from `PageHeader`, `StatTile`, `ChartCard`, `Chart`, `BarList`, `Item`, `Tag`, `Link`, `DataTable`, `Hint`, `ToggleGroup`, `DropdownMenu`, `PropertyFilter`, `Skeleton`, `EmptyState`, `ListState` and `Button`. The ByActor variant pivots the same blocked and allowed data per actor: a PropertyFilter of actor, outcome, category and destination, seven outcome StatTiles, outcomes over time as stacked bars in status colors, breakdowns by actor, category and destination, and a request log DataTable naming the rule that decided each request. A page body: render it in the default slot of ConsoleLayout, which owns the rail, the header and the main.

- Surface: app
- Source: `blocks/dashboard/dashboard-security/dashboard-security.vue` in `@aziontech/ui`
- MCP: `get_block("dashboard/dashboard-security")`
- Components: [Alert](../../components/alert.md), [BarList](../../components/bar-list.md), [Button](../../components/button.md), [Chart](../../components/chart.md), [ChartCard](../../components/chart-card.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DialogContent`, `DialogDescription`, [Dialog](../../components/dialog.md), `DialogTitle`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Hint](../../components/hint.md), [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Item](../../components/item.md), [Link](../../components/link.md), [ListState](../../components/list-state.md), [PageHeader](../../components/page-header.md), `PanelBody`, `PanelHeader`, [PropertyFilter](../../components/property-filter.md), [Select](../../components/select.md), [SeverityTag](../../components/severity-tag.md), [Skeleton](../../components/skeleton.md), [StatTile](../../components/stat-tile.md), [StatTileGroup](../../components/stat-tile-group.md), [Tag](../../components/tag.md), [Toast](../../components/toast.md), [ToggleGroup](../../components/toggle-group.md), [Tooltip](../../components/tooltip.md), `use-collection`, `use-locale`, `utils/clipboard`, `utils/csv`
- Skills: `azion-ui-data-viz`, `azion-ui-tables`, `azion-ui-states`

## Asked as

security dashboard; waf dashboard; blocked requests; attack categories; threat origins; top attackers; painel de segurança; requisições bloqueadas; ataques; activity outcomes; requests and decisions; allowed vs blocked; policy decisions dashboard; request log dashboard; outcomes by actor; rule that decided each request; painel de atividades; decisões das regras; permitidos e bloqueados; waf traffic; firewall traffic

The page a reader opens to see what their security rules are doing: how many requests were blocked
and inspected, how blocking moved over time, which attack categories and countries it came from, which
source addresses sent the most, and the short list of settings and traffic that need a decision now.
Needs attention is what makes it more than a report: every entry ends in one action.

This block is a page body: render it in the default slot of `ConsoleLayout` (`shell/shell-console`), which owns the rail, the header and the `main`.

## When to use

- Use dashboard-security for WAF/firewall traffic: blocked vs allowed over time, attack categories, source IPs; ByActor lists each request of known actors with the rule that decided it.
- Security rules (firewall, WAF, bot rules) inspect and block requests, and the reader owns those rules.
- The reader needs the trend and the breakdown, plus a short list of things to fix.
- Source addresses or networks are worth searching individually.

## When not to use

- Alerts with severity and an open queue: use `dashboard/dashboard-alerts`.
- Plain traffic volume and status codes: use `dashboard/dashboard-analytics`.
- Items waiting for a verdict from an asynchronous analysis: use `dashboard/dashboard-scan-results`.

## Building blocks

### A. Page heading and period — `PageHeader`, `Select` (required)

The header period `Select` keeps the default bordered `outline` variant, never `variant="ghost"`: the period is a control the reader changes, so it reads as one.

Title `Security` and one sentence on what the page shows, over the rest of the page in the standard
`layout-column`. The header actions hold one medium `Select` named `Period` by its `aria-label`
(`Last hour`, `Last 24 hours`, `Last 7 days`, `Last 30 days`); it sets the comparison label of every
delta (`vs previous 7 days`) and the period in the exported CSV file name
(`requests-last-7-days.csv`). No card has a period control of its own.

### B. KPI row — `StatTile` (required)

`Requests blocked`, `Requests inspected`, `Block rate`, each with a sparkline and the change
`vs previous 24 hours`. `Requests blocked` and `Block rate` pass `inverse`: more blocking means more
attacks.

### C. Definitions — `Hint` (required)

One sentence on every tile and card title.

### D. Cards — `ChartCard` (required)

`Matched requests over time` and `Needs attention` share a row; `Blocked requests by attack category`
and `Blocked requests by country` share the next; `Top source IPs by blocked requests` closes it.

### E. Tags — `Tag` (required)

The signed change in each chart header (after the aggregation, a muted `Sum` caption, as on Analytics: it is a caption, not a status), the open count on Needs attention, and the kind of
each attention entry (`Log only`, `Spike`, `No rules`) with its severity.

### F. Line or Bar — `ToggleGroup` (optional)

Only on `Matched requests over time`.

### G. Control labels — `Tooltip` (required)

Names Expand and More options.

### H. Expand — `IconButton`, `Dialog`, `DialogContent`, `PanelHeader`, `DialogTitle`, `DialogDescription`, `PanelBody` (optional)

Its `aria-label` names the card (`Expand Matched requests over time`). It opens one large `Dialog`
with the card title, its Hint sentence as the description, and the region at full size: the matched
requests chart at a 420px plot with the same Line or Bar choice, the breakdown `BarList`, or the
source IP table at ten rows per page. Closing it returns focus to Expand. Disabled while loading and
after a failure.

### I. More options — `DropdownMenu`, `toast` (optional)

`Copy query` copies the card's GraphQL query (`securityMetrics`, the period as `tsRange`) and
confirms with `Query copied.`; `Download CSV` saves the card's rows with `toCsv` and `downloadCsv`
from `@aziontech/ui/utils/csv` and confirms with `CSV exported.` and the file name. Export is
disabled while loading and after a failure; the app mounts the toast region.

### J. Matched requests — `Chart` (required)

`Blocked` and `Logged` over time, in the danger and warning status colors, because each color means a
state.

### K. Needs attention — `Item` (required)

One `Item` per entry: a title that states the problem, one sentence with the evidence, a severity
`Tag` and one action.

### L. Attention action — `Link` (required)

The one move per entry: `Review rules`, `Open security metrics`, `Attach a rule set`.

### M. Breakdowns — `BarList` (required)

Blocked requests by attack category and by country, largest first, each with an `aria-label`.

### N. Search — `Input` (optional)

`Search addresses, networks or attacks` for the source IP table.

### O. Top source IPs — `DataTable` (required)

Searchable and paginated; addresses and counts in tabular figures.

### P. Empty regions — `EmptyState`, `ListState` (required)

Each chart keeps its box (`No matched requests in this period` / `Nothing was recorded in this period.`, and `No blocked requests in this period` on the breakdowns) and the table's
`ListState` says `No matching rows` / `Change the search.` When no rule set exists at all, the Empty variant
replaces the whole grid with one bordered `EmptyState` and its `Add rule set` button.

### Q. Request activity by actor — `PageHeader`, `Select`, `IconButton`, `PropertyFilter`, `StatTile`, `Hint`, `ChartCard`, `Chart`, `BarList`, `DataTable`, `Tag`, `EmptyState`, `ListState` (optional)

Variant ByActor only; it adds `PropertyFilter`, `Tooltip`, `Button`, `Table` and `SeverityTag` to the page: the same blocked and allowed data, pivoted per known actor, with the rule that
decided each request. Title `Request activity`. The heading's actions hold the time range `Select`
(named `Time range`) and a Refresh `IconButton` in a `Tooltip` (`aria-label="Refresh"`, the block
emits `refresh`). Under it, one full-width `PropertyFilter` named `Filter requests` in a container
labelled `Filters`, as on every list: free text, and the properties Actor, Outcome, Category and
Destination, each token naming its property. The filters are global: every tile, chart, breakdown and the log read them; when
they match nothing, the chart and the log show `No requests match these filters`, the log through its
`ListState` with a secondary `Clear filters` `Button`, and the tiles show a dash.

Seven outcome `StatTile`s in a `StatTileGroup` labelled `Outcomes` (one band that fills its rows, never a grid with an empty cell) (requests, allowed, blocked, held, approved,
denied, over budget), each with its delta and a `Hint`; pass `inverse` on every outcome where a rise
is bad. Outcomes over time are stacked bars, one series per exclusive outcome in its status color
(allowed success, blocked danger, held warning): here the color means a state. Three `BarList`s rank
by actor, by category and by destination, largest first. The request log `DataTable` lists time,
actor, outcome (a medium `Tag` in the same hue as its series), category, a `SeverityTag`,
destination, method and the rule that decided it; outcome and severity are two different facts.

### R. Load failure — `Alert` (required)

When `error` is set, one danger `Alert` under the page heading says `Couldn't load <page>.` followed by the message, with Retry, which emits `retry`. Every region keeps its header and shows a quiet gray band in place of its content, with no words: the one page alert carries the message (OD-1129-10), and each tile shows a dash over a neutral `Couldn't load` band, so one failed request reads as one problem instead of a wall of red banners. Expand and Download CSV disable.

### S. Loading placeholders — `Skeleton` (required)

Holds the Needs attention rows during the first load.

### T. Add rule set — `Button` (required)

The primary action of the empty state, linking to the rules page.

## Data

The block takes its records through props and emits every action; it fetches nothing. `SecuritySummary`, `SecurityMetric`, `SecurityMatchedRequests`, `SecuritySourceIp`, `SecurityAttentionEntry`, `SecurityCardChanges`, `SecurityPeriodRange`, `SecurityPeriod`, `SecurityCardId` and `SecurityDashboardProps` are exported from `dashboard-security.vue`, and `sample.ts` holds the sample figures, series, breakdowns, IPs and attention entries the block renders when a data prop is left out (and never while `loading` or `error` is set). Download CSV and Copy query run in the browser on the data the block holds. The ByActor variant is a separate page and keeps its own sample log.

| Prop / model      | Type                       | What it does                                                                                                                    |
| ----------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `summary`         | `SecuritySummary`          | The three tiles: value, change and sparkline. A `null` value shows a dash.                                                      |
| `matchedRequests` | `SecurityMatchedRequests`  | The Blocked and Logged series with their labels.                                                                                |
| `categories`      | `BarListItem[]`            | Blocked requests by attack category.                                                                                            |
| `countries`       | `BarListItem[]`            | Blocked requests by country.                                                                                                    |
| `sourceIps`       | `SecuritySourceIp[]`       | The Top source IPs rows; the search runs on them in the browser.                                                                |
| `attention`       | `SecurityAttentionEntry[]` | The Needs attention list, each with the link that resolves it.                                                                  |
| `changes`         | `SecurityCardChanges`      | Each card's change against the previous period, in percent; a rise is danger, a fall success.                                   |
| `range`           | `SecurityPeriodRange`      | The start and end of the period, written into the copied query.                                                                 |
| `loading`         | `boolean`                  | The period is loading: tiles, charts and the table show Skeletons, the card actions disable.                                    |
| `error`           | `string`                   | Why the period could not load; one danger `Alert` under the heading shows it with Retry, and the regions show a quiet gray band |
| `v-model:period`  | `SecurityPeriod`           | The period the tiles compare against; refetch when it changes. Defaults to `24h`.                                               |
| `defaultSearch`   | `string`                   | The Source IP search the dashboard opens with.                                                                                  |

Every region empty (`[]` lists and no series) is the no-rule-set state: one `EmptyState` with `Add rule set` replaces the grid.

| Event   | Payload   | When                             |
| ------- | --------- | -------------------------------- |
| `retry` | `(event)` | Retry in the page's error alert. |

To go live, render the block from a page that owns the request and pass what it returns:

```vue
<script setup lang="ts">
  import { ref } from 'vue'
  import DashboardSecurity, { type SecurityPeriod } from './dashboard-security.vue'

  const period = ref<SecurityPeriod>('24h')
  const { data, pending, error, refresh } = useSecurityMetrics(period)
</script>

<template>
  <DashboardSecurity
    v-model:period="period"
    :summary="data?.summary"
    :matched-requests="data?.matched"
    :categories="data?.categories ?? []"
    :countries="data?.countries ?? []"
    :source-ips="data?.sourceIps ?? []"
    :attention="data?.attention ?? []"
    :changes="data?.changes"
    :range="data?.range"
    :loading="pending"
    :error="error ? 'Check your connection and retry.' : ''"
    @retry="refresh"
  />
</template>
```

Then delete `sample.ts` and its import.

## Do

- End every Needs attention entry with exactly one action.
- Mark blocking metrics as `inverse`.
- Replace the grid with one setup empty state when no rule exists; empty charts would only repeat it.
- Keep the attention list short; it is a queue, not a log.

## Don't

- Don't use the danger color for a categorical breakdown such as countries.
- Don't put more than one action on an attention entry.
- Don't show the full grid of empty charts when the cause is a missing rule set.

## Copy

- **Translate or reword through `labels`:** every string lives in `security-copy.ts`; pass `labels` with any key (`{ requestsBlocked: 'Requisições bloqueadas' }`) to replace it.
- **Title:** `Security`. **Description:** `Requests your rules blocked and inspected, and the settings that need a decision.`
- **Attention title:** the problem as a statement. `Service without a rule set`.
- **Attention description:** one sentence of evidence with a figure. `SQL injection against the API rose 64% in the last hour.`
- **Attention action:** verb first. `Review rules`, `Attach a rule set`.
- **Kind tag:** two words at most. `Log only`, `Spike`, `No rules`.
- **ByActor:** title `Request activity`, description `What each actor requested through the rules and what the rules decided.`; outcome tags are one past participle (`Allowed`, `Blocked`, `Held`); no match `No requests match these filters` / `Clear the filters or pick other values.`
- **Setup empty state:** `No security rules protect your services` / `Security metrics and the Needs attention list appear once a rule set protects a service.`, action `Add rule set`.

## Accessibility

- Every icon-only control has an `aria-label` that names its card, plus a `Tooltip`.
- The search `Input` has an `aria-label` equal to its placeholder.
- The expanded `Dialog` traps focus, closes on Escape and returns focus to the Expand button.
- Severity is a word in the `Tag`, not color alone.
- Figures use `tabular-nums`.

## States

- Default: rules in place, populated tiles, charts, attention list and table.
- Loading: `loading`; every tile, chart and the table hold a `Skeleton`; Needs attention shows three placeholder rows.
- Empty: no rule set yet (every list `[]`, tiles with `null` values); tiles read as dashes and one bordered `EmptyState` offers `Add rule set` instead of a grid of empty charts.
- ByActor: request activity per actor with the rule that decided each request; NoMatch is a state of it.
- Error: `error` is set; one danger `Alert` under the heading names what did not load, carries the message and offers Retry; tiles show a dash over a quiet band and every region keeps its header over a quiet gray band
- SourceIpNoMatch: `defaultSearch="kubernetes"`, a source IP search that matches no address, network or attack; the other cards keep their figures and the table's `ListState` says No matching rows.

## Related

- `dashboard/dashboard-alerts`: the alert queue raised by these rules.
- `dashboard/dashboard-scan-results`: verdicts from an asynchronous analysis.
- `view/view-table`: the request log on its own, as a filterable list page.
- `edit/edit-rule-builder`: where a rule set is edited.

## Variants

- `Default` — primary (the files below)
- `Loading` — The first load: every tile, chart and the table hold a Skeleton, and Needs attention shows three placeholder rows.
- `Empty` — No security rules set up yet: the tiles read as dashes, and one bordered EmptyState names the reason and offers Add rule set instead of a grid of empty charts.
- `SourceIpNoMatch` — A search of the source IP table that matches no address, network or attack: every other card keeps its figures, and the table keeps its header and search over a ListState, No matching rows.
- `Error` — The request for the period failed: one danger `Alert` under the page heading names what did not load and offers Retry; the tiles read as dashes over a quiet band and every card keeps its header over a quiet gray band with no words.
- `ByActor` — Request activity per actor: a Time range Select and a Refresh IconButton in the header over a full-width PropertyFilter (free text, actor, outcome, category, destination); seven outcome StatTiles (requests, allowed, blocked, held, approved, denied, over budget), outcomes over time as stacked bars in status colors, three BarList breakdowns (actor, category, destination) and a request log DataTable with an outcome Tag, a SeverityTag and the rule that decided each request. A filter that matches nothing shows Clear filters.

Each variant is the same screen in another state: `get_block("dashboard/dashboard-security", { variant })`, or the file under `blocks/dashboard/dashboard-security/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add dashboard/dashboard-security`.

- `blocks/dashboard/dashboard-security/dashboard-security.vue` (`Default`)
- `blocks/dashboard/dashboard-security/sample.ts`
- `blocks/dashboard/dashboard-security/parts/attention-card.vue`
- `blocks/dashboard/dashboard-security/parts/matched-chart.vue`
- `blocks/dashboard/dashboard-security/parts/security-card.vue`
- `blocks/dashboard/dashboard-security/parts/security-dialog.vue`
- `blocks/dashboard/dashboard-security/parts/source-ip-search.vue`
- `blocks/dashboard/dashboard-security/security-cards.ts`
- `blocks/dashboard/dashboard-security/security-copy.ts`
