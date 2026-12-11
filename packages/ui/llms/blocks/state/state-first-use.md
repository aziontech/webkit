# StateFirstUse (`state/state-first-use`)

> The block a first-level list renders before the account owns any resource of that kind: a flush Card holding an EmptyState (the resource glyph, headline, lead and a Documentation link) over an Item.List of the ways to create the first one, from the `methods` prop, each led by `Item.Media type="icon"` (the CLI method copies `azion deploy`), with the promo cards of the `promos` prop below it (an empty list hides its section), each a link covering its card: Catalog templates (only for resource kinds that have a template catalog) and agent onboarding, whose frames carry the Claude, Codex, Gemini and Cursor marks from the Azion UI assets. The EmptyState’s icon slot shows the resource glyph; an app may draw a richer figure there. Every list that is still empty renders it with its own nouns, methods and promos. Built from Card, EmptyState, Item, Button, InputGroup, Input, CopyButton and Link. A page body: render it in the default slot of ConsoleLayout, which owns the rail, the header and the main.

- Surface: app
- Source: `blocks/state/state-first-use/state-first-use.vue` in `@aziontech/ui`
- MCP: `get_block("state/state-first-use")`
- Components: `claudeMark`, `codexMark`, `cursorMark`, `geminiMark`, [Button](../../components/button.md), [Card](../../components/card.md), [CopyButton](../../components/copy-button.md), [EmptyState](../../components/empty-state.md), [Input](../../components/input.md), `InputGroupRoot`, [Item](../../components/item.md), [Item](../../components/item.md), [Link](../../components/link.md), [Skeleton](../../components/skeleton.md), [ThirdPartyLogo](../../components/third-party-logo.md)
- Skills: `azion-ui-states`, `azion-ui-microcopy`

## Asked as

empty state; empty list; first use; no resources yet; create first resource; product empty state; zero state; estado vazio; lista vazia; primeiro uso; first resource empty state

What a first-level list shows before the account owns any resource of that kind. The user's job is to create the first one, so the block replaces the empty table with a short explanation and every way to get started on the same screen: the methods to create one (import, CLI, from scratch), then the promotions that shortcut it (a Catalog template, a coding agent). Every list that is still empty renders this block with its own nouns, methods and promos.

This block is a page body: render it in the default slot of `ConsoleLayout` (`shell/shell-console`), which owns the rail, the header and the `main`.

## When to use

- Use state-first-use on a list page before the account owns any resource of that kind.
- The first visit to a list page (Resources, Services, Domains…) when the account has none of that resource.
- When there is more than one way to create the first item and each deserves its own action.

## When not to use

- A list that has items but a filter or search matched none: use the no-match state of `view/view-table`.
- An empty panel inside a dashboard or detail page: use `EmptyState` alone, without the method list.
- Choosing what to create across every resource kind: use `create/create-hub`.
- The Home page before the first project: use `dashboard/dashboard-home` (its Empty state).
- A list that failed to load: that is an error, not first use; see `skills/azion-ui-states`.

## Building blocks

### A. Frame — `Card` (required)

A flush `Card` (`:padded="false"`) holds the explanation and the method list as one object. Each promo below sits in its own flush `Card`, two columns from `md`.

### B. Agent marks — `ThirdPartyLogo` (optional)

The coding-agent promo stacks the agent marks, each a decorative `ThirdPartyLogo` at `size="small"` in a bordered tile. A mono mark takes `variant="current"` and the tile's text colour, a coloured one `variant="color"`.

### C. Explanation — `EmptyState` (required)

The resource glyph, a headline that names the first action, and one sentence on the ways to do it. Its `#actions` slot holds only the documentation link; the create actions live in the method list. The icon slot shows the resource glyph; an app may draw a richer figure there.

### D. Documentation — `Link` (required)

`Documentation`, opening the docs for this resource in a new tab. One link, no button.

### E. Methods — `Item` (optional)

An `Item.List` under the `EmptyState`, one `Item` per way to create the first resource: the method glyph in `Item.Media type="icon"` (the component draws the frame), `Item.Title` and `Item.Description`, and one action in `Item.Actions`. List the methods in order of how most users start (repository import, CLI, from scratch).

