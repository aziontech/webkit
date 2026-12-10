# DashboardHome (`dashboard/dashboard-home`)

> The whole Home page body, in both of its states. **Populated** (once the account owns a resource): a greeting heading, a usage band with four chartless StatTiles joined in one StatTileGroup card (each label explained by a `Hint` in the tile’s aside slot, each figure beside its unit and delta Tag) under the dismissible `AgentSetupCard` (pick the coding agent, create a personal token, copy its MCP setup as the Azion docs write it and the first prompt that installs the CLI and runs `azion login`), and a five-column resources grid with the Projects, Resources, Domains and Recents panels, every row a whole-row `Item` link to the resource, each panel heading a `Link` to its list, and an empty panel an `EmptyState`. **Empty** (a brand-new account): the first-access screen, a greeting under a centred headline, the command prompt that opens the layout’s palette (useConsoleLayout({ optional: true }), then layout?.openSearch()) on click or Enter, the two doors (ship something new, add a domain with its availability check) and the same `AgentSetupCard` under them. While either screen arrives, the PageWires Overview and Onboarding wires (`state/state-page-skeleton`) hold the page. Built from `StatTileGroup`, `StatTile`, `Hint`, `Card`, `Link`, `EmptyState`, `Alert`, `Tooltip`, `IconButton`, `Item`, `SearchTrigger`, `Popover`, `Spinner`, `Illustration`, `Button` and `AgentSetupCard`. A page body: render it in the default slot of ConsoleLayout, which owns the rail, the header and the main. The populated root carries data-layout-fill and scrolls itself: from xl each resource panel scrolls its rows; below xl the page scrolls as one. The first-access screen does not fill.

- Surface: app
- Source: `blocks/dashboard/dashboard-home/dashboard-home.vue` in `@aziontech/ui`
- MCP: `get_block("dashboard/dashboard-home")`
- Components: [AgentSetupCard](../../components/agent-setup-card.md), [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [DataTable](../../components/data-table.md), `DropdownMenuGroup`, `DropdownMenuItem`, [EmptyState](../../components/empty-state.md), [Hint](../../components/hint.md), [IconButton](../../components/icon-button.md), [Illustration](../../components/illustration.md), [Input](../../components/input.md), [Item](../../components/item.md), [Link](../../components/link.md), [Popover](../../components/popover.md), [SearchTrigger](../../components/search-trigger.md), [Skeleton](../../components/skeleton.md), [Spinner](../../components/spinner.md), [StatTile](../../components/stat-tile.md), [StatTileGroup](../../components/stat-tile-group.md), `TableCellActions`, `TableCellLink`, `TableCellTime`, [Tag](../../components/tag.md), [Toast](../../components/toast.md), [Tooltip](../../components/tooltip.md), `use-console-layout`
- Skills: `azion-ui-layout`, `azion-ui-states`, `azion-ui-microcopy`

## Asked as

home; home page; home dashboard; console home; usage overview; página inicial; início do console; first access; home empty state; new account home; welcome screen; first run; brand-new account; getting started home; primeiro acesso; tela de boas-vindas; home vazia; classic overview; overview dashboard; account summary; recent activity; monthly usage; visão geral; account landing overview

The Console's Home page: the first screen a signed-in user lands on. Its job
is to get them back to work fast. For an account that owns resources it shows a short usage band and
the resources they touch most (projects, resources, domains, recents), every row a link. For a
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
- A placeholder while Home loads: use the Overview and Onboarding wires of `state/state-page-skeleton`.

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
`Hint` is focusable, so keyboard and touch readers reach the definition. Home shows at most these
four figures; the rest belongs on a dashboard.

### C. Resource rows — `Item`, `Link`, `EmptyState` (required)

The `Projects`, `Resources`, `Domains` and `Recents` panels in a region labelled `Resources`. Every panel
heading is the same plain `h2` on the column edge; a panel with a list page adds a small `View all` `Link`
to it at the end of the heading row (named `View all projects`). Every row is an `Item` with `href` to the resource
(`/projects/4410203040`), so the whole row is one link with its own hover and focus ring; edit and
delete live on the resource's page, never as buttons inside the row. An empty panel is a small `EmptyState` (`No domains yet`, `Nothing opened yet`
for Recents).

### D. Failure — `Alert` (required)

When `error` is set, one danger `Alert` under the page heading says `Couldn't load <page>.` followed by the message, with Retry, which emits `retry`. Every region keeps its header and shows a quiet gray band in place of its content, with no words: the one page alert carries the message (OD-1129-10), and each tile shows a dash over a neutral `Couldn't load` band, so one failed request reads as one problem instead of a wall of red banners.

### E. Classic summary — `StatTile`, `Card`, `IconButton`, `Tooltip` (optional)

Variant Summary only; it adds `Hint`, `DataTable`, `Table`, `Tag` and `Link` to the page: the classic overview for readers who want figures and tables on Home instead of
resource panels. A main column and, from `xl`, an aside rail of `--container-xs` beside it (below
`xl` the aside follows the main column).

- **Metrics**: an `h2` with a `Hint` on what the figures cover, four `StatTile`s with a `Hint` in the
  aside (label, figure, unit; no delta and no sparkline), and the window they cover as a muted caption
  aligned to the end (`Jul 14, 2026, 6:56 PM – Jul 14, 2026, 7:56 PM UTC`).
- **Resources**: an `h2` with a `Hint`, then an unpadded `Card` around a compact `DataTable` of the
  resources changed last (name, domain as `TableCellLink`, status as a small `Tag`, `TableCellTime`
  with the author, `TableCellActions`), and a `View all DNS zones` `Link` in the card footer.
- **Recent activity**: an unpadded `Card` around a compact `DataTable` of the last five operations
  (date, operation, type, resource, author email); `Created` and `Deleted` read as small success and
  danger `Tag`s, any other operation as plain text. `View all activity` in the footer.
- **Aside**: a `Monthly usage` `Card` with a key and value list and `View all usage`, then a
  `Marketplace trends` `Card` featuring one template (mark, name `Link`, one sentence, vendor and
  version) with Previous and Next `IconButton`s and position dots in the footer; the position is
  announced politely (`Template 2 of 3: Image optimizer`).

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

The block takes its figures and rows through props and emits every action; it fetches nothing. `HomeDashboardProps` and the record types (`HomeDashboardMetrics`, `HomeDashboardResource`, `HomeDashboardDomainAvailability`) are exported from `dashboard-home.vue`, and `sample.ts` holds the sample name, figures and rows the block renders when a prop is left out (the figures and rows never while `loading` or `error` is set). The tile labels, units and hints and the panel headings stay in the SFC.

