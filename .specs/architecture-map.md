---
name: architecture-map
category: data
structure: monolithic
status: implemented
stability: preview
spec_version: 1
template: 2
checksum: 5d93ef7b2fb5a5b3dc166107a5fa65a043e2960befecad57caa4044051d30c1f
created: 2026-12-02
last_updated: 2026-12-02
---

# ArchitectureMap — Component Spec

## Purpose

A map of a customer's whole architecture: the people, devices, bots and attackers that connect on one side, Azion in the middle, and the clouds, runtimes, databases and storage behind it on the other. The page passes `nodes`, `groups` and `edges`; the map lays out the columns, frames each cloud and lights the path through a selected node.

## When to use

- Showing everything a customer runs across clouds, and how traffic reaches it; use `count` for many alike resources.
- Showing an attack path from the internet to a database or a storage bucket.
- Finding what reaches a server without passing through Azion.

## When NOT to use

- The steps of one resource, with metrics, details and bind controls → use `flow-diagram`.
- A small marketing figure laid out by hand, or an official Azion diagram → use `diagram`.
- Locations on a world map → use `network-map`.
- Folders and other trees → use `tree`.

## Related

- `flow-diagram` — one chain of resource cards; this map covers the whole estate in small cards.
- `diagram` — a fixed figure for marketing pages; this map is interactive and lays itself out.

## Best practices

- Put who connects in one group, Azion in one group with `type: 'azion'`, and each cloud in its own group.
- Draw a connection from the node that starts it to the node that answers, so the map reads in one direction.
- Use `severity` on a connection only for a path that carries risk, name the risk with `status`, and write a highlighted path as numbered steps beside the map.
- Start large clouds closed with `v-model:open-keys`; a closed group still shows its worst status.

## Usage

```vue
<script setup>
  import ArchitectureMap from '@aziontech/ui/architecture-map'
  import { ref } from 'vue'

  const selectedKey = ref(null)
  const groups = [
    { id: 'azion', title: 'Azion', type: 'azion' },
    { id: 'aws', title: 'Amazon Web Services', icon: 'az-color az-amazon-web-services' }
  ]
  const nodes = [
    { id: 'users', title: 'Customers', type: 'user' },
    { id: 'attackers', title: 'Attackers', type: 'attacker' },
    { id: 'waf', title: 'WAF', icon: 'az az-waf', group: 'azion' },
    { id: 'store', title: 'Store', type: 'container', group: 'aws' },
    { id: 'orders', title: 'Orders', type: 'database', group: 'aws' }
  ]
  const edges = [
    { from: 'users', to: 'waf' },
    { from: 'attackers', to: 'waf' },
    { from: 'waf', to: 'store' },
    { from: 'store', to: 'orders' }
  ]
</script>

<template>
  <ArchitectureMap
    v-model:selected-key="selectedKey"
    :nodes="nodes"
    :groups="groups"
    :edges="edges"
    aria-label="Store architecture"
  />
</template>
```

## Props

| Prop              | Type                     | Default | Required | JSDoc                                                                                                |
| ----------------- | ------------------------ | ------- | -------- | ---------------------------------------------------------------------------------------------------- |
| `nodes`           | `ArchitectureMapNode[]`  | `[]`    | false    | The people, devices, services and data on the map.                                                   |
| `groups`          | `ArchitectureMapGroup[]` | `[]`    | false    | The clouds, regions, networks and clusters that frame the nodes.                                     |
| `edges`           | `ArchitectureMapEdge[]`  | `[]`    | false    | The connections between nodes or groups; they also decide the columns.                               |
| `highlightedKeys` | `string[]`               | `[]`    | false    | Ids of the nodes on one path, such as an attack path; the rest of the map fades.                     |
| `showControls`    | `boolean`                | `true`  | false    | Shows the zoom controls and the buttons that open and close groups; turn off for a figure on a page. |
| `loading`         | `boolean`                | `false` | false    | Shows a placeholder while the map loads.                                                             |
| `error`           | `string`                 | `''`    | false    | Message of a load that failed; a danger state with this message replaces the map.                    |
| `ariaLabel`       | `string`                 | `''`    | false    | Accessible name of the map. Empty uses the locale catalog (`Architecture map`).                      |

