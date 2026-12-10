# DashboardConfigurable (`dashboard/dashboard-configurable`)

> A configurable dashboard: the reader arranges the cards. The page binds its layout, an array of id, span and height in order, to a DashboardGrid with v-model:layout; an Edit layout Button turns on the board's editing, which shows the ChartCard drag handle and resize corner on every card. A card snaps to whole columns between 3 and 12 and to a height between 280 and 720 pixels; the board is twelve columns wide from a 48rem container and one column below it. Each card keeps its title with a Hint and nothing else in its header, and shows a Tag with its span while editing. Drop a card on another or press the arrow keys on its handle to move it; the board puts focus back on the moved handle and announces every move and resize in a polite live region. Reset layout appears once the layout differs from the default. Keep the layout wherever the product stores preferences. Built from `PageHeader`, `Button`, `DashboardGrid`, `ChartCard` (with its drag handle and resize corner), `Hint`, `Tag`, `DonutChart`, `BarList` and `Chart`. A page body: render it in the default slot of ConsoleLayout, which owns the rail, the header and the main.

- Surface: app
- Source: `blocks/dashboard/dashboard-configurable/dashboard-configurable.vue` in `@aziontech/ui`
- MCP: `get_block("dashboard/dashboard-configurable")`
- Components: [Alert](../../components/alert.md), [BarList](../../components/bar-list.md), [Button](../../components/button.md), [Chart](../../components/chart.md), [ChartCard](../../components/chart-card.md), [DashboardGrid](../../components/dashboard-grid.md), [DonutChart](../../components/donut-chart.md), [EmptyState](../../components/empty-state.md), [Hint](../../components/hint.md), [IconButton](../../components/icon-button.md), [PageHeader](../../components/page-header.md), [Tag](../../components/tag.md), `use-locale`
- Skills: `azion-ui-data-viz`, `azion-ui-layout`, `azion-ui-states`

## Asked as

configurable dashboard; custom dashboard; drag and drop dashboard; resizable cards; edit layout; dashboard-grid; dashboard grid; dashboard builder; painel configurável; painel personalizado; reorganizar cards; rearrange cards; resize dashboard cards

A dashboard the reader arranges: they move cards, change how many columns a card spans and how tall it
is, and keep that layout. It serves readers who come back to the same page every day and care about
different cards than the default puts first. The page owns the layout (an array of id, span and
height, in order) and binds it to `DashboardGrid`, which moves, resizes, clamps and announces; the
`ChartCard` inside each `DashboardGrid.Item` provides the drag handle and the resize corner.

This block is a page body: render it in the default slot of `ConsoleLayout` (`shell/shell-console`), which owns the rail, the header and the `main`.

## When to use

- Use dashboard-configurable only when each reader rearranges and resizes the cards.
- The same dashboard serves readers with different priorities, and each comes back often.
- The cards are independent: none depends on its position to make sense.
- The product has somewhere to store per-user preferences.

## When not to use

- A dashboard read once to answer one question, or one whose order tells a story: use a static
  dashboard such as `dashboard/dashboard-analytics` or
  `dashboard/dashboard-executive-summary`.
- The reader needs to add or remove widgets from a palette; this block only rearranges and resizes the
  cards it has.
- A single chart with editable settings: use `ChartCard` alone.

## Building blocks

### A. Page heading — `PageHeader` (required)

Title `Traffic overview` and one sentence on what the page shows, over the rest of the page in the standard
`layout-column`.

### B. Edit layout, Done and Reset layout — `Button` (required)

`Edit layout` (outlined) turns editing on and becomes `Done` (primary) with `aria-pressed` reflecting
the mode. `Reset layout` (transparent) appears only once the layout differs from the default. While
editing, one line of help sits beside the buttons: how to drag, resize and use the keyboard.

### C. Grid — `DashboardGrid` (required)

`v-model:layout` binds the page's layout; `editing` follows the mode button. The bounds are set once
on the board: whole columns between 3 and 12, a height between 280 and 720 pixels. One `DashboardGrid.Item`
per layout entry, keyed and labelled by the card title, so the board announces `Requests over time
moved to position 2 of 6.` and `… resized to 6 of 12 columns.` and puts focus back on the moved
handle. The board is twelve columns from a 48rem container and one column below it.

### D. Cards — `ChartCard` (required)