| Prop                  | Type                              | What it does                                                                                                                    |
| --------------------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `userName`            | `string`                          | The first name in the greeting.                                                                                                 |
| `greeting`            | `string`                          | The time-of-day greeting before it; defaults to `Good morning`.                                                                 |
| `metrics`             | `HomeDashboardMetrics`            | The value and delta of each usage tile, keyed by tile id; a tile left out reads as a dash.                                      |
| `projects`            | `HomeDashboardResource[]`         | The Projects panel rows, each with its `href` and preset icon.                                                                  |
| `resources`           | `HomeDashboardResource[]`         | The Resources panel rows.                                                                                                       |
| `domains`             | `HomeDashboardResource[]`         | The Domains panel rows.                                                                                                         |
| `recents`             | `HomeDashboardResource[]`         | The Recents panel rows, most recent first, each with its `typeLabel`.                                                           |
| `domainAvailability`  | `HomeDashboardDomainAvailability` | The answer to the last `check-domain`; the popover shows `Checking` until its `name` matches the field.                         |
| `v-model:agent-setup` | `boolean`                         | Whether the agent setup card shows; Dismiss sets it to `false`, so persist it (`ui.onboarding`) to dismiss the card for good.   |
| `agentConnection`     | `AgentSetupCardConnection`        | What the app knows about the agent's first call (`pending`, `success`); unset hides the card's status row.                      |
| `loading`             | `boolean`                         | Home's data is loading: the tiles and the panels hold a `Skeleton`.                                                             |
| `error`               | `string`                          | Why the period could not load; one danger `Alert` under the heading shows it with Retry, and the regions show a quiet gray band |

Pass `[]` for all four lists on an account that owns nothing: the page becomes the first-access screen.

| Event               | Payload          | When                                                                             |
| ------------------- | ---------------- | -------------------------------------------------------------------------------- |
| `retry`             | `(event)`        | Retry in the page's error alert.                                                 |
| `update:agentSetup` | `(value)`        | Dismiss on the agent setup card.                                                 |
| `create-project`    | `(event)`        | Create project on the first-access screen.                                       |
| `check-domain`      | `(name)`         | A valid domain stayed in the field for 900 ms; answer with `domainAvailability`. |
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
  const checkDomain = async (name: string) => {
    availability.value = { name, registered: await isRegistered(name) }
  }
</script>

<template>
  <DashboardHome
    :user-name="data?.user.firstName"
    :metrics="data?.usage"
    :projects="data?.projects ?? []"
    :resources="data?.resources ?? []"
    :domains="data?.domains ?? []"
    :recents="data?.recents ?? []"
    :domain-availability="availability"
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
usage figures come from GraphQL, and Projects and Domains are not v6 resources.

| Prop / event      | Source (per the review)                                   | Method                            |
| ----------------- | --------------------------------------------------------- | --------------------------------- |
| `metrics`         | the GraphQL metrics API, one query for the period         | GraphQL query, not pinned yet     |
| `resources`       | the v6 lists of the resources Home shows, first page each | `GET`, paths not pinned yet       |
| `projects`        | not a v6 resource                                         | none: pass `null`                 |
| `domains`         | not a v6 resource                                         | none: pass `null`                 |
| `recents`         | the app's own record of what the person opened            | local only                        |
| `userName`        | the signed-in account; identity is not a v6 resource      | the app's session, not pinned yet |
| `check-domain`    | a domain availability check                               | not pinned yet                    |
| `register-domain` | a domain registration                                     | not pinned yet                    |
| `retry`           | every request above again                                 | as above                          |

| Block field                          | Source                              | When there is no source                                                                   |
| ------------------------------------ | ----------------------------------- | ----------------------------------------------------------------------------------------- |
| `metrics[tile].value`, `.delta`      | GraphQL                             | leave the tile out of `metrics`: it reads as a dash, never a zero                         |
| `HomeDashboardResource.name`, `href` | the resource's `name` and its route | always present for a listed row                                                           |
| `presetIcon`, `presetLabel`          | none in v6                          | left empty: the row shows the name alone                                                  |
| `typeLabel` (Recents)                | the app's own record                | local only                                                                                |
| Projects panel, Domains panel        | none in v6                          | pass `null`: the panel is hidden and the grid closes up; `[]` would claim No projects yet |

**No v6 source: usage figures.** The figures are GraphQL, not v6. A tile the query cannot fill
stays a dash with its `Hint`; while the query fails, the usage band and the remote panels show
the unavailable band under the one Retry alert, and Recents stays on screen because it is local.

First access reads only the lists that have a source: with `projects` and `domains` passed as
`null`, an account whose resources and recents are both empty opens the first-access screen.

## Do

- Greet by first name in a muted heading; it is the only personal line on the page.
- Make every resource row a single link (`Item` with `href`) and keep row actions on the resource's page.
- Let the user dismiss the agent card for good.
- Show the first-access screen, not a grid of empty panels, when the account owns nothing.
- Open the layout's palette from the first-access prompt with `useConsoleLayout({ optional: true })` and `layout?.openSearch()` (the body also renders alone, in its preview and test, where the call returns `null`); never wrap `useConsoleLayout()` in `try` / `catch`, and never mount a second `Command`.
- Mark the populated page root with `data-layout-fill` and let it scroll, so the panels scroll their rows at `xl` and the page scrolls as one below it.

## Don't

- Don't add charts to Home; link to the dashboard that has them.
- Don't put more than four usage tiles in the band.
- Don't hand-build the band's card, grid or dividers around the tiles; `StatTileGroup` draws them.
- Don't pass figures as strings or flags as `'true'` / `'false'`: a tile's `value` and `delta` are
  numbers, and the string `'false'` is truthy.
- Don't nest the dismiss button inside the card's link.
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
- Entrance animations and the card's dismiss transition honour `prefers-reduced-motion`.

## States

- Default: populated Home for an account that owns resources (`metrics`, `projects`, `resources`, `domains`, `recents`): agent setup card, usage band, resource panels.
- Error: `error` is set; one danger `Alert` under the heading names what did not load, carries the message and offers Retry; tiles show a dash over a quiet band and every region keeps its header over a quiet gray band
- Empty: `projects`, `resources`, `domains` and `recents` are all `[]`; a brand-new account gets the first-access screen with the greeting, the command prompt that opens the palette, the two doors (create a project, add a domain with an availability check) and the agent setup card.
- Summary: the classic overview; metric tiles with the window caption, the resources and recent activity tables, and the aside with monthly usage and a featured marketplace template.
- Loading: `loading`; the usage tiles and the panels hold a skeleton of their content at their loaded size.

