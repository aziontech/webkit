# Flow Diagram

> The one diagram of the library (owner decisions RV-Y1, 2026-11-18, and AM-8, 2026-12-03): a request path, a deployment topology and a whole customer architecture are the same component. **Data mode** (`nodes` + `edges`, optional `groups`): edges set the columns, groups frame nodes in clouds, regions and clusters, and each node renders the richest card its data allows (type icon, status, metrics, details, bind controls, the `actions` slot). The reader can select a node to light its path, the page can light one with `highlightedKeys`, and `show-controls` adds a Graph and List switch, zoom and group toggles. **Composed mode**: hand-written parts in the default slot. `orientation="responsive"` draws the graph when the whole row fits at 80% zoom or the box is at least 64rem wide, and a list (each node says what it connects to) otherwise.

- Import: `import FlowDiagramRoot from '@aziontech/ui/flow-diagram-root'`
- Compound import (dot notation, not tree-shakeable): `import FlowDiagram from '@aziontech/ui/flow-diagram'`
- Category: data · Surface: app · Structure: composition
- API as JSON: [flow-diagram.json](flow-diagram.json)

## When to use

- A request path or pipeline: steps in order joined by connectors.
- A deployment or service topology with status, metrics, details and bind controls.
- A whole customer architecture: users, devices and attackers, Azion, then clouds, runtimes and data (pattern `azion-ui-architecture-maps`).
- An attack path or a request path lit inside a larger architecture (`highlightedKeys`, `step`).
- A screen where people add or remove resources on the diagram (`actions` and `group-actions` slots).

## Do

- Prefer data mode; compose by hand only for markup the card cannot express.
- Join adjacent columns; an edge that skips a column can cross it.
- Put timing or failure on the edge (`label`, `severity`) when the hop failed, on the node when the resource did.
- Use `orientation="horizontal"` for fixed-size scenes and mock-ups.
- Set `:show-ports="false"` on a diagram a reader only views, such as a request path on an error page, so it draws no editor-style port squares.
- A one-resource slot puts `flow-diagram-bind` in the `actions` slot.

## Don’t

- A marketing architecture drawing from the official library: use `diagram`.
- A numbered set of instructions: use `doc-steps`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [diagram](diagram.md): the marketing figure (closed drawing library).
- [status-indicator](status-indicator.md): the status dot and text in a node header.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `nodes` | `FlowDiagramNodeData[]` | `[]` | false | Nodes of a data-driven diagram: people, devices, services, data; each renders as a card. Leave empty to compose the parts by hand. |
| `groups` | `FlowDiagramGroupData[]` | `[]` | false | Frames around the nodes: clouds, regions, networks, clusters. Nest one in another with its `group`. |
| `edges` | `FlowDiagramEdgeData[]` | `[]` | false | Connectors between nodes or groups by id; they also decide the columns. Empty joins each step to the next. |
| `highlightedKeys` | `string[]` | `[]` | false | Ids of the nodes on one path, such as an attack path or a request path; the rest of the diagram fades. |
| `showControls` | `boolean` | `false` | false | Shows the Graph and List switch, the zoom buttons and the buttons that open and close groups. |
| `align` | `'start' \| 'center'` | `'start'` | false | Vertical alignment of the steps in a row. |
| `uniform` | `boolean` | `false` | false | Gives every step the width and height of the largest one. |
| `loading` | `boolean` | `false` | false | Shows placeholder steps while the diagram loads. |
| `error` | `string` | `''` | false | Message of a load that failed. When set, a danger state with this message replaces the steps, never the empty state. |
| `movable` | `boolean` | `false` | false | Lets people drag the nodes of the graph to new places, or move them with the arrow keys from their move handle. Keep the places with `v-model:positions`. |
| `showPorts` | `boolean` | `true` | false | Draws the port squares where connectors meet the steps; turn off for a diagram a reader only views. |
| `ariaLabel` | `string` | `''` | false | Accessible name of the diagram. Empty uses the locale catalog (`Diagram`). |
| `openKeys` | `string[]` | `undefined` | false | Two-way value (`v-model:openKeys`). |
| `selectedKey` | `string \| null` | `null` | false | Two-way value (`v-model:selectedKey`). |
| `orientation` | `FlowDiagramOrientation` | `'responsive'` | false | Two-way value (`v-model:orientation`). |
| `positions` | `Record<string, FlowDiagramNodePosition>` | `—` | false | Two-way value (`v-model:positions`). |
| `zoom` | `number \| null` | `null` | false | Two-way value (`v-model:zoom`). |

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `retry` | `(event: MouseEvent)` |  |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | Composed mode: nodes and groups, in flow order. |
| `actions` | { node: FlowDiagramNodeData } | Data mode: a node's controls, such as add, remove or bind. They float on the card's top edge, at the end, joined in one bordered group, while the node is selected, and never take room from the title (AM-9, AM-11). |
| `group-actions` | { group: FlowDiagramGroupData } | Data mode: controls in a group header, such as a button that adds a resource inside it. |
| `empty` | — | Replaces the `EmptyState` shown when there are no nodes. |

