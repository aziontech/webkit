# DashboardHome (`dashboard/dashboard-home`)

> The whole Home page body, in both of its states. **Populated** (once the account owns a resource): a greeting heading, the dismissible `AgentSetupCard` (pick the coding agent, create a personal token, copy its MCP setup as the Azion docs write it and the first prompt that installs the CLI and runs `azion login`), under it a usage band with four chartless StatTiles (five when `tiles` passes five) joined in one StatTileGroup card (each label explained by a `Hint` in the tile’s aside slot, each figure beside its unit and delta Tag), and under the band a five-column resources grid with the Workloads, Applications, Domains and Recents panels, every row a whole-row `Item` link to the resource led by its product icon (the history icon in Recents), each panel heading a `Link` to its list, and an empty panel an `EmptyState`. **Empty** (a brand-new account): the first-access screen, a greeting under a centred headline, the command prompt that opens the layout’s palette (useConsoleLayout({ optional: true }), then layout?.openSearch()) on click or Enter, the two doors (ship something new, add a domain with its availability check) and the same `AgentSetupCard` under them. While either screen arrives, the PageWires Overview and Onboarding wires (`state/state-page-skeleton`) hold the page. Built from `StatTileGroup`, `StatTile`, `Hint`, `Card`, `Link`, `EmptyState`, `Alert`, `Tooltip`, `IconButton`, `Item`, `SearchTrigger`, `Popover`, `Spinner`, `Illustration`, `Button` and `AgentSetupCard`. A page body: render it in the default slot of ConsoleLayout, which owns the rail, the header and the main. The populated root carries data-layout-fill and scrolls itself: from xl each resource panel scrolls its rows; below xl the page scrolls as one. The first-access screen does not fill. Its default slot holds one page section under the panels (the traffic dashboard of dashboard/dashboard-configurable with `headingLevel` 2); filled, Home scrolls as one page instead of fitting the screen.