## Related

- `shell/shell-console` — the shell Home renders inside.
- `state/state-page-skeleton` — the Overview and Onboarding wires that hold Home while it loads.
- `state/state-first-use` — the state-first-use state of one resource list.
- `AgentSetupCard` — the coding agent setup card both screens render; a new account lands here straight from `account/account-onboarding-form`.
- `dashboard/dashboard-analytics` — where usage detail lives.

## Variants

- `Default` — primary (the code below)
- `Loading` — Home's first load: the usage tiles and the panels hold a skeleton of their content at their loaded size, so nothing moves when the data lands.
- `Empty` — Home for a brand-new account: the first-access screen. Inside ConsoleLayout, clicking the prompt (or pressing Enter on it) opens the layout's command palette; type a domain such as example.com (taken) or acme.example.com (available) into the second door to run the availability check.
- `Error` — Populated Home whose data could not load: one danger `Alert` under the page heading names what did not load and offers Retry; the tiles read as dashes over a quiet band and every card keeps its header over a quiet gray band with no words.
- `Summary` — The classic overview: four metric StatTiles with a Hint on each label and the window they cover in a caption, a resources DataTable card and a Recent activity DataTable card, each with a View all footer Link, beside an aside of a Monthly usage list card and a Marketplace trends card that pages through featured templates with Previous and Next.

Each variant is the same screen in another state: `get_block("dashboard/dashboard-home", { variant })`, or the file under `blocks/dashboard/dashboard-home/variants/`.

## Code (`Default`)

```vue
<script setup lang="ts">
  import AgentSetupCard, {
    type AgentSetupCardAgentId,
    type AgentSetupCardConnection
  } from '@aziontech/ui/agent-setup-card'
  import Alert from '@aziontech/ui/alert'
  import { computed } from 'vue'

  import { HOME_COPY, type HomeCopy, metricCopy } from './home-copy'
  import { homeMetricDefinitions } from './home-metrics'
  import HomeFirstAccess from './parts/home-first-access.vue'
  import HomePanels from './parts/home-panels.vue'
  import HomeUsageBand from './parts/home-usage-band.vue'
  import {
    sampleDomains,
    sampleMetrics,
    sampleProjects,
    sampleRecents,
    sampleResources,
    sampleUserName
  } from './sample'

  /** The four tiles of the usage band, in the order they render. */
  export type HomeDashboardMetricId =
    'data-transferred' | 'requests-per-second' | 'bandwidth-saving' | 'data-offload'

  /** The measured part of one usage tile. */
  export interface HomeDashboardMetric {
    /** The figure in the tile's unit; null reads as a dash. */
    value: number | null
    /** Change against the previous window, in percent; null hides the delta. */
    delta: number | null
  }

  /** The usage figures by tile; a tile left out reads as a dash. */
  export type HomeDashboardMetrics = Partial<Record<HomeDashboardMetricId, HomeDashboardMetric>>

  /** One row of a resource panel. */
  export interface HomeDashboardResource {
    /** Stable key. */
    id: string
    /** Display name. */
    name: string
    /** The resource page the whole row links to. */
    href: string
    /** The kind of resource, shown before the name in Recents. */
    typeLabel?: string
    /** Icon class of the project preset, shown before the name in Projects. */
    presetIcon?: string
    /** Name of the project preset, the icon's title. */
    presetLabel?: string
  }

  /** The availability answer for a domain the reader typed. */
  export interface HomeDashboardDomainAvailability {
    /** The domain the answer is for. */
    name: string
    /** True when the domain is taken. */
    registered: boolean
  }

  /** Home's copy (greeting, tiles, panels, first access, the load error); any key replaces the English default. */
  export type HomeDashboardLabels = Partial<HomeCopy>

  export interface HomeDashboardProps {
    /** First name in the greeting. Left out, the sample name renders. */
    userName?: string
    /** Time-of-day greeting before the name. */
    greeting?: string
    /** The usage band figures. Left out, the sample renders. */
    metrics?: HomeDashboardMetrics
    /** What every usage delta compares against, read beside it. */
    comparison?: string
    /** Rows of the Projects panel; null hides the panel when the app has no source for it. */
    projects?: HomeDashboardResource[] | null
    /** Rows of the Resources panel; null hides the panel when the app has no source for it. */
    resources?: HomeDashboardResource[] | null
    /** Rows of the Domains panel; null hides the panel when the app has no source for it. */
    domains?: HomeDashboardResource[] | null
    /** Rows of the Recents panel, most recent first; null hides the panel when the app has no source for it. */
    recents?: HomeDashboardResource[] | null
    /** Answer to the last check-domain event; the first-access screen shows it once its name matches the field. */
    domainAvailability?: HomeDashboardDomainAvailability
    /** What the app knows about the coding agent's first call; unset hides the status row of the agent setup card. */
    agentConnection?: AgentSetupCardConnection
    /** Home's data is loading; the tiles and the panels hold a skeleton. */
    loading?: boolean
    /** Why Home's data could not load; the usage band and every panel show it in a danger alert with Retry. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: HomeDashboardLabels
  }

  const props = withDefaults(defineProps<HomeDashboardProps>(), {
    userName: undefined,
    greeting: '',
    metrics: undefined,
    comparison: '',
    projects: undefined,
    resources: undefined,
    domains: undefined,
    recents: undefined,
    domainAvailability: undefined,
    agentConnection: undefined,
    loading: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    retry: [event: MouseEvent]
    'create-project': [event: MouseEvent]
    'check-domain': [name: string]
    'register-domain': [event: MouseEvent, name: string]
    'copy-command': [event: MouseEvent, agent: AgentSetupCardAgentId]
    'copy-prompt': [event: MouseEvent, agent: AgentSetupCardAgentId]
  }>()

  /** Whether the agent setup card shows (v-model:agent-setup); Dismiss sets it to false, so persist it (the `ui.onboarding` preference). */
  const agentSetup = defineModel<boolean>('agentSetup', { default: true })

  type PanelKey = 'projects' | 'resources' | 'domains' | 'recents'

  const panelDefinitions: { key: PanelKey; path: string; recent: boolean; marked: boolean }[] = [
    { key: 'projects', path: '/projects', recent: false, marked: true },
    { key: 'resources', path: '/resources', recent: false, marked: false },
    { key: 'domains', path: '', recent: false, marked: false },
    { key: 'recents', path: '', recent: true, marked: false }
  ]

  const copy = computed<HomeCopy>(() => ({ ...HOME_COPY, ...props.labels }))

  const failed = computed(() => props.error !== '')
  const blank = computed(() => props.loading || failed.value)
  const fallback = <T,>(value: T | undefined, sample: T, empty: T): T =>
    value ?? (blank.value ? empty : sample)

  const name = computed(() => props.userName ?? sampleUserName)
  const greetingText = computed(() => props.greeting || copy.value.greeting)
  const comparisonText = computed(() => props.comparison || copy.value.comparison)
  const metricValues = computed(() => fallback(props.metrics, sampleMetrics, {}))
  const tiles = computed(() =>
    homeMetricDefinitions.map((definition) => ({
      ...definition,
      ...metricCopy(copy.value, definition.id),
      ...(metricValues.value[definition.id] ?? { value: null, delta: null })
    }))
  )

  const listOf = (
    value: HomeDashboardResource[] | null | undefined,
    sample: HomeDashboardResource[]
  ) => (value === undefined ? fallback(value, sample, []) : value)

  const lists = computed<Record<PanelKey, HomeDashboardResource[] | null>>(() => ({
    projects: listOf(props.projects, sampleProjects),
    resources: listOf(props.resources, sampleResources),
    domains: listOf(props.domains, sampleDomains),
    recents: listOf(props.recents, sampleRecents)
  }))
  const panels = computed(() =>
    panelDefinitions.flatMap((definition) => {
      const resources = lists.value[definition.key]
      return resources ? [{ ...definition, label: copy.value[definition.key], resources }] : []
    })
  )
  const firstAccess = computed(
    () =>
      !blank.value &&
      panels.value.length > 0 &&
      panels.value.every((panel) => panel.resources.length === 0)
  )
</script>

<template>
  <div
    v-if="!firstAccess"
    data-layout-fill
    class="layout-column layout-boundary relative flex h-dvh flex-col justify-center-safe overflow-y-auto xl:justify-start"
  >
    <header class="flex items-center">
      <h1 class="text-title-md text-(--text-muted)">
        {{ greetingText }},
        <span class="text-(--text-default)">{{ name }}</span>
      </h1>
    </header>
    <Alert
      v-if="error"
      severity="danger"
      :label="`${copy.loadError} ${error}`"
      :action-label="copy.retry"
      data-testid="dashboard-home__error"
      class="mt-(--layout-group-gap)"
      @action="(event: MouseEvent) => emit('retry', event)"
    />

    <div
      :data-agent-setup="agentSetup || null"
      class="layout-section-start flex flex-col gap-(--layout-boundary-start) xl:min-h-0 xl:flex-1 xl:data-[agent-setup]:min-h-auto xl:data-[agent-setup]:flex-none"
    >
      <AgentSetupCard
        v-model:open="agentSetup"
        :connection="agentConnection"
        class="shrink-0"
        @copy-command="(event, agent) => emit('copy-command', event, agent)"
        @copy-prompt="(event, agent) => emit('copy-prompt', event, agent)"
      />
      <HomeUsageBand
        :tiles="tiles"
        :comparison="comparisonText"
        :loading="loading"
        :error="error"
        :labels="labels"
      />
      <HomePanels
        :panels="panels"
        :loading="loading"
        :error="error"
        :labels="labels"
      />
    </div>
  </div>

  <HomeFirstAccess
    v-else
    :greeting="greetingText"
    :name="name"
    :labels="labels"
    v-model:agent-setup="agentSetup"
    :domain-availability="domainAvailability"
    :agent-connection="agentConnection"
    @create-project="(event) => emit('create-project', event)"
    @check-domain="(value) => emit('check-domain', value)"
    @register-domain="(event, value) => emit('register-domain', event, value)"
    @copy-command="(event, agent) => emit('copy-command', event, agent)"
    @copy-prompt="(event, agent) => emit('copy-prompt', event, agent)"
  />
</template>
```