## Sub-component imports

- `@aziontech/ui/flow-diagram-node`
- `@aziontech/ui/flow-diagram-group`
- `@aziontech/ui/flow-diagram-anchor`
- `@aziontech/ui/flow-diagram-header`
- `@aziontech/ui/flow-diagram-title`
- `@aziontech/ui/flow-diagram-description`
- `@aziontech/ui/flow-diagram-footer`
- `@aziontech/ui/flow-diagram-item`
- `@aziontech/ui/flow-diagram-bind`

## Sub-components

- `flow-diagram-node`: one step: a label box, a card when it holds a `Title`, or `unstyled`. Props `value` (identity for edges), `disabled`, `unstyled`, `terminal`, `dashed`.
- `flow-diagram-group`: parallel nodes stacked in one step (was `Parallel` and a topology level). Prop `label` (hidden).
- `flow-diagram-anchor`: where a connector touches. Prop `side`.
- `flow-diagram-header`: props `icon`, `eyebrow`, `status`, `severity`.
- `flow-diagram-title`: prop `href`; `actions` slot. Every title row is one control high with `--spacing-sm` below it, so a button keeps that space to the divider or border below and rows with and without controls line their connectors up.
- `flow-diagram-description`, `flow-diagram-footer`, `flow-diagram-item` (prop `label`).
- `flow-diagram-bind`: companion (not attached): bind with Apply and Cancel. Props `label`, `options`, `value`, `removable`; events `bind`, `remove`, `create`.

`./flow-diagram` also exports `useFlowDiagramContext` and the `FlowDiagramContext` type (`CODE_QUALITY.md` § 3.5); the composable throws outside a `FlowDiagram`.

## v-model

- **`v-model:openKeys`**: `string[]`, no default. Ids of the open groups and of the nodes whose details are open. Unbound, every group starts open and every node's details closed; bound, it lists exactly what is open.
- **`v-model:selectedKey`**: `string | null`, default `null`. The node the reader selected; its path lights and the rest fades.
- **`v-model:orientation`**: `'horizontal' | 'vertical' | 'responsive'`, default `'responsive'`. Lays the steps out as a graph (row), a list (column), or a graph only when it fits; the Graph and List switch writes it.
- **`v-model:positions`**: `Record<string, FlowDiagramNodePosition>`, default `{}`. Where people moved nodes, by node id, while `movable` is on. The component keeps no storage: the page saves the record (the Arrange example uses `localStorage`) and passes it back; Reset the layout in the controls writes `{}`, and Undo (or Control or Command and Z) takes back the last move (AM-12). While Snap to the grid is on, a moved node lands on the 16 px grid of the canvas, so its offset is whatever puts its corner on the grid (AM-13).
- **`v-model:zoom`**: `number | null`, default `null`. The zoom factor of the graph, from 0.2 to 1.5; `null` fits the graph to its box. The zoom controls, the wheel, a pinch and the keys write it, and Fit the diagram writes `null`, so a page can keep the reader's zoom (AM-12).

