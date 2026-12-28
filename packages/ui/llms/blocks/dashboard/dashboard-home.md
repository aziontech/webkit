# DashboardHome (`dashboard/dashboard-home`)

> The Home page body: usage tiles and the latest workloads, applications, domains and recents, or a first-access screen while the account owns nothing. Use it as the first page after sign-in. For traffic charts use `dashboard/dashboard-configurable`, alone or in its slot.

- Surface: app
- Source: `blocks/dashboard/dashboard-home/dashboard-home.vue` in `@aziontech/ui`
- MCP: `get_block("dashboard/dashboard-home")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [DataTable](../../components/data-table.md), `DropdownMenuGroup`, `DropdownMenuItem`, [Hint](../../components/hint.md), [IconButton](../../components/icon-button.md), [Illustration](../../components/illustration.md), [Input](../../components/input.md), [Item](../../components/item.md), [Link](../../components/link.md), [ListState](../../components/list-state.md), [Popover](../../components/popover.md), [SearchTrigger](../../components/search-trigger.md), [Skeleton](../../components/skeleton.md), [Spinner](../../components/spinner.md), [StatTile](../../components/stat-tile.md), [StatTileGroup](../../components/stat-tile-group.md), `TableCellActions`, `TableCellLink`, `TableCellStatus`, `TableCellTime`, [Tag](../../components/tag.md), [Toast](../../components/toast.md), [Tooltip](../../components/tooltip.md), `use-announcer`, `use-console-layout`
- Skills: `azion-ui-layout`, `azion-ui-states`, `azion-ui-microcopy`

## Asked as

home; home page; home dashboard; console home; usage overview; página inicial; início do console; first access; home empty state; new account home; welcome screen; first run; brand-new account; getting started home; primeiro acesso; tela de boas-vindas; home vazia; classic overview; overview dashboard; account summary; recent activity; monthly usage; visão geral; account landing overview

The Console's Home page: the first screen a signed-in user lands on. Its job is to get them back to work fast. For an account that owns resources it shows a short usage band and the resources they touch most (workloads, applications, domains, recents), every row a link. For a brand-new account it becomes the first-access screen: a greeting, the command prompt and two doors to a first project and a first domain. It is not an analytics page; detail lives on each resource's own dashboard. The coding agent setup card lives in the console sidebar (`shell/shell-console`), never on Home.

This block is a page body: render it in the default slot of `ConsoleLayout` (`shell/shell-console`), which owns the rail, the header, the search palette and the `main`. The populated Home fits the screen at `xl` (each resource panel scrolls its own rows), so its root carries `data-layout-fill` and scrolls itself (`overflow-y-auto`): below `xl` the root scrolls as one page, its content centred while it fits (`justify-center-safe`). The first-access screen (Empty) is a centred page with nothing pinned; it does not fill, and the layout's `main` scrolls it (`h-dvh` on the populated root only sizes a standalone preview).

## When to use

- Use dashboard-home for the account's landing overview.
- The landing page after sign-in in the Console.
- The reader needs to resume work (open a recent resource) more than to analyse data.
- The same page must serve both a populated and a brand-new account.

## When not to use

- Analysing traffic or usage: use `dashboard/dashboard-analytics` (Traffic by default, Usage for consumption).
- The empty first page of one resource list: use `state/state-first-use`.
- Only the shell, with another page inside: use `shell/shell-console`.
- A placeholder while Home loads: use the Overview and Onboarding wires of `state/state-page-skeleton`. They draw the first paint, before the app knows which Home to render; once this block is on screen, its own `loading` state (section E) holds the tiles and panels while their data arrives. One owner per moment: the wire before the route resolves, this block after.

## Building blocks

- A. Usage band — `StatTileGroup`, `StatTile`, `Hint` (required)
- B. Resource rows — `Item`, `Link`, `ListState` (required)
- C. Failure — `Alert` (required)
- D. Classic summary — `StatTile`, `Card`, `IconButton`, `Tooltip` (optional)
- E. Loading — `Skeleton` (required)
- F. First access — `SearchTrigger`, `Card`, `Illustration`, `Button`, `Input`, `Popover`, `Spinner` (required)

What each part takes: [dashboard-home/api.md](dashboard-home/api.md#building-blocks).

## Data

The block takes its figures and rows through props and emits every action; it fetches nothing. `HomeDashboardProps` and the record types (`HomeDashboardMetrics`, `HomeDashboardResource`, `HomeDashboardDomainAvailability`) are exported from `dashboard-home.vue`. A data prop left out shows the empty state, never sample data; `sample.ts` holds sample records for the previews, and only the variants import it. The default tile labels and hints and the panel headings come from the copy catalog (`home-copy.ts`, replaced key by key through `labels`), the units from `home-metrics.ts`; pass `tiles` to change the tiles.

| Prop | Type | What it does |
| --- | --- | --- |
| `userName` | `string` | The first name in the greeting. Left out, the greeting stands alone. |
| `greeting` | `string` | The time-of-day greeting before it; defaults to `Good morning`. |
| `tiles` | `HomeDashboardTile[]` | The usage tiles, in order: `id`, `label`, `unit`, the `hint` sentence and `inverse` when a rise is bad. Four or five; left out, the four default tiles. |
| `metrics` | `HomeDashboardMetrics` | The value and delta of each usage tile, keyed by tile id; a tile left out reads as a dash. |
| `workloads` | `HomeDashboardResource[] \| null` | The Workloads panel rows, each with its `href`; `null` hides the panel. |
| `applications` | `HomeDashboardResource[] \| null` | The Applications panel rows; `null` hides the panel. |
| `domains` | `HomeDashboardResource[] \| null` | The Domains panel rows; `null` hides the panel. |
| `recents` | `HomeDashboardResource[] \| null` | The Recents panel rows, most recent first, each with its `typeLabel` and product `icon`; `null` hides the panel. |
| `domainAvailability` | `HomeDashboardDomainAvailability` | The answer to the last `check-domain`; the popover shows `Checking` until its `name` matches the field, and an `error` with Try again. |
| `checkingDomain` | `boolean` | The domain check is in flight; the popover shows `Checking` even when an older answer matches. The block never answers itself. |
| `labels` | `HomeDashboardLabels` | Copy that replaces the English defaults, key by key. |
| `loading` | `boolean` | Home's data is loading: the tiles and the panels hold a `Skeleton`. |
| `error` | `string` | Why the period could not load; one danger `Alert` under the heading shows it with Try again, and the regions show a quiet gray band |
| `comparison` | `string` | What every usage delta compares against, read beside it. |

With all four lists left out or `[]` (an account that owns nothing), the page becomes the first-access screen. Pass `loading` until the lists arrive, so it never flashes.

| Slot | What it holds |
| --- | --- |
| `default` | One page section under the resource panels, such as `dashboard/dashboard-configurable` with `headingLevel` 2. Filled, the populated Home stops fitting the screen at `xl`: the panels take their rows' height and the root scrolls as one page. The first-access screen does not render it. |

| Event | Payload | When |
| --- | --- | --- |
| `retry` | `(event)` | Try again in the page's error alert. |
| `create-project` | `(event)` | Create project on the first-access screen. |
| `check-domain` | `(event, name)` | A valid domain stayed in the field for 900 ms, Enter was pressed before that, or Try again after a failed check; answer with `domainAvailability`. |
| `register-domain` | `(event, name)` | Register under an available domain. |

Every row and panel heading is a link (`href`), so navigation needs no event. To go live, render the block from a page that owns the requests and pass what they return:

```vue
<script setup lang="ts">
  import { ref } from 'vue'

  import { isRegistered, useHome } from '@/api'
  import DashboardHome, { type HomeDashboardDomainAvailability } from './dashboard-home.vue'

  const { data, pending, error, refresh } = useHome()
  const availability = ref<HomeDashboardDomainAvailability>()
  const checking = ref(false)
  let latest = ''
  const checkDomain = async (_event: Event, name: string) => {
    latest = name
    checking.value = true
    let answer: HomeDashboardDomainAvailability
    try {
      answer = { name, registered: await isRegistered(name) }
    } catch {
      answer = { name, registered: false, error: `Could not check ${name}. Check your connection.` }
    }
    if (latest !== name) return
    availability.value = answer
    checking.value = false
  }