## `sample.ts`

```ts
import type { HomeDashboardMetrics, HomeDashboardResource } from './dashboard-home.vue'

export const sampleUserName = 'Alex'

export const sampleMetrics: HomeDashboardMetrics = {
  'data-transferred': { value: 842, delta: 12.4 },
  'requests-per-second': { value: 1240, delta: 3.8 },
  'bandwidth-saving': { value: 588, delta: 6.2 },
  'data-offload': { value: 70, delta: -1.5 }
}

const marketingSite: HomeDashboardResource = {
  id: '4410203040',
  name: 'marketing-site',
  href: '/projects/4410203040',
  typeLabel: 'Project',
  presetIcon: 'az-color az-astro',
  presetLabel: 'Astro'
}

const docsSite: HomeDashboardResource = {
  id: '6630405070',
  name: 'docs-site',
  href: '/projects/6630405070',
  typeLabel: 'Project',
  presetIcon: 'az-color az-nextjs',
  presetLabel: 'Next.js'
}

const blackFriday: HomeDashboardResource = {
  id: '5520304060',
  name: 'black-friday-2026',
  href: '/projects/5520304060',
  typeLabel: 'Project',
  presetIcon: 'az-color az-nextjs',
  presetLabel: 'Next.js'
}

const resourceOne: HomeDashboardResource = {
  id: '1020655',
  name: 'resource-01',
  href: '/resources/1020655',
  typeLabel: 'Resource'
}

const appDomain: HomeDashboardResource = {
  id: 'domain-1020655',
  name: 'app.example.com',
  href: '/domains/domain-1020655',
  typeLabel: 'Domain'
}

export const sampleProjects: HomeDashboardResource[] = [
  marketingSite,
  docsSite,
  blackFriday,
  {
    id: '2041778390',
    name: 'hello-world',
    href: '/projects/2041778390',
    typeLabel: 'Project',
    presetIcon: 'az-color az-javascript',
    presetLabel: 'JavaScript'
  },
  {
    id: '1784552864',
    name: 'web-app',
    href: '/projects/1784552864',
    typeLabel: 'Project',
    presetIcon: 'az-color az-vue',
    presetLabel: 'Vue'
  }
]

export const sampleResources: HomeDashboardResource[] = [
  resourceOne,
  { id: '1031410003', name: 'resource-02', href: '/resources/1031410003', typeLabel: 'Resource' },
  { id: '1031410001', name: 'resource-03', href: '/resources/1031410001', typeLabel: 'Resource' }
]

export const sampleDomains: HomeDashboardResource[] = [
  appDomain,
  {
    id: 'domain-1031410003',
    name: '*.preview.example.com',
    href: '/domains/domain-1031410003',
    typeLabel: 'Domain'
  },
  {
    id: 'domain-1031410001',
    name: 'www.example.com',
    href: '/domains/domain-1031410001',
    typeLabel: 'Domain'
  },
  {
    id: 'domain-1031410002',
    name: 'api.example.com',
    href: '/domains/domain-1031410002',
    typeLabel: 'Domain'
  }
]

export const sampleRecents: HomeDashboardResource[] = [
  resourceOne,
  appDomain,
  marketingSite,
  docsSite,
  blackFriday
]

export const sampleRegisteredDomains: string[] = ['example.com', 'example.org', 'example.net']

export type SummaryOperation = 'Created' | 'Edited' | 'Deleted'

export interface SummaryZone {
  id: string
  name: string
  domain: string
  status: 'Active' | 'Inactive'
  author: string
  modifiedAt: string
}

export interface SummaryActivity {
  id: string
  date: string
  operation: SummaryOperation
  type: string
  resource: string
  email: string
}

export interface SummaryTemplate {
  id: string
  name: string
  icon: string
  description: string
  vendor: string
  version: string
}

export const sampleSummaryRange = 'Jul 14, 2026, 6:56 PM – Jul 14, 2026, 7:56 PM UTC'

export const sampleSummaryZones: SummaryZone[] = [
  {
    id: '4410203040',
    name: 'example-com',
    domain: 'example.com',
    status: 'Active',
    author: 'jane.doe@example.com',
    modifiedAt: '2026-07-18T09:12:00Z'
  },
  {
    id: '5520304060',
    name: 'acme-store',
    domain: 'store.example.com',
    status: 'Active',
    author: 'john.smith@example.com',
    modifiedAt: '2026-07-20T08:30:00Z'
  }
]

export const sampleSummaryActivity: SummaryActivity[] = [
  {
    id: 'act-1',
    date: 'Jul 13, 1:52 PM',
    operation: 'Created',
    type: 'User login',
    resource: 'User login for Jane Doe',
    email: 'jane.doe@example.com'
  },
  {
    id: 'act-2',
    date: 'Jun 30, 6:54 PM',
    operation: 'Deleted',
    type: 'DNS zone',
    resource: 'DNS zone example.org',
    email: 'jane.doe@example.com'
  },
  {
    id: 'act-3',
    date: 'Jun 30, 6:54 PM',
    operation: 'Created',
    type: 'DNS zone',
    resource: 'DNS zone example.org',
    email: 'jane.doe@example.com'
  },
  {
    id: 'act-4',
    date: 'Jun 30, 6:53 PM',
    operation: 'Created',
    type: 'User login',
    resource: 'User login for Jane Doe',
    email: 'jane.doe@example.com'
  },
  {
    id: 'act-5',
    date: 'Jun 24, 1:55 AM',
    operation: 'Edited',
    type: 'Response rule',
    resource: 'Response rule Set storage origin for acme-store',
    email: 'jane.doe@example.com'
  }
]

export const sampleSummaryUsage = [
  { id: 'dns-zones', label: 'DNS zones', value: '2' },
  { id: 'applications', label: 'Applications', value: '5' },
  { id: 'functions', label: 'Function invocations', value: '1.2M' }
]

export const sampleSummaryTemplates: SummaryTemplate[] = [
  {
    id: 'jwt',
    name: 'JWT',
    icon: 'az az-key',
    description:
      'Streamline authentication by processing and validating JSON Web Tokens (JWTs) before a request reaches your origin.',
    vendor: 'Acme',
    version: '1.1.0'
  },
  {
    id: 'image-optimizer',
    name: 'Image optimizer',
    icon: 'az az-image',
    description: 'Resize, crop and convert images on request, and cache every variant.',
    vendor: 'Acme',
    version: '2.4.0'
  },
  {
    id: 'bot-detection',
    name: 'Bot detection',
    icon: 'az az-shield',
    description: 'Score each request and block automated traffic before it costs you capacity.',
    vendor: 'Acme',
    version: '0.9.2'
  }
]
```

