---
name: flow-diagram
category: data
structure: composition
status: implemented
spec_version: 20
template: 2
checksum: 82c623f2e583e6936fab4b7d2868dba3cf960a2a1e05e7ccdd72f62a5736b620
created: 2026-06-25
last_updated: 2026-12-22
---

# FlowDiagram — Component Spec

## Purpose

The one diagram of the library (owner decisions RV-Y1, 2026-11-18, and AM-8, 2026-12-03): a request path, a deployment topology and a whole customer architecture are the same component. **Data mode** (`nodes` + `edges`, optional `groups`): edges set the columns, groups frame nodes in clouds, regions and clusters, and each node renders the richest card its data allows (type icon, status, metrics, details, bind controls, the `actions` slot). The reader can select a node to light its path, the page can light one with `highlightedKeys`, and `show-controls` adds a Graph and List switch, zoom and group toggles. **Composed mode**: hand-written parts in the default slot.

## When to use

- A request path or pipeline: steps in order joined by connectors.
- A deployment or service topology with status, metrics, details and bind controls.
- A whole customer architecture: users, devices and attackers, Azion, then clouds, runtimes and data (pattern `azion-ui-architecture-maps`).
- An attack path or a request path lit inside a larger architecture (`highlightedKeys`, `step`).
- A screen where people add or remove resources on it (`actions`, `group-actions` slots).

## When NOT to use

- A marketing architecture drawing from the official library: use `diagram`.
- A numbered set of instructions: use `doc-steps`.

## Related

- `diagram`: the marketing figure (closed drawing library).
- `status-indicator`: the status dot and text in a node header.

## Best practices

- Prefer data mode; compose by hand only for markup the card cannot express.
- Join adjacent columns; an edge that skips a column can cross it.
- Put timing or failure on the edge (`label`, `severity`) when the hop failed, on the node when the resource did.
- Use `orientation="horizontal"` for fixed-size scenes and mock-ups.
- Set `:show-ports="false"` on a view-only diagram (a request path on an error page) so it draws no editor-style port squares.
- A one-resource slot puts `flow-diagram-bind` in the `actions` slot.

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

**Three ways in** (decision RV-F2-1, rule `azion-ui-content-channels`): the same data renders in Vue, in Markdown (data mode only, `<FlowDiagram aria-label="…" nodes={[…]} edges={[…]} />`; the composed parts stay Vue; `DocMarkdown` loads it as an async chunk; `markdown.vue`) and in page JSON as the `FlowDiagram` scene of a band (`scenes.scene` with `component: "FlowDiagram"` and its `nodes` and `edges` props, such as on `console-showcase-section` with `variant: "diagram"`), never an `_id` of its own (`page-entry.vue`, `page-entry.json`).

The data-mode card is a lazy chunk, so a composed diagram never downloads it.

## Sub-components

- `flow-diagram-node`: one step: a label box, a card when it holds a `Title`, or `unstyled`. Props `value` (identity for edges), `disabled`, `unstyled`, `terminal`, `dashed`.
- `flow-diagram-group`: parallel nodes stacked in one step (was `Parallel` and a topology level). Prop `label` (hidden).
- `flow-diagram-anchor`: where a connector touches. Prop `side`.
- `flow-diagram-header`: props `icon`, `eyebrow`, `status`, `severity`.
- `flow-diagram-title`: prop `href`; `actions` slot. Every title row is one control high with `--spacing-sm` below it, so a button keeps that space to the divider or border below and rows with and without controls line their connectors up.
- `flow-diagram-description`, `flow-diagram-footer`, `flow-diagram-item` (prop `label`).
- `flow-diagram-bind`: companion (not attached): bind with Apply and Cancel. Props `label`, `options`, `value`, `removable`; events `bind`, `remove`, `create`.

`./flow-diagram` also exports `useFlowDiagramContext` and the `FlowDiagramContext` type (`CODE_QUALITY.md` § 3.5); the composable throws outside a `FlowDiagram`.

## Props

