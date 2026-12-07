# Load states of the data components and blocks (roadmap 1.11, run R1 lane L7)

Date: 2026-11-27. Owner request: every component and block that shows loaded data handles a load
that is missing, short or failed the way `StatTile` does (ST-BAND): it keeps its shape, draws a gray
placeholder of its content, says why, and tells an error from an empty result. Benchmarks: Carbon
Charts skeletons, Dynatrace chart states, Cloudscape's empty, no-match, loading and error states.
Decisions R1-L7-1 to R1-L7-6 in `contributing/docs/DECISIONS.md`.

## The contract

- Every state keeps the component's box, so nothing moves when data lands or fails.
- Loading draws a Skeleton of the content's shape.
- Empty draws a gray placeholder (charts: a ghost of the plot in `--chart-series-other` at 40%;
  tables, lists and code views: `EmptyState`) with a neutral label.
- A failed load is never shown as empty: charts draw the same ghost with a danger Couldn't load
  label and the message; tables, lists and code views use `EmptyState` `severity="danger"`
  (`role="alert"`). A Try again button shows when the page listens to `retry` (`DataTable`:
  `refresh`).
- Not enough data is a state only where a short series cannot be read (a sparkline, a `StatTile`
  trend); elsewhere one value is still data, and the spec says so.
- No match is the empty state with its own copy and Clear filters, or the component's own no-match
  state where it owns the search (`DataTable`, `Trace`, `LogViewer`, `ConversationHistory`).
- `StatTile` keeps its neutral Couldn't load tag; the page's one danger `Alert` explains a failed
  dashboard (A5-F12-2, R1-L7-4).

## Components: before and after

| Component                                                         | Before                                                                                                  | After                                                                                                                                            |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Chart`, `DonutChart`, `MapChart`                                 | empty: bordered `EmptyState`; error: danger `Alert`, no retry; Donut and Map sized only the empty box   | gray ghost of the plot, ring or dot field under a label card; failed: danger label and message; `retry`; one box height in every state           |
| `GaugeChart`                                                      | `EmptyState` and `Alert` boxes of their own height                                                      | gray half ring at the dial ratio; failed label; `retry`                                                                                          |
| `BarList`                                                         | `EmptyState`; error card by hand in the `error` slot                                                    | gray ranked bars at the loading height; failed label; `retry`                                                                                    |
| `ContributionGraph`                                               | `EmptyState` for empty and error                                                                        | gray day cells at the loading height; failed label; `retry`                                                                                      |
| `Tracker`                                                         | dashed No data strip; danger banner without retry                                                       | gray ghost strip with No data; banner with a Try again link on `retry`                                                                           |
| `StatTile`, `StatTileGroup`                                       | ST-BAND already                                                                                         | unchanged; specs name all five states                                                                                                            |
| `SparkChart`                                                      | decorative                                                                                              | unchanged: its states are its host's (`StatTile`)                                                                                                |
| `DataTable`                                                       | error looked like empty (neutral `EmptyState`); no retry; a filter that hid everything said No data yet | danger `EmptyState` with Try again on `refresh`; No matching rows with Clear filters                                                             |
| `CardList`, `Tree`                                                | no failed state                                                                                         | `error` + `retry`, danger `EmptyState`                                                                                                           |
| `ConversationHistory`                                             | no failed state; no-match line not announced                                                            | `error` + `retry` as a danger line at the loading height; no-match is `role="status"`                                                            |
| `Trace`                                                           | no failed state                                                                                         | `error` + `retry`; toolbar and axis stay                                                                                                         |
| `LogViewer`                                                       | danger `Alert`, no retry, box height changed per state                                                  | danger `EmptyState` with `retry`; loading, empty and error share one height                                                                      |
| `Timeline`                                                        | loading only                                                                                            | `emptyTitle` / `emptyDescription`, `error` + `retry`                                                                                             |
| `FlowDiagram`                                                     | no failed state; empty smaller than the loading frame                                                   | `error` + `retry`; loading, empty and error share one height                                                                                     |
| `EmptyState`                                                      | neutral only                                                                                            | `severity="danger"` for a failed load                                                                                                            |
| `Table` (composition), `DataGrid`, `KeyValueList`, `TransferList` | —                                                                                                       | unchanged: the page composes the state (`Table`, `KeyValueList`), an editing grid has no load (`DataGrid`), the lists are local (`TransferList`) |

## Blocks

- No-match variants: `view-card`, `view-table`, `view-waf-tuning`, `view-rule-list`,
  `view-events-explorer`, `view-query-editor`, `view-file-browser`, `account-activity-history`,
  `account-users`, `account-personal-tokens`, `dashboard-analytics` (`hosts-no-match`),
  `dashboard-scan-results` (`submissions-no-match`), `dashboard-security` (`source-ip-no-match`).
- Loading variants: `dashboard-home`, `view-file-browser`.
- Loading, error and empty variants: `detail-dns-zone`, `detail-domains-card`.
- `StatTile` rows that kept tiles without a band (`dashboard-breakdown`, `dashboard-security`,
  `dashboard-switcher`, `dashboard-service-monitoring`) pass a one-null trend, so every tile draws
  its band while loading and when one tile has no history.
- Dashboards keep one danger `Alert` with Retry and a quiet Not available. line per region (A5-F12-2).

## Guards

- `packages/ui/test/standards/load-states.test.mjs` (toolkit tests): every data component's spec
  has one `- Load states` bullet naming loading, empty, not enough data, a failed load and no match.
- `packages/ui/src/test/load-states-size.test.ts` (styled): the chart family, `CardList`, `Tree`,
  `Timeline` and `Trace` are as tall loading, empty and failed.
- Each component's own test covers its failed, retry and no-match states.

## Left

- Fixed in R2 (R2-E3-1): `CardList`, `Tree`, `Timeline` and `Trace` keep one box across loading,
  empty and failed (a 15rem state region, 17rem for Trace's padded one; CardList loading shows two
  rows at every column count).
- Fixed in R2 (R2-E3-2): `view-query-editor` has a `RowNoMatch` variant; `account-users` keeps
  `OnlyOwner` as its empty state, since an account always has its owner.
- Fixed in R2 (R2-E3-1): the styled size suite measures `CardList`, `Tree`, `Timeline` and
  `Trace` beside the chart family.
- Left (owner): dashboard regions still show the Not available. line under the page Alert;
  drawing each region's gray placeholder instead is an owner call on A5-F12-2.