## `home-copy.ts`

```ts
import type { HomeDashboardMetricId } from './dashboard-home.vue'

export const HOME_COPY = {
  greeting: 'Good morning',
  comparison: 'vs previous 24 hours',

  dataTransferred: 'Data transferred',
  dataTransferredHint: 'Total bytes delivered across all your resources.',
  requestsPerSecond: 'Requests per second',
  requestsPerSecondHint: 'Average requests handled per second in the selected window.',
  bandwidthSaving: 'Bandwidth saving',
  bandwidthSavingHint: 'Bytes served from cache instead of your origin.',
  dataOffload: 'Data offload',
  dataOffloadHint: 'Share of traffic served from cache instead of your origin.',
  usage: 'Usage',

  projects: 'Projects',
  resources: 'Resources',
  domains: 'Domains',
  recents: 'Recents',
  viewAll: 'View all',
  viewAllAriaLabel: (panel: string) => `View all ${panel.toLowerCase()}`,
  panelEmptyTitle: (panel: string) => `No ${panel.toLowerCase()} yet`,
  panelEmptyDescription: (panel: string) => `${panel} you create show up here.`,
  recentsEmptyTitle: 'Nothing opened yet',
  recentsEmptyDescription: 'Resources you open show up here.',
  loadError: "Couldn't load your usage and resources.",
  retry: 'Retry',

  firstAccessTitle: "Let's build something new.",
  searchLabel: 'Search resources, pages and commands',
  shipTitle: 'Ship something new',
  shipDescription:
    'Deploy a static site or a full-stack app, with compute, AI, storage and media on the same build.',
  createProject: 'Create project',
  domainTitle: 'Add a domain',
  domainDescription:
    'Register a new one or bring your own. DNS, automatic HTTPS and DDoS protection come with it.',
  domainPlaceholder: 'Type in your domain',
  domainAriaLabel: 'Domain to add',
  domainChecking: (name: string) => `Checking ${name}...`,
  domainTaken: (name: string) => `${name} is already registered. Try another name.`,
  domainAvailable: (name: string) =>
    `${name} is available. We register it and issue the certificate.`,
  register: 'Register',

  summaryMetrics: 'Metrics',
  summaryMetricsHint: 'Traffic across every resource in the last hour, refreshed each minute.',
  summaryResources: 'Resources',
  summaryResourcesHint: 'The DNS zones you changed most recently.',
  zoneName: 'Zone name',
  zoneDomain: 'Domain',
  zoneStatus: 'Status',
  zoneLastModified: 'Last modified',
  viewDetails: 'View details',
  edit: 'Edit',
  delete: 'Delete',
  zoneOpening: (name: string) => `Opening ${name}.`,
  zoneEditing: (name: string) => `Editing ${name}.`,
  zoneDeleting: (name: string) => `Deleting ${name}.`,
  zoneIdDescription: (id: string) => `Zone ID ${id}`,
  viewAllZones: 'View all DNS zones',
  recentActivity: 'Recent activity',
  activityDate: 'Date',
  activityOperation: 'Operation',
  activityType: 'Type',
  activityResource: 'Resource',
  activityEmail: 'Author email',
  viewAllActivity: 'View all activity',
  monthlyUsage: 'Monthly usage',
  viewAllUsage: 'View all usage',
  marketplaceTrends: 'Marketplace trends',
  templateAriaLabel: (name: string, position: number, total: number) =>
    `${name}, template ${position} of ${total}`,
  templateVendor: 'By',
  templateVersion: 'Version',
  previousTemplate: 'Previous template',
  nextTemplate: 'Next template',
  templatePosition: (position: number, total: number, name: string) =>
    `Template ${position} of ${total}: ${name}`
}

export type HomeCopy = typeof HOME_COPY

const METRIC_KEYS = {
  'data-transferred': 'dataTransferred',
  'requests-per-second': 'requestsPerSecond',
  'bandwidth-saving': 'bandwidthSaving',
  'data-offload': 'dataOffload'
} as const satisfies Record<HomeDashboardMetricId, keyof HomeCopy>

export const metricCopy = (copy: HomeCopy, id: HomeDashboardMetricId) => {
  const key = METRIC_KEYS[id]
  return { label: copy[key], hint: copy[`${key}Hint`] }
}
```