### F. Method action — `Button` (required)

One per method. The recommended method takes `variant="primary"` (`Import`); the others take `variant="outline"` (`Create`). Only one primary on the block.

### G. Command row — `InputGroupRoot` (CLI method)

Joins the read-only command and its copy button into one control, full width.

### H. Command — `Input` (CLI method)

`readonly`, `monospace`, `:spellcheck="false"` and `size="large"`, holding the command to run in the
code face, with an `aria-label` that names it.

### I. Copy — `CopyButton` (CLI method)

Copies the command, with an `aria-label` (`Copy the Via CLI command`) and a `copied-label` (`Command copied`) that confirms it.

### J. Placeholder — `Skeleton` (Loading)

While `loading` is set, `Skeleton`s draw the block's footprint in a busy status region: the empty-state band, one row per method and one card per promo.

## First use or no match — one rule

The list page decides which empty moment it is in from what the API says, never from the rows on screen:

| The collection                                    | Renders                                             |
| ------------------------------------------------- | --------------------------------------------------- |
| has never had an item (the unfiltered total is 0) | this block, in place of the whole table and its bar |
| has items, but the filter or search matches none  | the table's own empty state, with Clear filters     |
| is still loading, or failed to load               | the table's skeleton, or its error state with Retry |

So the page renders this block only when the unfiltered request returns 0 and nothing is filtered; `view/view-table` keeps its filter bar and draws its no-match row in every other empty case. The two never show together.

```vue
<StateFirstUse v-if="!loading && !error && total === 0 && !filtered" />
<TableView v-else :resources="rows" :loading="loading" :error="error" />
```

## Data

The block shows no records and fetches nothing: a real app sets the copy, the methods and the promos for its resource and listens for `select`. `FirstUseProps`, `FirstUseMethod` and `FirstUsePromo` are exported from `state-first-use.vue`; `sample.ts` holds the sample methods and promos the variants pass.

| Prop          | Type               | What it does                                                          |
| ------------- | ------------------ | --------------------------------------------------------------------- |
| `loading`     | `boolean`          | The account is still loading; `Skeleton`s draw the block's footprint. |
| `title`       | `string`           | The `EmptyState` title (`Create your first resource`).                |
| `description` | `string`           | The sentence under it.                                                |
| `docsHref`    | `string`           | Where Documentation goes, in a new tab.                               |
| `methods`     | `FirstUseMethod[]` | The ways to create the first one; empty (the default) hides the list. |
| `promos`      | `FirstUsePromo[]`  | The promo cards; empty (the default) hides them.                      |

A `FirstUseMethod` is `{ id, icon, title, description, action?, primary?, command? }`: with `action` the row shows a button (`primary` marks the one recommended method), with only `command` it shows the read-only command and its copy button. A `FirstUsePromo` is `{ id, title, description, href, external?, marks? }`: `external` opens a new tab with the external-link glyph, `marks` stacks the `frameworks` or `agents` marks.

| Event    | Payload           | When                            |
| -------- | ----------------- | ------------------------------- |
| `select` | `(event, method)` | A method's button is activated. |

To go live, render the block while the list request is pending or returns nothing:

```vue
<script setup lang="ts">
  import type { FirstUseMethod } from './state-first-use.vue'
  import StateFirstUse from './state-first-use.vue'
  import { sampleMethods, samplePromos } from './sample'

  const { data, pending } = useDomains()

  const onSelect = (event: MouseEvent, method: FirstUseMethod) =>
    method.id === 'import' ? openImport() : openCreate()
</script>

<template>
  <StateFirstUse
    v-if="pending || data?.length === 0"
    :loading="pending"
    title="Create your first domain"
    docs-href="https://example.com/docs/domains"
    :methods="sampleMethods"
    :promos="samplePromos"
    @select="onSelect"
  />
</template>
```

## Do