</script>

<template>
  <DashboardHome
    :user-name="data?.user.firstName"
    :metrics="data?.usage"
    :workloads="data?.workloads ?? []"
    :applications="data?.applications ?? []"
    :domains="data?.domains ?? null"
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

Keep the `latest` guard: a slow answer for an earlier domain must not replace the one on screen. Answer a failed check too, with `error`, or the popover stays on `Checking`.

The page never imports `sample.ts`, so you may delete it once your data is in place.

### When a value is missing

| Block field | What to pass | What the page shows |
| --- | --- | --- |
| `metrics[tile].value`, `.delta` | leave the tile out of `metrics` | a dash with its `Hint`, never a zero |
| `HomeDashboardResource.icon` | leave it out | the panel's product icon |
| `domains` | `null` | the panel is hidden and the grid closes up; `[]` would claim No domains yet |

`recents` is the app's own record of what the person opened, so it stays on screen while the usage band and the remote panels show the unavailable band under the one Try again alert. With `domains` passed as `null`, an account whose workloads, applications and recents are all empty opens the first-access screen.

## Do

- Greet by first name in a muted heading; it is the only personal line on the page.
- Make every resource row a single link (`Item` with `href`) and keep row actions on the resource's page.
- Show the first-access screen, not a grid of empty panels, when the account owns nothing.
- Open the layout's palette from the first-access prompt with `useConsoleLayout({ optional: true })` and `layout?.openSearch()` (the body also renders alone, in its preview and test, where the call returns `null`); never wrap `useConsoleLayout()` in `try` / `catch`, and never mount a second `Command`.
- Mark the populated page root with `data-layout-fill` and let it scroll, so the panels scroll their rows at `xl` and the page scrolls as one below it.