## `home-metrics.ts`

```ts
import type { HomeDashboardMetricId } from './dashboard-home.vue'
import { HOME_COPY, metricCopy } from './home-copy'

/** The fixed part of one usage tile. */
export interface HomeMetricDefinition {
  /** The tile key. */
  id: HomeDashboardMetricId
  /** The tile label. */
  label: string
  /** The unit after the figure. */
  unit: string
  /** One sentence that defines the figure. */
  hint: string
}

export const homeMetricDefinitions: HomeMetricDefinition[] = [
  { id: 'data-transferred', unit: 'GB', ...metricCopy(HOME_COPY, 'data-transferred') },
  { id: 'requests-per-second', unit: '/s', ...metricCopy(HOME_COPY, 'requests-per-second') },
  { id: 'bandwidth-saving', unit: 'GB', ...metricCopy(HOME_COPY, 'bandwidth-saving') },
  { id: 'data-offload', unit: '%', ...metricCopy(HOME_COPY, 'data-offload') }
]
```

## `parts/home-domain-check.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Input from '@aziontech/ui/input'
  import Popover from '@aziontech/ui/popover'
  import Spinner from '@aziontech/ui/spinner'
  import { computed, onScopeDispose, reactive, ref, watch } from 'vue'

  import type { HomeDashboardDomainAvailability } from '../dashboard-home.vue'
  import { HOME_COPY, type HomeCopy } from '../home-copy'
  import { sampleRegisteredDomains } from '../sample'

  export interface HomeDomainCheckProps {
    /** Answer to the last check-domain event; shown once its name matches the field. */
    domainAvailability?: HomeDashboardDomainAvailability
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<HomeCopy>
  }

  const props = withDefaults(defineProps<HomeDomainCheckProps>(), {
    domainAvailability: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    'check-domain': [name: string]
    'register-domain': [event: MouseEvent, name: string]
  }>()

  const copy = computed<HomeCopy>(() => ({ ...HOME_COPY, ...props.labels }))

  const DOMAIN_SHAPE = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9-]+)*\.[a-z]{2,}$/i
  const CHECK_DEBOUNCE_MS = 900

  const domain = ref('')
  const check = reactive({ open: false, pending: false, name: '' })
  const sampleVerdict = ref<HomeDashboardDomainAvailability | null>(null)
  const verdict = computed(() => {
    const answer = props.domainAvailability ?? sampleVerdict.value
    return !check.pending && answer?.name === check.name ? answer : null
  })
  const fieldWidth = ref(0)
  let checkTimer: ReturnType<typeof globalThis.setTimeout> | undefined

  const measureField = (event: Event) => {
    const form = (event.target as Element | null)?.closest?.('form')
    if (form) fieldWidth.value = Math.round(form.offsetWidth)
  }

  watch(domain, (value) => {
    globalThis.clearTimeout(checkTimer)
    const next = value.trim().toLowerCase()
    if (!DOMAIN_SHAPE.test(next)) {
      check.open = false
      check.pending = false
      return
    }
    check.open = true
    check.pending = true
    check.name = next
    checkTimer = globalThis.setTimeout(() => {
      check.pending = false
      if (props.domainAvailability === undefined)
        sampleVerdict.value = { name: next, registered: sampleRegisteredDomains.includes(next) }
      emit('check-domain', next)
    }, CHECK_DEBOUNCE_MS)
  })

  onScopeDispose(() => globalThis.clearTimeout(checkTimer))

  const onCheckOpen = (value: boolean) => {
    if (!value) check.open = false
  }
</script>

<template>
  <Popover
    :open="check.open"
    side="bottom"
    align="start"
    :side-offset="8"
    class="w-full"
    @update:open="onCheckOpen"
  >
    <Popover.Trigger class="w-full">
      <form
        class="w-full"
        @submit.prevent
      >
        <Input
          v-model="domain"
          :placeholder="copy.domainPlaceholder"
          size="medium"
          :aria-label="copy.domainAriaLabel"
          @input="measureField"
        />
      </form>
    </Popover.Trigger>

    <Popover.Content>
      <div
        class="overflow-hidden transition-[height] duration-moderate-01 ease-productive-entrance motion-reduce:transition-none"
        :style="fieldWidth ? { width: fieldWidth + 'px' } : {}"
      >
        <Transition
          mode="out-in"
          enter-active-class="animate-fade-in motion-reduce:animate-none"
          leave-active-class="animate-fade-out motion-reduce:animate-none"
        >
          <div
            v-if="!verdict"
            key="checking"
            class="flex items-center justify-center gap-(--spacing-xs) p-(--spacing-sm) text-center text-body-sm text-(--text-muted)"
          >
            <span class="flex size-4 shrink-0 text-(--text-muted)">
              <Spinner class="w-full" />
            </span>
            {{ copy.domainChecking(check.name) }}
          </div>

          <div
            v-else
            key="verdict"
            class="flex flex-col gap-(--spacing-sm) p-(--spacing-sm)"
          >
            <p class="text-body-sm text-(--text-default)">
              <template v-if="verdict.registered">
                {{ copy.domainTaken(check.name) }}
              </template>
              <template v-else>
                {{ copy.domainAvailable(check.name) }}
              </template>
            </p>
            <Button
              v-if="!verdict.registered"
              :label="copy.register"
              variant="secondary"
              size="medium"
              class="w-full"
              @click="(event) => emit('register-domain', event, check.name)"
            />
          </div>
        </Transition>
      </div>
    </Popover.Content>
  </Popover>