- Rewrite the headline, lead, methods and promos for each resource kind; the structure stays, the nouns change.
- Show the Catalog template promo only for resource kinds that have a template catalog.
- Keep one primary action across the whole block, on the method most users take.
- Keep the documentation link as the only action in the `EmptyState`.
- Hold the block's own footprint while the account reloads (the empty-state band, one row per method and the promo cards, in `Skeleton`s), so it does not jump in.

## Don't

- Don't draw an agent mark by hand (an `img` or a CSS mask): `ThirdPartyLogo` already inks it for the theme.
- Don't show list controls (search, filters, pagination, column settings) over a list that has never had an item.
- Don't render this block for a filtered list with no matches; that state says how to clear the filter.
- Don't show it while the list is still loading; the user would see "create your first" for an account that has items.
- Don't add a second primary button to a promo card; the whole card is the action.

## Copy

- **Headline:** names the first action and the noun: `Create your first resource`.
- **Lead:** one sentence on the ways in: `Start from scratch, from a template or by importing your code.`
- **Method title:** two or three words for how: `From GitHub`, `Via CLI`, `From scratch`.
- **Method description:** one sentence on what happens: `Import a repository and deploy it on every push.`
- **Method action:** one verb: `Import`, `Create`.
- **Promo title:** sentence case, product names capitalized: `Start from a Catalog template`, `Set up your coding agent`.
- **Promo description:** one sentence on the result: `Deploy a framework starter and the resource that serves it, in one step.`
- **Documentation link:** `Documentation`.

## Accessibility

- The method icons and promo marks are decorative (`aria-hidden="true"`, `alt=""`); the titles carry the meaning.
- Each promo is a real link (`<a href>`) covering the card, because both navigate; the Catalog one opens a new tab, shows the external-link glyph and says so to screen readers.
- The command `Input` has an `aria-label`; the copy button has its own label and announces the copied state.
- The documentation link opens in a new tab; say so in the destination or let `Link` mark it.
- The headline is the page's first heading under the list title, not a second `h1`.

## States

- Default: `title`, `description` and the Documentation link; with no `methods` or `promos`, neither section renders.
- WithMethods: the sample's three create methods and two promos.
- Loading: `loading`; while the account reloads, `Skeleton`s draw the block's footprint (empty-state band, one row per method, one card per promo) in a busy status region.

## Related

- `view/view-table`: the list this block stands in for once the first item exists, and the home of the no-match state.
- `create/create-hub`: every create entry point across resource kinds.
- `create/create-deploy-template`: where the Catalog template promo leads.
- `state/state-project-intake`: the drop target and upload overlay an empty page can also render.
- `state/state-page-skeleton`: the skeleton painted before the page knows whether the list is empty.

## Variants

- `Default` — primary (the code below)
- `WithMethods` — The full first-use page: the sample methods (Import from GitHub as the one primary, the Via CLI command with its copy button, Create from scratch) under the empty state, and the Catalog template and coding-agent promos below.
- `Loading` — While the account reloads, the page holds the block's own footprint in `Skeleton`s: the empty-state band, the three method rows and the two promo cards, in a busy status region.

Each variant is the same screen in another state: `get_block("state/state-first-use", { variant })`, or the file under `blocks/state/state-first-use/variants/`.

## Code (`Default`)