Inside a `DashboardGrid.Item` the card takes its span, height and bounds from the board and shows its handles
only while the board is editing, so it carries no size props or drag events of its own. The header
holds `ChartCard.DragHandle` and the card `ChartCard.ResizeHandle`, each with an `aria-label` naming
the card (`Move Requests over time`, `Resize Requests over time`). The header keeps only the title and
its hint; no menus or toggles compete with the handles.

### E. Card definitions — `Hint` (required)

One sentence beside each title that defines the metric.

### F. Span while editing — `Tag` (required in edit mode)

Shows the card's span (`6/12`) in the header controls while editing, so a resize has a visible result
without counting grid lines.

### G. Split cards — `DonutChart` (optional)

A share of a whole (for example requests by region). Renders its own loading and empty state inside
the card.

### H. Ranked cards — `BarList` (optional)

A ranked list sorted descending (top sources). Renders its own loading and empty state.

### I. Time series cards — `Chart` (optional)

Bars, area or line over time. All time series share one `active-index`, so hovering a moment moves the
crosshair on every card. A legend with totals appears only when a card has more than one series.

### J. Load failure — `Alert` (required)

When `error` is set, one danger `Alert` under the page heading says `Couldn't load <page>.` followed by the message, with Retry, which emits `retry`. Every region keeps its header and shows a quiet gray band in place of its content, with no words: the one page alert carries the message (OD-1129-10), and each tile shows a dash over a neutral `Couldn't load` band, so one failed request reads as one problem instead of a wall of red banners.

### K. Move up and Move down — `IconButton` (required in edit mode on one column)

Below `@3xl` of the grid the board is one column, so the span tags and the resize handle hide, and
each card offers ghost Move up and Move down buttons in place of the drag handle: native drag and
drop does not work with touch. Each move is announced in the live region.

### L. Empty dashboard — `EmptyState` (required)

When no series has data yet, one bordered page-level `EmptyState` replaces the grid: `No requests yet`, what fills the board, and `Create application` as the next step. Tiles that are truly zero print `0`; a dash stays only where nothing was reported.

## Data

The block takes its series through props and emits every change; it fetches nothing. `ConfigurableDashboardProps` and `ConfigurableDashboardSeries` are exported from `dashboard-configurable.vue`, and `sample.ts` holds the sample period the block renders when a data prop is left out (and never while `loading` or `error` is set). The layout is a model, so the page can save it per user.

| Prop              | Type                          | What it does                                                                                                                            |
| ----------------- | ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `periods`         | `string[]`                    | The interval names of the time charts, oldest first.                                                                                    |
| `series`          | `ConfigurableDashboardSeries` | The series of each chart card, by card (`requests`, `regions`, `transfer`, `errors`, `latency`). A card left out shows its empty state. |
| `sources`         | `BarListItem[]`               | The services ranked in Top sources. `[]` shows its empty state.                                                                         |
| `loading`         | `boolean`                     | The period is loading; every card shows its skeleton.                                                                                   |
| `error`           | `string`                      | Why the period could not load; one danger `Alert` under the heading shows it with Retry, and the regions show a quiet gray band         |
| `v-model:layout`  | `DashboardGridLayoutItem[]`   | The order, span and height of the cards; defaults to the built-in layout, which Reset layout restores.                                  |
| `labels`          | `ConfigurableDashboardLabels` | Copy that replaces the English defaults, key by key.                                                                                    |
| `v-model:editing` | `boolean`                     | Edit mode (handles, resize corners, span tags and the help line); default `false`.                                                      |

| Event            | Payload   | When                                                               |
| ---------------- | --------- | ------------------------------------------------------------------ |
| `retry`          | `(event)` | Retry in the page's error alert.                                   |
| `update:layout`  | `(value)` | A card was moved or resized, or Reset layout restored the default. |
| `update:editing` | `(value)` | Edit layout or Done.                                               |

To go live, render the block from a page that owns the request and the saved layout:

```vue
<script setup lang="ts">
  import DashboardConfigurable from './dashboard-configurable.vue'

  const { data, pending, error, refresh } = useTrafficOverview()
  const layout = useSavedLayout('traffic-overview')
</script>

<template>
  <DashboardConfigurable
    v-model:layout="layout"
    :periods="data?.periods ?? []"
    :series="data?.series ?? {}"
    :sources="data?.sources ?? []"
    :loading="pending"
    :error="error ? 'Check your connection and retry.' : ''"
    @retry="refresh"
  />
</template>
```

Then delete `sample.ts` and its import.

## Do

- Keep the layout as data (id, span, height, order) owned by the page, bind it to `DashboardGrid`, and persist
  it wherever the product stores preferences.