- Surface: app
- Source: `blocks/dashboard/dashboard-home/dashboard-home.vue` in `@aziontech/ui`
- MCP: `get_block("dashboard/dashboard-home")`
- Components: [AgentSetupCard](../../components/agent-setup-card.md), [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [DataTable](../../components/data-table.md), `DropdownMenuGroup`, `DropdownMenuItem`, [EmptyState](../../components/empty-state.md), [Hint](../../components/hint.md), [IconButton](../../components/icon-button.md), [Illustration](../../components/illustration.md), [Input](../../components/input.md), [Item](../../components/item.md), [Link](../../components/link.md), [Popover](../../components/popover.md), [SearchTrigger](../../components/search-trigger.md), [Skeleton](../../components/skeleton.md), [Spinner](../../components/spinner.md), [StatTile](../../components/stat-tile.md), [StatTileGroup](../../components/stat-tile-group.md), `TableCellActions`, `TableCellLink`, `TableCellStatus`, `TableCellTime`, [Tag](../../components/tag.md), [Toast](../../components/toast.md), [Tooltip](../../components/tooltip.md), `use-announcer`, `use-console-layout`
- Skills: `azion-ui-layout`, `azion-ui-states`, `azion-ui-microcopy`

## Asked as

home; home page; home dashboard; console home; usage overview; página inicial; início do console; first access; home empty state; new account home; welcome screen; first run; brand-new account; getting started home; primeiro acesso; tela de boas-vindas; home vazia; classic overview; overview dashboard; account summary; recent activity; monthly usage; visão geral; account landing overview

The Console's Home page: the first screen a signed-in user lands on. Its job
is to get them back to work fast. For an account that owns resources it shows a short usage band and
the resources they touch most (workloads, applications, domains, recents), every row a link. For a
brand-new account it becomes the first-access screen: a greeting, the command prompt and two doors
to a first project and a first domain, with the coding agent setup card under them. It is not an analytics page; detail lives on
each resource's own dashboard.

This block is a page body: render it in the default slot of `ConsoleLayout` (`shell/shell-console`), which owns the rail, the header, the search palette and the `main`. The populated Home fits the screen at `xl` (each resource panel scrolls its own rows), so its root carries `data-layout-fill` and scrolls itself (`overflow-y-auto`): below `xl` the root scrolls as one page, its content centred while it fits (`justify-center-safe`). The first-access screen (Empty) is a centred page with nothing pinned; it does not fill, and the layout's `main` scrolls it (`h-dvh` on the populated root only sizes a standalone preview).

## When to use

- Use dashboard-home for the account's landing overview.
- The landing page after sign-in in the Console.
- The reader needs to resume work (open a recent resource) more than to analyse data.
- The same page must serve both a populated and a brand-new account.

## When not to use

- Analysing traffic or usage: use `dashboard/dashboard-analytics`
  (Traffic by default, Usage for consumption).
- The empty first page of one resource list: use `state/state-first-use`.
- Only the shell, with another page inside: use `shell/shell-console`.
- A placeholder while Home loads: use the Overview and Onboarding wires of `state/state-page-skeleton`. They draw the first paint, before the app knows which Home to render; once this block is on screen, its own `loading` state (section F) holds the tiles and panels while their data arrives. One owner per moment: the wire before the route resolves, this block after.

## Building blocks

### A. Agent setup — `AgentSetupCard` (required)

The coding agent setup card, the same on both screens and dismissible on both: pick the agent, run the
link to create a personal token, copy the command that adds the Azion `azion-docs` MCP server exactly as the
Azion docs write it, copy the first prompt, which installs the Azion CLI and runs `azion login`. On the populated Home it
sits above the usage band at full width; on the first-access screen it follows the two doors. Its
Dismiss sets `v-model:agent-setup` to `false`; persist it as the `ui.onboarding` preference so it
stays gone. Pass `agentConnection` while the app watches for the agent's first call.

### B. Usage band — `StatTileGroup`, `StatTile`, `Hint` (required)

Four chartless tiles joined in one `StatTileGroup` card (the group draws the surface and the dividers),
in an aside labelled `Usage`, each with a numeric `value`, a unit and a numeric `delta`, and a `Hint`
in the aside slot that explains the metric (`Share of traffic served from cache instead of your origin.`);
`Hint` is focusable, so keyboard and touch readers reach the definition. The band runs the full width
of the page, under the agent setup card and above the resource panels: at `xl` the panels fill the rest of the screen. Home shows four figures by default and at most five (pass `tiles`; a sixth and later are
not drawn); the rest belongs on a dashboard.

### C. Resource rows — `Item`, `Link`, `EmptyState` (required)

The `Workloads`, `Applications`, `Domains` and `Recents` panels in a region labelled `Resources`. Every panel
heading is the same plain `h2` on the column edge; a panel with a list page adds a small `View all` `Link`
to it at the end of the heading row (named `View all workloads`). Every row is an `Item` with `href` to the resource
(`/workloads/4410203040`), so the whole row is one link with its own hover and focus ring, and it opens with
its product icon, the same glyph as the product in the navigation (`az-workloads`, `az-applications`,
`az-domains`); a Recents row shows the history icon (`az-history`), then its `typeLabel`. Inside the `Item.List` the rows stay square so the dividers run straight, and the hover fill takes the `--shape-control` radius. Edit and
delete live on the resource's page, never as buttons inside the row. An empty panel is a small `EmptyState` (`No domains yet`, `Nothing opened yet`
for Recents).

### D. Failure — `Alert` (required)

When `error` is set, one danger `Alert` under the page heading says `Couldn't load <page>.` followed by the message, with Retry, which emits `retry`. Every region keeps its header and shows a quiet gray band in place of its content, with no words: the one page alert carries the message (OD-1129-10), and each tile shows a dash over a neutral `Couldn't load` band, so one failed request reads as one problem instead of a wall of red banners.

### E. Classic summary — `StatTile`, `Card`, `IconButton`, `Tooltip` (optional)

