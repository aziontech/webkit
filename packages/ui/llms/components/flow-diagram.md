---
title: "Flow Diagram"
description: "The one diagram of the library: a request path, a deployment topology and a whole customer architecture are the same component."
import: "@aziontech/ui/flow-diagram"
structure: composition
stability: ga
url: https://design.azion.run/components/flow-diagram
md_url: https://design.azion.run/components/flow-diagram.md
json_url: https://design.azion.run/components/flow-diagram.json
---

# Flow Diagram

> The one diagram of the library: a request path, a deployment topology and a whole customer architecture are the same component. **Data mode** (`nodes` + `edges`, optional `groups`): edges set the columns, groups frame nodes in clouds, regions and clusters, and each node renders the richest card its data allows (type icon, status, metrics, details, bind controls, the `actions` slot). The reader can select a node to light its path, the page can light one with `highlightedKeys`, and `show-controls` adds a Graph and List switch, zoom and group toggles. **Composed mode**: hand-written parts in the default slot.

- Import (dot notation): `import FlowDiagram from '@aziontech/ui/flow-diagram'`
- Root only (tree-shakeable): `import FlowDiagramRoot from '@aziontech/ui/flow-diagram-root'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [flow-diagram.json](flow-diagram.json)

On this page: [Usage](#usage) · [When to use](#when-to-use) · [When not to use](#when-not-to-use) · [Do](#do) · [Common mistakes](#common-mistakes) · [Related](#related) · [API](#api) · [v-model](#v-model) · [States](#states) · [Accessibility](#accessibility) · [Right-to-left](#right-to-left) · [Responsive](#responsive) · [Internationalization](#internationalization) · [Examples](#examples)

## Usage

```vue
<script setup>
  import FlowDiagram from '@aziontech/ui/flow-diagram'

  const nodes = [
    { id: 'you', title: 'You', description: 'Browser' },
    { id: 'azion', title: 'Azion', status: 'Working', severity: 'success' }
  ]
  const edges = [{ from: 'you', to: 'azion', label: '18 ms' }]
</script>

<template>
  <FlowDiagram :nodes="nodes" :edges="edges" uniform aria-label="Request path" />

  <FlowDiagram aria-label="Build pipeline">
    <FlowDiagram.Node>Commit</FlowDiagram.Node>
    <FlowDiagram.Group label="Checks">
      <FlowDiagram.Node>Unit tests</FlowDiagram.Node>
    </FlowDiagram.Group>
  </FlowDiagram>