- `ArchitectureMapNode` — `id`, `title`, and optional `type`, `description`, `icon`, `group`, `count`, `status`, `severity`.
- `ArchitectureMapGroup` — `id`, `title`, and optional `type`, `icon`, `group` (a group inside a group), `dashed`.
- `ArchitectureMapEdge` — `from`, `to`, and optional `label`, `severity`, `step` (a numbered badge on the line) and `dashed` (a reply, an async or third-party call).
- `ArchitectureMapLayout` — `auto`, `graph` or `list`.
- `ArchitectureMapType` — 71 kinds in eight jobs (people and devices, edge and network, places, compute, data, security, operations, business); each has an icon, `provider` stands for any vendor that is not Azion.

## v-model

| Model                  | Type                          | Default     | Emits                | Notes                                                                       |
| ---------------------- | ----------------------------- | ----------- | -------------------- | --------------------------------------------------------------------------- |
| `v-model:selected-key` | `string \| null`              | `null`      | `update:selectedKey` | Id of the selected node. Open its details in a panel beside the map.        |
| `v-model:layout`       | `'auto' \| 'graph' \| 'list'` | `'auto'`    | `update:layout`      | `auto`: graph when wide, list when narrow. Set by the switch under the map. |
| `v-model:open-keys`    | `string[] \| undefined`       | `undefined` | `update:openKeys`    | Ids of the open groups. `undefined` opens every group.                      |

## Events

| Event   | Payload               | Notes                                                                                      |
| ------- | --------------------- | ------------------------------------------------------------------------------------------ |
| `retry` | `(event: MouseEvent)` | The Try again button of the failed state was pressed. It shows only when the page listens. |

## Slots

| Slot      | Scope                                                   | Notes                                                                                       |
| --------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `empty`   | —                                                       | Replaces the empty state shown when there are no nodes.                                     |
| `actions` | `{ item: ArchitectureMapNode \| ArchitectureMapGroup }` | Controls at the end of a node or a group header, such as a + that adds a resource below it. |

## States

- **Layout.** Connections decide the columns, inside every group and between groups. A connection that skips a column takes a lane through it, so one that skips Azion is drawn around it.
- **Selected and hovered.** The node and everything connected to it stay lit; the rest fades (`data-faded`).
- **Highlighted.** `highlightedKeys` lights a path while nothing is selected or hovered.
- **Azion.** A node inside the `azion` group draws its icon on an orange tile.
- **Closed group.** One card with the number of resources and the worst status; its connections meet at the card.
- **Graph on a phone.** The Graph and List switch shows at every width.
- **Zoom.** Fits down to 80 % (100 % on touch), then scrolls; Fit shows the whole map.
- **Loops.** A connection closing a loop is drawn back, outside the column order.
- `data-state` values: `open` | `closed` on a group; its toggle is a chevron, so + stays free for adding.

## Motion & Animations

| Trigger                 | Animation / Transition                                                        | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback         |
| ----------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------- |
| node hover or selection | `transition-[border-color,opacity] duration-fast-02 ease-productive-entrance` | `fast-02` · `productive-entrance`                      | `motion-reduce:transition-none` |
| connection fades        | `transition-opacity duration-fast-02`                                         | `fast-02`                                              | `motion-reduce:transition-none` |

## Tokens

| Region     | Token (TOKENS.md)                                                                                        |
| ---------- | -------------------------------------------------------------------------------------------------------- |
| node       | `var(--bg-surface)`, `var(--border-default)`, `var(--shape-card)`, `var(--shadow-xs)`                    |
| node text  | `.text-label-sm`, `.text-body-xs`, `var(--text-default)`, `var(--text-muted)`                            |
| group      | `var(--border-default)`, `var(--shape-flat)`, `var(--secondary-mask)` for Azion                          |
| connection | `var(--border-input)`, `var(--accent)` when lit                                                          |
| severity   | `var(--danger-mark)`, `var(--warning-mark)`, `var(--success-mark)`, `var(--info-mark)`                   |
| spacing    | `var(--spacing-2xs)`, `var(--spacing-xs)`, `var(--spacing-sm)`, `var(--spacing-md)`, `var(--spacing-xl)` |
| focus ring | `var(--ring-color)`                                                                                      |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Visible focus: a 2 px ring on every node, button and on the scroll area.
- Keyboard map: `Tab` moves through the nodes and groups in reading order; `Enter` or `Space` selects a node or opens a group; arrow keys scroll the focused map.
- ARIA: the root is a `group` named by `ariaLabel`; each node is a button with `aria-pressed`, and its text names what it connects to, with the connection label and its risk; each group is a named `group` with the same connection text, and its button has `aria-expanded`. The scroll area is a focusable region (`Scrollable map`) only while the map overflows it. The drawn lines are hidden from assistive technology.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): faded entries drop to 50 % and return on focus; each node's text keeps the facts. The resting fade of `highlightedKeys` awaits an owner decision (AM-3).
- Colour is never the only sign: a node's risk is written in its status tag.
- `motion-reduce:transition-none` on every transition.