</template>
```

## `parts/home-first-access.vue`

```ts
<script setup lang="ts">
  import AgentSetupCard, {
    type AgentSetupCardAgentId,
    type AgentSetupCardConnection
  } from '@aziontech/ui/agent-setup-card'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Illustration from '@aziontech/ui/illustration'
  import SearchTrigger from '@aziontech/ui/search-trigger'
  import { useConsoleLayout } from '@aziontech/ui/use-console-layout'
  import { computed } from 'vue'

  import type { HomeDashboardDomainAvailability } from '../dashboard-home.vue'
  import { HOME_COPY, type HomeCopy } from '../home-copy'
  import HomeDomainCheck from './home-domain-check.vue'

  export interface HomeFirstAccessProps {
    /** Time-of-day greeting before the name. */
    greeting: string
    /** First name in the greeting. */
    name: string
    /** Answer to the last check-domain event. */
    domainAvailability?: HomeDashboardDomainAvailability
    /** What the app knows about the coding agent's first call. */
    agentConnection?: AgentSetupCardConnection
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<HomeCopy>
  }

  const props = withDefaults(defineProps<HomeFirstAccessProps>(), {
    domainAvailability: undefined,
    agentConnection: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    'create-project': [event: MouseEvent]
    'check-domain': [name: string]
    'register-domain': [event: MouseEvent, name: string]
    'copy-command': [event: MouseEvent, agent: AgentSetupCardAgentId]
    'copy-prompt': [event: MouseEvent, agent: AgentSetupCardAgentId]
  }>()

  const agentSetup = defineModel<boolean>('agentSetup', { required: true })

  const layout = useConsoleLayout({ optional: true })

  const copy = computed<HomeCopy>(() => ({ ...HOME_COPY, ...props.labels }))

  const openSearch = () => layout?.openSearch()
</script>

<template>
  <div class="layout-column layout-boundary relative flex min-h-full flex-1 flex-col">
    <div class="my-auto flex w-full flex-col gap-(--layout-section-gap) py-(--spacing-xl)">
      <div class="flex flex-col items-center gap-(--spacing-lg)">
        <div class="flex flex-col items-center gap-(--spacing-xs)">
          <p class="text-center text-body-md text-(--text-muted)">{{ greeting }}, {{ name }}</p>
          <h1 class="text-balance text-center text-title-md text-(--text-default)">
            {{ copy.firstAccessTitle }}
          </h1>
        </div>

        <div class="flex w-full max-w-(--container-2xl) flex-col items-stretch">
          <SearchTrigger
            class="w-full"
            :label="copy.searchLabel"
            @open="openSearch"
          />
        </div>
      </div>

      <div class="grid grid-cols-1 gap-(--spacing-lg) md:grid-cols-2">
        <Card :padded="false">
          <template #default>
            <div class="flex h-full flex-col p-(--spacing-sm)">
              <div
                class="flex aspect-4/3 shrink-0 items-center justify-center overflow-hidden rounded-(--shape-control) border border-(--border-muted) bg-(--bg-surface-raised)"
              >
                <Illustration name="modern-frontends" />
              </div>

              <div
                class="flex flex-1 flex-col gap-(--spacing-md) px-(--spacing-sm) pb-(--spacing-sm) pt-(--spacing-md)"
              >
                <div class="flex flex-1 flex-col gap-(--spacing-xs)">
                  <h3 class="text-label-md text-(--text-default)">{{ copy.shipTitle }}</h3>
                  <p class="text-pretty text-body-sm text-(--text-muted)">
                    {{ copy.shipDescription }}
                  </p>
                </div>
                <div class="flex items-center gap-(--spacing-xs)">
                  <Button
                    :label="copy.createProject"
                    variant="outline"
                    size="medium"
                    @click="(event) => emit('create-project', event)"
                  />
                </div>
              </div>
            </div>
          </template>
        </Card>
        <Card :padded="false">
          <template #default>
            <div class="flex h-full flex-col p-(--spacing-sm)">
              <div
                class="flex aspect-4/3 shrink-0 items-center justify-center overflow-hidden rounded-(--shape-control) border border-(--border-muted) bg-(--bg-surface-raised)"
              >
                <Illustration name="dns-protection" />
              </div>

              <div
                class="flex flex-1 flex-col gap-(--spacing-md) px-(--spacing-sm) pb-(--spacing-sm) pt-(--spacing-md)"
              >
                <div class="flex flex-1 flex-col gap-(--spacing-xs)">
                  <h3 class="text-label-md text-(--text-default)">{{ copy.domainTitle }}</h3>
                  <p class="text-pretty text-body-sm text-(--text-muted)">
                    {{ copy.domainDescription }}
                  </p>
                </div>
                <div class="flex items-center gap-(--spacing-xs)">
                  <HomeDomainCheck
                    :domain-availability="domainAvailability"
                    :labels="labels"
                    @check-domain="(value) => emit('check-domain', value)"
                    @register-domain="(event, value) => emit('register-domain', event, value)"
                  />
                </div>
              </div>
            </div>
          </template>
        </Card>
      </div>

      <AgentSetupCard
        v-model:open="agentSetup"
        :connection="agentConnection"
        @copy-command="(event, agent) => emit('copy-command', event, agent)"
        @copy-prompt="(event, agent) => emit('copy-prompt', event, agent)"
      />
    </div>
  </div>
</template>
```

## `parts/home-panels.vue`

```ts
<script setup lang="ts">
  import EmptyState from '@aziontech/ui/empty-state'
  import Item from '@aziontech/ui/item'
  import Link from '@aziontech/ui/link'
  import Skeleton from '@aziontech/ui/skeleton'
  import { computed } from 'vue'

  import type { HomeDashboardResource } from '../dashboard-home.vue'
  import { HOME_COPY, type HomeCopy } from '../home-copy'

  /** One resource panel of the grid. */
  export interface HomePanel {
    /** Stable key. */
    key: string
    /** The panel heading. */
    label: string
    /** The page the heading links to; empty shows plain text. */
    path: string
    /** The panel lists recently opened resources. */
    recent: boolean
    /** The rows carry the project preset icon. */
    marked: boolean
    /** The rows. */
    resources: HomeDashboardResource[]
  }

  export interface HomePanelsProps {
    /** The panels, in the order they render. */
    panels: HomePanel[]
    /** The rows are loading. */
    loading: boolean
    /** Why the rows could not load; empty shows the rows. */
    error: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<HomeCopy>
  }

  const props = withDefaults(defineProps<HomePanelsProps>(), {
    labels: () => ({})
  })

  const copy = computed<HomeCopy>(() => ({ ...HOME_COPY, ...props.labels }))

  const columns = computed(() =>
    props.panels.reduce((total, panel) => total + (panel.recent ? 2 : 1), 0)
  )

  const CARD_GRID_CLASS =
    'mt-(--spacing-lg) grid w-full min-w-0 grid-cols-1 gap-(--layout-group-gap) ' +
    'sm:grid-cols-2 lg:grid-cols-3 xl:min-h-0 xl:flex-1 xl:grid-cols-5 xl:gap-(--layout-section-gap) ' +
    'xl:data-[columns=2]:grid-cols-2 xl:data-[columns=3]:grid-cols-3 xl:data-[columns=4]:grid-cols-4 ' +
    '[--content-enter-delay:var(--transition-duration-fast-01)]'
</script>

<template>
  <section
    :class="CARD_GRID_CLASS"
    :data-columns="columns"
    :aria-label="copy.resources"
  >
    <div
      v-for="panel in panels"
      :key="panel.key"
      class="flex min-w-0 flex-col gap-(--spacing-xs) xl:min-h-0"
      :class="panel.recent ? 'sm:col-span-2 lg:col-span-3 xl:col-span-2' : ''"
    >
      <div class="flex min-h-(--size-6) items-center justify-between gap-(--spacing-xs)">
        <h2 class="text-label-sm text-(--text-default)">{{ panel.label }}</h2>
        <Link
          v-if="panel.path"
          :href="panel.path"
          :label="copy.viewAll"
          :aria-label="copy.viewAllAriaLabel(panel.label)"
          size="small"
          icon="az az-chevron-right"
        />
      </div>

      <div class="min-w-0 xl:min-h-0 xl:flex-1 xl:overflow-y-auto xl:overscroll-contain">
        <Transition
          mode="out-in"
          enter-active-class="animate-content-enter motion-reduce:animate-none"
        >
          <div
            v-if="error && !panel.recent"
            data-slot="unavailable-band"
            aria-hidden="true"
            class="h-12 w-full rounded-(--shape-control) bg-(--bg-placeholder)"
          />
          <div
            v-else-if="loading && !panel.recent"
            key="panel-loading"
            class="flex flex-col gap-(--spacing-xs)"
          >
            <Skeleton
              v-for="line in 3"
              :key="line"
              height="2rem"
            />
          </div>
          <Item.List
            v-else-if="panel.resources.length"
            key="panel-rows"
          >
            <Item
              v-for="resource in panel.resources"
              :key="resource.href"
              :href="resource.href"
              size="small"
            >
              <Item.Content>
                <Item.Title class="w-full">
                  <template v-if="panel.recent">
                    <span
                      class="flex shrink-0 items-center justify-center"
                      aria-hidden="true"
                    >
                      <i class="az az-history text-body-xs leading-none text-(--text-muted)" />
                    </span>
                    <span class="min-w-(--size-24) shrink-0 text-body-sm text-(--text-muted)"
                      >{{ resource.typeLabel }} /</span
                    >
                  </template>

                  <span
                    v-else-if="panel.marked"
                    class="flex shrink-0 items-center justify-center"
                    aria-hidden="true"
                  >
                    <i
                      v-if="resource.presetIcon"
                      :class="resource.presetIcon"
                      class="text-body-lg leading-none"
                      :title="resource.presetLabel"
                    />
                  </span>
                  <span
                    class="min-w-0 truncate text-label-md text-(--text-default)"
                    dir="auto"
                  >
                    {{ resource.name }}
                  </span>
                </Item.Title>
              </Item.Content>

              <Item.Actions>
                <i
                  class="az az-chevron-right shrink-0 text-body-xs text-(--text-muted) rtl:-scale-x-100"
                  aria-hidden="true"
                />
              </Item.Actions>
            </Item>
          </Item.List>

          <EmptyState
            v-else
            size="small"
            :title="panel.recent ? copy.recentsEmptyTitle : copy.panelEmptyTitle(panel.label)"
            :description="
              panel.recent ? copy.recentsEmptyDescription : copy.panelEmptyDescription(panel.label)
            "
          />
        </Transition>
      </div>
    </div>
  </section>
</template>
```

## `parts/home-usage-band.vue`

```ts
<script setup lang="ts">
  import Hint from '@aziontech/ui/hint'
  import StatTile from '@aziontech/ui/stat-tile'
  import StatTileGroup from '@aziontech/ui/stat-tile-group'
  import { computed } from 'vue'

  import { HOME_COPY, type HomeCopy } from '../home-copy'
  import type { HomeMetricDefinition } from '../home-metrics'

  /** One usage tile, its definition and its measured figure. */
  export interface HomeUsageTile extends HomeMetricDefinition {
    /** The figure; null reads as a dash. */
    value: number | null
    /** Change against the previous window; null hides the delta. */
    delta: number | null
  }

  export interface HomeUsageBandProps {
    /** The usage tiles, in the order they render. */
    tiles: HomeUsageTile[]
    /** What every delta compares against. */
    comparison: string
    /** The figures are loading. */
    loading: boolean
    /** Why the figures could not load; empty shows the tiles. */
    error: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<HomeCopy>
  }

  const props = withDefaults(defineProps<HomeUsageBandProps>(), {
    labels: () => ({})
  })

  const copy = computed<HomeCopy>(() => ({ ...HOME_COPY, ...props.labels }))
</script>

<template>
  <aside
    class="flex w-full shrink-0 flex-col"
    :aria-label="copy.usage"
  >
    <div class="min-w-0">
      <div
        v-if="error"
        data-slot="unavailable-band"
        aria-hidden="true"
        class="h-12 w-full rounded-(--shape-control) bg-(--bg-placeholder)"
      />
      <StatTileGroup v-else>
        <StatTile
          v-for="metric in tiles"
          :key="metric.label"
          :label="metric.label"
          :value="metric.value"
          :unit="metric.unit"
          :delta="metric.delta"
          :delta-label="comparison"
          :loading="loading"
          :error="error"
        >
          <template #aside>
            <Hint :content="metric.hint" />
          </template>
        </StatTile>
      </StatTileGroup>
    </div>
  </aside>
</template>
```