- Give every `DashboardGrid.Item` the card title as its `label`; it is what moves and resizes announce.
- Announce a reset yourself in a polite live region (`Layout reset to the default.`); the board
  announces only what it did.
- Keep every card at its place and size in loading and partly empty states, so the reader can arrange it
  before data arrives.

## Don't

- Don't show handles outside edit mode; a dashboard that can be dragged by accident is worse than a static one.
- Don't let a card shrink below a span where its content stops reading (3 columns here).
- Don't put card menus, toggles or exports in the header; they conflict with the drag handle.
- Don't hide Reset layout behind a menu once the layout is customized.

## Copy

- **Translate or reword through `labels`:** every string lives in `configurable-copy.ts`; pass `labels` with any key (`{ editLayout: 'Editar layout' }`) to replace it.
- **Title:** `Traffic overview`. **Description:** `Requests, regions, errors and response time for the period, in the layout you set.`
- **Mode button:** `Edit layout`, then `Done`. Never `Save`; changes apply as they happen.
- **Reset:** `Reset layout`.
- **Help line:** two short sentences on how, no layout positions. `Drag a card by its handle to move it, or by its corner to resize it. Focus a handle to use the arrow keys.`
- **Handle labels:** verb plus card title. `Move Requests over time`, `Resize Requests over time`.
- **Announcements:** full sentences with a period. `Layout reset to the default.`
- **Empty state:** `No requests yet` / `Metrics appear here once a service serves requests.` for one card; the page-level one says what fills the page and offers Create application.

## Accessibility

- The drag handle moves a card with the arrow keys; the resize corner changes span with Left and Right and height with Up and Down (`DashboardGrid` handles both and mirrors them under right-to-left).
- Focus returns to the moved card's handle after a reorder.
- `DashboardGrid` announces every move and resize in its own polite live region; the page announces the reset in an `aria-live="polite"` `sr-only` region.
- The board is a list named `Traffic overview cards`, one item per card.
- `Edit layout` exposes its mode with `aria-pressed`.
- Charts carry an `aria-label` equal to the card title.

## States

- Default: the arranged dashboard, read-only (`v-model:layout`).
- Editing: `v-model:editing` is `true`; handles and resize corners on every card, span tags in the headers, help line visible.
- Loading: `loading` is set; every chart renders its own `Skeleton` inside its card; the layout holds its shape.
- Empty: nothing recorded yet (`series` is `{}`, `sources` is `[]`); one bordered page-level `EmptyState` (`No requests yet`, with Create application as the next step) replaces the grid and the layout controls, instead of the same empty state in every card. A card left empty while others have data keeps its place and size and shows its own empty state.
- Error: `error` is set; one danger `Alert` under the heading names what did not load, carries the message and offers Retry; tiles show a dash over a quiet band and every region keeps its header over a quiet gray band

## Related

- `dashboard/dashboard-analytics` — the static version of the same cards.
- `dashboard/dashboard-analytics` — a fixed dashboard when the order tells the story.
- `DashboardGrid` — the grid component: layout model, bounds, reorder, resize and announcements.
- `ChartCard` — the card inside each item, with the drag handle and resize corner.

## Variants

- `Default` — primary (the code below)
- `Editing` — Edit mode. Drag a card by its handle onto another to swap their order, or drag its corner to change the span and the height. Focus the handle and use the arrow keys to move a card, or focus the corner and use Left and Right for the span, Up and Down for the height.
- `Loading` — While the data loads, every chart renders its own Skeleton inside its card, so the layout holds its shape.
- `Empty` — Nothing recorded yet. One bordered page-level EmptyState, No requests yet with Create application as the next step, replaces the grid and its layout controls instead of repeating the same empty card six times.
- `Error` — The request for the cards failed: one danger `Alert` under the page heading names what did not load and offers Retry; the tiles read as dashes over a quiet band and every card keeps its header over a quiet gray band with no words.

Each variant is the same screen in another state: `get_block("dashboard/dashboard-configurable", { variant })`, or the file under `blocks/dashboard/dashboard-configurable/variants/`.

## Code (`Default`)

