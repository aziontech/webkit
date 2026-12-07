# Generative View

> Draws a view a model wrote as data: a `GenerativeTree` (`{ component, props, children, key, action }` nodes, the page-JSON scene shape plus `key` and `action`, GU-1 and GU-8) rendered with real Azion UI components taken only from the generative catalog. It is the declarative level of generative UI, between the controlled level (the AiChat `tool` and `structured` slots) and the open-ended level (`mcp-app-frame`). The view checks every node against the catalog's JSON Schema with the shared engine (`validateGenerativeTree`, GU-4), draws what is valid, holds a placeholder for what is still streaming and puts a notice in place of what is not. A `Button` node with an `action` emits `action`; the view never runs anything (GU-10). Unlike `site-page`, the tree is untrusted model output, holds content components rather than page sections, and carries actions; unlike `mcp-app-frame`, nothing the model sends is executed. Benchmarks: A2UI (a client-owned catalog, actions as events, incremental surfaces; it enters through `@aziontech/ui/utils/a2ui`, GU-12), json-render (a schema per component, progressive render, named actions; not its Zod dependency or expression language), the Vercel AI SDK (a tool mapped to a component, our controlled level) and CopilotKit (approval before a sensitive action; not actions that run code). Threat model: the tree is hostile, since content the model read may have steered it. - **Components**: only catalog names, each through a loader the package ships; never an `import()` built from the name, a global component or a native element. - **Props**: checked against the schema (`additionalProperties: false`). Whatever the catalog says, the view binds only plain camelCase prop names (`^[A-Za-z][A-Za-z0-9]*$`), so no Vue binding prefix (`.`, `^`, `:`, `@`) and no `-` or `:` attribute name gets through, and it never binds `class`, `style`, `ref`, `key`, `is`, `innerHTML`, `outerHTML`, `textContent`, `srcdoc`, `formaction`, `action`, `xlink:href` or any `on*` name in any case. - **Icons**: an `icon` or `*Icon` prop, at any depth, is bound as a class, so it must be an Azion icon name (`^$|^az az-[a-z0-9-]+$`) or the node is a notice; free text there could lay a transparent layer over the page. - **Text**: text nodes and props only, never `v-html`; a component name in a notice is text in `<bdi>`, cut to 64 characters. - **URLs**: `href`, `url`, `*Href`, `*Url` must pass `safeHref`; a media source (`src`, `poster`, `*Src`, at any depth, such as a caption's `src` or a gallery item's `src`) must be an `http(s)` URL that passes `safeWebUrl` or a path on the app (`/media/a.png`), as the catalog pattern allows (decision GU-17); anything else makes the node a notice. - **Remote media**: a source is fetched as soon as it renders (`poster`, `preload="metadata"`, a `<track>`, an `<img>`), so a model could leak what it read in a URL, or send a GET with the reader's cookies to a path on the app. A node whose props hold any media source is therefore held: in its place an info `Alert` (`data-slot="generative-view-held"`, `${testId}__held`, `data-hosts`) names the component and every host it loads from (a path on the app reads as `this site`), and its `Load media` action draws the component. The choice holds for those hosts while the node lives; a source from a new host holds the node again. Which hosts may serve media at all is still the app's Content-Security-Policy (`img-src`, `media-src`). - **Size**: the engine's depth, node and text limits; a tree over a limit is one notice, never a partial tree. The view watches `tree` only as deep as the engine reads it, so a tree nested thousands of levels deep is a notice, not a stack overflow. - **Actions**: only an `actionable` entry may carry one; `action.args` is untrusted input to the tool it names. - **Failure isolation**: an error boundary per node. - Out of scope: the app's allow-list, argument checks and `tool-approval` for a sensitive action, and the trust of a catalog the app passes in.

- Import: `import GenerativeView from '@aziontech/ui/generative-view'`
- Category: ai · Surface: app · Structure: monolithic
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- API as JSON: [generative-view.json](generative-view.json)

## When to use

- A model answers with a view, not just text: the metrics it read as stat tiles, a resource's details as a key-value list, a short comparison as a chart, a next step as buttons.
- Drawing the `render_ui` tool's input (`{ tree }`) in the AiChat or AiChatDrawer `tool` slot, or a structured answer whose data is `{ tree }` in the `structured` slot (decision GU-11).
- Any screen that receives a component tree from an agent, an MCP server or a workflow at run time and must draw it with the app's own design system, safely.

## Do