| Prop              | Type                     | Default   | Required | JSDoc                                                                                                                                                     |
| ----------------- | ------------------------ | --------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `nodes`           | `FlowDiagramNodeData[]`  | `[]`      | false    | Nodes of a data-driven diagram: people, devices, services, data; each renders as a card. Leave empty to compose the parts by hand.                        |
| `groups`          | `FlowDiagramGroupData[]` | `[]`      | false    | Frames around the nodes: clouds, regions, networks, clusters. Nest one in another with its `group`.                                                       |
| `edges`           | `FlowDiagramEdgeData[]`  | `[]`      | false    | Connectors between nodes or groups by id; they also decide the columns. Empty joins each step to the next.                                                |
| `highlightedKeys` | `string[]`               | `[]`      | false    | Ids of the nodes on one path, such as an attack path or a request path; the rest of the diagram fades.                                                    |
| `showControls`    | `boolean`                | `false`   | false    | Shows the Graph and List switch, the zoom buttons and the buttons that open and close groups.                                                             |
| `align`           | `'start' \| 'center'`    | `'start'` | false    | Vertical alignment of the steps in a row.                                                                                                                 |
| `uniform`         | `boolean`                | `false`   | false    | Gives every step the width and height of the largest one.                                                                                                 |
| `loading`         | `boolean`                | `false`   | false    | Shows placeholder steps while the diagram loads.                                                                                                          |
| `error`           | `string`                 | `''`      | false    | Message of a load that failed. When set, a danger state with this message replaces the steps, never the empty state.                                      |
| `movable`         | `boolean`                | `false`   | false    | Lets people drag the nodes of the graph to new places, or move them with the arrow keys from their move handle. Keep the places with `v-model:positions`. |
| `showPorts`       | `boolean`                | `true`    | false    | Draws the port squares where connectors meet the steps; turn off for a diagram a reader only views.                                                       |
| `ariaLabel`       | `string`                 | `''`      | false    | Accessible name of the diagram. Empty uses the locale catalog (`Diagram`).                                                                                |