```vue
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import type { BarListItem } from '@aziontech/ui/bar-list'
  import Button from '@aziontech/ui/button'
  import type { ChartSeries } from '@aziontech/ui/chart'
  import DashboardGrid, { type DashboardGridLayoutItem } from '@aziontech/ui/dashboard-grid'
  import EmptyState from '@aziontech/ui/empty-state'
  import PageHeader from '@aziontech/ui/page-header'
  import { computed, ref } from 'vue'

  import { CONFIGURABLE_COPY, type ConfigurableCopy } from './configurable-copy'
  import DashboardCard from './parts/dashboard-card.vue'
  import LayoutControls from './parts/layout-controls.vue'
  import { useDashboardConfigurable } from './use-dashboard-configurable'

  /** A card on the grid. */
  export type ConfigurableDashboardCardId =
    'requests' | 'regions' | 'transfer' | 'errors' | 'sources' | 'latency'

  /** A card that draws series. */
  export type ConfigurableDashboardChartId = Exclude<ConfigurableDashboardCardId, 'sources'>

  /** The series of each chart card, by card; a card left out shows its empty state. */
  export type ConfigurableDashboardSeries = Partial<
    Record<ConfigurableDashboardChartId, ChartSeries[]>
  >

  /** Copy that replaces the English defaults, key by key. */
  export type ConfigurableDashboardLabels = Partial<ConfigurableCopy>

  export interface ConfigurableDashboardProps {
    /** The interval names of the time charts, oldest first. Left out, the sample renders. */
    periods?: string[]
    /** The series of each chart card. Left out, the sample renders. */
    series?: ConfigurableDashboardSeries
    /** The services ranked in Top sources. Left out, the sample renders. */
    sources?: BarListItem[]
    /** The period is loading: every card shows its skeleton. */
    loading?: boolean
    /** Why the period could not load, after the name of each card in its danger alert. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: ConfigurableDashboardLabels
  }

  const props = withDefaults(defineProps<ConfigurableDashboardProps>(), {
    periods: undefined,
    series: undefined,
    sources: undefined,
    loading: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    retry: [event: MouseEvent]
  }>()

  const layoutModel = defineModel<DashboardGridLayoutItem[]>('layout')
  const editing = defineModel<boolean>('editing', { default: false })

  const copy = computed<ConfigurableCopy>(() => ({ ...CONFIGURABLE_COPY, ...props.labels }))

  const {
    layout,
    periods,
    sources,
    nothing,
    customized,
    announcement,
    cardOf,
    seriesOf,
    formatterOf,
    reset,
    moveCard
  } = useDashboardConfigurable(
    () => props,
    layoutModel,
    () => copy.value
  )

  const activeIndex = ref<number | null>(null)
</script>

<template>
  <div class="layout-boundary">
    <div class="layout-column flex min-w-0 flex-col gap-(--layout-group-gap)">
      <PageHeader
        :title="copy.title"
        :description="copy.description"
      />
      <Alert
        v-if="error"
        severity="danger"
        :label="copy.loadError(error)"
        :action-label="copy.retry"
        data-testid="dashboard-configurable__error"
        @action="(event: MouseEvent) => emit('retry', event)"
      />
      <EmptyState
        v-if="nothing"
        bordered
        icon="az az-chart-bar"
        :title="copy.emptyTitle"
        :description="copy.emptyDescription"
        data-testid="dashboard-configurable__empty"
      >
        <template #actions>
          <Button
            :label="copy.createApplication"
            icon="az az-plus"
            size="medium"
            href="/applications/new"
          />
        </template>
      </EmptyState>

      <LayoutControls
        v-if="!nothing"
        v-model:editing="editing"
        :customized="customized"
        :labels="labels"
        @reset="reset"
      />

      <DashboardGrid
        v-if="!nothing"
        v-model:layout="layout"
        :editing="editing"
        :aria-label="copy.gridLabel"
        :min-span="3"
        :max-span="12"
        :min-height="280"
        :max-height="720"
      >
        <DashboardGrid.Item
          v-for="(card, index) in layout"
          :key="card.id"
          :item-id="card.id"
          :label="cardOf(card.id).title"
        >
          <DashboardCard
            v-model:active-index="activeIndex"
            :card="cardOf(card.id)"
            :span="card.span"
            :first="index === 0"
            :last="index === layout.length - 1"
            :editing="editing"
            :loading="loading"
            :error="error"
            :periods="periods"
            :labels="labels"
            :series="seriesOf(card.id)"
            :sources="sources"
            :format-value="formatterOf(card.id)"
            @move="(_event: MouseEvent, step: -1 | 1) => moveCard(card.id, step)"
          />
        </DashboardGrid.Item>
      </DashboardGrid>

      <p
        class="sr-only"
        aria-live="polite"
      >
        {{ announcement }}
      </p>
    </div>
  </div>
</template>
```

## `sample.ts`

