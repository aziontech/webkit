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

> The one diagram of the library: a request path, a deployment topology and a whole customer architecture are the same component. **Data mode** (`nodes` + `edges`, optional `groups`): edges set the columns, groups frame nodes in clouds, regions and clusters, and each node renders the richest card its data allows (type icon, status, metrics, details, bind controls, the `actions` slot). The reader can select a node to light its path, the page can light one with `highlightedKeys`, and `show-controls` adds a Graph and List switch, zoom and group toggles. **Composed mode**: hand-written parts in the default slot. `orientation="responsive"` draws the graph when the whole row fits at 80% zoom or the box is at least 64rem wide, and a list (each node says what it connects to) otherwise.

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
    { id: 'you', title: 'You', description: 'Browser', status: 'Working', severity: 'success' },
    { id: 'azion', title: 'Azion', description: 'San Francisco, US', status: 'Working', severity: 'success' },
    { id: 'application', title: 'Application', description: 'api.example.com', status: 'Error', severity: 'danger' }
  ]
  const edges = [
    { from: 'you', to: 'azion', label: '18 ms' },
    { from: 'azion', to: 'application', label: '502', severity: 'danger' }
  ]
</script>

<template>
  <FlowDiagram :nodes="nodes" :edges="edges" uniform aria-label="Request path" />

  <FlowDiagram aria-label="Build pipeline">
    <FlowDiagram.Node>Commit</FlowDiagram.Node>
    <FlowDiagram.Group label="Checks">
      <FlowDiagram.Node>Unit tests</FlowDiagram.Node>
      <FlowDiagram.Node>Lint</FlowDiagram.Node>
    </FlowDiagram.Group>
    <FlowDiagram.Node>
      <FlowDiagram.Header icon="az az-upload" eyebrow="Deploy" status="Running" severity="info" />
      <FlowDiagram.Title href="#deploy">production</FlowDiagram.Title>
      <FlowDiagram.Footer>
        <FlowDiagram.Item label="Regions">38 of 120</FlowDiagram.Item>
      </FlowDiagram.Footer>
    </FlowDiagram.Node>
  </FlowDiagram>
</template>
```

**Three ways in**. The same data renders from a docs page and from the site's page JSON:

```mdx
<FlowDiagram
  aria-label="Request path"
  nodes={[{ "id": "you", "title": "You" }, { "id": "azion", "title": "Azion" }]}
  edges={[{ "from": "you", "to": "azion", "label": "18 ms" }]}