Types: `FlowDiagramNodeData = { id; title?; type?; group?; count?; badge?; eyebrow?; icon?; description?; href?; status?; severity?; metrics?: { label; value }[]; message?; fields?: { label; value; href?; copyable? }[]; dashed?; disabled?; terminal?; bindable?; bindOptions?; boundValue?; removable? }`; `FlowDiagramEdgeData = { from; to; label?; severity?; step?; dashed? }`; `FlowDiagramGroupData = { id; title; type?; icon?; group?; dashed? }`; `FlowDiagramNodeType` = the 71 node types of the `azion-ui-architecture-maps` pattern (people and devices, edge and network, places, compute, data, security, operations, business; `azion` marks an Azion group, `provider` any other vendor); `FlowDiagramSeverity = Severity`; `FlowDiagramNodePosition = { x; y }` (pixels from the node's place in the layout).

## v-model

- **`v-model:openKeys`**: `string[]`, no default. Ids of the open groups and open node details; unbound, every group starts open and every detail closed; bound, it lists exactly what is open.
- **`v-model:selectedKey`**: `string | null`, default `null`. The node the reader selected; its path lights and the rest fades.
- **`v-model:orientation`**: `'horizontal' | 'vertical' | 'responsive'`, default `'responsive'`. A graph (row), a list (column), or a graph only when it fits; the Graph and List switch writes it.
- **`v-model:positions`**: `Record<string, FlowDiagramNodePosition>`, default `{}`. Moved node offsets by node id while `movable` is on. The component stores nothing: the page saves and passes back the record (`arrange.vue` uses `localStorage`); Reset the layout writes `{}`, Undo takes back the last move (AM-12), and with Snap to the grid on a moved node's corner lands on the 16 px canvas grid (AM-13).
- **`v-model:zoom`**: `number | null`, default `null`. The graph's zoom, 0.2 to 1.5; `null` fits it to its box (Fit the diagram writes `null`). The zoom controls, the wheel, a pinch and the keys write it, so a page can keep the reader's zoom (AM-12).

## Events

| Event   | Payload               | Description                                                                             |
| ------- | --------------------- | --------------------------------------------------------------------------------------- |
| `retry` | `(event: MouseEvent)` | The Try again action of the failed state was pressed. Listening to it shows the action. |

The bind events live on the `flow-diagram-bind` companion.

## Slots

| Slot            | Scope                             | Notes                                                                                                                                                                                                                 |
| --------------- | --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `default`       | —                                 | Composed mode: nodes and groups, in flow order.                                                                                                                                                                       |
| `actions`       | `{ node: FlowDiagramNodeData }`   | Data mode: a node's controls, such as add, remove or bind. They float on the card's top edge, at the end, joined in one bordered group, while the node is selected, and never take room from the title (AM-9, AM-11). |
| `group-actions` | `{ group: FlowDiagramGroupData }` | Data mode: controls in a group header, such as a button that adds a resource inside it.                                                                                                                               |
| `empty`         | —                                 | Replaces the `EmptyState` shown when there are no nodes.                                                                                                                                                              |

## States

- Untitled node (data mode): a node with no `title` shows its `eyebrow`, or else its `id`, as the title, so its select button or link always has a name; an unbound bindable node keeps the dash.
- List: `data-orientation`, `data-direction` (`row` or `column`, the layout in use), `data-align`, `data-uniform`, `data-labelled` (wider gap for edge labels), `data-stacked` (rail drawn, ports hidden), `data-show-ports` (while `showPorts` is on; without it no port is drawn).
- Node: `data-disabled`, `data-dashed`, `data-terminal`, `data-node-key`, `data-entry` / `data-exit` (ports show only where a connector attaches).
- Data mode (`flow-diagram-map` part): the list's `data-orientation`, `data-labelled` and `data-align`, with `data-row` (graph drawn) or `data-stacked` (list). A data node (`data-map-id`, `data-slot="flow-diagram-node"`) carries `data-severity` (danger and warning tint the border), `data-selected` (accent outline), `data-faded`, `data-disabled`, `data-dashed` and `data-state="open|closed"` for its details; an unbound bindable node (`Not bound`) and a pending bind are dashed. An Azion node draws its icon on an orange tile (`flow-diagram-azion-tile`); `badge` is a primary `Tag`. A group (`flow-diagram-frame`, `data-state="open|closed"`, `data-type`, `data-dashed`) closes to its resource count and worst status. Edges carry `data-severity` (connector in `--<severity>-mark`, default `--accent`), `data-active`, `data-faded`, and a dash array when `dashed`; a `step` draws an orange numbered badge on the edge label.
- Actions (AM-9, AM-11): the `actions` slot renders in a raised toolbar (`flow-diagram-title-actions`) at the end of the card's top edge, so the title keeps the whole width. One bordered group like an input group (icon buttons lose border and radius, `--border-default` dividers, focus ring inside), it shows only while the node is selected, a control in it has focus or a bind is pending, never on hover, on any pointer; the scroll area gains top room (`data-actionable`) so it is never clipped.
- Selection (AM-11): a click on the card outside its controls selects the node, unless the press moved 4 px or more (a drag or a text selection); the title button still toggles it. A click on the empty canvas, or Escape outside the toolbar, clears it. A card that is not movable shows the pointer cursor.
- Icon (AM-11): a node icon sits on a 24 px tile (`flow-diagram-icon-tile`, `--bg-surface` with a `--border-default` border, `--border-muted` when faded); an Azion node keeps its orange tile.
- Moving (AM-9): with `movable`, a graph node carries `data-movable` (grab cursor) and `data-moving` while dragged (raised above the others); it moves by a CSS `translate`, connectors re-route in the next frame and the box grows to hold it on every side, so a pan or the minimap always reaches it; past the start or top edge it grows once the drag ends, so the canvas stays under the pointer. A move handle (`flow-diagram-move`, `az-move`) sits on the card's top edge. The list never moves nodes.
- Title: rows are one small control high (`min-h-7`) with `--spacing-sm` bottom padding, so an `actions` button sits as far from the divider below as the header text from the border above, and every card keeps one anchor height (connectors stay level).
- Load states (decision R1-L7-3, roadmap 1.11): loading, empty and failed share one box at least 15 rem tall (`min-h-60` on the loading scroll area, `data-loading`, and on the state box), so nothing moves when data lands or fails; a loaded diagram keeps its height. While the data-mode chunk is on its way the root draws the nodes as plain cards (`flow-diagram-pending`, `__pending`: type, status and name) in the row or list the map will use, so a page never shows an empty box; when the chunk fails they stay, stacked, as a plain list. Loading: `aria-busy`, skeleton steps, `Loading the diagram` announced at start through the page's one live region (`useAnnouncer`), no status region of its own. Empty (no nodes, no composed steps): the small `EmptyState` (Nothing is connected yet) or the `empty` slot. Failed (`error`, `data-error` on the root, never shown as empty): the `EmptyState` with `severity="danger"` (Couldn't load the diagram, the `error` message under it, `role="alert"`) and a small secondary Try again button when `retry` has a listener; it beats nodes and composed steps, and loading beats it. Not enough data: one node is a diagram (no separate state). It has no filter or search of its own, so no no-match state: a filtering page passes no nodes and puts its no-match copy in the `empty` slot.
- Scroll area (`__viewport`): `data-overflow-start` / `data-overflow-end` while content lies past that inline edge, which it fades, and takes `tabindex="0"` then or whenever its content is taller than it.
- Pan (AM-11): the graph viewport has no scrollbar (`overflow-hidden`); a graph larger than its box carries `data-pannable` (grab cursor, `touch-action: pan-y`) and pans by dragging the empty canvas (`data-panning`, grabbing cursor), a sideways swipe, Shift and the wheel, or the arrow keys. A vertical wheel scrolls the page; a press that moves 4 px or more is a pan and never clears the selection; dragging a node moves it (`movable`). The list scrolls natively.
- Zoom (AM-11, AM-12): with `show-controls`, a bordered group (`flow-diagram-zoom`, `role="group"` named Zoom): Zoom out (disabled at 20%), the level (a button named Reset zoom plus the level, back to 100%), Zoom in (disabled at 150%), Fit the diagram, and Zoom to the selected node (disabled with no selection; zooms to at least 100%, node centred). Control or Command and the wheel, or a trackpad or two-finger pinch, zooms around the pointer or the fingers' midpoint, which stays fixed (`touch-action: pan-y` while it can zoom). A zoom re-measures, so the graph pans once larger than its box. Without `show-controls` (a figure) the wheel, a pinch and the keys never zoom it. A node selected from outside (`v-model:selectedKey`) is scrolled into view.
- Controls (AM-12): the controls float over the canvas bottom (`flow-diagram-controls`, `pointer-events` only on them), with a bottom inset (`data-controls`) so the last row clears: the Graph and List switch, the zoom group and, with `movable`, a second bordered group (`flow-diagram-arrange`, named Arrange): Undo (disabled with nothing to undo), Snap to the grid (`aria-pressed`, on by default, AM-13), Reset the layout (disabled until a node moved) and Lock (`aria-pressed`; nodes stay put, move handles hide, Undo disabled). Every group is 32 px high.
- Margin (AM-13): with `show-controls`, the graph keeps a `--size-12` margin on every side, counted in the fit, so no zoom or pan cuts a node at an edge and the last nodes clear the controls and the minimap.
- Menu (AM-13): with `show-controls`, a right click, Shift + F10, the Context Menu key or a long press on the graph opens a `ContextMenu` named Diagram actions (`__menu`): first, for a node or frame under its name, Zoom to plus its name, Show or Hide its details (a node with details) or its group (a frame) and, with `movable`, Put plus its name back in place (a moved node); then Fit the diagram and Zoom to 100%; with `movable`, an Arrange group of Snap to the grid and Lock (checkbox rows) and Reset the layout once a node moved. The list and a diagram without controls keep the browser menu.
- Minimap (AM-12): a graph larger than its box shows a minimap (`flow-diagram-minimap`, `aria-hidden`) at the end of the controls: the frames as outlines, the nodes as blocks (the selected one in `--accent`) and the shown part as a framed rectangle. A press or a drag on it centres the canvas on that point. It shows only from a 42 rem wide diagram; the arrow keys and the drag are its keyboard and touch alternatives.

