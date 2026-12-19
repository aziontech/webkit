# Flow Diagram API

> The sections of [Flow Diagram](../flow-diagram.md) this page holds in full: props, events and slots, the API of each part, Internationalization, Right-to-left, Responsive.

## Props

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

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `retry` | `(event: MouseEvent)` |  |

## Slots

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

## FlowDiagram.Node

Import: `import FlowDiagramNode from '@aziontech/ui/flow-diagram-node'`

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | `''` | Identity of the node; the diagram's edges name it in from and to. |
| `disabled` | `boolean` | `false` | Dims the node and the connectors that touch it. |
| `unstyled` | `boolean` | `false` | Drops the default box so the slot content is the whole node. |
| `terminal` | `boolean` | `false` | Ends its branch: the node receives a connector and sends none. |
| `dashed` | `boolean` | `false` | Dashed outline, for a staged change or an unbound slot. |

## FlowDiagram.Group

Import: `import FlowDiagramGroup from '@aziontech/ui/flow-diagram-group'`

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `''` | Name of the column for assistive technology, e.g. `Storage`. |

## FlowDiagram.Anchor

Import: `import FlowDiagramAnchor from '@aziontech/ui/flow-diagram-anchor'`

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `side` | `'start' \| 'end'` | `undefined` | Which connector attaches here: end is the incoming one, start the outgoing one; empty marks both. |

## FlowDiagram.Header

Import: `import FlowDiagramHeader from '@aziontech/ui/flow-diagram-header'`

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `icon` | `string` | `''` | Icon class shown before the eyebrow. |
| `eyebrow` | `string` | `''` | Short label above the title, e.g. the resource type. |
| `status` | `string` | `''` | Status text shown with a coloured dot at the end of the row. |
| `severity` | `'neutral' \| 'info' \| 'success' \| 'warning' \| 'danger'` | `'neutral'` | Colour of the status dot. |

## FlowDiagram.Title

Import: `import FlowDiagramTitle from '@aziontech/ui/flow-diagram-title'`

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `href` | `string` | `''` | Links the title to the resource page; an open glyph follows it. |

## FlowDiagram.Description

Import: `import FlowDiagramDescription from '@aziontech/ui/flow-diagram-description'`

## FlowDiagram.Footer

Import: `import FlowDiagramFooter from '@aziontech/ui/flow-diagram-footer'`

## FlowDiagram.Item

Import: `import FlowDiagramItem from '@aziontech/ui/flow-diagram-item'`

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `''` | Name of the figure, e.g. `p95`. |

## FlowDiagramBind

Import: `import FlowDiagramBind from '@aziontech/ui/flow-diagram-bind'` (companion part: import it on its own, it is not attached to the compound)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `''` | Resource type named in the control labels, e.g. `Policy`. |
| `options` | `FlowDiagramBindOption[]` | `[]` | Existing resources the menu offers. |
| `value` | `string` | `''` | The option the node is bound to; empty when the slot is unbound. |
| `removable` | `boolean` | `false` | Offers Remove while the node is bound. |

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

## Right-to-left

- Logical utilities only; the engine reads `direction`, mirrors elbows and ports, and puts the rail and its labels on the inline start. The overflow fade reads the scroll offset as a magnitude and flips its gradient under `rtl:`. Titles, descriptions, field values and item values keep `dir="auto"` for their own text and align with `text-align: match-parent` (with the `-webkit-` form), so an English subtitle on a right-to-left page sits on the same edge as its title and icon.

## Responsive

- Data mode: `responsive` measures the graph (a ResizeObserver on the box and the canvas, re-checked when either resizes or the data changes) and draws it when the whole row fits at 80% zoom or the box is at least 64rem wide; otherwise it shows the list, nodes and groups stacked in reading order, each node naming what it connects to (`__targets`, with the label, the step and the risk), so every edge stays readable on a phone. The resolved layout is `data-row` on the `flow-diagram-map` part (`data-stacked` when it is the list).
- In the graph the diagram zooms to fit down to 80%, then pans; the zoom controls, Control and the wheel, a trackpad pinch and the `+` and `-` keys go to 20% and back to 150%. On a coarse pointer it starts at 100%, pans with a sideways drag and zooms with two fingers, while a vertical swipe scrolls the page.
- The root is a flex column and the canvas grows into it: give the diagram a height, or `class="flex-1"` in a flex column, and the canvas fills it, with the graph centred and the controls on its bottom edge (an immersive canvas).
- `horizontal` always draws the graph; `vertical` always shows the list, capped at `var(--container-xl)` and centred.
- `uniform` gives every data card one size: one width in the graph and one height in both the graph and the list (the request path of the error page).
- Composed mode keeps its own row and rail: the row stays only when every step fits, the rail is capped at `var(--container-xl)`, and an overflowing row fades the inline edge that still has content (`data-overflow-start`, `data-overflow-end`), in the text direction.