## Don't

- Don't add charts to Home; link to the dashboard that has them.
- Don't put more than five usage tiles in the band; four is the default.
- Don't hand-build the band's card, grid or dividers around the tiles; `StatTileGroup` draws them.
- Don't pass figures as strings or flags as `'true'` / `'false'`: a tile's `value` and `delta` are numbers, and the string `'false'` is truthy.
- Don't show a second highlighted button next to `Agent`.
- Don't put the coding agent setup card on Home; it lives in the console sidebar (`shell/shell-console`).

## Copy

- **Translate or reword through `labels`:** every string lives in `home-copy.ts`; pass `labels` with any key (`{ dataTransferred: 'Dados transferidos' }`) to replace it. The `greeting` and `comparison` props, when set, win over their keys.
- **Greeting:** time of day and first name. `Good morning, Alex`.
- **Tile labels:** the metric in sentence case. `Data transferred`, `Requests per second`.
- **Tile tooltips:** one sentence with a period. `Total bytes delivered across all your resources.`
- **Empty panel:** `No <things> yet` with one sentence (`Domains you create show up here.`); Recents: `Nothing opened yet`.
- **Failure:** `Could not load <thing>. Check your connection and retry.` with Try again.
- **Prompt label:** `Search resources, pages and commands`.
- **Summary:** section headings `Metrics`, `Resources`, `Recent activity`; card titles `Monthly usage`, `Marketplace trends`; footer links `View all <thing>` in sentence case (`View all DNS zones`).

## Accessibility

- The usage band is labelled `Usage` and the panels `Resources`; the layout owns the header, the rail and the one `main`.
- Every icon-only control has an `aria-label` and a `Tooltip`.
- The domain check is read by the page announcer (`useAnnouncer`): `Checking <domain>...`, then the answer. Escape closes the popover; Enter or a click in the field opens it again on the same answer.
- Every resource row is one link in the tab order; its focus ring is the row's.
- On a new account the prompt opens the layout's command palette, which also opens with ⌘K / Ctrl K.
- Entrance animations honour `prefers-reduced-motion`.

## States

- Default: populated Home for an account that owns resources (`metrics`, `workloads`, `applications`, `domains`, `recents`): usage band, resource panels.
- Error: `error` is set; one danger `Alert` under the heading names what did not load, carries the message and offers Try again; tiles show a dash over a quiet band and every other region keeps its header over a quiet gray band, while Recents keeps its rows
- Empty: `workloads`, `applications`, `domains` and `recents` are all `[]`; a brand-new account gets the first-access screen with the greeting, the command prompt that opens the palette, the two doors (create a project, add a domain with an availability check).
- Summary: the classic overview; metric tiles with the window caption, the resources and recent activity tables, and the aside with monthly usage and a featured marketplace template.
- Loading: `loading` with `recents`; the usage tiles and the other panels hold a skeleton of their content at their loaded size, and Recents keeps its rows.

## Related

- `shell/shell-console`: the shell Home renders inside.
- The `home` demo flow (`npx @aziontech/ui add flow/home`): this page wired to a shell, routes and a store.
- `state/state-page-skeleton`: the Overview and Onboarding wires that hold Home while it loads.
- `state/state-first-use`: the state-first-use state of one resource list.
- `dashboard/dashboard-analytics`: where usage detail lives.
- `dashboard/dashboard-configurable`: the traffic dashboard Home can hold in its default slot.
- `account/account-onboarding-form`: a new account lands here straight from it. The coding agent setup card lives in the console sidebar of `shell/shell-console`.

## Variants

- `Default` — primary (the files below)
- `Loading` — Use on the first load: pass `loading`. The tiles and panels hold a Skeleton while the local Recents stay.
- `Empty` — Use for a brand-new account: pass every list as `[]`, and the page becomes the first-access screen.
- `Error` — Use when Home could not load: pass the message in `error`, and answer `retry`. Recents keep their rows.
- `Summary` — Use for the classic overview: metric tiles, a resources table, recent activity, monthly usage and templates.

Each variant is the same screen in another state: `get_block("dashboard/dashboard-home", { variant })`, or the file under `blocks/dashboard/dashboard-home/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add dashboard/dashboard-home`, or read every file on [dashboard-home/code.md](dashboard-home/code.md).

- `blocks/dashboard/dashboard-home/dashboard-home.vue` (`Default`)
- `blocks/dashboard/dashboard-home/sample.ts`
- `blocks/dashboard/dashboard-home/home-copy.ts`
- `blocks/dashboard/dashboard-home/home-metrics.ts`
- `blocks/dashboard/dashboard-home/parts/home-domain-check.vue`
- `blocks/dashboard/dashboard-home/parts/home-first-access.vue`
- `blocks/dashboard/dashboard-home/parts/home-panels.vue`
- `blocks/dashboard/dashboard-home/parts/home-usage-band.vue`
- `blocks/dashboard/dashboard-home/summary-types.ts`