Variant Summary only; it adds `Hint`, `DataTable`, `Table`, `TableCellStatus`, `Tag` and `Link` to the page: the classic overview for readers who want figures and tables on Home instead of
resource panels. A main column and, from `xl`, an aside rail of `--container-xs` beside it (below
`xl` the aside follows the main column).

- **Metrics**: an `h2` with a `Hint` on what the figures cover, four `StatTile`s with a `Hint` in the
  aside (label, figure, unit; no delta and no sparkline), and the window they cover as a muted caption
  aligned to the end (`Jul 14, 2026, 6:56 PM – Jul 14, 2026, 7:56 PM UTC`).
- **Resources**: an `h2` with a `Hint`, then an unpadded `Card` around a compact `DataTable` of the
  resources changed last (name, domain as `TableCellLink`, status as a `TableCellStatus`, `TableCellTime`
  with the author, `TableCellActions`), and a `View all DNS zones` `Link` in the card footer.
- **Recent activity**: an unpadded `Card` around a compact `DataTable` of the last five operations
  (date as `TableCellTime`, operation, type, resource, author email); the operation is a key
  (`created`, `edited`, `deleted`) whose word comes from the copy catalog, as a small success, neutral
  or danger `Tag`. `View all activity` in the footer.
- **Aside**: a `Monthly usage` `Card` with a key and value list and `View all usage`, then a
  `Marketplace trends` `Card` featuring one template (mark, name `Link`, one sentence, vendor and
  version) with Previous and Next `IconButton`s and position dots in the footer; the position is
  announced through `useAnnouncer` (`Template 2 of 3: Image optimizer`).
- **Data**: every summary part takes its records as a prop (`metrics` and `range`, `zones`,
  `activity`, `usage`, `templates`) and reads no sample; the variant passes `sample.ts`. A zone's row
  menu emits `row-action (event, { value, zone })`, and the zone status is a key (`active`,
  `inactive`) read from the catalog.

### F. Loading — `Skeleton` (required)

While Home's data loads (`loading`), each usage tile holds a skeleton figure and each panel keeps its
heading over three `Skeleton` rows, so the grid does not reflow when the rows arrive. Recents are
the app's own record of what the person opened, not an API answer, so that panel never takes the
skeleton or the unavailable band: it shows the `recents` it is given while the rest loads or fails.

### G. First access — `SearchTrigger`, `Card`, `Illustration`, `Button`, `Input`, `Popover`, `Spinner` (required)

When the account owns nothing (every panel list is `[]`), the page becomes the first-access screen:
the greeting over `Let's build something new.`, a `SearchTrigger` that opens the layout's command
palette, two `Card` doors, each an `Illustration` over a title, one sentence and one action, and the
`AgentSetupCard` under them.
`Create project` is an outlined medium `Button`; `Add a domain` is an `Input` whose valid domain
opens a `Popover` under it with a `Spinner` and `Checking <domain>...` until the answer arrives, then
`is already registered` or `is available` with a secondary `Register` `Button`.

## Data

The block takes its figures and rows through props and emits every action; it fetches nothing. `HomeDashboardProps` and the record types (`HomeDashboardMetrics`, `HomeDashboardResource`, `HomeDashboardDomainAvailability`) are exported from `dashboard-home.vue`, and `sample.ts` holds the sample name, figures and rows the block renders when a prop is left out (the figures and rows never while `loading` or `error` is set). The default tile labels and hints and the panel headings come from the copy catalog (`home-copy.ts`, replaced key by key through `labels`), the units from `home-metrics.ts`; pass `tiles` to change the tiles.