- Pass the app's allow-list to the model too: tell it which actions exist (the MCP `get_generative_catalog` tool describes the catalog and how to write a tree), and check every emitted `action.name` against the same list before running anything.
- Route an action that changes something (deploy, delete, pay) through `tool-approval`; run a read-only one directly.
- Set `streaming` while the tree is still arriving and clear it when the tool call or the structured part completes, so incomplete nodes hold a placeholder instead of a notice.
- Give each node a `key` in the prompt's examples; a streamed node then keeps its identity, its focus and its state as it grows.
- Narrow the catalog for a task (pass a subset as `catalog`) rather than widening the shipped one; never add a component to a catalog because a model asked for it.
- Keep the answer's meaning in text as well: the view shows data, the message says what it means.
- Set `ariaLabel` to what the view is (`Traffic for acme-store`); the default only says it was generated.

## Don’t

- A tool whose result the app already knows how to show → draw the app's own component in the AiChat `tool` slot (the controlled level); no tree needed.
- HTML or a remote app a tool returns → `mcp-app-frame`.
- A marketing page stored as page JSON → `site-page`.
- Plain or Markdown text from a model → `streaming-response`.
- The record of a tool call (name, input, output, status) → `tool-call`; the generated view sits after it.
- A screen authored by a person or a coding agent → write the Vue with the components themselves.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [tool-call](tool-call.md) — the row that records the `render_ui` call; the generated view sits right after it.
- [tool-approval](tool-approval.md) — ask the reader before the app runs a sensitive action the view emitted.
- [mcp-app-frame](mcp-app-frame.md) — the open-ended counterpart for HTML widgets.
- [site-page](site-page.md) — the author-written page renderer; both resolve components through the scene registry.
- [streaming-response](streaming-response.md) — the model's text, beside or before the view.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `tree` | `GenerativeTree` | `—` | true | The view the model wrote: catalog components with their props as JSON, drawn in order. |
| `catalog` | `GenerativeCatalog` | `undefined` | false | The components the model may use. Without it the view loads the shipped catalog, `@aziontech/ui/catalog/generative.json`. |
| `streaming` | `boolean` | `false` | false | The tree is still arriving: incomplete nodes hold a placeholder instead of a notice, and the view is marked busy. |
| `ariaLabel` | `string` | `''` | false | Accessible name of the view, such as Traffic for acme-store. Empty uses the built-in `Generated view`. |

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `action` | `(event: MouseEvent \| KeyboardEvent, action: GenerativeAction, node: GenerativeNode)` | An activation event: the reader activated a node that carries an `action` (an actionable catalog component, such as `Button`). The app checks `action.name` against its allow-list; the view runs nothing. The view listens to the activation event each actionable entry declares (`Button` → `click`, a `MouseEvent` also when `Enter` or `Space` activates it); `KeyboardEvent` covers an actionable component that activates on a key. Not emitted while the node is `disabled` or `loading`, or while the node is pending. |

## Assets

- Illustrations: every valid name is in [illustrations.md](../foundations/illustrations.md) (MCP `list_assets({ kind: "illustrations" })`). An unknown name renders a "PLACE DESIGN ASSET" placeholder and warns in the console.
- Diagrams: every valid name is in [diagrams.md](../foundations/diagrams.md) (MCP `list_assets({ kind: "diagrams" })`). An unknown name draws nothing.
- Product visuals: every valid name is in [product-visuals.md](../foundations/product-visuals.md) (MCP `list_assets({ kind: "productVisuals" })`). An unknown name renders nothing and warns in the console.
- Scenes: every valid name is in [scenes.md](../foundations/scenes.md) (MCP `list_assets({ kind: "scenes" })`). An unknown scene name in page data draws nothing.
- Backdrops: every valid name is in [backdrops.md](../foundations/backdrops.md) (MCP `list_assets({ kind: "backdrops" })`). An unknown variant falls back to the component default.

## States