## Internationalization

| Key                          | English source                           | Override prop |
| ---------------------------- | ---------------------------------------- | ------------- |
| `architectureMap.label`      | `Architecture map`                       | `ariaLabel`   |
| `architectureMap.show`       | `Show {title}`                           | —             |
| `architectureMap.hide`       | `Hide {title}`                           | —             |
| `architectureMap.resources`  | `{count} resource` / `{count} resources` | —             |
| `architectureMap.times`      | `×{count}`                               | —             |
| `architectureMap.over`       | `{name} over {label}`                    | —             |
| `architectureMap.danger`     | `{name}, at risk`                        | —             |
| `architectureMap.warning`    | `{name}, with a warning`                 | —             |
| `architectureMap.viewport`   | `Scrollable map`                         | —             |
| `architectureMap.stepLink`   | `{name} (step {step})`                   | —             |
| `architectureMap.connectsTo` | `Connects to {names}`                    | —             |
| `architectureMap.layout`     | `Map layout`                             | —             |
| `architectureMap.graph`      | `Graph`                                  | —             |
| `architectureMap.list`       | `List`                                   | —             |
| `architectureMap.zoomIn`     | `Zoom in`                                | —             |
| `architectureMap.zoomOut`    | `Zoom out`                               | —             |
| `architectureMap.fit`        | `Fit the map`                            | —             |
| `architectureMap.emptyTitle` | `Nothing on the map yet.`                | —             |
| `architectureMap.loading`    | `Loading the map`                        | —             |
| `architectureMap.errorTitle` | `Couldn't load the map`                  | —             |
| `architectureMap.retry`      | `Try again`                              | —             |

- Formatting: counts follow the locale; the list of connections is joined with `Intl.ListFormat`.

## Right-to-left

- Layout: the columns run from right to left and the connections mirror with them.
- Icons: the icons of the types do not mirror.
- Keyboard: nothing depends on direction.
- User data: titles and descriptions keep their own direction.

## Responsive

- Container queries: the root is a container. From the `xl` container width the columns sit side by side.
- Narrow (≤ 640 px): with `auto` the columns stack, lines are not drawn and each node lists what it connects to; the Graph switch draws the graph instead, which scrolls in its box.
- Touch: on a coarse pointer the map never zooms below 100 %, so every node keeps a 44 px target; it scrolls instead. A tap selects a node.
- Reflow: the map scrolls inside its own box and never widens the page.

## Performance

- Bundle budget: see `architecture-map` in `.size-limit.json`.
- Runtime budget: the columns are computed once per data change; a hover only changes attributes.
- Heavy parts: none. No layout or graph library.

## Examples

- Default — a whole architecture, from people and attackers to clouds and data.
- Attack path — one highlighted path beside its steps. Justified: shows `highlightedKeys`.
- Multi cloud — some clouds start closed. Justified: shows `v-model:openKeys`.
- Origin behind Azion — one app in one cloud behind Azion. Justified: a common shape the pattern starts from.
- Azion native — everything runs on Azion. Justified: a common shape.
- Hybrid — a cloud and a data center over a VPN. Justified: a common shape.
- Migration — another provider, dashed, beside Azion. Justified: shows `provider`.
- API platform — apps and partners to microservices in nested groups. Justified: a common shape.
- AI application — AI Gateway, a vector database and a dashed call to an LLM provider. Justified: shows `dashed`.
- IoT and stores — devices to a stream, a data lake and a warehouse. Justified: a common shape.
- Observability — Data Stream and metrics to monitoring tools. Justified: a common shape.
- Add resources — a + in the `actions` slot adds a resource below a node or inside a group. Justified: shows the `actions` slot.
- Icons — every `type` with its icon. Justified: the types live in the data, not in a prop.
- Loading — the placeholder.
- Empty — nothing on the map.
- Error — a load that failed, with Try again.
- Markdown — the map as a tag in a docs page. Justified: the docs channel.
- Page entry — the map as a scene in page JSON. Justified: the site channel.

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