```ts
import type { BarListItem } from '@aziontech/ui/bar-list'

import type { ConfigurableDashboardSeries } from './dashboard-configurable.vue'

export const sampleLabels: string[] = [
  '11:00',
  '13:00',
  '15:00',
  '17:00',
  '19:00',
  '21:00',
  '23:00',
  '01:00',
  '03:00',
  '05:00',
  '07:00',
  '09:00'
]

export const sampleSeries: ConfigurableDashboardSeries = {
  requests: [
    {
      id: 'requests',
      name: 'Requests',
      values: [
        2029738, 1799252, 1910217, 1633835, 1757364, 1722765, 2157932, 2151290, 2283541, 2397218,
        2545994, 2347243
      ]
    }
  ],
  regions: [
    {
      id: 'South America',
      name: 'South America',
      values: [9820000]
    },
    {
      id: 'North America',
      name: 'North America',
      values: [7410000]
    },
    {
      id: 'Europe',
      name: 'Europe',
      values: [4960000]
    },
    {
      id: 'Asia',
      name: 'Asia',
      values: [2230000]
    },
    {
      id: 'Oceania',
      name: 'Oceania',
      values: [610000]
    }
  ],
  transfer: [
    {
      id: 'out',
      name: 'Out',
      values: [
        7464097327, 8703777359, 8853256007, 10189608468, 10484778433, 10611102405, 9993797117,
        9768346098, 10386911277, 8642195236, 7365365394, 8004529693
      ]
    },
    {
      id: 'in',
      name: 'In',
      values: [
        1991543196, 1861411304, 1899395715, 1528384777, 1319208897, 1269798165, 1261414828,
        1391471001, 1417213338, 1614716457, 1979668469, 2070880025
      ]
    }
  ],
  errors: [
    {
      id: '4xx',
      name: '4xx',
      color: 'warning',
      values: [13707, 15864, 14544, 16239, 19681, 24625, 22235, 22216, 22808, 17486, 16275, 15501]
    },
    {
      id: '5xx',
      name: '5xx',
      color: 'danger',
      values: [8144, 8724, 9890, 8837, 7067, 7731, 5015, 3592, 4017, 3975, 5911, 7275]
    }
  ],
  latency: [
    {
      id: 'p95',
      name: 'p95',
      values: [166, 167, 151, 172, 200, 191, 205, 208, 205, 182, 165, 175]
    }
  ]
}

export const sampleSources: BarListItem[] = [
  {
    id: 'web-app-prod',
    name: 'web-app-prod',
    value: 11420000
  },
  {
    id: 'payments-api',
    name: 'payments-api',
    value: 6240000
  },
  {
    id: 'storefront-checkout',
    name: 'storefront-checkout',
    value: 4910000
  },
  {
    id: 'marketing-site',
    name: 'marketing-site',
    value: 2380000
  },
  {
    id: 'status-page',
    name: 'status-page',
    value: 860000
  }
]
```

## `configurable-copy.ts`

```ts
export const CONFIGURABLE_COPY = {
  title: 'Traffic overview',
  description: 'Requests, regions, errors and response time for the period, in the layout you set.',
  loadError: (error: string) => `Couldn't load the traffic overview. ${error}`,
  retry: 'Retry',
  gridLabel: 'Traffic overview cards',

  emptyTitle: 'No requests yet',
  emptyDescription:
    'Requests, regions, errors and response time appear here once a service serves its first request.',
  createApplication: 'Create application',

  editHelp:
    'Drag a card by its handle to move it, or by its corner to resize it. Focus a handle to use the arrow keys. On a narrow screen, use Move up and Move down.',
  resetLayout: 'Reset layout',
  editLayout: 'Edit layout',
  done: 'Done',
  layoutReset: 'Layout reset to the default.',
  cardMoved: (title: string, position: number, count: number) =>
    `${title} moved to position ${position} of ${count}.`,

  moveCard: (title: string) => `Move ${title}`,
  moveCardUp: (title: string) => `Move ${title} up`,
  moveCardDown: (title: string) => `Move ${title} down`,
  resizeCard: (title: string) => `Resize ${title}`,
  cardEmptyTitle: 'No requests yet',
  cardEmptyDescription: 'Metrics appear here once a service serves requests.',

  requestsTitle: 'Requests over time',
  requestsHint: 'Requests served by every service, per interval.',
  regionsTitle: 'Requests by region',
  regionsHint: 'Share of requests by the region that served them.',
  transferTitle: 'Data transferred',
  transferHint: 'Data delivered to clients and received from them, per interval.',
  errorsTitle: 'Errors by status',
  errorsHint: 'Requests that ended in a client or server error, per interval.',
  sourcesTitle: 'Top sources',
  sourcesHint: 'The services that received the most requests in the period.',
  latencyTitle: 'Response time',
  latencyHint: 'Time to the first byte at the 95th percentile, per interval.'
}