```vue
<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import EmptyState from '@aziontech/ui/empty-state'
  import Link from '@aziontech/ui/link'

  import FirstUseLoading from './parts/first-use-loading.vue'
  import FirstUseMethods from './parts/first-use-methods.vue'
  import FirstUsePromos from './parts/first-use-promos.vue'

  export interface FirstUseMethod {
    /** Identifies the method in the `select` payload. */
    id: string
    /** The `az` glyph class in the method's media frame. */
    icon: string
    /** Two or three words for how: `From GitHub`. */
    title: string
    /** One sentence on what happens. */
    description: string
    /** The button's verb; left out, the row shows the command instead. */
    action?: string
    /** The one recommended method; its button is primary. */
    primary?: boolean
    /** The command the row shows and copies, in place of a button. */
    command?: string
  }

  export interface FirstUsePromo {
    /** Identifies the promo. */
    id: string
    /** Sentence case, product names capitalized. */
    title: string
    /** One sentence on the result. */
    description: string
    /** Where the card goes. */
    href: string
    /** Opens in a new tab with the external-link glyph. */
    external?: boolean
    /** The decorative marks stacked on the card. */
    marks?: 'frameworks' | 'agents'
  }

  export interface FirstUseProps {
    /** The account is still loading; skeletons draw the block's footprint. */
    loading?: boolean
    /** The empty state's title, naming the resource. */
    title?: string
    /** The sentence under the title. */
    description?: string
    /** Where Documentation goes; it opens in a new tab. */
    docsHref?: string
    /** The ways to create the first resource; empty hides the list. */
    methods?: FirstUseMethod[]
    /** The promo cards under the frame; empty hides them. */
    promos?: FirstUsePromo[]
  }

  withDefaults(defineProps<FirstUseProps>(), {
    loading: false,
    title: 'Create your first resource',
    description: 'Start from scratch, from a template or by importing your code.',
    docsHref: 'https://example.com/docs/resources',
    methods: () => [],
    promos: () => []
  })

  const emit = defineEmits<{
    select: [event: MouseEvent, method: FirstUseMethod]
  }>()
</script>

<template>
  <Transition
    mode="out-in"
    enter-active-class="animate-content-enter motion-reduce:animate-none"
  >
    <FirstUseLoading
      v-if="loading"
      :methods="methods.length"
      :promos="promos.length"
    />
    <div
      v-else
      :data-fill="!promos.length || undefined"
      class="flex flex-col items-start gap-(--spacing-lg) data-[fill]:flex-1"
    >
      <Card
        :padded="false"
        class="w-full flex-1"
      >
        <template #default>
          <EmptyState
            class="flex-1"
            icon="az az-box"
            :title="title"
            :description="description"
          >
            <template #actions>
              <Link
                label="Documentation"
                :href="docsHref"
                target="_blank"
              />
            </template>
          </EmptyState>

          <FirstUseMethods
            v-if="methods.length"
            :methods="methods"
            @select="(event: MouseEvent, method: FirstUseMethod) => emit('select', event, method)"
          />
        </template>
      </Card>

      <FirstUsePromos
        v-if="promos.length"
        :promos="promos"
      />
    </div>
  </Transition>
</template>
```

## `sample.ts`

```ts
import type { FirstUseMethod, FirstUsePromo } from './state-first-use.vue'

export const sampleMethods: FirstUseMethod[] = [
  {
    id: 'import',
    icon: 'az az-github',
    title: 'From GitHub',
    description: 'Import a repository and deploy it on every push.',
    action: 'Import',
    primary: true
  },
  {
    id: 'cli',
    icon: 'az az-code',
    title: 'Via CLI',
    description: 'Run azion deploy and ship the branch you are on.',
    command: 'azion deploy'
  },
  {
    id: 'create',
    icon: 'az az-globe',
    title: 'From scratch',
    description: 'Point a domain at a service you already run.',
    action: 'Create'
  }
]

export const samplePromos: FirstUsePromo[] = [
  {
    id: 'catalog',
    title: 'Start from a Catalog template',
    description: 'Deploy a framework starter and the resource that serves it, in one step.',
    href: 'https://www.azion.com/en/documentation/platform/marketplace/templates/',
    external: true,
    marks: 'frameworks'
  },
  {
    id: 'agent',
    title: 'Set up your coding agent',
    description: 'Give your editor a prompt that teaches it to build and deploy here.',
    href: '/agent-setup',
    marks: 'agents'
  }
]
```

## `parts/first-use-loading.vue`

