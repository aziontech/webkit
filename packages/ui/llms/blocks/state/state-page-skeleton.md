# StatePageSkeleton (`state/state-page-skeleton`)

> The skeleton wires an app paints while a page is still arriving: the Home overview (Overview), the first-access Home (Onboarding), the whole shell while an expired session signs out (Session, with one body per family of page it covers: Session for a list, SessionDetail, SessionForm and SessionHome), and the version page (VersionDetail), sectioned cards whose rows end in a switch band. Each one is the real page’s grid drawn with Skeleton bands inside the same Card frames, so nothing shifts when the content lands. In the app the session wire is a fixed full-viewport layer sized to the measured header and rail; here it fills the canvas at the header’s 56px and the rail’s `--container-2xs`. Built from Skeleton, Card and Item; layout differences between rows switch on `data-*` attributes, never on a class ternary. Overview, Onboarding and VersionDetail are page bodies for the default slot of ConsoleLayout; the Session wires stand in for the whole app, layout included.

- Surface: app
- Source: `blocks/state/state-page-skeleton/state-page-skeleton.vue` in `@aziontech/ui`
- MCP: `get_block("state/state-page-skeleton")`
- Components: [Card](../../components/card.md), [Item](../../components/item.md), [Skeleton](../../components/skeleton.md)
- Skills: `azion-ui-states`

## Asked as

page skeleton; loading skeleton; skeleton screen; page loading state; wireframe loading; carregando; esqueleto de carregamento; tela de carregamento; whole page loading; shell skeleton

The skeleton wires an app paints while a page is still arriving. The user's job does not change while they wait: they need to see the shape of the page they asked for, so the wire draws the real page's grid with `Skeleton` bands inside the same `Card` frames, and nothing shifts when the content lands. The set covers the Home overview, the first-access Home, and the whole shell while an expired session signs out, drawn over the family of page it covers (list, detail, create form or Home).

Overview and Onboarding are page bodies for the default slot of `ConsoleLayout` (`shell/shell-console`); the Session wires stand in for the whole app, layout included.

## When to use

- Use state-page-skeleton for the first paint of a whole page or shell; inside a block use that block's Loading variant.
- The first paint of a page whose data is still loading, when the layout is known.
- Home, before its metrics and recent activity arrive (Overview), or before the first project (Onboarding).
- Over the whole app while an expired session signs out (the Session wires), so the user sees the page dissolve into its frame instead of a blank screen.

## When not to use

- A single control or panel loading inside a ready page: use `Skeleton` or `Spinner` inside that panel only.
- A form whose options are loading: use the Loading state of `state/state-form-validation`.
- A dashboard's own loading: use the Loading variant of that dashboard block (for example `dashboard/dashboard-analytics`).
- A long upload or build: use `state/state-project-intake` or `state/state-async-submit`, which report progress.
- After the sign-out completes: `auth/auth-sign-in` (SessionExpired).

## Building blocks

### A. Bands — `Skeleton` (required)

Every text line, number, chip and avatar is a band sized like the content it stands for: a heading band, label and value bands per metric, a delta chip, `variant="rectangle"` circles for avatar stacks. Vary the widths row to row so the wire reads as text, not a grid of bars.

### B. Frames — `Card` (required)

The same `Card` frames, with the same `:padded="false"` and inner padding as the real page, so the borders are already where the content will be. The metrics strip keeps its responsive dividers (one, two or four columns).

### C. Lists — `Item` (required)

Panels of rows use `Item.List` with `Item size="small"` and `Item.Content`, the same row height the real list renders, with a band per row.

## Data

The wire shows no records and fetches nothing: the page renders it while its own request is pending and swaps in the real page when the data lands. `PageSkeletonProps` is exported from `state-page-skeleton.vue`.

| Prop    | Type     | What it does                                                                                      |
| ------- | -------- | ------------------------------------------------------------------------------------------------- |
| `label` | `string` | What is loading, the screen-reader text of the status region; `Loading the overview.` by default. |

The wire emits no events. To go live, render it in place of the page while the page's request is pending:

```vue
<script setup lang="ts">
  import StatePageSkeleton from './state-page-skeleton.vue'

  const { data, pending } = useOverview()
</script>

<template>
  <StatePageSkeleton
    v-if="pending && !data"
    label="Loading the overview."
  />
  <HomeOverview
    v-else
    :overview="data"
  />
</template>
```

## Do

