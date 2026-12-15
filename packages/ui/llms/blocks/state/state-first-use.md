# StateFirstUse (`state/state-first-use`)

> The block a first-level list renders before the account owns any resource of that kind: a flush Card holding an EmptyState (the resource glyph, headline, lead and a Documentation link) over an Item.List of the ways to create the first one, from the `methods` prop, each led by `Item.Media type="icon"` (the CLI method copies `azion deploy`), with the promo cards of the `promos` prop below it (an empty list hides its section), each a link covering its card: Catalog templates (only for resource kinds that have a template catalog) and agent onboarding, whose frames carry the Claude, Codex, Gemini and Cursor marks from the Azion UI assets. The EmptyState’s icon slot shows the resource glyph; an app may draw a richer figure there. Every list that is still empty renders it with its own nouns, methods and promos. Built from Card, EmptyState, Item, Button, InputGroup, Input, CopyButton and Link. A page body: render it in the default slot of ConsoleLayout, which owns the rail, the header and the main.

- Surface: app
- Source: `blocks/state/state-first-use/state-first-use.vue` in `@aziontech/ui`
- MCP: `get_block("state/state-first-use")`
- Components: `claudeMark`, `codexMark`, `cursorMark`, `geminiMark`, [Button](../../components/button.md), [Card](../../components/card.md), [CopyButton](../../components/copy-button.md), [EmptyState](../../components/empty-state.md), [Input](../../components/input.md), `InputGroupRoot`, [Item](../../components/item.md), [Item](../../components/item.md), [Link](../../components/link.md), [Skeleton](../../components/skeleton.md), [ThirdPartyLogo](../../components/third-party-logo.md)
- Skills: `azion-ui-states`, `azion-ui-microcopy`

## Asked as

empty state; empty list; first use; no resources yet; create first resource; product empty state; zero state; estado vazio; lista vazia; primeiro uso; first resource empty state; one way to create; single create method; no promos; um único método; primer uso; estado vacío; un solo método

What a first-level list shows before the account owns any resource of that kind. The user's job is to create the first one, so the block replaces the empty table with a short explanation and every way to get started on the same screen: the methods to create one (import, CLI, from scratch), then the promotions that shortcut it (a Catalog template, a coding agent). Every list that is still empty renders this block with its own nouns, methods and promos.

This block is a page body: render it in the default slot of `ConsoleLayout` (`shell/shell-console`), which owns the rail, the header and the `main`.

## When to use

- Use state-first-use on a first-level list page whose source is empty (`useCollection` reports `empty`): before the account owns any resource of that kind, and after it deleted the last one. The screen follows the data; the app cannot tell the two apart.
- A list page the rail routes to (Resources, Services, Domains…) when the account has none of that resource.
- When there is more than one way to create the first item and each deserves its own action.

## When not to use

- A list that has items but a filter or search matched none: use the no-match state of `view/view-table`.
- An empty panel inside a dashboard or detail page: use `EmptyState` alone, without the method list.
- An empty list tab inside a resource, a settings list, or a module with one way to create: use the empty card of `view/view-table`.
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

`readonly`, `monospace` and `:spellcheck="false"` at the `InputGroup`'s default `medium` size, the
height of the small `CopyButton` beside it and of the other methods' actions, holding the command to
run in the code face, with an `aria-label` that names it.

### I. Copy — `CopyButton` (CLI method)

Copies the command, with an `aria-label` (`Copy the Via CLI command`) and a `copied-label` (`Command copied`) that confirms it.

### J. Placeholder — `Skeleton` (Loading)

While `loading` is set, `Skeleton`s draw the block's footprint in a busy status region: the empty-state band (icon, title, description and the Documentation link, on the same spacing as `EmptyState`), one row per method (with the CLI row's command field) and one card per promo, each band on the line height of the text it stands for, so nothing moves when the methods load.

## First use or no match: one rule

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
| `labels`      | `FirstUseLabels`   | Copy that replaces the English defaults, key by key.                  |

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
- List only the `methods` and `promos` that apply; with one way in, the lead names the ways the kind lacks.
- Hold the block's own footprint while the account reloads (the empty-state band, one row per method and the promo cards, in `Skeleton`s), so it does not jump in.

## Don't

- Don't draw an agent mark by hand (an `img` or a CSS mask): `ThirdPartyLogo` already inks it for the theme.
- Don't show list controls (search, filters, pagination, column settings) over a list that has never had an item.
- Don't render this block for a filtered list with no matches; that state says how to clear the filter.
- Don't show it while the list is still loading; the user would see "create your first" for an account that has items.
- Don't add a second primary button to a promo card; the whole card is the action.

## Copy

- **Translate or reword through `labels`:** every string lives in `first-use-copy.ts`; pass `labels` with any key (`{ documentation: 'Documentação' }`) to replace it. The method and promo text arrives with `methods` and `promos`; `sample.ts` builds its records from the catalog.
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
- SingleMethod: `methods` holds only From scratch (`primary`) and no `promos`; one method row, Create as the primary, no promo row.

## Related

- `view/view-table`: the list this block stands in for once the first item exists, and the home of the no-match state.
- `create/create-hub`: every create entry point across resource kinds.
- `create/create-deploy-template`: where the Catalog template promo leads.
- `state/state-project-intake`: the drop target and upload overlay an empty page can also render.
- `state/state-page-skeleton`: the skeleton painted before the page knows whether the list is empty.

## Variants

- `Default` — primary (the files below)
- `WithMethods` — The full first-use page: the sample methods (Import from GitHub as the one primary, the Via CLI command with its copy button, Create from scratch) under the empty state, and the Catalog template and coding-agent promos below.
- `Loading` — While the account reloads, the page holds the block's own footprint in `Skeleton`s: the empty-state band, the three method rows and the two promo cards, in a busy status region.
- `SingleMethod` — One way in and no promotion: `methods` holds only the From scratch record, marked `primary`, so Create is the primary of a one-row list, the lead names the ways in the kind lacks, and no promo row is drawn.

Each variant is the same screen in another state: `get_block("state/state-first-use", { variant })`, or the file under `blocks/state/state-first-use/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add state/state-first-use`.

- `blocks/state/state-first-use/state-first-use.vue` (`Default`)
- `blocks/state/state-first-use/sample.ts`
- `blocks/state/state-first-use/parts/first-use-loading.vue`
- `blocks/state/state-first-use/parts/first-use-methods.vue`
- `blocks/state/state-first-use/parts/first-use-promos.vue`
- `blocks/state/state-first-use/first-use-copy.ts`