export type ConfigurableCopy = typeof CONFIGURABLE_COPY
```

## `use-dashboard-configurable.ts`

```ts
import type { BarListItem } from '@aziontech/ui/bar-list'
import type { ChartSeries } from '@aziontech/ui/chart'
import type { DashboardGridLayoutItem } from '@aziontech/ui/dashboard-grid'
import { useLocale } from '@aziontech/ui/use-locale'
import { computed, type ComputedRef, readonly, type Ref, ref, type WritableComputedRef } from 'vue'

import type { ConfigurableCopy } from './configurable-copy'
import type {
  ConfigurableDashboardCardId,
  ConfigurableDashboardChartId,
  ConfigurableDashboardProps
} from './dashboard-configurable.vue'
import { sampleLabels, sampleSeries, sampleSources } from './sample'

/** How a card draws its data. */
export type ConfigurableDashboardCardVariant = 'area' | 'donut' | 'line' | 'bar' | 'bar-list'

/** How a card formats its values. */
export type ConfigurableDashboardCardFormat = 'count' | 'bytes' | 'ms'

/** What a card shows, by card id. */
export interface ConfigurableDashboardCard {
  /** Card title. */
  title: string
  /** One sentence on what the card measures. */
  hint: string
  /** How the card draws its data. */
  kind: ConfigurableDashboardCardVariant
  /** How the card formats its values. */
  format: ConfigurableDashboardCardFormat
}

const cards: Record<
  ConfigurableDashboardCardId,
  Pick<ConfigurableDashboardCard, 'kind' | 'format'>
> = {
  requests: { kind: 'area', format: 'count' },
  regions: { kind: 'donut', format: 'count' },
  transfer: { kind: 'line', format: 'bytes' },
  errors: { kind: 'bar', format: 'count' },
  sources: { kind: 'bar-list', format: 'count' },
  latency: { kind: 'line', format: 'ms' }
}

const defaultSpans: Record<ConfigurableDashboardCardId, number> = {
  requests: 8,
  regions: 4,
  transfer: 6,
  errors: 6,
  sources: 4,
  latency: 8
}

const defaultLayout: DashboardGridLayoutItem[] = Object.entries(defaultSpans).map(([id, span]) => ({
  id,
  span
}))

type NumberFormat = ReturnType<typeof useLocale>['formatNumber']

const formattersFor = (
  formatNumber: NumberFormat
): Record<ConfigurableDashboardCardFormat, (value: number) => string> => {
  const fixed = (value: number, digits: number) =>
    formatNumber(value, { minimumFractionDigits: digits, maximumFractionDigits: digits })
  return {
    count: (value) => formatNumber(value, { notation: 'compact', maximumFractionDigits: 1 }),
    bytes: (value) => {
      const steps = ['B', 'KB', 'MB', 'GB', 'TB']
      let current = value
      let index = 0
      while (current >= 1000 && index < steps.length - 1) {
        current /= 1000
        index += 1
      }
      return `${fixed(current, current >= 100 || index === 0 ? 0 : 1)} ${steps[index]}`
    },
    ms: (value) => `${Math.round(value)} ms`
  }
}

export interface UseDashboardConfigurableReturn {
  /** The cards in order, with their span and height. */
  layout: WritableComputedRef<DashboardGridLayoutItem[]>
  /** The interval labels of the time charts. */
  periods: ComputedRef<string[]>
  /** The services ranked in Top sources. */
  sources: ComputedRef<BarListItem[]>
  /** Nothing was recorded in the period. */
  nothing: ComputedRef<boolean>
  /** The layout differs from the default. */
  customized: ComputedRef<boolean>
  /** The last move or reset, for the live region. */
  announcement: Readonly<Ref<string>>
  /** What a card shows. */
  cardOf: (id: string) => ConfigurableDashboardCard
  /** The series of a chart card. */
  seriesOf: (id: string) => ChartSeries[]
  /** The value formatter of a card. */
  formatterOf: (id: string) => (value: number) => string
  /** Puts the default layout back. */
  reset: () => void
  /** Moves a card one place up or down. */
  moveCard: (id: string, step: -1 | 1) => void
}