- Draw the exact grid of the page that is coming: same columns, gaps and breakpoints.
- Use the real layout utilities (`layout-column`, `layout-boundary`, `--layout-section-gap`), not fixed sizes.
- Hide the bands from assistive technology and announce the wait once: `role="status"`, `aria-live="polite"`, `aria-busy="true"`, with a short screen-reader text on every wire.
- Size the session wire to the measured header and rail in the app, so the frame does not move when it appears.
- Fade the session wire in with `motion-reduce:animate-none`.

## Don't

- Don't show a wire for less than a perceptible moment; if the data arrives within about 300 ms, paint the page directly.
- Don't use a generic spinner for a page whose layout is known.
- Don't animate each band independently; a shimmer comes from `Skeleton`.
- Don't mix real content and bands in one card; the card swaps in whole.
- Don't let the wire collapse to a few lines on wide screens; it holds the page's full footprint.

## Copy

- **Translate or reword through `labels`:** every string lives in `page-skeleton-copy.ts`; pass `labels` with any key (`{ loadingOverview: 'Carregando a visão geral.' }`) to replace it.
- **Bands:** no visible text. The wire has nothing to read.
- **Screen-reader status (session):** states what is happening, as a sentence: `Session expired. Signing you out.`
- **Screen-reader status (page):** names what is loading: `Loading the overview.` on the Overview wire, `Loading Home.` on the Onboarding wire.

## Accessibility