| Prop                  | Type                              | What it does                                                                                                                    |
| --------------------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `userName`            | `string`                          | The first name in the greeting.                                                                                                 |
| `greeting`            | `string`                          | The time-of-day greeting before it; defaults to `Good morning`.                                                                 |
| `tiles`               | `HomeDashboardTile[]`             | The usage tiles, in order: `id`, `label`, `unit` and the `hint` sentence. Four or five; left out, the four default tiles.       |
| `metrics`             | `HomeDashboardMetrics`            | The value and delta of each usage tile, keyed by tile id; a tile left out reads as a dash.                                      |
| `workloads`           | `HomeDashboardResource[] \| null` | The Workloads panel rows, each with its `href`; `null` hides the panel.                                                         |
| `applications`        | `HomeDashboardResource[] \| null` | The Applications panel rows; `null` hides the panel.                                                                            |
| `domains`             | `HomeDashboardResource[] \| null` | The Domains panel rows; `null` hides the panel.                                                                                 |
| `recents`             | `HomeDashboardResource[] \| null` | The Recents panel rows, most recent first, each with its `typeLabel` and product `icon`; `null` hides the panel.                |
| `domainAvailability`  | `HomeDashboardDomainAvailability` | The answer to the last `check-domain`; the popover shows `Checking` until its `name` matches the field.                         |
| `checkingDomain`      | `boolean`                         | The domain check is in flight; the popover shows `Checking` even when an older answer matches. The block never answers itself.  |
| `v-model:agent-setup` | `boolean`                         | Whether the agent setup card shows; Dismiss sets it to `false`, so persist it (`ui.onboarding`) to dismiss the card for good.   |
| `agentConnection`     | `AgentSetupCardConnection`        | What the app knows about the agent's first call (`pending`, `success`); unset hides the card's status row.                      |
| `labels`              | `HomeDashboardLabels`             | Copy that replaces the English defaults, key by key.                                                                            |
| `loading`             | `boolean`                         | Home's data is loading: the tiles and the panels hold a `Skeleton`.                                                             |
| `error`               | `string`                          | Why the period could not load; one danger `Alert` under the heading shows it with Retry, and the regions show a quiet gray band |

Pass `[]` for all four lists on an account that owns nothing: the page becomes the first-access screen.

| Slot      | What it holds                                                                                                                                                                                                                                                                               |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `default` | One page section under the resource panels, such as `dashboard/dashboard-configurable` with `headingLevel` 2. Filled, the populated Home stops fitting the screen at `xl`: the panels take their rows' height and the root scrolls as one page. The first-access screen does not render it. |

| Event               | Payload          | When                                                                             |
| ------------------- | ---------------- | -------------------------------------------------------------------------------- |
| `retry`             | `(event)`        | Retry in the page's error alert.                                                 |
| `update:agentSetup` | `(value)`        | Dismiss on the agent setup card.                                                 |
| `create-project`    | `(event)`        | Create project on the first-access screen.                                       |
| `check-domain`      | `(event, name)`  | A valid domain stayed in the field for 900 ms; answer with `domainAvailability`. |
| `register-domain`   | `(event, name)`  | Register under an available domain.                                              |
| `copy-command`      | `(event, agent)` | The agent's setup command or config was copied on the agent setup card.          |
| `copy-prompt`       | `(event, agent)` | Copy first prompt on the agent setup card.                                       |

Every row and panel heading is a link (`href`), so navigation needs no event. To go live, render the block from a page that owns the requests and pass what they return:

```vue
<script setup lang="ts">
  import { ref } from 'vue'

  import DashboardHome, { type HomeDashboardDomainAvailability } from './dashboard-home.vue'

  const { data, pending, error, refresh } = useHome()
  const availability = ref<HomeDashboardDomainAvailability>()
  const checking = ref(false)
  const checkDomain = async (_event: Event, name: string) => {
    checking.value = true
    availability.value = { name, registered: await isRegistered(name) }
    checking.value = false
  }
</script>

<template>
  <DashboardHome
    :user-name="data?.user.firstName"
    :metrics="data?.usage"
    :workloads="data?.workloads ?? []"
    :applications="data?.applications ?? []"
    :domains="data?.domains ?? []"
    :recents="data?.recents ?? []"
    :domain-availability="availability"
    :checking-domain="checking"
    :loading="pending"
    :error="error ? 'Check your connection and retry.' : ''"
    @retry="refresh"
    @check-domain="checkDomain"
  />
</template>
```