- **Root** — a `div` with `v-bind="$attrs"`, the consumer `class` merged with `cn`, `data-slot="generative-view"` and the `data-testid` fallback `generative-view`; notices and placeholders carry their own `data-slot` and `${testId}__<part>` ids.
- **Valid** — a node renders as its catalog component with its props, its string children as text and its node children in its default slot, recursively and without wrappers. It keys on a unique `key`, otherwise on its index.
- **Pending** (`streaming` true) — the engine runs with `{ partial: true }`. A node that passes the partial check but not the full one, and the last node in reading order whatever its issue, render a `Skeleton` sized per component in the view's `lib/` (2.5rem full width by default; `data-slot="generative-view-pending"`, `${testId}__pending`). The root carries `data-streaming` and `aria-busy="true"`. Any other issue shows its notice. When `streaming` turns false every node is valid or a notice.
- **Loading the catalog** — without `catalog`, every top-level node is pending until the shipped catalog loads, once per page.
- **Catalog load failure** — one notice for the view (`generativeView.catalogErrorTitle`, `generativeView.catalogErrorIssue`), no node drawn; not cached, so the next mount or `tree` change retries.
- **Invalid node** — an `Alert` in its place (`severity="warning"`, `size="small"`, `role="status"`, `data-slot="generative-view-issue"`, `${testId}__issue`) titled `{component} can't be shown`, with `generativeView.invalidIssue` (`Check {path}.`, the last prop segment of the issue's path; no text when there is none). The engine's English message goes on `data-issue` and, in development, to the console. Its children are not drawn; siblings render.
- **Unknown component** — the same notice, titled `{component} isn't available here`, text `generativeView.unknownIssue`.
- **Load failure** — a loader that rejects: titled `{component} couldn't be loaded`, text `generativeView.loadErrorIssue`.
- **Render failure** — a component that throws: its node's boundary shows `{component} can't be shown` with `generativeView.renderErrorIssue`; the error does not propagate.
- **Held media** — a valid node with a media source shows the held `Alert` (`severity="info"`, `size="small"`, `role="status"`) titled `generativeView.remoteTitle` with `generativeView.remoteIssue` and the `generativeView.remoteLoad` action, until the reader loads it (see Remote media). Nothing is fetched while it is held.
- **Too large** — one notice for the view, `This view is too large to show`, no node drawn.
- **Empty** — an empty tree renders the root with `data-empty`, no content and no role (the message text carries the answer; an app that needs an `EmptyState` checks `tree.length`). While `streaming`, one pending block.
- **Actions** — a valid node keeps its component's `disabled` and `loading`; a pending node's control is not drawn, so a half-written node fires nothing.
- The view has no `disabled`, `readonly`, `invalid`, `loading` or open state of its own; `streaming` is its loading state.

## Accessibility

- Role: whenever the view has content or is streaming, the root is named. With `ariaLabel` set it is a `role="region"` landmark with that name, so a screen-reader user can find and skip the generated view; with `ariaLabel` empty it is a `role="group"` named `generativeView.label`, so a conversation holding several unnamed views never repeats one landmark name (axe `landmark-unique`). An empty, finished view has no role.
- Keyboard map: the view intercepts no key. `Tab` moves through the generated components in reading order (a `Button` is a native button, so `Enter` and `Space` activate it and emit `action`); every other key belongs to the component that has focus.
- Visible focus: each component draws its own ring token; the view adds no focusable element.
- ARIA: `aria-busy="true"` while `streaming`, so screen readers wait for the finished view; the pending `Skeleton` is `aria-hidden`; a notice is an `Alert` with `role="status"` (polite), so an invalid node never interrupts. Announcing the finished answer is the `Conversation`'s job, as for `streaming-response`; the view announces nothing itself.
- Headings: the view adds none; generated components keep their own heading levels.
- Contrast: only the components' own token pairs; the notice keeps the `Alert` warning pair.
- Motion: none of its own; each component and `Skeleton` pair theirs with `motion-reduce`.
- Touch target: each component's own (TT01).

## Right-to-left

- Layout: the root is a column stack; no physical utility. Each component handles its own direction.
- Icons: the notice's icon is not directional.
- Keyboard: none of its own; components map their own arrow keys.
- User data: the component name and the prop name in a notice sit in `<bdi>`; text the model wrote is passed to the components, which isolate it as they do for any data.

## Internationalization

| Key                                | English source                                                            | Override prop |
| ---------------------------------- | ------------------------------------------------------------------------- | ------------- |
| `generativeView.label`             | `Generated view`                                                          | `ariaLabel`   |
| `generativeView.invalidTitle`      | `{component} can't be shown`                                              | —             |
| `generativeView.invalidIssue`      | `Check {path}.`                                                           | —             |
| `generativeView.unknownTitle`      | `{component} isn't available here`                                        | —             |
| `generativeView.unknownIssue`      | `This view can only show components from its catalog.`                    | —             |
| `generativeView.loadErrorTitle`    | `{component} couldn't be loaded`                                          | —             |
| `generativeView.loadErrorIssue`    | `Try again later.`                                                        | —             |
| `generativeView.renderErrorIssue`  | `Its data couldn't be drawn.`                                             | —             |
| `generativeView.tooLargeTitle`     | `This view is too large to show`                                          | —             |
| `generativeView.catalogErrorTitle` | `This view couldn't be loaded`                                            | —             |
| `generativeView.catalogErrorIssue` | `Try again later.`                                                        | —             |
| `generativeView.remoteTitle`       | `{component} loads from {hosts}`                                          | —             |
| `generativeView.remoteIssue`       | `Loading it sends a request there. Load it only if you trust the source.` | —             |
| `generativeView.remoteLoad`        | `Load media`                                                              | —             |
| `generativeView.remoteThisSite`    | `this site`                                                               | —             |

- The keys go into `packages/ui/src/locales/en.ts`, `pt-BR.ts` and `es.ts`. Every sentence a reader sees is translated. `{component}` (the name the tree gave, cut to 64 characters), `{path}` (a prop name) and each host in `{hosts}` (at most three, then `+N`) are identifiers and are isolated (`<bdi>` or U+2068/U+2069). The engine's English message is never shown to the reader; it is kept on the notice's `data-issue` for the developer.
- Formatting: none. Numbers, dates and units are formatted by the generated components themselves (a `StatTile` formats its own `value`).

## Responsive

- Container queries: none of its own; components that adapt (a `StatTileGroup`, a `KeyValueList`) carry theirs.
- Narrow (390 px phone, a chat drawer): top-level nodes stack in one column at full width (`min-w-0`), so nothing forces the message wider than the column; a wide component (a chart, a table) scrolls inside itself.
- Touch: each component's own targets (44 px on a coarse pointer).
- Reflow: no horizontal page scroll at 320 px and 200 % zoom; the root is `min-w-0 max-w-full`.

## Examples

### Default

```vue
<script setup lang="ts">
  import GenerativeView from '@aziontech/ui/generative-view'
  import type { GenerativeTree } from '@aziontech/ui/utils/generative'

  const tree: GenerativeTree = [
    {
      component: 'StatTileGroup',
      key: 'traffic',
      props: { ariaLabel: 'Traffic on shop.example.com, last hour' },
      children: [
        {
          component: 'StatTile',
          key: 'requests',
          props: { label: 'Requests', value: 182400, delta: 4.2 }
        },
        {
          component: 'StatTile',
          key: 'hit-ratio',
          props: { label: 'Cache hit ratio', value: 94.2, unit: '%' }
        },
        {
          component: 'StatTile',
          key: 'errors',
          props: { label: 'Error rate', value: 0.3, unit: '%', inverse: true }
        }
      ]
    },
    {
      component: 'KeyValueList',
      key: 'workload',
      props: { ariaLabel: 'Workload details', variant: 'split' },
      children: [
        {
          component: 'KeyValueListItem',
          key: 'name',
          props: { label: 'Workload' },
          children: ['acme-store']
        },
        {
          component: 'KeyValueListItem',
          key: 'domain',
          props: { label: 'Domain' },
          children: ['shop.example.com']
        },
        {
          component: 'KeyValueListItem',
          key: 'status',
          props: { label: 'Status' },
          children: [
            { component: 'StatusIndicator', props: { severity: 'success', label: 'Active' } }
          ]
        }
      ]
    }
  ]
</script>

<template>
  <GenerativeView
    :tree="tree"
    aria-label="Traffic for acme-store"
  />
</template>
```

### Streaming

```vue
<script setup lang="ts">
  import GenerativeView from '@aziontech/ui/generative-view'
  import type { GenerativeTree } from '@aziontech/ui/utils/generative'

  const tree: GenerativeTree = [
    {
      component: 'StatTileGroup',
      key: 'traffic',
      props: { ariaLabel: 'Traffic on shop.example.com, last hour' },
      children: [
        { component: 'StatTile', key: 'requests', props: { label: 'Requests', value: 182400 } },
        {
          component: 'StatTile',
          key: 'hit-ratio',
          props: { label: 'Cache hit ratio', value: 94.2, unit: '%' }
        }
      ]
    },
    {
      component: 'KeyValueList',
      key: 'workload',
      props: { ariaLabel: 'Workload details' },
      children: [
        {
          component: 'KeyValueListItem',
          key: 'name',
          props: { label: 'Workload' },
          children: ['acme-store']
        },
        { component: 'KeyValueListItem', key: 'domain', props: {} }
      ]
    },
    { component: 'Bar' }
  ]
</script>

<template>
  <GenerativeView
    :tree="tree"
    streaming
    aria-label="Traffic for acme-store"
  />
</template>
```

### Invalid

```vue
<script setup lang="ts">
  import GenerativeView from '@aziontech/ui/generative-view'
  import type { GenerativeTree } from '@aziontech/ui/utils/generative'

  const tree: GenerativeTree = [
    { component: 'StatTile', key: 'requests', props: { label: 'Requests', value: 182400 } },
    { component: 'StatTile', key: 'bandwidth', props: { label: 'Bandwidth', value: 'a lot' } },
    { component: 'Marquee', key: 'news', props: { label: 'Latest releases' } }
  ]
</script>

<template>
  <GenerativeView
    :tree="tree"
    aria-label="Traffic for acme-store"
  />
</template>
```