- Its root carries `data-plain-ground`, so a `Texture` beside it hides itself and the texture-backdrop check blocks placing it on a textured band (a texture is a backdrop for text only, RV-T2-1).

## Motion & Animations

| Trigger                                       | Animation / Transition                                                                                                                                                                                        | Token                                               | Reduced-motion fallback         |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- | ------------------------------- |
| composed connectors, on mount                 | `animate-flow-dash-settle`                                                                                                                                                                                    | catalog `flow-dash-settle` (700ms × 6)              | `motion-reduce:animate-none`    |
| data-mode connectors and nodes, fade on trace | `transition-opacity duration-fast-02` / `transition-colors duration-fast-02 ease-productive-entrance` on the node card (never `transition`, which would also ease the inline `translate` that moves the card) | duration `fast-02`, curve `productive-entrance`     | `motion-reduce:transition-none` |
| details open / close                          | `transition-all duration-moderate-01 ease-productive-entrance`                                                                                                                                                | duration `moderate-01`, curve `productive-entrance` | `motion-reduce:transition-none` |
| chevron, hover                                | `transition-transform` / `transition-colors` `duration-moderate-01`                                                                                                                                           | duration `moderate-01`                              | `motion-reduce:transition-none` |

## Tokens

| Region          | Token                                                                                                                                                                                                                                                                        |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| box node        | `var(--bg-surface-raised)`, `var(--shape-button)`, `var(--shadow-xs)`                                                                                                                                                                                                        |
| card node       | `var(--bg-surface)`, `var(--shape-card)`, `var(--border-default)`                                                                                                                                                                                                            |
| dividers        | `var(--border-muted)`                                                                                                                                                                                                                                                        |
| connector, port | `var(--accent)`; severity `var(--<severity>-mark)`                                                                                                                                                                                                                           |
| edge label      | `var(--bg-canvas)`, `var(--border-default)`, `.text-body-xs`; danger: `var(--danger-border)` + `var(--text-danger)`, warning: `var(--warning-border)` + `var(--text-default)`; faded: `var(--border-muted)` + `var(--text-muted)`, its step badge `var(--bg-surface-raised)` |
| text            | `.text-label-md` title, `.text-label-sm` eyebrow, `.text-body-xs` muted                                                                                                                                                                                                      |
| gaps            | `var(--spacing-xl)` steps, `var(--spacing-2xl)` labelled, `var(--spacing-md)` group                                                                                                                                                                                          |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| —              | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Root `role="group"` named by `ariaLabel`. Composed steps are a native `ul` of `li`; a data-mode group is a `section role="group"` named by its title.
- Connectors, ports and edge labels are `aria-hidden`; every data-mode node carries the sentence of what it connects to (visible in the list, `sr-only` in the graph).
- A node title is a toggle button (`aria-pressed`) that selects the node and lights its path, or a link when the node has `href`; Escape clears the selection. A group toggle is an `IconButton` with `aria-expanded`, named Show or Hide plus the group title.
- `Tab` reaches the title, the actions, the Details toggle (`aria-expanded`, closed details `inert`), copy and bind controls, the group toggles and the controls row; `Enter` and `Space` select. The scroll area is a focusable named region only when it overflows (and in the server markup until measured), and with `show-controls` whenever it can zoom. Focused in the graph, the arrow keys pan it 40 px a press, `+`, `-` and `0` zoom around the centre, Shift + 1 fits and Shift + 2 zooms to the selection (in `aria-keyshortcuts` on Fit the diagram and Zoom to the selected node). With `movable`, Control or Command and Z undoes the last move and adding Shift, or Control and Y, redoes it, anywhere in the canvas but a text field; it obeys the `ConfigProvider` `keyboardShortcuts` switch, and Undo carries `aria-keyshortcuts` only while shortcuts are on. The minimap is `aria-hidden` (it repeats the canvas the keys move). Shift + F10 or the Context Menu key opens the diagram menu for the focused node or the canvas, which follows the `ContextMenu` keyboard map (arrows move, `Enter` picks, `Escape` closes and returns focus).
- Moving: the mouse drags a node from anywhere but its controls; touch and pen drag from the move handle only, so a swipe still pans the canvas. The handle is a button named Move plus the node name (`aria-keyshortcuts`): arrow keys move 16 px, Shift + arrow 64 px (on the grid while Snap to the grid is on), Escape cancels a drag (WCAG 2.5.7). Its touch target is 44 px on a coarse pointer.
- Fading is by colour, never opacity, so every text keeps WCAG AA and APCA contrast (AM-3): a faded node or edge label (text, figures, step badge) takes a `--border-muted` border and `--text-muted` text (no severity colour on the label), a faded node icon goes to half strength and a faded step badge sits on `--bg-surface-raised`. Faded connectors and ports drop to 25%. Status is a dot plus text; focus ring `--ring-color`; every transition has `motion-reduce:transition-none`.