Then delete `sample.ts` and its import.

## Live on API v6

This repository holds no pinned API v6 contract. Every mapping below is per the console review;
a path written as not pinned yet waits on the roadmap item "pin the API v6 contract". What the
API cannot supply is listed in the API v6 gaps list (`API_V6_GAPS.md` in the Azion UI repository).

Home gathers several sources, and per the review only some of them are v6 REST resources: the
usage figures come from GraphQL, and Domains is not a v6 resource.

| Prop / event      | Source (per the review)                              | Method                            |
| ----------------- | ---------------------------------------------------- | --------------------------------- |
| `metrics`         | the GraphQL metrics API, one query for the period    | GraphQL query, not pinned yet     |
| `workloads`       | the v6 workloads list, first page                    | `GET`, path not pinned yet        |
| `applications`    | the v6 applications list, first page                 | `GET`, path not pinned yet        |
| `domains`         | not a v6 resource                                    | none: pass `null`                 |
| `recents`         | the app's own record of what the person opened       | local only                        |
| `userName`        | the signed-in account; identity is not a v6 resource | the app's session, not pinned yet |
| `check-domain`    | a domain availability check                          | not pinned yet                    |
| `register-domain` | a domain registration                                | not pinned yet                    |
| `retry`           | every request above again                            | as above                          |

| Block field                          | Source                              | When there is no source                                                                  |
| ------------------------------------ | ----------------------------------- | ---------------------------------------------------------------------------------------- |
| `metrics[tile].value`, `.delta`      | GraphQL                             | leave the tile out of `metrics`: it reads as a dash, never a zero                        |
| `HomeDashboardResource.name`, `href` | the resource's `name` and its route | always present for a listed row                                                          |
| `icon`                               | the resource's product              | left out: the panel's product icon                                                       |
| `typeLabel` (Recents)                | the app's own record                | local only                                                                               |
| Domains panel                        | none in v6                          | pass `null`: the panel is hidden and the grid closes up; `[]` would claim No domains yet |

**No v6 source: usage figures.** The figures are GraphQL, not v6. A tile the query cannot fill
stays a dash with its `Hint`; while the query fails, the usage band and the remote panels show
the unavailable band under the one Retry alert, and Recents stays on screen because it is local.

First access reads only the lists that have a source: with `domains` passed as `null`, an account
whose workloads, applications and recents are all empty opens the first-access screen.

## Do

- Greet by first name in a muted heading; it is the only personal line on the page.
- Make every resource row a single link (`Item` with `href`) and keep row actions on the resource's page.
- Show the first-access screen, not a grid of empty panels, when the account owns nothing.
- Open the layout's palette from the first-access prompt with `useConsoleLayout({ optional: true })` and `layout?.openSearch()` (the body also renders alone, in its preview and test, where the call returns `null`); never wrap `useConsoleLayout()` in `try` / `catch`, and never mount a second `Command`.
- Mark the populated page root with `data-layout-fill` and let it scroll, so the panels scroll their rows at `xl` and the page scrolls as one below it.

## Don't

- Don't add charts to Home; link to the dashboard that has them.
- Don't put more than four usage tiles in the band.
- Don't hand-build the band's card, grid or dividers around the tiles; `StatTileGroup` draws them.
- Don't pass figures as strings or flags as `'true'` / `'false'`: a tile's `value` and `delta` are
  numbers, and the string `'false'` is truthy.
- Don't show a second highlighted button next to `Agent`.
- Don't link the agent setup to a separate page; the card is the setup.

## Copy