/>
```

```json
{
  "_id": "console-showcase-section",
  "props": { "variant": "diagram", "title": "Every request takes the shortest path" },
  "scenes": { "scene": { "component": "FlowDiagram", "props": { "nodes": [], "edges": [] } } }
}
```

Markdown takes the data mode only (the composed parts stay Vue); `DocMarkdown` loads the diagram as an async chunk. On the site the diagram is the `FlowDiagram` scene inside a band, never an `_id` of its own.

The root is also published standalone as `@aziontech/ui/flow-diagram-root`, and every part as `@aziontech/ui/flow-diagram-<part>`. The data-mode card is loaded as a lazy chunk, so a composed diagram never downloads it.

## When to use

- A request path or pipeline: steps in order joined by connectors.
- A deployment or service topology with status, metrics, details and bind controls.
- A whole customer architecture: users, devices and attackers, Azion, then clouds, runtimes and data (pattern `azion-ui-architecture-maps`).
- An attack path or a request path lit inside a larger architecture (`highlightedKeys`, `step`).
- A screen where people add or remove resources on the diagram (`actions` and `group-actions` slots).

## When not to use

- A marketing architecture drawing from the official library: use `diagram`.
- A numbered set of instructions: use `doc-steps`.

## Do

- Prefer data mode; compose by hand only for markup the card cannot express.
- Join adjacent columns; an edge that skips a column can cross it.
- Put timing or failure on the edge (`label`, `severity`) when the hop failed, on the node when the resource did.
- Use `orientation="horizontal"` for fixed-size scenes and mock-ups.
- Set `:show-ports="false"` on a diagram a reader only views, such as a request path on an error page, so it draws no editor-style port squares.
- A one-resource slot puts `flow-diagram-bind` in the `actions` slot.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- On `FlowDiagram.Anchor`: `type` is now `side`.

## Related

- [diagram](diagram.md): the marketing figure (closed drawing library).
- [status-indicator](status-indicator.md): the status dot and text in a node header.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `nodes` | `FlowDiagramNodeData[]` | `[]` | Nodes of a data-driven diagram: people, devices, services, data; each renders as a card. Leave empty to compose the parts by hand. |
| `groups` | `FlowDiagramGroupData[]` | `[]` | Frames around the nodes: clouds, regions, networks, clusters. Nest one in another with its `group`. |
| `edges` | `FlowDiagramEdgeData[]` | `[]` | Connectors between nodes or groups by id; they also decide the columns. Empty joins each step to the next. |
| `highlightedKeys` | `string[]` | `[]` | Ids of the nodes on one path, such as an attack path or a request path; the rest of the diagram fades. |
| `showControls` | `boolean` | `false` | Shows the Graph and List switch, the zoom buttons and the buttons that open and close groups. |
| `align` | `'start' \| 'center'` | `'start'` | Vertical alignment of the steps in a row. |
| `uniform` | `boolean` | `false` | Gives every step the width and height of the largest one. |
| `loading` | `boolean` | `false` | Shows placeholder steps while the diagram loads. |
| `error` | `string` | `''` | Message of a load that failed. When set, a danger state with this message replaces the steps, never the empty state. |
| `movable` | `boolean` | `false` | Lets people drag the nodes of the graph to new places, or move them with the arrow keys from their move handle. Keep the places with `v-model:positions`. |
| `showPorts` | `boolean` | `true` | Draws the port squares where connectors meet the steps; turn off for a diagram a reader only views. |
| `ariaLabel` | `string` | `''` | Accessible name of the diagram. Empty uses the locale catalog (`Diagram`). |

Two-way values (`v-model:openKeys`, `v-model:selectedKey`, `v-model:orientation`, `v-model:positions`, `v-model:zoom`) are in [v-model](#v-model).

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `retry` | `(event: MouseEvent)` |  |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | Composed mode: nodes and groups, in flow order. |
| `actions` | { node: FlowDiagramNodeData } | Data mode: a node's controls, such as add, remove or bind. They float on the card's top edge, at the end, joined in one bordered group, while the node is selected, and never take room from the title. |
| `group-actions` | { group: FlowDiagramGroupData } | Data mode: controls in a group header, such as a button that adds a resource inside it. |
| `empty` | — | Replaces the `EmptyState` shown when there are no nodes. |

- `flow-diagram-node`: one step: a label box, a card when it holds a `Title`, or `unstyled`. Props `value` (identity for edges), `disabled`, `unstyled`, `terminal`, `dashed`.

- `flow-diagram-group`: parallel nodes stacked in one step (was `Parallel` and a topology level). Prop `label` (hidden).

- `flow-diagram-anchor`: where a connector touches. Prop `side`.

- `flow-diagram-header`: props `icon`, `eyebrow`, `status`, `severity`.

- `flow-diagram-title`: prop `href`; `actions` slot. Every title row is one control high with `--spacing-sm` below it, so a button keeps that space to the divider or border below and rows with and without controls line their connectors up.

- `flow-diagram-description`, `flow-diagram-footer`, `flow-diagram-item` (prop `label`).

- `flow-diagram-bind`: companion (not attached): bind with Apply and Cancel. Props `label`, `options`, `value`, `removable`; events `bind`, `remove`, `create`.

`./flow-diagram` also exports `useFlowDiagramContext` and the `FlowDiagramContext` type; the composable throws outside a `FlowDiagram`.

### FlowDiagram.Node

Import: `import FlowDiagramNode from '@aziontech/ui/flow-diagram-node'`

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | `''` | Identity of the node; the diagram's edges name it in from and to. |
| `disabled` | `boolean` | `false` | Dims the node and the connectors that touch it. |
| `unstyled` | `boolean` | `false` | Drops the default box so the slot content is the whole node. |
| `terminal` | `boolean` | `false` | Ends its branch: the node receives a connector and sends none. |
| `dashed` | `boolean` | `false` | Dashed outline, for a staged change or an unbound slot. |

### FlowDiagram.Group

Import: `import FlowDiagramGroup from '@aziontech/ui/flow-diagram-group'`

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `''` | Name of the column for assistive technology, e.g. `Storage`. |

### FlowDiagram.Anchor

Import: `import FlowDiagramAnchor from '@aziontech/ui/flow-diagram-anchor'`

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `side` | `'start' \| 'end'` | `undefined` | Which connector attaches here: end is the incoming one, start the outgoing one; empty marks both. |

### FlowDiagram.Header

Import: `import FlowDiagramHeader from '@aziontech/ui/flow-diagram-header'`

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `icon` | `string` | `''` | Icon class shown before the eyebrow. |
| `eyebrow` | `string` | `''` | Short label above the title, e.g. the resource type. |
| `status` | `string` | `''` | Status text shown with a coloured dot at the end of the row. |
| `severity` | `'neutral' \| 'info' \| 'success' \| 'warning' \| 'danger'` | `'neutral'` | Colour of the status dot. |

### FlowDiagram.Title

Import: `import FlowDiagramTitle from '@aziontech/ui/flow-diagram-title'`

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `href` | `string` | `''` | Links the title to the resource page; an open glyph follows it. |

### FlowDiagram.Description

Import: `import FlowDiagramDescription from '@aziontech/ui/flow-diagram-description'`

### FlowDiagram.Footer

Import: `import FlowDiagramFooter from '@aziontech/ui/flow-diagram-footer'`

### FlowDiagram.Item

Import: `import FlowDiagramItem from '@aziontech/ui/flow-diagram-item'`

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `''` | Name of the figure, e.g. `p95`. |

### FlowDiagramBind

Import: `import FlowDiagramBind from '@aziontech/ui/flow-diagram-bind'` (companion part: import it on its own, it is not attached to the compound)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `''` | Resource type named in the control labels, e.g. `Policy`. |
| `options` | `FlowDiagramBindOption[]` | `[]` | Existing resources the menu offers. |
| `value` | `string` | `''` | The option the node is bound to; empty when the slot is unbound. |
| `removable` | `boolean` | `false` | Offers Remove while the node is bound. |

## v-model

- **`v-model:openKeys`**: `string[]`, no default. Ids of the open groups and of the nodes whose details are open. Unbound, every group starts open and every node's details closed; bound, it lists exactly what is open.
- **`v-model:selectedKey`**: `string | null`, default `null`. The node the reader selected; its path lights and the rest fades.
- **`v-model:orientation`**: `'horizontal' | 'vertical' | 'responsive'`, default `'responsive'`. Lays the steps out as a graph (row), a list (column), or a graph only when it fits; the Graph and List switch writes it.
- **`v-model:positions`**: `Record<string, FlowDiagramNodePosition>`, default `{}`. Where people moved nodes, by node id, while `movable` is on. The component keeps no storage: the page saves the record (the Arrange example uses `localStorage`) and passes it back; Reset the layout in the controls writes `{}`, and Undo (or Control or Command and Z) takes back the last move. While Snap to the grid is on, a moved node lands on the 16 px grid of the canvas, so its offset is whatever puts its corner on the grid.
- **`v-model:zoom`**: `number | null`, default `null`. The zoom factor of the graph, from 0.2 to 1.5; `null` fits the graph to its box. The zoom controls, the wheel, a pinch and the keys write it, and Fit the diagram writes `null`, so a page can keep the reader's zoom.

## States

- List: `data-orientation`, `data-direction` (`row` or `column`, the layout in use), `data-align`, `data-uniform`, `data-labelled` (wider gap for edge labels), `data-stacked` (rail drawn, ports hidden), `data-show-ports` (present while `showPorts` is on; without it no port is drawn).
- Node: `data-disabled`, `data-dashed`, `data-terminal`, `data-node-key`, `data-entry` / `data-exit` (ports show only where a connector attaches).
- Data mode (`flow-diagram-map` part): `data-orientation`, `data-row` (graph drawn), `data-stacked` (list), `data-labelled` (wider gaps for edge labels), `data-align`. A data node (`data-map-id`, `data-slot="flow-diagram-node"`) carries `data-severity` (danger and warning tint the border), `data-selected` (accent outline), `data-faded` (muted border, title and icon), `data-disabled`, `data-dashed`, `data-state` for its details; an Azion node draws its icon on an orange tile (`flow-diagram-azion-tile`); `badge` is a primary `Tag`. A group (`flow-diagram-frame`, `data-state="open|closed"`, `data-type`, `data-dashed`) closes to its resource count and its worst status. Edges carry `data-severity`, `data-active`, `data-faded`, and a dash array when `dashed`; a `step` draws an orange numbered badge on the edge label.
- Actions: the `actions` slot renders in a raised toolbar (`flow-diagram-title-actions`) on the card's top edge, at the end, so the title keeps the whole width and never wraps around the buttons. The toolbar is one bordered group, like an input group: its icon buttons lose their own border and radius, a `--border-default` divider separates them, and their focus ring is drawn inside. It shows only while the node is selected, while a control in it holds focus or while a bind is pending, never on hover, on every pointer; the graph's scroll area gains top room (`data-actionable`) so it is never clipped.
- Selection: a click anywhere on the card that is not a control selects the node (a press that moves 4 px or more is a drag or a text selection and selects nothing); the title button still toggles it. A click on the empty canvas, or Escape in the diagram outside the toolbar, clears the selection. A card that is not movable shows the pointer cursor.
- Moving: with `movable`, a graph node carries `data-movable` (grab cursor) and `data-moving` while dragged (raised, above the others); its place is a CSS `translate`, the connectors re-route in the next frame, and the diagram box grows to hold moved nodes. A move handle (`flow-diagram-move`, `az-move`) sits on the card's top edge. The list never moves nodes.
- Title: every row is one small control high (`min-h-7`) with `--spacing-sm` of bottom padding, so a button in the `actions` slot sits as far from the divider below as the header text sits from the border above, and cards with and without controls keep the same anchor height (their connectors stay level).
- Data card: `data-state="open|closed"`; an unbound bindable node is dashed with `Not bound`; a pending bind dashes it too.
- Loading: `aria-busy`, skeleton cards, and `Loading the diagram` spoken through the page's one live region (`useAnnouncer`) when loading starts; no status region of its own. Empty: `EmptyState` unless the `empty` slot replaces it.
- Load states: loading, empty and a failed load share one box, at least 15 rem tall (`min-h-60` on the loading scroll area, `data-loading`, and on the state box), so a row of placeholder steps, the empty state and the failed state keep the same height and nothing moves when the diagram lands or fails; a loaded diagram keeps its own height. `loading` draws skeleton steps. Empty: no nodes and no composed steps draw the small `EmptyState` (Nothing is connected yet.) or the `empty` slot. A failed load (`error`, `data-error` on the root) is never shown as empty: in the same box, the `EmptyState` with `severity="danger"` (Couldn't load the diagram, the `error` message under it, `role="alert"`) and a secondary small Try again button when the consumer listens to `retry`; it wins over nodes and composed steps, and loading wins over it. Not enough data: one node is still a diagram, so there is no separate state. No match: the diagram has no filter or search of its own, so there is no no-match state; a page that filters nodes away passes no nodes and fills the `empty` slot with its no-match copy.
- Edge `severity` colours the connector (`--<severity>-mark`); default `--accent`.
- Scroll area (`__viewport`): `data-overflow-start` / `data-overflow-end` while content lies past that inline edge; it fades that edge and takes `tabindex="0"`, as it does whenever its content is taller than it.
- Pan: in the graph the viewport shows no scrollbar (`overflow-hidden`); a graph larger than its box carries `data-pannable` (grab cursor, `touch-action: pan-y`) and moves by dragging the empty canvas (`data-panning` while dragged, grabbing cursor), by a sideways swipe or Shift and the wheel, and by the arrow keys while the canvas holds focus. A vertical wheel scrolls the page. A press that moves 4 px or more is a pan, so its click never clears the selection. Dragging a node still moves the node (`movable`). The list keeps its native scroll.
- Zoom: with `show-controls`, the graph zooms from one bordered group (`flow-diagram-zoom`, `role="group"` named Zoom): Zoom out, the level as a percentage (a button that resets to 100%, named Reset zoom plus the level), Zoom in, Fit the diagram and Zoom to the selected node (disabled until a node is selected; it zooms to at least 100% and scrolls the node into the centre); Zoom out and Zoom in are disabled at 20% and 150%. Control or Command and the wheel, a trackpad pinch or a two-finger pinch on a touch screen zooms around the pointer or between the fingers (`touch-action: pan-y` while the graph can zoom); `+`, `-` and `0` zoom around the centre while the canvas holds focus, Shift + 1 fits and Shift + 2 zooms to the selection. The point under the pointer stays where it was, and a zoom measures the graph again, so it pans as soon as it is larger than its box. Without `show-controls` (a figure) the graph never zooms from the wheel, a pinch or the keys. A node selected from outside (`v-model:selectedKey`) that lies outside the box is scrolled into view.
- Controls: the controls float over the bottom of the canvas (`flow-diagram-controls`, `pointer-events` only on the controls), and the canvas keeps a bottom inset (`data-controls`) so the last row can scroll clear of them: the Graph and List switch, the zoom group and, with `movable`, a second bordered group (`flow-diagram-arrange`, named Arrange) with Undo (disabled while there is nothing to undo), Snap to the grid (`aria-pressed`, on by default), Reset the layout (disabled until a node moved) and Lock (`aria-pressed`; while on, nodes do not move, their move handles hide and Undo is disabled). Every control group sits at one height (32 px).
- Margin: with `show-controls`, the graph keeps a `--size-12` margin on every side of the canvas, counted when it fits, so a zoom or a pan never leaves a node cut at an edge and the last nodes can scroll clear of the controls and the minimap.
- Menu: with `show-controls`, a right click, Shift + F10, the Context Menu key or a long press on the graph opens a `ContextMenu` named Diagram actions (`__menu`). On a node or a frame it first lists that entry, under its name: Zoom to plus its name, Show or Hide its details (a node with details) or its group (a frame), and, with `movable`, Put plus its name back in place for a moved node. Then always Fit the diagram and Zoom to 100%, and with `movable` an Arrange group: Snap to the grid and Lock as checkbox rows, and Reset the layout once a node moved. The list and a diagram without controls keep the browser's own menu.

- Its root carries `data-plain-ground`: it is content that must sit on a plain ground, so a `Texture` beside it hides itself, and the texture-backdrop check blocks placing it on a textured band (a texture is a backdrop for text only).

## Accessibility

- Root `role="group"` named by `ariaLabel`. Composed steps are a native `ul` of `li`; a data-mode group is a `section role="group"` named by its title.
- Connectors, ports and edge labels are `aria-hidden`; every data-mode node carries the sentence of what it connects to (visible in the list, `sr-only` in the graph).
- A node title is a toggle button (`aria-pressed`) that selects it and lights its path, or a link when the node has `href`. A click on the card does the same for a pointer; Escape clears the selection. A group toggle is an `IconButton` with `aria-expanded` and the name Show or Hide plus the group title.
- `Tab` reaches the title, the actions, the Details toggle (`aria-expanded`, closed details `inert`), copy and bind controls, the group toggles and the controls row; `Enter` and `Space` select. The scroll area is a focusable named region only when it overflows, and in the server markup until it is measured; in the graph, the arrow keys pan it while it holds focus (40 px a press), and with `show-controls` it is focusable whenever it can zoom, where `+`, `-` and `0` zoom, Shift + 1 fits and Shift + 2 zooms to the selection (the Fit and Zoom to the selected node buttons carry them in `aria-keyshortcuts`). With `movable`, Control or Command and Z undoes the last move and Shift with it, or Control and Y, brings it back, from anywhere in the canvas but a text field; it is a shortcut, so it follows the `keyboardShortcuts` switch of `ConfigProvider` and Undo carries `aria-keyshortcuts` only while shortcuts are on. The minimap is `aria-hidden`: it repeats what the canvas shows and the keys already move it. Shift + F10 or the Context Menu key opens the diagram menu for the focused node, or the canvas; the menu follows the `ContextMenu` keyboard map (arrows move, `Enter` picks, `Escape` closes and returns focus).
- Moving: the mouse drags a node from anywhere but its controls; touch and pen drag from the move handle only, so a swipe still pans the canvas. The handle is a button named Move plus the node name (`aria-keyshortcuts`): arrow keys move 16 px, Shift + arrow 64 px (on the grid while Snap to the grid is on), Escape cancels a drag (WCAG 2.5.7, a pointer drag has a keyboard and single-pointer alternative). Its touch target is 44 px on a coarse pointer.
- A faded node is faded by colour, never by opacity: its border goes to `--border-muted`, its title to `--text-muted` and its icon to half strength, so every text keeps WCAG AA and APCA contrast; faded connectors and ports are `aria-hidden` and drop to 25%; a faded edge label (text, figures, the step badge) changes colour, not opacity: its border goes to `--border-muted`, its text to `--text-muted` with no severity colour, and the step badge to `--bg-surface-raised` behind `--text-muted`. Status is a dot plus text; focus ring `--ring-color`; every transition has `motion-reduce:transition-none`.

## Right-to-left

- Logical utilities only; the engine reads `direction`, mirrors elbows and ports, and puts the rail and its labels on the inline start. The overflow fade reads the scroll offset as a magnitude and flips its gradient under `rtl:`. Titles, descriptions, field values and item values keep `dir="auto"` for their own text and align with `text-align: match-parent` (with the `-webkit-` form), so an English subtitle on a right-to-left page sits on the same edge as its title and icon.

## Responsive

- Data mode: `responsive` measures the graph (a ResizeObserver on the box and the canvas, re-checked when either resizes or the data changes) and draws it when the whole row fits at 80% zoom or the box is at least 64rem wide; otherwise it shows the list, nodes and groups stacked in reading order, each node naming what it connects to (`__targets`, with the label, the step and the risk), so every edge stays readable on a phone. The resolved layout is `data-row` on the `flow-diagram-map` part (`data-stacked` when it is the list).
- In the graph the diagram zooms to fit down to 80%, then pans; the zoom controls, Control and the wheel, a trackpad pinch and the `+` and `-` keys go to 20% and back to 150%. On a coarse pointer it starts at 100%, pans with a sideways drag and zooms with two fingers, while a vertical swipe scrolls the page.
- The root is a flex column and the canvas grows into it: give the diagram a height, or `class="flex-1"` in a flex column, and the canvas fills it, with the graph centred and the controls on its bottom edge (an immersive canvas).
- `horizontal` always draws the graph; `vertical` always shows the list, capped at `var(--container-xl)` and centred.
- `uniform` gives every data card one size: one width in the graph and one height in both the graph and the list (the request path of the error page).
- Composed mode keeps its own row and rail: the row stays only when every step fits, the rail is capped at `var(--container-xl)`, and an overflowing row fades the inline edge that still has content (`data-overflow-start`, `data-overflow-end`), in the text direction.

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
| `flowDiagram.emptyTitle` / `loading` | Nothing is connected yet. / Loading the diagram | `empty` slot |
| `flowDiagram.errorTitle` / `retry` | Couldn't load the diagram / Try again | — |

- Formatting: the connection list uses `Intl.ListFormat` (unit) through `useLocale`; metrics and labels arrive formatted.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use the data-driven default to draw a flow from data. It draws every field it is given: an icon and type over the name, a location, a status dot and text, metrics in the footer, details that open, and labelled edges with their timing. The edges also set the columns, so the two services that serve in parallel share one.

File: `examples/flow-diagram/default.vue`

### States

#### Loading

Use `loading` while the data loads: it draws a row of placeholder steps in the box the empty and failed states share, so nothing moves when the diagram lands.

File: `examples/flow-diagram/loading.vue`

#### Empty

Use the empty state when there are no nodes and no composed steps: the small empty state (Nothing is connected yet.) in the same box as loading and error. Fill the `empty` slot with your own copy.

File: `examples/flow-diagram/empty.vue`

#### Error

Use `error` when the diagram failed to load: it shows a danger state with the message in the box of the loading and empty states, never the empty state. Try again shows because the page listens to `retry`; here it loads the request path.

File: `examples/flow-diagram/error.vue`

### Icons

#### Node types

Use it to pick a node `type`: every type with its icon, grouped by job. Any icon class, such as a brand logo, replaces it through `icon`.

File: `examples/flow-diagram/node-types.vue`

### Content

#### Composed

Use the naked root when you write the parts by hand: plain labelled steps, a group of parallel steps, and one node built from Header, Title, Description and Footer items. The connectors are drawn the same way as in the data mode.

File: `examples/flow-diagram/composed.vue`

### Layout

#### Request path

Use `uniform` for a short explanation such as an error page: three equal boxes, You, Azion and the Application, with the failing hop as a danger edge labelled 502. When the row does not fit its container it stacks into a vertical rail, so a phone needs no second list and no box is ever cut off. It leaves out `movable`, so the boxes stay where the layout puts them, which suits a short explanation like this.

File: `examples/flow-diagram/request-path.vue`

### Behavior

#### Arrange

Use `movable` to let people arrange the diagram: they drag a node to a new place, or focus its move handle and use the arrow keys, and the connectors follow. Most examples here set it; the request path leaves it out. `v-model:positions` holds the places, so the page can keep them; this example also saves them in the browser's localStorage and draws them again on the next visit. Reset the layout from the controls.

File: `examples/flow-diagram/arrange.vue`

#### Highlight

Use these to point at something: `highlightedKeys` lights one path and fades the rest, `badge` tags a node, `severity` colours a node or a connector, `dashed` marks a change not made yet, and `step` numbers the connectors of a story.

File: `examples/flow-diagram/highlight.vue`

#### Attack path

Use `highlightedKeys` to light one attack path and fade the rest, next to the same path written as steps. The path runs around Azion, so it is drawn around it.

File: `examples/flow-diagram/attack-path.vue`

#### Multi cloud

Use `v-model:openKeys` to start some clouds closed, which keeps a large diagram short. A closed group shows how many resources it holds and its worst status.

File: `examples/flow-diagram/multi-cloud.vue`

#### Edit architecture

Use the `actions` and `group-actions` slots to put a + and a remove button on nodes and groups. Here + opens a menu that adds a database, cache, storage or queue below the store or inside the cloud; a new resource carries a `badge` and a dashed outline until it is deployed.

File: `examples/flow-diagram/edit-architecture.vue`

### Compositions

#### Architecture

Use it to map a whole architecture: customers, devices and attackers on one side, Azion in the middle, clouds and their data on the other. `groups` frame the nodes, `type` picks each icon, and `show-controls` adds the Graph and List switch and the zoom buttons. Select a node to light everything it reaches and everything that reaches it.

File: `examples/flow-diagram/architecture.vue`

#### Topology

Use it for a deployment topology from domains to storage, with the FlowDiagramBind companion in the `actions` slot: the policy can be changed or removed, the unbound error page offers Bind, and every pick waits for Apply.

File: `examples/flow-diagram/topology.vue`

#### Origin behind azion

Start here for a site or store that keeps its origin in a cloud: one app in one cloud behind Azion DNS, WAF, cache and Connectors.

File: `examples/flow-diagram/origin-behind-azion.vue`

#### Azion native

Start here for an app built on Azion alone: Functions with KV Store, SQL Database, Object Storage and AI Inference, and no other cloud.

File: `examples/flow-diagram/azion-native.vue`

#### Hybrid

Start here when part of the system still runs in your own building: a cloud and an on-premises data center reached over a VPN, both behind Azion.

File: `examples/flow-diagram/hybrid.vue`

#### Migration

Start here to show a move from another provider: a dashed current CDN beside Azion, both reaching the same origin while traffic moves over.

File: `examples/flow-diagram/migration.vue`

#### API platform

Start here for an API business: apps, partners, AI agents and API clients reach an API gateway and services through Azion, inside nested cloud, region and network groups.

File: `examples/flow-diagram/api-platform.vue`

#### AI application

Start here for a chat or agent product: people and AI agents reach AI Gateway and AI Inference, which use a vector database and an LLM provider and send logs to a SIEM.

File: `examples/flow-diagram/ai-application.vue`

#### Iot and stores

Start here for devices in the field: sensors, vans, payment terminals and machines send data through Azion to a stream, a data lake, a warehouse and reports.

File: `examples/flow-diagram/iot-and-stores.vue`

#### Observability

Start here to show where Azion data goes: Data Stream and Real-Time Metrics feed monitoring, logs, SIEM and alerting tools.

File: `examples/flow-diagram/observability.vue`

#### Markdown

Use it in a docs page: `DocMarkdown` turns a `<FlowDiagram nodes={[…]} edges={[…]} />` tag into a real `FlowDiagram`. The attribute values are JSON, so a docs author copies the arrays from the API or a page entry and never imports the component.

File: `examples/flow-diagram/markdown.vue`

#### Page JSON

Use it in the marketing site's page JSON: `FlowDiagram` is a scene, so a band places it by name in its `scene` slot (here `console-showcase-section` with `variant: "diagram"`) and `SitePage` renders the entry with no code.

File: `examples/flow-diagram/page-entry.vue`