```ts
<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import Skeleton from '@aziontech/ui/skeleton'

  export interface FirstUseLoadingProps {
    /** How many method rows to hold. */
    methods: number
    /** How many promo cards to hold. */
    promos: number
  }

  defineProps<FirstUseLoadingProps>()
</script>

<template>
  <div
    class="flex flex-col items-start gap-(--spacing-lg)"
    role="status"
    aria-label="Loading resources"
    aria-busy="true"
  >
    <Card
      :padded="false"
      class="w-full"
    >
      <template #default>
        <div
          class="flex flex-col items-center gap-(--spacing-sm) px-(--spacing-md) py-(--spacing-xl)"
        >
          <Skeleton
            width="2.5rem"
            height="2.5rem"
          />
          <Skeleton
            width="14rem"
            height="1.25rem"
          />
          <Skeleton
            width="20rem"
            height="0.875rem"
          />
        </div>

        <div
          v-if="methods"
          class="border-t border-(--border-muted)"
        >
          <Item.List>
            <Item
              v-for="method in methods"
              :key="method"
            >
              <Item.Media>
                <Skeleton
                  width="2rem"
                  height="2rem"
                />
              </Item.Media>
              <Item.Content>
                <div class="flex flex-col gap-(--spacing-2xs)">
                  <Skeleton
                    width="8rem"
                    height="0.875rem"
                  />
                  <Skeleton
                    width="16rem"
                    height="0.75rem"
                  />
                </div>
              </Item.Content>
              <Item.Actions>
                <Skeleton
                  width="5rem"
                  height="2rem"
                />
              </Item.Actions>
            </Item>
          </Item.List>
        </div>
      </template>
    </Card>

    <div
      v-if="promos"
      class="grid w-full gap-(--spacing-lg) md:grid-cols-2"
    >
      <Card
        v-for="promo in promos"
        :key="promo"
        class="w-full"
      >
        <template #default>
          <div class="flex flex-col gap-(--spacing-md)">
            <Skeleton
              width="7rem"
              height="2rem"
            />
            <div class="flex flex-col gap-(--spacing-2xs)">
              <Skeleton
                width="12rem"
                height="1rem"
              />
              <Skeleton height="0.875rem" />
            </div>
          </div>
        </template>
      </Card>
    </div>
  </div>
</template>
```

## `parts/first-use-methods.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import CopyButton from '@aziontech/ui/copy-button'
  import Input from '@aziontech/ui/input'
  import InputGroupRoot from '@aziontech/ui/input-group-root'
  import Item from '@aziontech/ui/item'

  import type { FirstUseMethod } from '../state-first-use.vue'

  export interface FirstUseMethodsProps {
    /** One row per way to create the first resource. */
    methods: FirstUseMethod[]
  }

  defineProps<FirstUseMethodsProps>()

  const emit = defineEmits<{
    select: [event: MouseEvent, method: FirstUseMethod]
  }>()
</script>

<template>
  <div class="border-t border-(--border-muted)">
    <Item.List>
      <Item
        v-for="method in methods"
        :key="method.id"
      >
        <Item.Media type="icon">
          <i
            :class="method.icon"
            class="text-body-lg leading-none text-(--text-default)"
            aria-hidden="true"
          />
        </Item.Media>
        <Item.Content>
          <Item.Title>{{ method.title }}</Item.Title>
          <Item.Description>{{ method.description }}</Item.Description>
        </Item.Content>
        <div
          v-if="method.command && !method.action"
          class="flex basis-full md:basis-auto md:max-w-(--container-3xs) md:flex-1 justify-end"
        >
          <Item.Actions class="w-full">
            <InputGroupRoot class="w-full">
              <Input
                :model-value="method.command"
                class="min-w-0 flex-1"
                :aria-label="`${method.title} command`"
                readonly
                monospace
                :spellcheck="false"
              />
              <CopyButton
                :value="method.command"
                :aria-label="`Copy the ${method.title} command`"
                copied-label="Command copied"
                size="small"
              />
            </InputGroupRoot>
          </Item.Actions>
        </div>
        <Item.Actions v-else-if="method.action">
          <Button
            :label="method.action"
            :variant="method.primary ? 'primary' : 'outline'"
            size="medium"
            @click="(event: MouseEvent) => emit('select', event, method)"
          />
        </Item.Actions>
      </Item>
    </Item.List>
  </div>