- The bands are decorative (`aria-hidden="true"` on the wire's body).
- The region that stands in for the page is `role="status"` with `aria-live="polite"` and `aria-busy="true"`; clear `aria-busy` when the content lands.
- The wire takes no focus and traps none; the real page receives focus as it would on a normal load.
- Respect `prefers-reduced-motion` on the entrance and on the shimmer.

## States

- Overview: the primary, its `label` naming what loads; the Home overview wire: heading, the four-metric strip, the side card, and the five-column row of list panels.
- Onboarding: the first-access Home wire: headline and prompt bands over three door cards, each with its illustration stage, three text lines and an action.
- Session: the whole shell as a wire over a list page: header bar, navigation rail with grouped items, the list controls row and a table card with header, eight rows and pagination.
- SessionDetail: the same over a detail page: tab bands under the header, a heading and two cards of field rows in the data column.
- SessionForm: the same over a create page: a heading and two cards of field rows in the create column, with the save bar held at the foot.
- SessionHome: the same over Home: the Overview wire centred in the data column.
- VersionDetail: the version page loading; form-column heading bands and two sectioned flush cards whose rows end in a switch band, one `role="status"` region with `aria-busy`, no tabs.

## Related

- `dashboard/dashboard-home` — the Home page the Overview and Onboarding wires stand in for.
- `view/view-table` — the list page the Session wire draws.
- `detail/detail-resource` — the detail page the SessionDetail wire draws.
- `create/create-page` — the create page the SessionForm wire draws.
- `detail/detail-version` — the version page the VersionDetail wire stands in for.
- `auth/auth-sign-in` — where the session wire lands once the sign-out completes.
- `shell/shell-console` — the header and rail the session wires reproduce.

## Variants

- `Overview` — primary (the code below)
- `Onboarding` — The first-access Home wire: the headline and prompt bands over three door cards, each holding its illustration stage, three text lines and an action.
- `Session` — The whole app shell as a wire while a session expires over a list page: header bar, navigation rail with its grouped items, the list controls row and a table card with header, eight rows and pagination.
- `SessionDetail` — The same wire over a detail page: a strip of tab bands under the header, then a heading and two banded cards of field rows in the data column.
- `SessionForm` — The same wire over a create page: the heading and two banded cards of field rows in the create column, with the save bar held at the foot.
- `SessionHome` — The same wire over Home: the Overview wire centred in the data column.
- `VersionDetail` — The version page while it loads: heading and description bands in the form column, then two sections, each a title band over a flush Card whose rows hold a label and a description band and end in a switch-sized band; one status region, aria-busy, no tabs.

Each variant is the same screen in another state: `get_block("state/state-page-skeleton", { variant })`, or the file under `blocks/state/state-page-skeleton/variants/`.

## Code (`Overview`)

```vue
<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import Skeleton from '@aziontech/ui/skeleton'
  import { computed } from 'vue'

  import { PAGE_SKELETON_COPY, type PageSkeletonCopy } from './page-skeleton-copy'

  /** Copy that replaces the English defaults, key by key. */
  export type PageSkeletonLabels = Partial<PageSkeletonCopy>

  export interface PageSkeletonProps {
    /** What is loading, read by screen readers from the status region. */
    label?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: PageSkeletonLabels
  }

  const props = withDefaults(defineProps<PageSkeletonProps>(), {
    label: '',
    labels: () => ({})
  })

  const copy = computed<PageSkeletonCopy>(() => ({ ...PAGE_SKELETON_COPY, ...props.labels }))

  const panels = [1, 2, 3, 4]

  const METRIC_CELL_CLASS =
    'flex min-w-0 flex-col justify-center gap-(--spacing-sm) border-(--border-default) p-(--spacing-md) ' +
    'max-sm:nth-[n+2]:border-t sm:max-xl:[&:nth-child(n+3)]:border-t sm:[&:nth-child(even)]:border-s xl:[&:nth-child(n+2)]:border-s'
</script>

<template>
  <div
    role="status"
    aria-live="polite"
    aria-busy="true"
    class="layout-column layout-boundary relative flex min-h-full flex-col justify-center xl:h-full xl:min-h-0 xl:justify-start"
  >
    <span class="sr-only">{{ label || copy.loadingOverview }}</span>
    <div
      class="flex flex-col gap-(--layout-boundary-start) xl:min-h-0 xl:flex-1"
      aria-hidden="true"
    >
      <div class="flex items-center">
        <Skeleton
          width="12rem"
          height="1.5rem"
        />
      </div>

      <div
        class="flex w-full shrink-0 flex-col gap-(--layout-group-gap) xl:flex-row xl:items-stretch xl:gap-(--layout-section-gap)"
      >
        <div class="flex min-w-0 xl:flex-1">
          <Card
            :padded="false"
            class="w-full"
          >
            <template #default>
              <div class="grid grow grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">
                <div
                  v-for="metric in 4"
                  :key="metric"
                  :class="METRIC_CELL_CLASS"
                >
                  <Skeleton
                    width="60%"
                    height="0.875rem"
                  />
                  <div class="flex items-center justify-between gap-(--spacing-sm)">
                    <Skeleton
                      width="40%"
                      height="1.75rem"
                    />
                    <Skeleton
                      width="3.25rem"
                      height="1.25rem"
                    />
                  </div>
                </div>
              </div>
            </template>
          </Card>
        </div>

        <div class="w-full shrink-0 xl:w-[30%] xl:max-w-(--container-xs)">
          <Card :padded="false">
            <template #default>
              <div class="flex flex-col gap-(--spacing-md) p-(--spacing-md)">
                <div class="flex items-center [&>*:not(:first-child)]:-ms-(--spacing-xs)">
                  <Skeleton
                    v-for="mark in 4"
                    :key="mark"
                    variant="rectangle"
                    width="2rem"
                    height="2rem"
                  />
                </div>
                <div class="flex flex-col gap-(--spacing-2xs)">
                  <Skeleton
                    width="70%"
                    height="1.125rem"
                  />
                  <Skeleton height="1.0625rem" />
                  <Skeleton
                    width="55%"
                    height="1.0625rem"
                  />
                </div>
              </div>
            </template>
          </Card>
        </div>
      </div>

      <div
        class="grid grid-cols-1 gap-(--layout-group-gap) sm:grid-cols-2 lg:grid-cols-3 xl:min-h-0 xl:grow xl:grid-cols-5 xl:gap-(--layout-section-gap)"
      >
        <div
          v-for="panel in panels"
          :key="panel"
          :data-wide="panel === 4 || null"
          class="flex min-w-0 flex-col gap-(--spacing-xs) xl:min-h-0 data-wide:sm:col-span-2 data-wide:lg:col-span-3 data-wide:xl:col-span-2"
        >
          <div
            class="flex min-h-(--size-6) items-center gap-(--spacing-xs) px-[calc(var(--spacing-md)+1px)]"
          >
            <span
              v-if="panel === 1 || panel === 4"
              class="shrink-0"
            />
            <Skeleton
              width="5rem"
              height="0.875rem"
            />
          </div>

          <div class="xl:min-h-0 xl:flex-1 xl:overflow-hidden">
            <Item.List>
              <Item
                v-for="row in 3"
                :key="row"
                role="listitem"
                size="small"
              >
                <Item.Content>
                  <div
                    :data-indented="panel === 1 || panel === 4 || null"
                    class="flex h-(--size-5) flex-col justify-center data-indented:ps-[calc(var(--size-4)+var(--spacing-xs))]"
                  >
                    <Skeleton
                      :width="row % 2 ? '55%' : '42%'"
                      height="0.875rem"
                    />
                  </div>
                </Item.Content>
              </Item>
            </Item.List>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
```

## `parts/session-fields.vue`

```ts
<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Skeleton from '@aziontech/ui/skeleton'

  const formRows = ['58%', '44%', '66%']
</script>

<template>
  <div class="flex min-w-0 flex-col">
    <div class="flex flex-col gap-(--spacing-xs)">
      <Skeleton
        width="14rem"
        height="1.5rem"
      />
      <Skeleton
        width="26rem"
        height="0.875rem"
      />
    </div>

    <div class="layout-section-start flex flex-col gap-(--layout-section-gap)">
      <div
        v-for="section in 2"
        :key="section"
        class="flex flex-col gap-(--layout-group-gap)"
      >
        <Skeleton
          width="7rem"
          height="1rem"
        />
        <Card :padded="false">
          <template #default>
            <div
              v-for="(field, index) in formRows"
              :key="index"
              :data-divided="index > 0 || null"
              class="flex items-center gap-(--spacing-md) px-(--spacing-md) py-(--spacing-md) data-divided:border-t-(length:--border-width-default) data-divided:border-(--border-default)"
            >
              <div class="flex min-w-0 flex-1 flex-col gap-(--spacing-xs)">
                <Skeleton
                  width="6rem"
                  height="0.875rem"
                />
                <Skeleton
                  :width="field"
                  height="0.75rem"
                />
              </div>
              <div class="layout-field-control">
                <Skeleton height="2.5rem" />
              </div>
            </div>
          </template>
        </Card>
      </div>
    </div>
  </div>
</template>
```

## `parts/session-header.vue`

```ts
<script setup lang="ts">
  import Skeleton from '@aziontech/ui/skeleton'
</script>

<template>
  <div
    class="flex h-14 shrink-0 items-center gap-(--spacing-xs) border-b-(length:--border-width-default) border-(--border-muted) bg-(--bg-surface) px-(--spacing-md)"
  >
    <Skeleton
      width="1.25rem"
      height="1.25rem"
    />
    <Skeleton
      width="5rem"
      height="0.875rem"
    />
    <Skeleton
      width="4.5rem"
      height="0.875rem"
    />
    <div class="hidden md:block">
      <Skeleton
        width="6rem"
        height="0.875rem"
      />
    </div>
    <div class="hidden lg:block">
      <Skeleton
        width="8rem"
        height="0.875rem"
      />
    </div>

    <div class="ms-auto flex items-center gap-(--spacing-xs)">
      <Skeleton
        width="5.5rem"
        height="2rem"
      />
      <div class="hidden md:block">
        <Skeleton
          width="4.5rem"
          height="2rem"
        />
      </div>
      <Skeleton
        variant="circle"
        width="2rem"
        height="2rem"
      />
    </div>
  </div>
</template>
```

## `parts/session-wire.vue`

```ts
<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Skeleton from '@aziontech/ui/skeleton'
  import { computed } from 'vue'

  import { PAGE_SKELETON_COPY, type PageSkeletonCopy } from '../page-skeleton-copy'
  import StatePageSkeleton from '../state-page-skeleton.vue'
  import SessionFields from './session-fields.vue'

  export type SessionWirePage = 'list' | 'detail' | 'form' | 'home'

  export interface SessionWireProps {
    /** The family of page drawn beside the navigation rail. */
    page: SessionWirePage
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<PageSkeletonCopy>
  }

  const props = withDefaults(defineProps<SessionWireProps>(), {
    labels: () => ({})
  })

  const navGroups = [
    { id: 'top', labelled: false, items: ['40%', '52%', '58%', '56%'] },
    { id: 'build', labelled: true, items: ['62%', '46%', '48%', '54%', '66%'] },
    { id: 'store', labelled: true, items: ['64%', '58%'] },
    { id: 'secure', labelled: true, items: ['42%', '50%', '54%', '72%', '60%'] }
  ]

  const SIDEBAR_CLASS =
    'hidden w-(--container-2xs) shrink-0 flex-col gap-(--spacing-lg) overflow-hidden border-e-(length:--border-width-default) border-(--border-muted) bg-(--bg-surface) p-(--spacing-sm) ' +
    'md:flex'

  const tableCells = ['18%', '15%', '9%', '17%', '11%', '8%']

  const detailTabs = ['6rem', '3rem', '7.5rem', '8rem', '9rem', '6.5rem']

  const copy = computed<PageSkeletonCopy>(() => ({ ...PAGE_SKELETON_COPY, ...props.labels }))
</script>

<template>
  <div class="flex min-h-0 flex-1">
    <div :class="SIDEBAR_CLASS">
      <Skeleton height="2.5rem" />

      <div
        v-for="group in navGroups"
        :key="group.id"
        class="flex flex-col gap-(--spacing-md)"
      >
        <Skeleton
          v-if="group.labelled"
          width="30%"
          height="0.5rem"
        />
        <Skeleton
          v-for="(item, index) in group.items"
          :key="index"
          :width="item"
          height="0.875rem"
        />
      </div>

      <div class="mt-auto flex items-center gap-(--spacing-xs)">
        <Skeleton
          width="1.5rem"
          height="1.5rem"
        />
        <Skeleton
          width="50%"
          height="0.75rem"
        />
      </div>
    </div>

    <div
      v-if="page === 'list'"
      class="flex min-w-0 flex-1 flex-col"
    >
      <div class="layout-boundary min-h-0 flex-1 overflow-hidden">
        <div class="layout-column flex min-w-0 flex-col gap-(--layout-group-gap)">
          <div class="flex items-center gap-(--spacing-sm)">
            <Skeleton
              width="2.5rem"
              height="2.5rem"
            />
            <div class="flex grow">
              <Skeleton
                class="w-full"
                height="2.5rem"
              />
            </div>
            <Skeleton
              width="10rem"
              height="2.5rem"
            />
          </div>

          <Card :padded="false">
            <template #default>
              <div
                class="flex items-center gap-(--spacing-md) border-b-(length:--border-width-default) border-(--border-default) px-(--spacing-md) py-(--spacing-md)"
              >
                <Skeleton
                  v-for="(cell, index) in tableCells"
                  :key="index"
                  :width="cell"
                  height="0.75rem"
                />
              </div>
              <div
                v-for="row in 8"
                :key="row"
                class="flex items-center gap-(--spacing-md) px-(--spacing-md) py-(--spacing-md)"
              >
                <Skeleton
                  v-for="(cell, index) in tableCells"
                  :key="index"
                  :width="cell"
                  height="0.875rem"
                />
              </div>
              <div
                class="flex items-center justify-between gap-(--spacing-md) border-t-(length:--border-width-default) border-(--border-default) px-(--spacing-md) py-(--spacing-sm)"
              >
                <Skeleton
                  width="11rem"
                  height="0.75rem"
                />
                <div class="flex items-center gap-(--spacing-xs)">
                  <Skeleton
                    v-for="index in 4"
                    :key="index"
                    width="2rem"
                    height="2rem"
                  />
                </div>
              </div>
            </template>
          </Card>
        </div>
      </div>
    </div>

    <div
      v-else-if="page === 'detail'"
      class="flex min-w-0 flex-1 flex-col"
    >
      <div
        class="layout-boundary-inline flex h-14 shrink-0 items-center gap-(--spacing-lg) border-b-(length:--border-width-default) border-(--border-muted)"
      >
        <Skeleton
          v-for="(tab, index) in detailTabs"
          :key="index"
          :width="tab"
          height="0.875rem"
        />
      </div>

      <div class="layout-boundary min-h-0 flex-1 overflow-hidden">
        <SessionFields class="layout-column" />
      </div>
    </div>

    <div
      v-else-if="page === 'form'"
      class="flex min-w-0 flex-1 flex-col"
    >
      <div class="layout-boundary min-h-0 flex-1 overflow-hidden">
        <SessionFields class="layout-form-create" />
      </div>

      <div
        class="layout-boundary-inline flex shrink-0 items-center justify-end gap-(--spacing-sm) border-t-(length:--border-width-default) border-(--border-muted) bg-(--bg-surface) py-(--spacing-sm)"
      >
        <Skeleton
          width="5.5rem"
          height="2.5rem"
        />
        <Skeleton
          width="7rem"
          height="2.5rem"
        />
      </div>
    </div>

    <div
      v-else
      class="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden"
    >
      <StatePageSkeleton
        :label="copy.sessionExpired"
        :labels="labels"
      />
    </div>
  </div>
</template>
```

## `page-skeleton-copy.ts`

```ts
export const PAGE_SKELETON_COPY = {
  loadingOverview: 'Loading the overview.',
  sessionExpired: 'Session expired. Signing you out.'
}

export type PageSkeletonCopy = typeof PAGE_SKELETON_COPY
```