</template>
```

The full request path, with a failed hop, is `request-path.vue`; a composed card with `FlowDiagram.Header`, `Title`, `Description`, `Footer` and `Item` is `composed.vue`.

**Three ways in**: the same data renders in Vue, in Markdown (data mode only, `<FlowDiagram aria-label="…" nodes={[…]} edges={[…]} />`; the composed parts stay Vue; `DocMarkdown` loads it as an async chunk; `markdown.vue`) and in page JSON as the `FlowDiagram` scene of a band (`scenes.scene` with `component: "FlowDiagram"` and its `nodes` and `edges` props, such as on `console-showcase-section` with `variant: "diagram"`), never an `_id` of its own (`page-entry.vue`, `page-entry.json`).

The data-mode card is a lazy chunk, so a composed diagram never downloads it.

## When to use

- A request path or pipeline: steps in order joined by connectors.
- A deployment or service topology with status, metrics, details and bind controls.
- A whole customer architecture: users, devices and attackers, Azion, then clouds, runtimes and data (pattern `azion-ui-architecture-maps`).
- An attack path or a request path lit inside a larger architecture (`highlightedKeys`, `step`).
- A screen where people add or remove resources on it (`actions`, `group-actions` slots).

## When not to use

- A marketing architecture drawing from the official library: use `diagram`.
- A numbered set of instructions: use `doc-steps`.

## Do

- Prefer data mode; compose by hand only for markup the card cannot express.
- Join adjacent columns; an edge that skips a column can cross it.
- Put timing or failure on the edge (`label`, `severity`) when the hop failed, on the node when the resource did.
- Use `orientation="horizontal"` for fixed-size scenes and mock-ups.
- Set `:show-ports="false"` on a view-only diagram (a request path on an error page) so it draws no editor-style port squares.
- A one-resource slot puts `flow-diagram-bind` in the `actions` slot.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- On `FlowDiagram.Anchor`: `type` is now `side`.

## Related

- [diagram](diagram.md): the marketing figure (closed drawing library).
- [status-indicator](status-indicator.md): the status dot and text in a node header.

## API

Props, events and slots, with their types and defaults: [flow-diagram/api.md](flow-diagram/api.md).

- Props: `nodes`, `groups`, `edges`, `highlightedKeys`, `showControls`, `align`, `uniform`, `loading`, `error`, `movable`, `showPorts`, `ariaLabel`, `openKeys`, `selectedKey`, `orientation`, `positions`, `zoom`
- Events: `retry`
- Slots: `default`, `actions`, `group-actions`, `empty`

### Parts

- `FlowDiagram.Node`: `@aziontech/ui/flow-diagram-node`
- `FlowDiagram.Group`: `@aziontech/ui/flow-diagram-group`
- `FlowDiagram.Anchor`: `@aziontech/ui/flow-diagram-anchor`
- `FlowDiagram.Header`: `@aziontech/ui/flow-diagram-header`
- `FlowDiagram.Title`: `@aziontech/ui/flow-diagram-title`
- `FlowDiagram.Description`: `@aziontech/ui/flow-diagram-description`
- `FlowDiagram.Footer`: `@aziontech/ui/flow-diagram-footer`
- `FlowDiagram.Item`: `@aziontech/ui/flow-diagram-item`
- `FlowDiagramBind`: `@aziontech/ui/flow-diagram-bind`

## v-model

- **`v-model:openKeys`**: `string[]`, no default. Ids of the open groups and open node details; unbound, every group starts open and every detail closed; bound, it lists exactly what is open.
- **`v-model:selectedKey`**: `string | null`, default `null`. The node the reader selected; its path lights and the rest fades.
- **`v-model:orientation`**: `'horizontal' | 'vertical' | 'responsive'`, default `'responsive'`. A graph (row), a list (column), or a graph only when it fits; the Graph and List switch writes it.
- **`v-model:positions`**: `Record<string, FlowDiagramNodePosition>`, default `{}`. Moved node offsets by node id while `movable` is on. The component stores nothing: the page saves and passes back the record (`arrange.vue` uses `localStorage`); Reset the layout writes `{}`, Undo takes back the last move, and with Snap to the grid on a moved node's corner lands on the 16 px canvas grid.
- **`v-model:zoom`**: `number | null`, default `null`. The graph's zoom, 0.2 to 1.5; `null` fits it to its box (Fit the diagram writes `null`). The zoom controls, the wheel, a pinch and the keys write it, so a page can keep the reader's zoom.

## States

- Untitled node (data mode): a node with no `title` shows its `eyebrow`, or else its `id`, as the title, so its select button or link always has a name; an unbound bindable node keeps the dash.
- List: `data-orientation`, `data-direction` (`row` or `column`, the layout in use), `data-align`, `data-uniform`, `data-labelled` (wider gap for edge labels), `data-stacked` (rail drawn, ports hidden), `data-show-ports` (while `showPorts` is on; without it no port is drawn).
- Node: `data-disabled`, `data-dashed`, `data-terminal`, `data-node-key`, `data-entry` / `data-exit` (ports show only where a connector attaches).
- Data mode (`flow-diagram-map` part): the list's `data-orientation`, `data-labelled` and `data-align`, with `data-row` (graph drawn) or `data-stacked` (list). A data node (`data-map-id`, `data-slot="flow-diagram-node"`) carries `data-severity` (danger and warning tint the border), `data-selected` (accent outline), `data-faded`, `data-disabled`, `data-dashed` and `data-state="open|closed"` for its details; an unbound bindable node (`Not bound`) and a pending bind are dashed. An Azion node draws its icon on an orange tile (`flow-diagram-azion-tile`); `badge` is a primary `Tag`. A group (`flow-diagram-frame`, `data-state="open|closed"`, `data-type`, `data-dashed`) closes to its resource count and worst status. Edges carry `data-severity` (connector in `--<severity>-mark`, default `--accent`), `data-active`, `data-faded`, and a dash array when `dashed`; a `step` draws an orange numbered badge on the edge label.
- Actions: the `actions` slot renders in a raised toolbar (`flow-diagram-title-actions`) at the end of the card's top edge, so the title keeps the whole width. One bordered group like an input group (icon buttons lose border and radius, `--border-default` dividers, focus ring inside), it shows only while the node is selected, a control in it has focus or a bind is pending, never on hover, on any pointer; the scroll area gains top room (`data-actionable`) so it is never clipped.
- Selection: a click on the card outside its controls selects the node, unless the press moved 4 px or more (a drag or a text selection); the title button still toggles it. A click on the empty canvas, or Escape outside the toolbar, clears it. A card that is not movable shows the pointer cursor.
- Moving: with `movable`, a graph node carries `data-movable` (grab cursor) and `data-moving` while dragged (raised above the others); it moves by a CSS `translate`, connectors re-route in the next frame and the box grows to hold it on every side, so a pan or the minimap always reaches it; past the start or top edge it grows once the drag ends, so the canvas stays under the pointer. A move handle (`flow-diagram-move`, `az-move`) sits on the card's top edge. The list never moves nodes.
- Title: rows are one small control high (`min-h-7`) with `--spacing-sm` bottom padding, so an `actions` button sits as far from the divider below as the header text from the border above, and every card keeps one anchor height (connectors stay level).
- Load states: loading, empty and failed share one box at least 15 rem tall (`min-h-60` on the loading scroll area, `data-loading`, and on the state box), so nothing moves when data lands or fails; a loaded diagram keeps its height. While the data-mode chunk is on its way the root draws the nodes as plain cards (`flow-diagram-pending`, `__pending`: type, status and name) in the row or list the map will use, so a page never shows an empty box; when the chunk fails they stay, stacked, as a plain list. Loading: `aria-busy`, skeleton steps, `Loading the diagram` announced at start through the page's one live region (`useAnnouncer`), no status region of its own. Empty (no nodes, no composed steps): the small `EmptyState` (Nothing is connected yet) or the `empty` slot. Failed (`error`, `data-error` on the root, never shown as empty): the `EmptyState` with `severity="danger"` (Couldn't load the diagram, the `error` message under it, `role="alert"`) and a small secondary Try again button when `retry` has a listener; it beats nodes and composed steps, and loading beats it. Not enough data: one node is a diagram (no separate state). It has no filter or search of its own, so no no-match state: a filtering page passes no nodes and puts its no-match copy in the `empty` slot.
- Scroll area (`__viewport`): `data-overflow-start` / `data-overflow-end` while content lies past that inline edge, which it fades, and takes `tabindex="0"` then or whenever its content is taller than it.
- Pan: the graph viewport has no scrollbar (`overflow-hidden`); a graph larger than its box carries `data-pannable` (grab cursor, `touch-action: pan-y`) and pans by dragging the empty canvas (`data-panning`, grabbing cursor), a sideways swipe, Shift and the wheel, or the arrow keys. A vertical wheel scrolls the page; a press that moves 4 px or more is a pan and never clears the selection; dragging a node moves it (`movable`). The list scrolls natively.
- Zoom: with `show-controls`, a bordered group (`flow-diagram-zoom`, `role="group"` named Zoom): Zoom out (disabled at 20%), the level (a button named Reset zoom plus the level, back to 100%), Zoom in (disabled at 150%), Fit the diagram, and Zoom to the selected node (disabled with no selection; zooms to at least 100%, node centred). Control or Command and the wheel, or a trackpad or two-finger pinch, zooms around the pointer or the fingers' midpoint, which stays fixed (`touch-action: pan-y` while it can zoom). A zoom re-measures, so the graph pans once larger than its box. Without `show-controls` (a figure) the wheel, a pinch and the keys never zoom it. A node selected from outside (`v-model:selectedKey`) is scrolled into view.
- Controls: the controls float over the canvas bottom (`flow-diagram-controls`, `pointer-events` only on them), with a bottom inset (`data-controls`) so the last row clears: the Graph and List switch, the zoom group and, with `movable`, a second bordered group (`flow-diagram-arrange`, named Arrange): Undo (disabled with nothing to undo), Snap to the grid (`aria-pressed`, on by default), Reset the layout (disabled until a node moved) and Lock (`aria-pressed`; nodes stay put, move handles hide, Undo disabled). Every group is 32 px high.
- Margin: with `show-controls`, the graph keeps a `--size-12` margin on every side, counted in the fit, so no zoom or pan cuts a node at an edge and the last nodes clear the controls and the minimap.
- Menu: with `show-controls`, a right click, Shift + F10, the Context Menu key or a long press on the graph opens a `ContextMenu` named Diagram actions (`__menu`): first, for a node or frame under its name, Zoom to plus its name, Show or Hide its details (a node with details) or its group (a frame) and, with `movable`, Put plus its name back in place (a moved node); then Fit the diagram and Zoom to 100%; with `movable`, an Arrange group of Snap to the grid and Lock (checkbox rows) and Reset the layout once a node moved. The list and a diagram without controls keep the browser menu.

- Its root carries `data-plain-ground`, so a `Texture` beside it hides itself and the texture-backdrop check blocks placing it on a textured band (a texture is a backdrop for text only).

## Accessibility

- Root `role="group"` named by `ariaLabel`. Composed steps are a native `ul` of `li`; a data-mode group is a `section role="group"` named by its title.
- Connectors, ports and edge labels are `aria-hidden`; every data-mode node carries the sentence of what it connects to (visible in the list, `sr-only` in the graph).
- A node title is a toggle button (`aria-pressed`) that selects the node and lights its path, or a link when the node has `href`; Escape clears the selection. A group toggle is an `IconButton` with `aria-expanded`, named Show or Hide plus the group title.
- `Tab` reaches the title, the actions, the Details toggle (`aria-expanded`, closed details `inert`), copy and bind controls, the group toggles and the controls row; `Enter` and `Space` select. The scroll area is a focusable named region only when it overflows (and in the server markup until measured), and with `show-controls` whenever it can zoom. Focused in the graph, the arrow keys pan it 40 px a press, `+`, `-` and `0` zoom around the centre, Shift + 1 fits and Shift + 2 zooms to the selection (in `aria-keyshortcuts` on Fit the diagram and Zoom to the selected node). With `movable`, Control or Command and Z undoes the last move and adding Shift, or Control and Y, redoes it, anywhere in the canvas but a text field; it obeys the `ConfigProvider` `keyboardShortcuts` switch, and Undo carries `aria-keyshortcuts` only while shortcuts are on. The minimap is `aria-hidden` (it repeats the canvas the keys move). Shift + F10 or the Context Menu key opens the diagram menu for the focused node or the canvas, which follows the `ContextMenu` keyboard map (arrows move, `Enter` picks, `Escape` closes and returns focus).
- Moving: the mouse drags a node from anywhere but its controls; touch and pen drag from the move handle only, so a swipe still pans the canvas. The handle is a button named Move plus the node name (`aria-keyshortcuts`): arrow keys move 16 px, Shift + arrow 64 px (on the grid while Snap to the grid is on), Escape cancels a drag (WCAG 2.5.7). Its touch target is 44 px on a coarse pointer.
- Fading is by colour, never opacity, so every text keeps WCAG AA and APCA contrast: a faded node or edge label (text, figures, step badge) takes a `--border-muted` border and `--text-muted` text (no severity colour on the label), a faded node icon goes to half strength and a faded step badge sits on `--bg-surface-raised`. Faded connectors and ports drop to 25%. Status is a dot plus text; focus ring `--ring-color`; every transition has `motion-reduce:transition-none`.

## Right-to-left

- Logical utilities only; the engine reads `direction`, mirrors elbows and ports, and puts the rail and its labels on the inline start. The overflow fade reads the scroll offset as a magnitude and flips its gradient under `rtl:`. Titles, descriptions, field values and item values keep `dir="auto"` for their own text and align with `text-align: match-parent` (with the `-webkit-` form), so an English subtitle on a right-to-left page aligns with its title and icon.

## Responsive

- Data mode: `responsive` measures the graph (a ResizeObserver on the box and the canvas, re-checked on a resize or a data change) and draws it when the whole row fits at 80% zoom or the box is at least 64rem wide; otherwise the list stacks nodes and groups in reading order, each naming what it connects to (`__targets`: label, step, risk), so every edge reads on a phone.
- The graph fits down to 80% zoom, then pans (manual zoom 20% to 150%). On a coarse pointer it starts at 100%, pans with a sideways drag and zooms with two fingers; a vertical swipe scrolls the page.
- The root is a flex column the canvas grows into: give the diagram a height, or `class="flex-1"` in a flex column, and the canvas fills it, graph centred, controls on its bottom edge (an immersive canvas).
- `horizontal` always draws the graph; `vertical` always shows the list, capped at `var(--container-xl)` and centred.
- `uniform` gives every data card one width in the graph (`--size-60`, against `--size-56` without it) and one height in the graph and the list (the request path of the error page).
- Composed mode keeps its own row and rail: the row stays only when every step fits, the rail is capped at `var(--container-xl)`, and an overflowing row fades the edge that still has content, in the text direction (`data-overflow-start`, `data-overflow-end`).

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `flowDiagram.label` | Diagram | `ariaLabel` |
| `flowDiagram.notBound` | Not bound | node `status` |
| `flowDiagram.bind` / `change` / `remove` / `create` / `apply` / `cancel` | Bind {kind} / Change {kind} / … / Cancel | — |
| `flowDiagram.pending` / `existing` / `noOptions` / `copy` | Pending / Existing / No options yet. / Copy {field} | — |
| `flowDiagram.details` | Details | — |
| `flowDiagram.connectsTo` / `over` / `stepLink` / `danger` / `warning` | Connects to {names} / {name} over {label} / {name} (step {step}) / {name}, at risk / {name}, with a warning | — |
| `flowDiagram.show` / `hide` / `resources` / `times` | Show {title} / Hide {title} / {count} resources / ×{count} | — |
| `flowDiagram.layout` / `graph` / `list` / `zoom` / `zoomIn` / `zoomOut` / `resetZoom` / `fit` / `viewport` | Diagram layout / Graph / List / Zoom / Zoom in / Zoom out / Reset zoom, now {level} / Fit the diagram / Diagram canvas | — |
| `flowDiagram.focusSelection` / `arrange` / `undo` / `lock` / `move` / `resetLayout` | Zoom to the selected node / Arrange / Undo the last move / Lock the nodes in place / Move {name} / Reset the layout | — |
| `flowDiagram.snap` / `menu` / `zoomTo` / `putBack` / `actualSize` | Snap to the grid / Diagram actions / Zoom to {name} / Put {name} back in place / Zoom to 100% | — |
| `flowDiagram.emptyTitle` / `loading` | Nothing is connected yet / Loading the diagram | `empty` slot |
| `flowDiagram.errorTitle` / `retry` | Couldn't load the diagram / Try again | — |

- Formatting: the connection list uses `Intl.ListFormat` (unit) through `useLocale`; metrics and labels arrive formatted.

## Examples

24 examples: Default, Loading, Empty, Error, Node types, Composed, Request path, Arrange, Highlight, Attack path, Multi cloud, Edit architecture, Architecture, Topology, Origin behind azion, Azion native, Hybrid, Migration, API platform, AI application, Iot and stores, Observability, Markdown, Page JSON. Each one with its summary and code: [flow-diagram/examples.md](flow-diagram/examples.md).