## Internationalization

| Key                                                                                                        | English source                                                                                                         | Override prop |
| ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ------------- |
| `flowDiagram.label`                                                                                        | Diagram                                                                                                                | `ariaLabel`   |
| `flowDiagram.notBound`                                                                                     | Not bound                                                                                                              | node `status` |
| `flowDiagram.bind` / `change` / `remove` / `create` / `apply` / `cancel`                                   | Bind {kind} / Change {kind} / … / Cancel                                                                               | —             |
| `flowDiagram.pending` / `existing` / `noOptions` / `copy`                                                  | Pending / Existing / No options yet. / Copy {field}                                                                    | —             |
| `flowDiagram.details`                                                                                      | Details                                                                                                                | —             |
| `flowDiagram.connectsTo` / `over` / `stepLink` / `danger` / `warning`                                      | Connects to {names} / {name} over {label} / {name} (step {step}) / {name}, at risk / {name}, with a warning            | —             |
| `flowDiagram.show` / `hide` / `resources` / `times`                                                        | Show {title} / Hide {title} / {count} resources / ×{count}                                                             | —             |
| `flowDiagram.layout` / `graph` / `list` / `zoom` / `zoomIn` / `zoomOut` / `resetZoom` / `fit` / `viewport` | Diagram layout / Graph / List / Zoom / Zoom in / Zoom out / Reset zoom, now {level} / Fit the diagram / Diagram canvas | —             |
| `flowDiagram.focusSelection` / `arrange` / `undo` / `lock` / `move` / `resetLayout`                        | Zoom to the selected node / Arrange / Undo the last move / Lock the nodes in place / Move {name} / Reset the layout    | —             |
| `flowDiagram.snap` / `menu` / `zoomTo` / `putBack` / `actualSize`                                          | Snap to the grid / Diagram actions / Zoom to {name} / Put {name} back in place / Zoom to 100%                          | —             |
| `flowDiagram.emptyTitle` / `loading`                                                                       | Nothing is connected yet / Loading the diagram                                                                         | `empty` slot  |
| `flowDiagram.errorTitle` / `retry`                                                                         | Couldn't load the diagram / Try again                                                                                  | —             |