## States

- List: `data-orientation`, `data-direction` (`row` or `column`, the layout in use), `data-align`, `data-uniform`, `data-labelled` (wider gap for edge labels), `data-stacked` (rail drawn, ports hidden), `data-show-ports` (present while `showPorts` is on; without it no port is drawn).
- Node: `data-disabled`, `data-dashed`, `data-terminal`, `data-node-key`, `data-entry` / `data-exit` (ports show only where a connector attaches).
- Data mode (`flow-diagram-map` part): `data-orientation`, `data-row` (graph drawn), `data-stacked` (list), `data-labelled` (wider gaps for edge labels), `data-align`. A data node (`data-map-id`, `data-slot="flow-diagram-node"`) carries `data-severity` (danger and warning tint the border), `data-selected` (accent outline), `data-faded` (muted border, title and icon), `data-disabled`, `data-dashed`, `data-state` for its details; an Azion node draws its icon on an orange tile (`flow-diagram-azion-tile`); `badge` is a primary `Tag`. A group (`flow-diagram-frame`, `data-state="open|closed"`, `data-type`, `data-dashed`) closes to its resource count and its worst status. Edges carry `data-severity`, `data-active`, `data-faded`, and a dash array when `dashed`; a `step` draws an orange numbered badge on the edge label.
- Actions (AM-9, AM-11): the `actions` slot renders in a raised toolbar (`flow-diagram-title-actions`) on the card's top edge, at the end, so the title keeps the whole width and never wraps around the buttons. The toolbar is one bordered group, like an input group: its icon buttons lose their own border and radius, a `--border-default` divider separates them, and their focus ring is drawn inside. It shows only while the node is selected, while a control in it holds focus or while a bind is pending, never on hover, on every pointer; the graph's scroll area gains top room (`data-actionable`) so it is never clipped.
- Selection (AM-11): a click anywhere on the card that is not a control selects the node (a press that moves 4 px or more is a drag or a text selection and selects nothing); the title button still toggles it. A click on the empty canvas, or Escape in the diagram outside the toolbar, clears the selection. A card that is not movable shows the pointer cursor.
- Icon (AM-11): a node icon sits on a 24 px tile (`flow-diagram-icon-tile`, `--bg-surface` with a `--border-default` border, `--border-muted` when faded); an Azion node keeps its orange tile.
- Moving (AM-9): with `movable`, a graph node carries `data-movable` (grab cursor) and `data-moving` while dragged (raised, above the others); its place is a CSS `translate`, the connectors re-route in the next frame, and the diagram box grows to hold moved nodes. A move handle (`flow-diagram-move`, `az-move`) sits on the card's top edge. The list never moves nodes.
- Title: every row is one small control high (`min-h-7`) with `--spacing-sm` of bottom padding, so a button in the `actions` slot sits as far from the divider below as the header text sits from the border above, and cards with and without controls keep the same anchor height (their connectors stay level).
- Data card: `data-state="open|closed"`; an unbound bindable node is dashed with `Not bound`; a pending bind dashes it too.
- Loading: `aria-busy`, skeleton cards, one `role="status"` line. Empty: `EmptyState` unless the `empty` slot replaces it.
- Load states (decision R1-L7-3, roadmap 1.11): loading, empty and a failed load share one box, at least 15 rem tall (`min-h-60` on the loading scroll area, `data-loading`, and on the state box), so a row of placeholder steps, the empty state and the failed state keep the same height and nothing moves when the diagram lands or fails; a loaded diagram keeps its own height. `loading` draws skeleton steps. Empty: no nodes and no composed steps draw the small `EmptyState` (Nothing is connected yet.) or the `empty` slot. A failed load (`error`, `data-error` on the root) is never shown as empty: in the same box, the `EmptyState` with `severity="danger"` (Couldn't load the diagram, the `error` message under it, `role="alert"`) and a secondary small Try again button when the consumer listens to `retry`; it wins over nodes and composed steps, and loading wins over it. Not enough data: one node is still a diagram, so there is no separate state. No match: the diagram has no filter or search of its own, so there is no no-match state; a page that filters nodes away passes no nodes and fills the `empty` slot with its no-match copy.
- Edge `severity` colours the connector (`--<severity>-mark`); default `--accent`.
- Scroll area (`__viewport`): `data-overflow-start` / `data-overflow-end` while content lies past that inline edge; it fades that edge and takes `tabindex="0"`, as it does whenever its content is taller than it.
- Pan (AM-11): in the graph the viewport shows no scrollbar (`overflow-hidden`); a graph larger than its box carries `data-pannable` (grab cursor, `touch-action: pan-y`) and moves by dragging the empty canvas (`data-panning` while dragged, grabbing cursor), by a sideways swipe or Shift and the wheel, and by the arrow keys while the canvas holds focus. A vertical wheel scrolls the page. A press that moves 4 px or more is a pan, so its click never clears the selection. Dragging a node still moves the node (`movable`). The list keeps its native scroll.
- Zoom (AM-11, AM-12): with `show-controls`, the graph zooms from one bordered group (`flow-diagram-zoom`, `role="group"` named Zoom): Zoom out, the level as a percentage (a button that resets to 100%, named Reset zoom plus the level), Zoom in, Fit the diagram and Zoom to the selected node (disabled until a node is selected; it zooms to at least 100% and scrolls the node into the centre); Zoom out and Zoom in are disabled at 20% and 150%. Control or Command and the wheel, a trackpad pinch or a two-finger pinch on a touch screen zooms around the pointer or between the fingers (`touch-action: pan-y` while the graph can zoom); `+`, `-` and `0` zoom around the centre while the canvas holds focus, Shift + 1 fits and Shift + 2 zooms to the selection. The point under the pointer stays where it was, and a zoom measures the graph again, so it pans as soon as it is larger than its box. Without `show-controls` (a figure) the graph never zooms from the wheel, a pinch or the keys. A node selected from outside (`v-model:selectedKey`) that lies outside the box is scrolled into view.
- Controls (AM-12): the controls float over the bottom of the canvas (`flow-diagram-controls`, `pointer-events` only on the controls), and the canvas keeps a bottom inset (`data-controls`) so the last row can scroll clear of them: the Graph and List switch, the zoom group and, with `movable`, a second bordered group (`flow-diagram-arrange`, named Arrange) with Undo (disabled while there is nothing to undo), Snap to the grid (`aria-pressed`, on by default, AM-13), Reset the layout (disabled until a node moved) and Lock (`aria-pressed`; while on, nodes do not move, their move handles hide and Undo is disabled). Every control group sits at one height (32 px).
- Margin (AM-13): with `show-controls`, the graph keeps a `--size-12` margin on every side of the canvas, counted when it fits, so a zoom or a pan never leaves a node cut at an edge and the last nodes can scroll clear of the controls and the minimap.
- Menu (AM-13): with `show-controls`, a right click, Shift + F10, the Context Menu key or a long press on the graph opens a `ContextMenu` named Diagram actions (`__menu`). On a node or a frame it first lists that entry, under its name: Zoom to plus its name, Show or Hide its details (a node with details) or its group (a frame), and, with `movable`, Put plus its name back in place for a moved node. Then always Fit the diagram and Zoom to 100%, and with `movable` an Arrange group: Snap to the grid and Lock as checkbox rows, and Reset the layout once a node moved. The list and a diagram without controls keep the browser's own menu.
- Minimap (AM-12): a graph larger than its box shows a minimap (`flow-diagram-minimap`, `aria-hidden`) at the end of the controls: the frames as outlines, the nodes as blocks (the selected one in `--accent`) and the shown part as a framed rectangle. A press or a drag on it centres the canvas on that point. It shows only from a 42 rem wide diagram; the arrow keys and the drag are its keyboard and touch alternatives.

- Its root carries `data-plain-ground`: it is content that must sit on a plain ground, so a `Texture` beside it hides itself, and the texture-backdrop check blocks placing it on a textured band (a texture is a backdrop for text only, RV-T2-1).

## Accessibility

- Root `role="group"` named by `ariaLabel`. Composed steps are a native `ul` of `li`; a data-mode group is a `section role="group"` named by its title.
- Connectors, ports and edge labels are `aria-hidden`; every data-mode node carries the sentence of what it connects to (visible in the list, `sr-only` in the graph).
- A node title is a toggle button (`aria-pressed`) that selects it and lights its path, or a link when the node has `href`. A click on the card does the same for a pointer; Escape clears the selection. A group toggle is an `IconButton` with `aria-expanded` and the name Show or Hide plus the group title.
- `Tab` reaches the title, the actions, the Details toggle (`aria-expanded`, closed details `inert`), copy and bind controls, the group toggles and the controls row; `Enter` and `Space` select. The scroll area is a focusable named region only when it overflows, and in the server markup until it is measured; in the graph, the arrow keys pan it while it holds focus (40 px a press), and with `show-controls` it is focusable whenever it can zoom, where `+`, `-` and `0` zoom, Shift + 1 fits and Shift + 2 zooms to the selection (the Fit and Zoom to the selected node buttons carry them in `aria-keyshortcuts`). With `movable`, Control or Command and Z undoes the last move and Shift with it, or Control and Y, brings it back, from anywhere in the canvas but a text field; it is a shortcut, so it follows the `keyboardShortcuts` switch of `ConfigProvider` and Undo carries `aria-keyshortcuts` only while shortcuts are on. The minimap is `aria-hidden`: it repeats what the canvas shows and the keys already move it. Shift + F10 or the Context Menu key opens the diagram menu for the focused node, or the canvas; the menu follows the `ContextMenu` keyboard map (arrows move, `Enter` picks, `Escape` closes and returns focus).
- Moving: the mouse drags a node from anywhere but its controls; touch and pen drag from the move handle only, so a swipe still pans the canvas. The handle is a button named Move plus the node name (`aria-keyshortcuts`): arrow keys move 16 px, Shift + arrow 64 px (on the grid while Snap to the grid is on), Escape cancels a drag (WCAG 2.5.7, a pointer drag has a keyboard and single-pointer alternative). Its touch target is 44 px on a coarse pointer.
- A faded node is faded by colour, never by opacity: its border goes to `--border-muted`, its title to `--text-muted` and its icon to half strength, so every text keeps WCAG AA and APCA contrast (AM-3); faded connectors and ports are `aria-hidden` and drop to 25%; a faded edge label (text, figures, the step badge) changes colour, not opacity: its border goes to `--border-muted`, its text to `--text-muted` with no severity colour, and the step badge to `--bg-surface-raised` behind `--text-muted`. Status is a dot plus text; focus ring `--ring-color`; every transition has `motion-reduce:transition-none`.

## Right-to-left

- Logical utilities only; the engine reads `direction`, mirrors elbows and ports, and puts the rail and its labels on the inline start. The overflow fade reads the scroll offset as a magnitude and flips its gradient under `rtl:`.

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
| `flowDiagram.emptyTitle` / `loading`                                                                       | Nothing is connected yet. / Loading the diagram                                                                        | `empty` slot  |
| `flowDiagram.errorTitle` / `retry`                                                                         | Couldn't load the diagram / Try again                                                                                  | —             |

- Formatting: the connection list uses `Intl.ListFormat` (unit) through `useLocale`; metrics and labels arrive formatted.

## Responsive

- Data mode: `responsive` measures the graph (a ResizeObserver on the box and the canvas, re-checked when either resizes or the data changes) and draws it when the whole row fits at 80% zoom or the box is at least 64rem wide; otherwise it shows the list, nodes and groups stacked in reading order, each node naming what it connects to (`__targets`, with the label, the step and the risk), so every edge stays readable on a phone. The resolved layout is `data-row` on the `flow-diagram-map` part (`data-stacked` when it is the list). This list replaces the phone rail of decisions R1-N3-6 and A7-218 (AM-8).
- In the graph the diagram zooms to fit down to 80%, then pans; the zoom controls, Control and the wheel, a trackpad pinch and the `+` and `-` keys go to 20% and back to 150%. On a coarse pointer it starts at 100%, pans with a sideways drag and zooms with two fingers, while a vertical swipe scrolls the page.
- The root is a flex column and the canvas grows into it: give the diagram a height, or `class="flex-1"` in a flex column, and the canvas fills it, with the graph centred and the controls on its bottom edge (an immersive canvas, AM-12).
- `horizontal` always draws the graph; `vertical` always shows the list, capped at `var(--container-xl)` and centred.
- `uniform` gives every data card one size: one width in the graph and one height in both the graph and the list (the request path of the error page).
- Composed mode keeps its own row and rail: the row stays only when every step fits, the rail is capped at `var(--container-xl)`, and an overflowing row fades the inline edge that still has content (`data-overflow-start`, `data-overflow-end`), in the text direction.

## Examples

### Default

```vue
<script setup>
  import FlowDiagram from '@aziontech/ui/flow-diagram-root'
  import { ref } from 'vue'

  const nodes = [
    {
      id: 'client',
      eyebrow: 'Client',
      icon: 'az az-user',
      title: 'Browsers',
      description: 'United States',
      metrics: [{ label: 'Requests', value: '1.2k/s' }]
    },
    {
      id: 'edge',
      eyebrow: 'Application',
      icon: 'az az-globe',
      title: 'shop.example.com',
      href: '#application',
      description: 'San Francisco, US',
      status: 'Healthy',
      severity: 'success',
      metrics: [
        { label: 'p95', value: '38 ms' },
        { label: 'Hit ratio', value: '91%' }
      ],
      fields: [
        { label: 'ID', value: '1482736015', copyable: true },
        { label: 'Domain', value: 'shop.example.com', href: 'https://shop.example.com' }
      ]
    },
    {
      id: 'function',
      eyebrow: 'Function',
      icon: 'az az-functions',
      title: 'checkout-router',
      status: 'Running',
      severity: 'success',
      metrics: [
        { label: 'p95', value: '12 ms' },
        { label: 'Errors', value: '0.1%' }
      ]
    },
    {
      id: 'cache',
      eyebrow: 'Cache',
      icon: 'az az-cache',
      title: 'static-assets',
      status: 'Warming',
      severity: 'warning',
      metrics: [{ label: 'Hit ratio', value: '64%' }],
      message: 'The cache refills after the deploy of 10:42 UTC.'
    },
    {
      id: 'origin',
      eyebrow: 'Origin',
      icon: 'az az-server',
      title: 'api.example.com',
      description: 'Ashburn, US',
      status: 'Degraded',
      severity: 'danger',
      metrics: [
        { label: 'p95', value: '840 ms' },
        { label: '5xx', value: '4.2%' }
      ]
    }
  ]

  const edges = [
    { from: 'client', to: 'edge', label: '6 ms' },
    { from: 'edge', to: 'function', label: '2 ms' },
    { from: 'edge', to: 'cache', label: '1 ms' },
    { from: 'function', to: 'origin', label: '840 ms', severity: 'danger' },
    { from: 'cache', to: 'origin', label: '96 ms' }
  ]

  const openKeys = ref([])
</script>

<template>
  <FlowDiagram
    movable
    v-model:open-keys="openKeys"
    :nodes="nodes"
    :edges="edges"
    aria-label="Request path of shop.example.com"
  />
</template>
```

### Architecture

```vue
<script setup>
  import FlowDiagram from '@aziontech/ui/flow-diagram-root'

  const groups = [
    { id: 'people', title: 'Who connects', type: 'internet' },
    { id: 'azion', title: 'Azion', type: 'azion' },
    { id: 'aws', title: 'Amazon Web Services', icon: 'az-color az-amazon-web-services' },
    { id: 'aws-data', title: 'Private network', type: 'network', group: 'aws' },
    { id: 'gcp', title: 'Google Cloud', icon: 'az-color az-google-cloud' },
    { id: 'office', title: 'Data center', type: 'data-center', dashed: true }
  ]

  const nodes = [
    {
      id: 'users',
      title: 'Customers',
      type: 'user',
      description: 'Web and mobile',
      group: 'people'
    },
    { id: 'devices', title: 'Payment terminals', type: 'device', count: 320, group: 'people' },
    {
      id: 'agents',
      title: 'AI agents',
      type: 'ai-agent',
      description: 'API and MCP',
      group: 'people'
    },
    {
      id: 'attackers',
      title: 'Attackers',
      type: 'attacker',
      description: 'Bots and exploits',
      severity: 'danger',
      group: 'people'
    },
    { id: 'waf', title: 'WAF', icon: 'az az-waf', description: 'Filters requests', group: 'azion' },
    {
      id: 'functions',
      title: 'Functions',
      icon: 'az az-functions',
      description: 'Run your code',
      group: 'azion'
    },
    {
      id: 'connectors',
      title: 'Connectors',
      icon: 'az az-connectors',
      description: 'Reach your origins',
      group: 'azion'
    },
    {
      id: 'orders',
      title: 'Orders',
      icon: 'az-color az-amazon-eks',
      description: 'Amazon EKS',
      count: 24,
      group: 'aws'
    },
    {
      id: 'orders-db',
      title: 'Orders data',
      icon: 'az-color az-amazon-rds',
      description: 'Amazon RDS for PostgreSQL',
      group: 'aws-data'
    },
    {
      id: 'sessions',
      title: 'Sessions',
      icon: 'az-color az-amazon-elasticache',
      description: 'Amazon ElastiCache',
      group: 'aws-data'
    },
    {
      id: 'receipts',
      title: 'Receipts',
      type: 'storage',
      icon: 'az-color az-amazon-s3',
      description: 'Amazon S3',
      group: 'aws-data'
    },
    {
      id: 'search',
      title: 'Recommendations',
      type: 'container',
      icon: 'az-color az-google-cloud-run',
      description: 'Cloud Run',
      group: 'gcp'
    },
    {
      id: 'analytics',
      title: 'Analytics',
      icon: 'az-color az-google-bigquery',
      description: 'BigQuery',
      group: 'gcp'
    },
    {
      id: 'legacy',
      title: 'Inventory',
      type: 'server',
      description: 'Open to the internet',
      status: 'Critical',
      severity: 'danger',
      group: 'office'
    },
    {
      id: 'legacy-db',
      title: 'Stock records',
      icon: 'az-color az-mongodb',
      description: 'MongoDB',
      group: 'office'
    }
  ]

  const edges = [
    { from: 'users', to: 'waf' },
    { from: 'devices', to: 'waf' },
    { from: 'agents', to: 'waf' },
    { from: 'attackers', to: 'waf' },
    { from: 'waf', to: 'functions' },
    { from: 'functions', to: 'connectors' },
    { from: 'connectors', to: 'orders' },
    { from: 'connectors', to: 'search' },
    { from: 'orders', to: 'orders-db' },
    { from: 'orders', to: 'sessions' },
    { from: 'orders', to: 'receipts' },
    { from: 'search', to: 'analytics' },
    { from: 'attackers', to: 'legacy', severity: 'danger' },
    { from: 'legacy', to: 'legacy-db', severity: 'danger' }
  ]
</script>

<template>
  <FlowDiagram
    movable
    show-controls
    :nodes="nodes"
    :groups="groups"
    :edges="edges"
    aria-label="Acme store architecture"
  />
</template>
```

### Edit the architecture

```vue
<script setup>
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import FlowDiagram from '@aziontech/ui/flow-diagram-root'
  import IconButton from '@aziontech/ui/icon-button'
  import { ref } from 'vue'

  const groups = [
    { id: 'internet', title: 'From the internet', type: 'internet' },
    { id: 'azion', title: 'Azion', type: 'azion' },
    { id: 'cloud', title: 'Google Cloud', icon: 'az-color az-google-cloud' }
  ]

  const nodes = ref([
    { id: 'users', title: 'Customers', type: 'user', group: 'internet' },
    { id: 'waf', title: 'WAF', icon: 'az az-waf', group: 'azion' },
    { id: 'connectors', title: 'Connectors', icon: 'az az-connectors', group: 'azion' },
    { id: 'store', title: 'Store', type: 'container', group: 'cloud' },
    { id: 'orders', title: 'Orders', type: 'database', group: 'cloud' }
  ])

  const edges = ref([
    { from: 'users', to: 'waf' },
    { from: 'waf', to: 'connectors' },
    { from: 'connectors', to: 'store' },
    { from: 'store', to: 'orders' }
  ])

  const choices = [
    { value: 'database', label: 'Database', icon: 'az az-database' },
    { value: 'cache', label: 'Cache', icon: 'az az-database-zap' },
    { value: 'storage', label: 'Storage', icon: 'az az-inbox' },
    { value: 'queue', label: 'Queue', icon: 'az az-list-ordered' }
  ]

  const fixed = ['users', 'waf', 'connectors', 'store']
  const note = ref('')
  let added = 0

  const add = (title, type, group, from) => {
    added += 1
    const choice = choices.find((entry) => entry.value === type)
    const id = `${type}-${added}`
    const name = `New ${choice.label.toLowerCase()}`
    nodes.value = [...nodes.value, { id, title: name, type, group, badge: 'New', dashed: true }]
    if (from) edges.value = [...edges.value, { from, to: id }]
    note.value = `${choice.label} added below ${title}. It stays dashed until you deploy.`
  }

  const remove = (node) => {
    nodes.value = nodes.value.filter((entry) => entry.id !== node.id)
    edges.value = edges.value.filter((edge) => edge.from !== node.id && edge.to !== node.id)
    note.value = `${node.title} removed.`
  }
</script>

<template>
  <div class="flex flex-col gap-(--spacing-sm)">
    <FlowDiagram
      movable
      show-controls
      :nodes="nodes"
      :groups="groups"
      :edges="edges"
      aria-label="Store architecture you can change"
    >
      <template #actions="{ node }">
        <DropdownMenu
          v-if="node.id === 'store'"
          :items="choices"
          @select="(event, value) => add(node.title, value, node.group, node.id)"
        >
          <DropdownMenu.Trigger>
            <IconButton
              icon="az az-plus"
              variant="ghost"
              size="small"
              :aria-label="`Add a resource below ${node.title}`"
            />
          </DropdownMenu.Trigger>
        </DropdownMenu>
        <IconButton
          v-if="!fixed.includes(node.id)"
          icon="az az-trash"
          variant="ghost"
          size="small"
          :aria-label="`Remove ${node.title}`"
          @click="remove(node)"
        />
      </template>
      <template #group-actions="{ group }">
        <DropdownMenu
          v-if="group.id === 'cloud'"
          :items="choices"
          @select="(event, value) => add(group.title, value, group.id, '')"
        >
          <DropdownMenu.Trigger>
            <IconButton
              icon="az az-plus"
              variant="ghost"
              size="small"
              :aria-label="`Add a resource inside ${group.title}`"
            />
          </DropdownMenu.Trigger>
        </DropdownMenu>
      </template>
    </FlowDiagram>
    <p
      role="status"
      class="m-0 px-(--spacing-md) text-body-sm text-(--text-muted)"
    >
      {{ note }}
    </p>
  </div>
</template>
```