- **Translate or reword through `labels`:** every string lives in `home-copy.ts`; pass `labels` with any key (`{ dataTransferred: 'Dados transferidos' }`) to replace it. The `greeting` and `comparison` props, when set, win over their keys.
- **Greeting:** time of day and first name. `Good morning, Alex`.
- **Tile labels:** the metric in sentence case. `Data transferred`, `Requests per second`.
- **Tile tooltips:** one sentence with a period. `Total bytes delivered across all your resources.`
- **Agent setup card:** the `AgentSetupCard` catalog strings (`Set up your coding agent`); don't rewrite them per page.
- **Empty panel:** `No <things> yet` with one sentence (`Domains you create show up here.`); Recents: `Nothing opened yet`.
- **Failure:** `Couldn't load <thing>. Check your connection and retry.` with Retry.
- **Prompt label:** `Search resources, pages and commands`.
- **Summary:** section headings `Metrics`, `Resources`, `Recent activity`; card titles `Monthly usage`, `Marketplace trends`; footer links `View all <thing>` in sentence case (`View all DNS zones`).

## Accessibility

- The usage band is labelled `Usage` and the panels `Resources`; the layout owns the header, the rail and the one `main`.
- Every icon-only control has an `aria-label` and a `Tooltip`.
- Every resource row is one link in the tab order; its focus ring is the row's.
- On a new account the prompt opens the layout's command palette, which also opens with ⌘K / Ctrl K.
- Entrance animations honour `prefers-reduced-motion`.

## States

- Default: populated Home for an account that owns resources (`metrics`, `workloads`, `applications`, `domains`, `recents`): agent setup card, usage band, resource panels.
- Error: `error` is set; one danger `Alert` under the heading names what did not load, carries the message and offers Retry; tiles show a dash over a quiet band and every region keeps its header over a quiet gray band
- Empty: `workloads`, `applications`, `domains` and `recents` are all `[]`; a brand-new account gets the first-access screen with the greeting, the command prompt that opens the palette, the two doors (create a project, add a domain with an availability check) and the agent setup card.
- Summary: the classic overview; metric tiles with the window caption, the resources and recent activity tables, and the aside with monthly usage and a featured marketplace template.
- Loading: `loading`; the usage tiles and the panels hold a skeleton of their content at their loaded size.

## Related

- `shell/shell-console`: the shell Home renders inside.
- `state/state-page-skeleton`: the Overview and Onboarding wires that hold Home while it loads.
- `state/state-first-use`: the state-first-use state of one resource list.
- `dashboard/dashboard-analytics`: where usage detail lives.
- `dashboard/dashboard-configurable`: the traffic dashboard Home can hold in its default slot.
- `AgentSetupCard`: the coding agent setup card both screens render; a new account lands here straight from `account/account-onboarding-form`.

## Variants

- `Default` — primary (the files below)
- `Loading` — Home's first load: the usage tiles and the panels hold a skeleton of their content at their loaded size, so nothing moves when the data lands.
- `Empty` — Home for a brand-new account: the first-access screen. Inside ConsoleLayout, clicking the prompt (or pressing Enter on it) opens the layout's command palette; type a domain such as example.com (taken) or acme.example.com (available) into the second door to run the availability check.
- `Error` — Populated Home whose data could not load: one danger `Alert` under the page heading names what did not load and offers Retry; the tiles read as dashes over a quiet band and every card keeps its header over a quiet gray band with no words.
- `Summary` — The classic overview: four metric StatTiles with a Hint on each label and the window they cover in a caption, a resources DataTable card and a Recent activity DataTable card, each with a View all footer Link, beside an aside of a Monthly usage list card and a Marketplace trends card that pages through featured templates with Previous and Next.

Each variant is the same screen in another state: `get_block("dashboard/dashboard-home", { variant })`, or the file under `blocks/dashboard/dashboard-home/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add dashboard/dashboard-home`.

- `blocks/dashboard/dashboard-home/dashboard-home.vue` (`Default`)
- `blocks/dashboard/dashboard-home/sample.ts`
- `blocks/dashboard/dashboard-home/home-copy.ts`
- `blocks/dashboard/dashboard-home/home-metrics.ts`
- `blocks/dashboard/dashboard-home/parts/home-domain-check.vue`
- `blocks/dashboard/dashboard-home/parts/home-first-access.vue`
- `blocks/dashboard/dashboard-home/parts/home-panels.vue`
- `blocks/dashboard/dashboard-home/parts/home-usage-band.vue`