- Formatting: the connection list uses `Intl.ListFormat` (unit) through `useLocale`; metrics and labels arrive formatted.

## Right-to-left

- Logical utilities only; the engine reads `direction`, mirrors elbows and ports, and puts the rail and its labels on the inline start. The overflow fade reads the scroll offset as a magnitude and flips its gradient under `rtl:`. Titles, descriptions, field values and item values keep `dir="auto"` for their own text and align with `text-align: match-parent` (with the `-webkit-` form), so an English subtitle on a right-to-left page aligns with its title and icon.

## Responsive

- Data mode: `responsive` measures the graph (a ResizeObserver on the box and the canvas, re-checked on a resize or a data change) and draws it when the whole row fits at 80% zoom or the box is at least 64rem wide; otherwise the list stacks nodes and groups in reading order, each naming what it connects to (`__targets`: label, step, risk), so every edge reads on a phone. This list replaces the phone rail of decisions R1-N3-6 and A7-218 (AM-8).
- The graph fits down to 80% zoom, then pans (manual zoom 20% to 150%). On a coarse pointer it starts at 100%, pans with a sideways drag and zooms with two fingers; a vertical swipe scrolls the page.
- The root is a flex column the canvas grows into: give the diagram a height, or `class="flex-1"` in a flex column, and the canvas fills it, graph centred, controls on its bottom edge (an immersive canvas, AM-12).
- `horizontal` always draws the graph; `vertical` always shows the list, capped at `var(--container-xl)` and centred.
- `uniform` gives every data card one width in the graph (`--size-60`, against `--size-56` without it) and one height in the graph and the list (the request path of the error page).
- Composed mode keeps its own row and rail: the row stays only when every step fits, the rail is capped at `var(--container-xl)`, and an overflowing row fades the edge that still has content, in the text direction (`data-overflow-start`, `data-overflow-end`).