export function useDashboardConfigurable(
  source: () => ConfigurableDashboardProps,
  layoutModel: Ref<DashboardGridLayoutItem[] | undefined>,
  copy: () => ConfigurableCopy
): UseDashboardConfigurableReturn {
  const layout = computed<DashboardGridLayoutItem[]>({
    get: () => layoutModel.value ?? defaultLayout.map((card) => ({ ...card })),
    set: (next) => {
      layoutModel.value = next
    }
  })

  const blocked = computed(() => !!source().loading || !!source().error)
  const periods = computed(() => source().periods ?? (blocked.value ? [] : sampleLabels))
  const chartSeries = computed(() => source().series ?? (blocked.value ? {} : sampleSeries))
  const sources = computed(() => source().sources ?? (blocked.value ? [] : sampleSources))
  const nothing = computed(
    () =>
      !blocked.value &&
      sources.value.length === 0 &&
      Object.values(chartSeries.value).every((entry) => !entry?.length)
  )

  const cardOf = (id: string): ConfigurableDashboardCard => {
    const key = id as ConfigurableDashboardCardId
    return { ...cards[key], title: copy()[`${key}Title`], hint: copy()[`${key}Hint`] }
  }
  const seriesOf = (id: string) => chartSeries.value[id as ConfigurableDashboardChartId] ?? []

  const formatters = formattersFor(useLocale().formatNumber)
  const formatterOf = (id: string) => formatters[cardOf(id).format]

  const announcement = ref('')

  const customized = computed(() => JSON.stringify(layout.value) !== JSON.stringify(defaultLayout))

  const reset = () => {
    layout.value = defaultLayout.map((card) => ({ ...card }))
    announcement.value = copy().layoutReset
  }

  const moveCard = (id: string, step: -1 | 1) => {
    const from = layout.value.findIndex((card) => card.id === id)
    const to = from + step
    if (from < 0 || to < 0 || to >= layout.value.length) return
    const next = [...layout.value]
    ;[next[from], next[to]] = [next[to]!, next[from]!]
    layout.value = next
    announcement.value = copy().cardMoved(cardOf(id).title, to + 1, next.length)
  }

  return {
    layout,
    periods,
    sources,
    nothing,
    customized,
    announcement: readonly(announcement),
    cardOf,
    seriesOf,
    formatterOf,
    reset,
    moveCard
  }
}
```

## `parts/layout-controls.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import { computed } from 'vue'

  import { CONFIGURABLE_COPY, type ConfigurableCopy } from '../configurable-copy'

  export interface LayoutControlsProps {
    /** The layout differs from the default, so Reset layout shows. */
    customized?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ConfigurableCopy>
  }

  const props = withDefaults(defineProps<LayoutControlsProps>(), {
    customized: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    reset: [event: MouseEvent]
  }>()

  const editing = defineModel<boolean>('editing', { default: false })

  const copy = computed<ConfigurableCopy>(() => ({ ...CONFIGURABLE_COPY, ...props.labels }))
</script>

<template>
  <div class="flex min-w-0 flex-wrap items-center gap-(--spacing-xs)">
    <p
      v-if="editing"
      class="m-0 min-w-0 grow text-body-sm text-(--text-muted)"
    >
      {{ copy.editHelp }}
    </p>
    <div class="ms-auto flex shrink-0 items-center gap-(--spacing-xs)">
      <Button
        v-if="customized"
        :label="copy.resetLayout"
        variant="ghost"
        size="medium"
        icon="az az-replay"
        @click="(event: MouseEvent) => emit('reset', event)"
      />
      <Button
        :label="editing ? copy.done : copy.editLayout"
        :variant="editing ? 'primary' : 'outline'"
        size="medium"
        :icon="editing ? 'az az-check' : 'az az-layout-grid'"
        :aria-pressed="editing"
        @click="editing = !editing"
      />
    </div>
  </div>
</template>
```

## `parts/dashboard-card.vue`

```ts
<script setup lang="ts">
  import BarList, { type BarListItem } from '@aziontech/ui/bar-list'
  import Chart, { type ChartSeries } from '@aziontech/ui/chart'
  import ChartCard from '@aziontech/ui/chart-card'
  import DonutChart from '@aziontech/ui/donut-chart'
  import Hint from '@aziontech/ui/hint'
  import IconButton from '@aziontech/ui/icon-button'
  import Tag from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import { CONFIGURABLE_COPY, type ConfigurableCopy } from '../configurable-copy'
  import type { ConfigurableDashboardCard } from '../use-dashboard-configurable'

  export interface DashboardCardProps {
    /** What the card shows. */
    card: ConfigurableDashboardCard
    /** Columns the card spans, of 12. */
    span: number
    /** The card is first in the layout, so Move up is disabled. */
    first?: boolean
    /** The card is last in the layout, so Move down is disabled. */
    last?: boolean
    /** The layout is being edited. */
    editing?: boolean
    /** The period is loading. */
    loading?: boolean
    /** Why the period could not load; the card shows a quiet gray band. */
    error?: string
    /** The interval names of a time chart, oldest first. */
    periods?: string[]
    /** The series the chart draws. */
    series?: ChartSeries[]
    /** The services a bar list ranks. */
    sources?: BarListItem[]
    /** Formats a value of the card. */
    formatValue: (value: number) => string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ConfigurableCopy>
  }

  const props = withDefaults(defineProps<DashboardCardProps>(), {
    first: false,
    last: false,
    editing: false,
    loading: false,
    error: '',
    periods: () => [],
    series: () => [],
    sources: () => [],
    labels: () => ({})
  })

  const emit = defineEmits<{
    move: [event: MouseEvent, step: -1 | 1]
  }>()

  const activeIndex = defineModel<number | null>('activeIndex', { default: null })

  const copy = computed<ConfigurableCopy>(() => ({ ...CONFIGURABLE_COPY, ...props.labels }))
</script>

<template>
  <ChartCard>
    <ChartCard.Header>
      <span class="contents @max-3xl/dashboard-grid:hidden">
        <ChartCard.DragHandle :aria-label="copy.moveCard(card.title)" />
      </span>
      <span class="inline-flex min-w-0 items-center gap-(--spacing-2xs)">
        <ChartCard.Title>{{ card.title }}</ChartCard.Title>
        <Hint :content="card.hint" />
      </span>
      <ChartCard.Action v-if="editing">
        <span class="contents @max-3xl/dashboard-grid:hidden">
          <Tag
            :label="span + '/12'"
            severity="neutral"
            size="small"
            icon="az az-move-horizontal"
          />
        </span>
        <span class="flex items-center gap-(--spacing-2xs) @3xl/dashboard-grid:hidden">
          <IconButton
            icon="az az-arrow-up"
            variant="ghost"
            size="medium"
            :aria-label="copy.moveCardUp(card.title)"
            :disabled="first"
            @click="(event: MouseEvent) => emit('move', event, -1)"
          />
          <IconButton
            icon="az az-arrow-down"
            variant="ghost"
            size="medium"
            :aria-label="copy.moveCardDown(card.title)"
            :disabled="last"
            @click="(event: MouseEvent) => emit('move', event, 1)"
          />
        </span>
      </ChartCard.Action>
    </ChartCard.Header>
    <ChartCard.Content>
      <div
        v-if="error"
        data-slot="unavailable-band"
        aria-hidden="true"
        class="h-12 w-full rounded-(--shape-control) bg-(--bg-placeholder)"
      />
      <DonutChart
        v-else-if="card.kind === 'donut'"
        :series="series"
        :format-value="formatValue"
        :empty-title="copy.cardEmptyTitle"
        :empty-description="copy.cardEmptyDescription"
        :loading="loading"
        :aria-label="card.title"
      />
      <BarList
        v-else-if="card.kind === 'bar-list'"
        :items="sources"
        sort="descending"
        :format-value="formatValue"
        :empty-title="copy.cardEmptyTitle"
        :loading="loading"
        :aria-label="card.title"
      />
      <Chart
        v-else
        v-model:active-index="activeIndex"
        :series="series"
        :labels="periods"
        :format-value="formatValue"
        :empty-title="copy.cardEmptyTitle"
        :empty-description="copy.cardEmptyDescription"
        :loading="loading"
      >
        <Chart.Grid />
        <Chart.Axis type="y" />
        <Chart.Axis type="x" />
        <Chart.Bar
          v-if="card.kind === 'bar'"
          stacked
        />
        <Chart.Area v-else-if="card.kind === 'area'" />
        <Chart.Line v-else />
        <Chart.Crosshair />
        <Chart.Tooltip />
        <Chart.Legend
          v-if="series.length > 1"
          total
        />
      </Chart>
    </ChartCard.Content>
    <ChartCard.ResizeHandle :aria-label="copy.resizeCard(card.title)" />
  </ChartCard>
</template>
```