</template>
```

## `parts/first-use-promos.vue`

```ts
<script setup lang="ts">
  import claudeMark from '@aziontech/ui/assets/claude-symbol-color.svg'
  import codexMark from '@aziontech/ui/assets/codex-symbol-mono.svg'
  import cursorMark from '@aziontech/ui/assets/cursor-symbol-mono.svg'
  import geminiMark from '@aziontech/ui/assets/gemini-symbol-color.svg'
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item-root'
  import ThirdPartyLogo from '@aziontech/ui/third-party-logo'

  import type { FirstUsePromo } from '../state-first-use.vue'

  export interface FirstUsePromosProps {
    /** One card per promo, two columns from `md`. */
    promos: FirstUsePromo[]
  }

  defineProps<FirstUsePromosProps>()

  const agentMarks = [
    { name: 'Claude', src: claudeMark, mono: false },
    { name: 'Codex', src: codexMark, mono: true },
    { name: 'Gemini', src: geminiMark, mono: false },
    { name: 'Cursor', src: cursorMark, mono: true }
  ]

  const frameworkMarks = ['az-nextjs', 'az-react', 'az-vue', 'az-svelte']

  const CARD_BODY_CLASS = 'flex w-full flex-col items-start gap-(--spacing-md) text-start'

  const MARK_STACK_CLASS =
    'flex items-center [&>*:not(:first-child)]:-ms-(--spacing-xs) [&>*:not(:first-child)]:transition-[margin-left] ' +
    '[&>*:not(:first-child)]:duration-moderate-01 [&>*:not(:first-child)]:ease-productive-entrance ' +
    'group-hover/item:[&>*:not(:first-child)]:-ms-1.5 group-focus-visible/item:[&>*:not(:first-child)]:-ms-1.5 ' +
    'motion-reduce:[&>*:not(:first-child)]:transition-none'

  const MARK_TILE_CLASS =
    'flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-(--shape-control) border-(length:--border-width-default) border-(--border-muted) bg-(--bg-surface-raised)'

  const CORNER_ICON_CLASS =
    'absolute end-(--spacing-md) top-(--spacing-md) text-body-sm leading-none text-(--text-muted) transition-colors duration-moderate-01 ease-productive-entrance ' +
    'motion-reduce:transition-none group-hover/item:text-(--text-default)'
</script>

<template>
  <div class="grid w-full gap-(--spacing-lg) md:grid-cols-2">
    <Card
      v-for="promo in promos"
      :key="promo.id"
      :padded="false"
      class="w-full"
    >
      <template #default>
        <Item
          :href="promo.href"
          :target="promo.external ? '_blank' : undefined"
          :rel="promo.external ? 'noopener noreferrer' : undefined"
          class="h-full"
        >
          <span :class="CARD_BODY_CLASS">
            <span
              v-if="promo.marks"
              :class="MARK_STACK_CLASS"
              aria-hidden="true"
            >
              <template v-if="promo.marks === 'agents'">
                <span
                  v-for="agent in agentMarks"
                  :key="agent.name"
                  :class="MARK_TILE_CLASS"
                >
                  <ThirdPartyLogo
                    :name="agent.name"
                    :src="agent.src"
                    :variant="agent.mono ? 'current' : 'color'"
                    decorative
                    size="small"
                  />
                </span>
              </template>
              <template v-else>
                <span
                  v-for="mark in frameworkMarks"
                  :key="mark"
                  :class="MARK_TILE_CLASS"
                >
                  <i
                    :class="['az-color', mark]"
                    class="text-body-lg leading-none text-(--text-default)"
                    aria-hidden="true"
                  />
                </span>
              </template>
            </span>

            <span class="flex min-w-0 flex-col gap-(--spacing-2xs)">
              <span class="text-heading-2xs text-(--text-default)">{{ promo.title }}</span>
              <span class="text-pretty text-body-sm text-(--text-muted)">{{
                promo.description
              }}</span>
            </span>

            <i
              :class="[
                promo.external ? 'az az-external-link' : 'az az-arrow-right rtl:-scale-x-100',
                CORNER_ICON_CLASS
              ]"
              aria-hidden="true"
            />
            <span
              v-if="promo.external"
              class="sr-only"
              >(opens in a new tab)</span
            >
          </span>
        </Item>
      </template>
    </Card>
  </div>
</template>
```