## Performance

- Budgets (`.size-limit.json`): `flow-diagram-root` and `flow-diagram` are `entryOnly`: 20.8 KB and 23.55 KB gzip, with the data-mode card as a lazy chunk (~9–11 KB, it carries `copy-button`), and `EmptyState`, `Skeleton` and the Try again `Button` as lazy chunks; `flow-diagram-bind` 22.35 KB (dropdown-menu, tooltip); `flow-diagram-node` 11.25 KB; the other card parts under 2.6 KB each.
- Connectors re-measure on resize, DOM mutations and edge changes, in one animation frame.
- The row-or-rail check runs once per animation frame on resize, and at once when the steps change (a lazily loaded data card arriving): it sets the row on the list, reads the scroll width, and settles the layout before paint, so a row that does not fit is never painted or seen by assistive technology (no flicker, no second render pass). Data mode does the same on the map part (`data-row`), then measures the cards once and routes every connector in the same frame.
- Data mode (the map layout, its card, its connector routing and the diagram menu) is a lazy chunk, so a composed diagram never downloads it; it is defined once per page (`lib/map-chunk.ts`), so only the first diagram draws the pending cards. Layout is pure CSS columns ranked from the edges; no layout library.

## Examples

- Default: the rich data-driven default (all fields, labelled edges, parallel column).
- Loading: use `loading` while the data loads: it draws a row of placeholder steps in the box the empty and failed states share, so nothing moves when the diagram lands.
- Empty: use the empty state when there are no nodes and no composed steps: the small empty state (Nothing is connected yet) in the same box as loading and error.
- Error: a diagram that failed to load, with its message and Try again, in the box of the loading and empty states. Justified: a failed load must read as a failure, never as empty (roadmap 1.11).
- Node types: every `type` and its icon. Justified: the icon reference.
- Composed: the naked root composed by hand. Justified: the composition is the second half of the API.
- Request path: `uniform` and the responsive rail. Justified: the edge error page's request path, the old Uniform example.
- Arrange: `movable` and `v-model:positions` saved in `localStorage`, with Reset the layout. Justified: people arrange their own architecture and find it the same on the next visit.
- Highlight: `highlightedKeys`, `badge`, `severity`, `dashed` and `step` side by side. Justified: the ways to point at something.
- Attack path, Multi cloud: a lit path, and closed groups through `openKeys`. Justified: the two map behaviours.
- EditArchitecture: use the `actions` and `group-actions` slots to put a + and a remove button on nodes and groups.
- Architecture: a whole architecture with groups, types, the Azion tile and the controls. Justified: the architecture-map use (AM-8).
- Topology: the bind companion. Justified: replaces the removed TopologyDiagram's Default and Binding examples.
- Origin behind Azion, Azion native, Hybrid, Migration, API platform, AI application, IoT and stores, Observability: the architecture shapes the pattern starts from. Justified: the pattern skill copies them.
- Markdown: the same data as a `<FlowDiagram>` tag rendered by `DocMarkdown`. Justified: the docs channel (RV-F2-1).
- Page JSON: the same data as a `FlowDiagram` scene in a `console-showcase-section` entry rendered by `SitePage`, with the JSON shown. Justified: the site channel (RV-F2-1).

