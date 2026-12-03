---
name: generative-view
category: ai
structure: monolithic
status: implemented
stability: preview
spec_version: 1
template: 2
checksum: 64c779a41b66ee967d351dc1d09542918ff8596fadcc50134fd41365a5a9b4fb
created: 2026-12-03
last_updated: 2026-12-03
---

# GenerativeView — Component Spec

## Purpose

Draws a view a model wrote as data: a `GenerativeTree` (an array of `{ component, props, children, key, action }` nodes, the page-JSON scene shape plus `key` and `action`, decisions GU-1 and GU-8) rendered with real Azion UI components taken only from the generative catalog. It is the declarative level of generative UI in Azion UI, between the controlled level (the app maps a tool to its own component in the AiChat `tool` and `structured` slots) and the open-ended level (`mcp-app-frame` runs a widget's own HTML in a sandbox). The model never writes markup or code here: it names catalog components and gives their props as JSON, the view checks every node against the catalog's JSON Schema with the shared engine (`validateGenerativeTree` from `@aziontech/ui/utils/generative`, decision GU-4), draws what is valid, holds a placeholder for what is still streaming, and puts a small notice in place of what is not. A node with an `action` (a `Button`) emits `action` to the app, which checks it against its own allow-list; the view never runs anything (decision GU-10).

Unlike `site-page` (the marketing page renderer: trusted page JSON written by an author, page sections and a page frame), the tree here is written at run time by a model and is untrusted, it holds content components rather than page sections, and it carries actions. Unlike `mcp-app-frame`, nothing the model sends is executed: only Azion UI components the app already ships are drawn, so the view matches the theme, the tokens and the accessibility of the rest of the screen.

Benchmarks, and what we take from each:

- **A2UI** (Google's agent-to-UI format): the client owns a catalog of trusted components and the agent can only name them; user actions go back as events, never as code; a surface updates incrementally while the agent streams. We take all three. We leave its flat, id-linked component list and its separate data-model binding: our core format is the nested scene tree the site and the docs already use, and A2UI enters through an adapter at the edge (`@aziontech/ui/utils/a2ui`, decisions GU-2 and GU-12).
- **json-render** (Vercel Labs): a catalog with a schema per component constrains what the model may emit, the tree renders progressively while it streams, and actions are named in the catalog and handled by the app. We take the catalog as the guardrail, progressive render and named actions. We leave its Zod runtime dependency (our engine is in-house, GU-4) and its expression language for data binding and visibility: a node's props are plain JSON.
- **Vercel AI SDK generative UI**: a tool's result is mapped to a component in the chat. That is our controlled level (the AiChat `tool` slot, decision GU-6); this component is what an app draws in that slot for the `render_ui` tool (decision GU-11). We leave server-component streaming, which needs a React server.
- **CopilotKit**: a render function per tool and a human-in-the-loop step before a sensitive action. We take the approval step (a sensitive action goes through `tool-approval` in the app). We leave front-end actions that run code the moment the model asks: here an action is only an event.

Threat model. The tree is hostile: it comes from a model that hostile content (a web page, a document, a tool result) may have steered.

- **Components**: only names the catalog lists are drawn, each through a loader the package ships; an unknown name is a notice, never a dynamic `import()` built from the name, never a global component lookup, never a native element.
- **Props**: every prop is checked against the entry's JSON Schema (`additionalProperties: false`, so a prop the schema does not list is an issue). As a second line, whatever the catalog says, the view never binds a prop named `class`, `style`, `ref`, `key`, `is`, `innerHTML`, `outerHTML`, `textContent`, `srcdoc`, `formaction`, `action`, `poster` or `xlink:href`, or any name that starts with `on` in any case (Vue reads `on` followed by any non-lower-case character as a listener, and a lower-case `onclick` would fall through to an element as an inline handler), so a catalog an app writes by hand cannot open an event handler, a style or raw HTML to the model.
- **Text**: a string child is rendered as a Vue text node and a string prop as a prop; nothing goes through `v-html`, so markup in model text shows as literal text. The component name in a notice is shown as text inside `<bdi>`, cut to 64 characters.
- **URLs**: every string prop named `href`, `src` or `url`, or ending in `Href`, `Src` or `Url`, must pass `safeHref` (`safeWebUrl` for `src` and `*Src`); a node with an unsafe URL is an issue and renders a notice. Components that render links keep their own `safeHref` check as well.
- **Size**: the engine's limits on depth, node count and text length apply (the view adds none of its own); a tree over a limit renders one notice for the whole view, never a partial tree.
- **Actions**: only a node whose catalog entry is `actionable` may carry an `action` (otherwise it is an issue); the view emits the action and the node, and the app decides. Treat `action.args` as untrusted input to the tool it names.
- **Failure isolation**: each node renders inside its own error boundary, so a component that throws on odd props replaces only that node with a notice, never the message or the page.
- Out of scope: what the app does with an `action` (check `action.name` against an allow-list, check the arguments, and send a sensitive one through `tool-approval`), and the trust of a catalog the app passes in (the app's catalog is trusted; the model's tree is not).

## When to use

- A model answers with a view, not just text: the metrics it read as stat tiles, a resource's details as a key-value list, a short comparison as a chart, a next step as buttons.
- Drawing the `render_ui` tool's input (`{ tree }`) in the AiChat or AiChatDrawer `tool` slot, or a structured answer whose data is `{ tree }` in the `structured` slot (decision GU-11).
- Any screen that receives a component tree from an agent, an MCP server or a workflow at run time and must draw it with the app's own design system, safely.

## When NOT to use

- A tool whose result the app already knows how to show → draw the app's own component in the AiChat `tool` slot (the controlled level); no tree needed.
- HTML or a remote app a tool returns → `mcp-app-frame`.
- A marketing page stored as page JSON → `site-page`.
- Plain or Markdown text from a model → `streaming-response`.
- The record of a tool call (name, input, output, status) → `tool-call`; the generated view sits after it.
- A screen authored by a person or a coding agent → write the Vue with the components themselves.

## Related

- `tool-call` — the row that records the `render_ui` call; the generated view sits right after it.
- `tool-approval` — ask the reader before the app runs a sensitive action the view emitted.
- `mcp-app-frame` — the open-ended counterpart for HTML widgets.
- `site-page` — the author-written page renderer; both resolve components through the scene registry.
- `streaming-response` — the model's text, beside or before the view.

## Best practices

- Pass the app's allow-list to the model too: tell it which actions exist (the MCP `get_generative_catalog` tool describes the catalog and how to write a tree), and check every emitted `action.name` against the same list before running anything.
- Route an action that changes something (deploy, delete, pay) through `tool-approval`; run a read-only one directly.
- Set `streaming` while the tree is still arriving and clear it when the tool call or the structured part completes, so incomplete nodes hold a placeholder instead of a notice.
- Give each node a `key` in the prompt's examples; a streamed node then keeps its identity, its focus and its state as it grows.
- Narrow the catalog for a task (pass a subset as `catalog`) rather than widening the shipped one; never add a component to a catalog because a model asked for it.
- Keep the answer's meaning in text as well: the view shows data, the message says what it means.
- Set `ariaLabel` to what the view is (`Traffic for acme-store`); the default only says it was generated.

## Usage

```vue
<script setup>
  import { ref } from 'vue'
  import GenerativeView from '@aziontech/ui/generative-view'

  const tree = [
    {
      component: 'StatTileGroup',
      props: { ariaLabel: 'Traffic, last hour' },
      children: [
        { component: 'StatTile', key: 'requests', props: { label: 'Requests', value: 182400 } },
        { component: 'StatTile', key: 'hit-ratio', props: { label: 'Cache hit ratio', value: 94.2, unit: '%' } }
      ]
    },
    {
      component: 'Button',
      key: 'purge',
      props: { label: 'Purge cache', variant: 'outline' },
      action: { name: 'purge_cache', args: { domain: 'shop.example.com' } }
    }
  ]

  const allowedActions = ['purge_cache']
  const requested = ref('')

  const onAction = (event, action) => {
    if (!allowedActions.includes(action.name)) return
    requested.value = action.name
  }
</script>

<template>
  <GenerativeView
    :tree="tree"
    aria-label="Traffic for acme-store"
    @action="onAction"
  />
  <p v-if="requested">Requested: {{ requested }}</p>
</template>
```

## Props

| Prop        | Type                | Default     | Required | JSDoc                                                                                                                     |
| ----------- | ------------------- | ----------- | -------- | ------------------------------------------------------------------------------------------------------------------------- |
| `tree`      | `GenerativeTree`    | —           | true     | The view the model wrote: catalog components with their props as JSON, drawn in order.                                    |
| `catalog`   | `GenerativeCatalog` | `undefined` | false    | The components the model may use. Without it the view loads the shipped catalog, `@aziontech/ui/catalog/generative.json`. |
| `streaming` | `boolean`           | `false`     | false    | The tree is still arriving: incomplete nodes hold a placeholder instead of a notice, and the view is marked busy.         |
| `ariaLabel` | `string`            | `''`        | false    | Accessible name of the view, such as Traffic for acme-store. Empty uses the built-in `Generated view`.                    |

Types: `GenerativeTree`, `GenerativeNode`, `GenerativeAction` and `GenerativeCatalog` come from `@aziontech/ui/utils/generative` (decision GU-9); the component exports `GenerativeViewProps`.

## Events

| Event    | Payload                                                                                | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| -------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `action` | `(event: MouseEvent \| KeyboardEvent, action: GenerativeAction, node: GenerativeNode)` | An activation event: the reader activated a node that carries an `action` (an actionable catalog component, such as `Button`). The app checks `action.name` against its allow-list; the view runs nothing. The view listens to the activation event each actionable entry declares (`Button` → `click`, a `MouseEvent` also when `Enter` or `Space` activates it); `KeyboardEvent` covers an actionable component that activates on a key. Not emitted while the node is `disabled` or `loading`, or while the node is pending. |

## Slots

_No slots._ Everything the view draws comes from the tree; a consumer who wants its own markup for a tool uses the AiChat `tool` slot instead of this component.

## Exposed

_Nothing._

## States

- **Root** — a `div` carrying `v-bind="$attrs"`, the consumer `class` merged with `cn`, `data-slot="generative-view"` and the `data-testid` fallback `generative-view`; the notices and placeholders it draws carry their own `data-slot` and `${testId}__<part>` ids.
- **Valid** — every node that passes the engine renders as its catalog component, its props bound, its string children as text and its node children drawn into its default slot, recursively. Nodes render without wrappers, so a `StatTileGroup` lays out its `StatTile` children directly. A node keys on its `key` when it is unique among its siblings, otherwise on its index.
- **Pending** (`streaming` true) — the engine runs with `{ partial: true }`. A node that passes the partial check but not the full one (a required prop has not arrived yet), and the last node of the tree in reading order whatever its issue (its name or props may still be cut off), render a `Skeleton` sized for that component (`data-slot="generative-view-pending"`, `${testId}__pending`): the placeholder height and width per catalog component live in the view's `lib/`, with one 2.5rem full-width block for a component that has none. The root carries `data-streaming` and `aria-busy="true"`. A node with any other issue renders its notice even while streaming. When `streaming` turns false the full check runs and every node is valid or a notice.
- **Loading the catalog** — when `catalog` is not passed and the shipped catalog has not loaded yet, every top-level node is pending (whatever `streaming` says) until it arrives; it is fetched once per page and shared.
- **Catalog load failure** — when the shipped catalog fails to load, one notice for the whole view, titled `generativeView.catalogErrorTitle` with the text `generativeView.catalogErrorIssue`, and no node is drawn, whatever `streaming` says. A failed load is not cached: the next mount or the next change of `tree` tries again.
- **Invalid node** — an `Alert` in that node's place (`severity="warning"`, `size="small"`, `role="status"` so it is polite, `data-slot="generative-view-issue"`, `${testId}__issue`), titled with the component name (`{component} can't be shown`) and, as its text, the translated `generativeView.invalidIssue` naming the prop the first issue is about (`Check {path}.`, the last segment of the engine's JSON path, such as `value`; when the issue is about the node itself and its path has no prop segment, the notice has no text). The engine's own message (English, written by the engine, never a value from the tree, never the raw JSON) goes on the notice as `data-issue` and, in development, to the console, so the app's developer sees the exact problem while a reader sees a translated sentence. Its children are not drawn. Siblings render normally.
- **Unknown component** — a name the catalog does not list: the same notice, titled `{component} isn't available here`, with the text `generativeView.unknownIssue`.
- **Load failure** — a catalog component whose loader rejects: the same notice, titled `{component} couldn't be loaded`, with the text `generativeView.loadErrorIssue`.
- **Render failure** — a component that throws while rendering: the error boundary of that node replaces it with the same notice, titled `{component} can't be shown`, with the text `generativeView.renderErrorIssue`, and the error does not propagate (in development it goes to the console).
- **Too large** — a tree over the engine's limits: one notice for the whole view, titled `This view is too large to show` with no text, and no node is drawn.
- **Empty** — an empty tree with `streaming` false renders the root with no content and no role, carrying `data-empty`, so nothing is announced and nothing takes space. The view does not draw an `EmptyState`: the tree is part of a message whose text carries the answer, and an empty-result notice would claim "no data" where the model only drew nothing; an app that needs one checks `tree.length` itself. An empty tree with `streaming` true renders one pending block.
- **Actions** — a valid node with an `action` keeps its component's own states (`disabled`, `loading` from its props); a pending node's control is not drawn, so no action can fire from a half-written node.
- The view has no `disabled`, `readonly`, `invalid`, `loading` prop or open/closed state of its own; `streaming` is its loading state.

## Motion & Animations

| Trigger             | Animation / Transition | Token     | Reduced-motion fallback   |
| ------------------- | ---------------------- | --------- | ------------------------- |
| pending shimmer     | `Skeleton`             | component | handled by `Skeleton`     |
| a node's own motion | the catalog component  | component | handled by each component |

The view adds no motion of its own.

## Tokens

| Region                      | Token                                 |
| --------------------------- | ------------------------------------- |
| stack gap between top nodes | `var(--layout-group-gap)`             |
| pending                     | `Skeleton` tokens                     |
| notice                      | `Alert` tokens (`severity="warning"`) |

The root draws no border, fill or radius: each node is its own surface.

## Theme gaps

_None._

## Accessibility (WCAG 2.1 AA)

- Role: whenever the view has content or is streaming, the root is named. With `ariaLabel` set it is a `role="region"` landmark with that name, so a screen-reader user can find and skip the generated view; with `ariaLabel` empty it is a `role="group"` named `generativeView.label`, so a conversation holding several unnamed views never repeats one landmark name (axe `landmark-unique`). An empty, finished view has no role.
- Keyboard map: the view intercepts no key. `Tab` moves through the generated components in reading order (a `Button` is a native button, so `Enter` and `Space` activate it and emit `action`); every other key belongs to the component that has focus.
- Visible focus: each component draws its own ring token; the view adds no focusable element.
- ARIA: `aria-busy="true"` while `streaming`, so screen readers wait for the finished view; the pending `Skeleton` is `aria-hidden`; a notice is an `Alert` with `role="status"` (polite), so an invalid node never interrupts. Announcing the finished answer is the `Conversation`'s job, as for `streaming-response`; the view announces nothing itself.
- Headings: the view adds none; generated components keep their own heading levels.
- Contrast: only the components' own token pairs; the notice keeps the `Alert` warning pair.
- Motion: none of its own; each component and `Skeleton` pair theirs with `motion-reduce`.
- Touch target: each component's own (TT01).

## Internationalization

| Key                                | English source                                         | Override prop |
| ---------------------------------- | ------------------------------------------------------ | ------------- |
| `generativeView.label`             | `Generated view`                                       | `ariaLabel`   |
| `generativeView.invalidTitle`      | `{component} can't be shown`                           | —             |
| `generativeView.invalidIssue`      | `Check {path}.`                                        | —             |
| `generativeView.unknownTitle`      | `{component} isn't available here`                     | —             |
| `generativeView.unknownIssue`      | `This view can only show components from its catalog.` | —             |
| `generativeView.loadErrorTitle`    | `{component} couldn't be loaded`                       | —             |
| `generativeView.loadErrorIssue`    | `Try again later.`                                     | —             |
| `generativeView.renderErrorIssue`  | `Its data couldn't be drawn.`                          | —             |
| `generativeView.tooLargeTitle`     | `This view is too large to show`                       | —             |
| `generativeView.catalogErrorTitle` | `This view couldn't be loaded`                         | —             |
| `generativeView.catalogErrorIssue` | `Try again later.`                                     | —             |

- The keys go into `packages/ui/src/locales/en.ts`, `pt-BR.ts` and `es.ts`. Every sentence a reader sees is translated. `{component}` (the name the tree gave, cut to 64 characters) and `{path}` (a prop name) are identifiers and sit inside `<bdi>`. The engine's English message is never shown to the reader; it is kept on the notice's `data-issue` for the developer.
- Formatting: none. Numbers, dates and units are formatted by the generated components themselves (a `StatTile` formats its own `value`).

## Right-to-left

- Layout: the root is a column stack; no physical utility. Each component handles its own direction.
- Icons: the notice's icon is not directional.
- Keyboard: none of its own; components map their own arrow keys.
- User data: the component name and the prop name in a notice sit in `<bdi>`; text the model wrote is passed to the components, which isolate it as they do for any data.

## Responsive

- Container queries: none of its own; components that adapt (a `StatTileGroup`, a `KeyValueList`) carry theirs.
- Narrow (390 px phone, a chat drawer): top-level nodes stack in one column at full width (`min-w-0`), so nothing forces the message wider than the column; a wide component (a chart, a table) scrolls inside itself.
- Touch: each component's own targets (44 px on a coarse pointer).
- Reflow: no horizontal page scroll at 320 px and 200 % zoom; the root is `min-w-0 max-w-full`.

## Performance

- Bundle budget: at most 10 KB gzip for the `generative-view` entry, excluding Vue and every catalog component; it includes `Skeleton`, the validation engine and the loader map, and loads `Alert` on demand the first time a notice renders, so a valid tree never pulls it in; recorded in `.size-limit.json`.
- Lazy parts: importing the view pulls in no catalog component. Each component is loaded by name the first time a tree names it, through the scene registry (`src/assets/scene-registry.ts`) where it already has a loader and through thunks the view adds the same way for the rest, cached per page; a component test fails when a catalog entry has no loader. The shipped catalog JSON is loaded on demand too, only when `catalog` is not passed.
- Runtime budget: the tree is validated once per change; while `streaming`, at most once per animation frame. Validating and drawing a 200-node tree takes under 16 ms after its components have loaded.

## Examples

The view is app-only (Vue): a docs or site page draws the same components directly, as their Markdown tags or page-JSON scenes, so there is no Markdown or page-JSON form of the view itself.

- Default (`default.vue`) — a tree with a `StatTileGroup` of three `StatTile`s (acme-store traffic on shop.example.com) and a `KeyValueList` of a workload's details.
- Streaming (`streaming.vue`) — a partial tree with `streaming` set: the first tiles drawn, a tile missing its required props and a cut-off last node shown as placeholders. Justified: `streaming` is the view's loading state.
- Invalid (`invalid.vue`) — a valid tile beside a node with a prop of the wrong type and a component the catalog does not list, each replaced by its notice. Justified: the notice is the state the threat model defines, and the example shows it never breaks the rest of the view.
- Actions (`actions.vue`) — `Button` nodes with actions, an allow-list in the example that runs one, ignores an unknown name, and shows what ran. Justified: `action` is the view's only event and the allow-list is its contract.

## Constraints — DO NOT

<!-- This block is injected VERBATIM into every sub-agent prompt.
     spec-validator rejects the spec if this block is missing or shorter than the template. -->

- Do not add props beyond the Props table above. If you need a prop that is not listed, emit `BLOCKED: missing prop <name>` and stop — do not invent.
- Do not add events beyond the Events table above. Same rule for slots and sub-components.
- Do not invent imports. Every `@aziontech/ui/*` path must exist in `packages/ui/package.json#exports`. Every relative import must resolve to a real file. Every npm package must be installed.
- Do not use HEX/RGB/HSL colors, Tailwind palette names (e.g. `bg-blue-500`), raw typography classes (e.g. `text-sm`), `any`, `@ts-ignore`, or `class` inside `defineProps`.
- Do not install or import positioning/animation libraries (`@floating-ui/*`, `popper.js`, `tippy.js`, `gsap`, `framer-motion`, `motion`, `@vueuse/motion`, `@formkit/auto-animate`, drag-drop runtimes, scroll virtualization libs). Use CSS + Vue primitives (`<Teleport>`, `<Transition>`). See `contributing/rules/dependencies.md`.
- Do not improvise animations. Every `animate-*` / `transition-*` class must come from `packages/theme/src/tokens/primitives/animations/animate.js`; every motion-bearing class pairs with `motion-reduce:*` on the same class string; no component-local `@keyframes`.
- Do not create class presets in JavaScript (`const kindClasses = {...}`, `const sharedClasses = [...]`, `const sizeClasses = {...}`, `const rootClasses = computed(...)`). Variants live on `data-*` attributes consumed by Tailwind `data-[attr=value]:`. All utilities live inline on the root element's `class` attribute. No `<style>` block, no component-local `.css`/`.scss`. See `contributing/rules/styling.md`.
- Do not inherit artifacts as-is from another design system, Figma file, library, or pre-existing `CONTRACT.md` / `README.md`. Rewrite to our conventions. See `contributing/rules/migration.md`.
- Do not add Figma references to examples. No Figma URLs or node IDs in `examples/<name>/` files or `examples.json`. The Figma link is owned by `<name>.figma.ts` (Code Connect). See `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not add examples beyond Default + Variants + Sizes + state examples (`Loading`, `Disabled`) for the props the component actually declares, unless the spec's "Examples" section explicitly justifies the addition. Do not split Variants/Sizes into one-example-per-variant — the composite examples are the canonical pattern.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
