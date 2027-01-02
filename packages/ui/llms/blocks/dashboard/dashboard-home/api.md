# DashboardHome API (`dashboard/dashboard-home`)

> The sections of [DashboardHome](../dashboard-home.md) this page holds in full: Building blocks.

## Building blocks

### A. Usage band — `StatTileGroup`, `StatTile`, `Hint` (required)

Four chartless tiles joined in one `StatTileGroup` card (the group draws the surface and the dividers), in an aside labelled `Usage`, each with a numeric `value`, a unit and a numeric `delta`, and a `Hint` in the aside slot that explains the metric (`Share of traffic served from cache instead of your origin.`); `Hint` is focusable, so keyboard and touch readers reach the definition. The band runs the full width of the page, under the heading and above the resource panels: at `xl` the panels fill the rest of the screen. Home shows four figures by default and at most five (pass `tiles`; a sixth and later are not drawn); the rest belongs on a dashboard.

### B. Resource rows — `Item`, `Link`, `ListState` (required)

The `Workloads`, `Applications`, `Domains` and `Recents` panels in a region labelled `Resources`. Every panel heading is the same plain `h2` on the column edge; a panel with a list page adds a small `View all` `Link` to it at the end of the heading row (named `View all workloads`). Every row is an `Item` with `href` to the resource (`/workloads/4410203040`), so the whole row is one link with its own hover and focus ring, and it opens with its product icon, the same glyph as the product in the navigation (`az-workloads`, `az-applications`, `az-domains`); a Recents row shows the history icon (`az-history`), then its `typeLabel`. Inside the `Item.List` the rows stay square so the dividers run straight, and the hover fill takes the `--shape-control` radius. Edit and delete live on the resource's page, never as buttons inside the row. An empty panel is the empty state of its `ListState` (`No domains yet`, `Nothing opened yet` for Recents), the same `ListState` that holds the panel's loading rows.

### C. Failure — `Alert` (required)

When `error` is set, one danger `Alert` under the page heading says `Could not load <page>.` followed by the message, with Try again, which emits `retry`. Every region keeps its header and shows a quiet gray band in place of its content, with no words: the one page alert carries the message, and each tile shows a dash over a neutral `Could not load` band, so one failed request reads as one problem instead of a wall of red banners.

### D. Classic summary — `StatTile`, `Card`, `IconButton`, `Tooltip` (optional)

Variant Summary only; it adds `Hint`, `DataTable`, `Table`, `TableCellStatus`, `Tag` and `Link` to the page: the classic overview for readers who want figures and tables on Home instead of resource panels. A main column and, from `xl`, an aside rail of `--container-xs` beside it (below `xl` the aside follows the main column).

- **Metrics**: an `h2` with a `Hint` on what the figures cover, four `StatTile`s with a `Hint` in the aside (label, figure, unit; no delta and no sparkline), and the window they cover as a muted caption aligned to the end (`Jul 14, 2026, 6:56 PM – Jul 14, 2026, 7:56 PM UTC`).
- **Resources**: an `h2` with a `Hint`, then an unpadded `Card` around a compact `DataTable` of the resources changed last (name, domain as `TableCellLink`, status as a `TableCellStatus`, `TableCellTime` with the author, `ResourceActions`), and a `View all DNS zones` `Link` in the card footer.
- **Recent activity**: an unpadded `Card` around a compact `DataTable` of the last five operations (date as `TableCellTime`, operation, type, resource, author email); the operation is a key (`created`, `edited`, `deleted`) whose word comes from the copy catalog, as a small success, neutral or danger `Tag`. `View all activity` in the footer.
- **Aside**: a `Monthly usage` `Card` with a key and value list and `View all usage`, then a `Marketplace trends` `Card` featuring one template (mark, name `Link`, one sentence, vendor and version) with Previous and Next `IconButton`s and position dots in the footer; the position is announced through `useAnnouncer` (`Template 2 of 3: Image optimizer`).
- **Data**: every summary part takes its records as a prop (`metrics` and `range`, `zones`, `activity`, `usage`, `templates`) and reads no sample; the variant passes `sample.ts`. A zone's row menu emits `row-action (event, { value, zone })` and, with `logsHref` and `metricsHref` (functions of the zone), holds View logs and View metrics, and the zone status is a key (`active`, `inactive`) read from the catalog.

### E. Loading — `Skeleton` (required)

While Home's data loads (`loading`), each usage tile holds a skeleton figure and each panel keeps its heading over three `Skeleton` rows, so the grid does not reflow when the rows arrive. Recents are the app's own record of what the person opened, not an API answer, so that panel never takes the skeleton or the unavailable band: it shows the `recents` it is given while the rest loads or fails.

### F. First access — `SearchTrigger`, `Card`, `Illustration`, `Button`, `Input`, `Popover`, `Spinner` (required)

When the account owns nothing (every panel list is `[]`), the page becomes the first-access screen: the greeting over `Let's build something new.`, a `SearchTrigger` that opens the layout's command palette, and two `Card` doors, each an `Illustration` over a title, one sentence and one action. `Create project` is an outlined medium `Button`; `Add a domain` is an `Input` whose valid domain opens a `Popover` under it with a `Spinner` and `Checking <domain>...` until the answer arrives, then `is already registered` or `is available` with a secondary `Register` `Button`.