## Decisions and open questions

- **AM-8 (decided 2026-12-03, owner)**: ArchitectureMap and FlowDiagram are one component, `FlowDiagram`. Its data mode draws on the map layout (groups, lanes, measured curves, zoom, Graph and List), with the FlowDiagram card in every node, so a product topology, a request path and a whole architecture share one API, one card and one docs page. `ArchitectureMap` (never released) is removed. Connectors are solid; `dashed` marks a call that is not inline. The phone shows a list where each node names what it connects to, with the Graph switch when `show-controls` is on.

- **AM-9 (decided 2026-12-03, owner)**: a node's actions float on the card's top edge instead of sharing the title row (the bind controls wrapped the policy name), and `movable` + `v-model:positions` let people rearrange the graph; the page keeps the positions (the example uses `localStorage`).

- **AM-12 (decided 2026-12-09, owner)**: the canvas becomes an immersive surface: the controls float over its bottom edge, a minimap shows a graph larger than its box, a touch screen zooms with two fingers, Zoom to the selected node joins the zoom group, and with `movable` an Arrange group adds Undo, Reset the layout and Lock. The zoom binds with `v-model:zoom`.
- **AM-13 (decided 2026-12-09, owner)**: moved nodes snap to a 16 px grid of the canvas (on by default, Snap to the grid in the Arrange group and the menu turns it off); the offset is measured from the node's layout place, so the node itself lands on the grid. A right click on the graph opens a built-in menu for the node, the frame or the canvas, with no new slot. The graph keeps a margin on every side so a zoom never cuts a node at an edge. A node's path lights only for the selection, no longer while the pointer rests on it.
- **AM-11 (decided 2026-12-09, owner)**: a node's actions open on a click, not on hover: a click on the card selects the node and shows its toolbar, joined in one bordered group like an input group; a click on the canvas or Escape closes it. A graph larger than its box pans by dragging the canvas, with no scrollbar, and zooms around the pointer from Control and the wheel or a pinch, with the level shown in one grouped zoom control. Node icons sit on a tile, after the ReUI flow builder (`reui.io`, flow-1).

- **RV-Y1 (decided 2026-11-18, owner)**: one diagram named `flow-diagram` replaces the old `flow-diagram` and `topology-diagram` (removed in 6.0; `Parallel` is now `Group`, `levels` became `nodes` + `edges`, see MIGRATION_V6.md). The bind control is the `flow-diagram-bind` companion, status is a dot and text, and `responsive` stacks on phones by default.
- **RV-F2-1 (decided 2026-11-18, owner)**: usable from Vue, Markdown and page JSON: `<FlowDiagram nodes edges />` in `DocMarkdown`, and the `FlowDiagram` scene in `SitePage` (no `flow-diagram-section`: only page sections take an `_id`).
- Rows with controls get `--spacing-sm` below the buttons (owner, 2026-11-18: the + button nearly touched the divider).
- **2026-11-20 (audit round 4, R3)**: `responsive` no longer switches at a fixed 36rem container: it measures and keeps the row only when it fits (the default example at 768 and the topology at 1280 hid nodes off-screen). Overflowing rows fade their inline edges like the tables.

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
- Do not add examples beyond Default + Types + Sizes + state examples (`Loading`, `Disabled`) for the props the component actually declares, unless the spec's "Examples" section explicitly justifies the addition. Do not split Types/Sizes into one-example-per-variant — the composite examples are the canonical pattern.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
