# DashboardSecurity API (`dashboard/dashboard-security`)

> The sections of [DashboardSecurity](../dashboard-security.md) this page holds in full: Building blocks.

## Building blocks

### A. Page heading and period — `PageHeader`, `Select` (required)

The header period `Select` keeps the default bordered `outline` variant, never `variant="ghost"`: the period is a control the reader changes, so it reads as one.

Title `Security` and one sentence on what the page shows, over the rest of the page in the standard `layout-column`. The header actions hold one medium `Select` named `Period` by its `aria-label` (`Last hour`, `Last 24 hours`, `Last 7 days`, `Last 30 days`); it sets the comparison label of every delta (`vs previous 7 days`) and the period in the exported CSV file name (`requests-last-7-days.csv`). No card has a period control of its own.

### B. KPI row — `StatTile` (required)

`Requests blocked`, `Requests inspected`, `Block rate`, each with a sparkline and the change `vs previous 24 hours`. `Requests blocked` and `Block rate` pass `inverse`: more blocking means more attacks.

### C. Definitions — `Hint` (required)

One sentence on every tile and card title.

### D. Cards — `ChartCard` (required)

`Matched requests over time` and `Needs attention` share a row; `Blocked requests by attack category` and `Blocked requests by country` share the next; `Top source IPs by blocked requests` closes it.

### E. Tags — `Tag` (required)

The signed change in each chart header (after the aggregation, a muted `Sum` caption, as on Analytics: it is a caption, not a status), the open count on Needs attention, and the kind of each attention entry (`Log only`, `Spike`, `No rules`) with its severity.

### F. Line or Bar — `ToggleGroup` (optional)

Only on `Matched requests over time`.

### G. Control labels — `Tooltip` (required)

Names Expand and More options.

### H. Expand — `IconButton`, `Dialog`, `DialogContent`, `PanelHeader`, `DialogTitle`, `DialogDescription`, `PanelBody` (optional)

Its `aria-label` names the card (`Expand Matched requests over time`). It opens one large `Dialog` with the card title, its Hint sentence as the description, and the region at full size: the matched requests chart at a 420px plot with the same Line or Bar choice, the breakdown `BarList`, or the source IP table at ten rows per page. Closing it returns focus to Expand. Disabled while loading and after a failure.

### I. More options — `DropdownMenu`, `toast` (optional)

`Copy query` copies the card's GraphQL query (`securityMetrics`, the period as `tsRange`) and confirms with `Query copied.`; `Download CSV` saves the card's rows with `toCsv` and `downloadCsv` from `@aziontech/ui/utils/csv` and confirms with `CSV exported.` and the file name. Export is disabled while loading and after a failure; the app mounts the toast region.

### J. Matched requests — `Chart` (required)

`Blocked` and `Logged` over time, in the danger and warning status colors, because each color means a state.

### K. Needs attention — `Item` (required)

One `Item` per entry: a title that states the problem, one sentence with the evidence, a severity `Tag` and one action.

### L. Attention action — `Link` (required)

The one move per entry: `Review rules`, `Open security metrics`, `Attach a rule set`.

### M. Breakdowns — `BarList` (required)

Blocked requests by attack category and by country, largest first, each with an `aria-label`.

### N. Search — `Input` (optional)

`Search addresses, networks or attacks` for the source IP table.

### O. Top source IPs — `DataTable` (required)

Searchable and paginated; addresses and counts in tabular figures.

### P. Empty regions — `EmptyState`, `ListState` (required)

Each chart keeps its box (`No matched requests in this period` / `Nothing was recorded in this period.`, and `No blocked requests in this period` on the breakdowns) and the table's `ListState` says `No blocked requests in this period` / `Nothing was recorded in this period.`, or `No matching rows` / `Change the search.` when a search matches nothing. With no entry, Needs attention drops its open count and its `ListState` says `Nothing needs attention` / `Settings and traffic that ask for a decision appear here.` When no rule set exists at all, the Empty variant replaces the whole grid with one bordered `EmptyState` and its `Add rule set` button.

### Q. Request activity by actor — `PageHeader`, `Select`, `IconButton`, `PropertyFilter`, `StatTile`, `Hint`, `ChartCard`, `Chart`, `BarList`, `DataTable`, `Tag`, `EmptyState`, `ListState` (optional)

Variant ByActor only; it adds `PropertyFilter`, `Tooltip`, `Button`, `Table` and `SeverityTag` to the page: the same blocked and allowed data, pivoted per known actor, with the rule that decided each request. Title `Request activity`. The heading's actions hold the time range `Select` (named `Time range`) and a Refresh `IconButton` in a `Tooltip` (`aria-label="Refresh"`, the block emits `refresh`). Under it, one full-width `PropertyFilter` named `Filter requests` in a container labelled `Filters`, as on every list: free text, and the properties Actor, Outcome, Category and Destination, each token naming its property. The filters are global: every tile, chart, breakdown and the log read them; when they match nothing, the chart and the log show `No requests match these filters`, the log through its `ListState` with a secondary `Clear filters` `Button`, and the tiles show a dash.

Seven outcome `StatTile`s in a `StatTileGroup` labelled `Outcomes` (one band that fills its rows, never a grid with an empty cell) (requests, allowed, blocked, held, approved, denied, over budget), each with its delta and a `Hint`; pass `inverse` on every outcome where a rise is bad. Outcomes over time are stacked bars, one series per exclusive outcome in its status color (allowed success, blocked danger, held warning): here the color means a state. Three `BarList`s rank by actor, by category and by destination, largest first. The request log `DataTable` lists time, actor, outcome (a medium `Tag` in the same hue as its series), category, a `SeverityTag`, destination, method and the rule that decided it; outcome and severity are two different facts.

### R. Load failure — `Alert` (required)

When `error` is set, one danger `Alert` under the page heading says `Could not load <page>.` followed by the message, with Try again, which emits `retry`. Every region keeps its header and shows a quiet gray band in place of its content, with no words: the one page alert carries the message, and each tile shows a dash over a neutral `Could not load` band, so one failed request reads as one problem instead of a wall of red banners. Expand and Download CSV disable.

### S. Loading placeholders — `Skeleton` (required)

Holds the Needs attention rows during the first load.

### T. Add rule set — `Button` (required)

The primary action of the empty state, linking to the rules page.
