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

- A marketing architecture drawing from the official library → use `diagram`.
- A numbered set of instructions → use `doc-steps`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [diagram](diagram.md) — the marketing figure (closed drawing library).
- [status-indicator](status-indicator.md) — the status dot and text in a node header.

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

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `retry` | `(event: MouseEvent)` |  |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | Composed mode: nodes and groups, in flow order. |
| `actions` | { node: FlowDiagramNodeData } | Data mode: a node's controls, such as add, remove or bind. They float on the card's top edge, at the end, and never take room from the title (AM-9). |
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

- `flow-diagram-node` — one step: a label box, a card when it holds a `Title`, or `unstyled`. Props `value` (identity for edges), `disabled`, `unstyled`, `terminal`, `dashed`.
- `flow-diagram-group` — parallel nodes stacked in one step (was `Parallel` and a topology level). Prop `label` (hidden).
- `flow-diagram-anchor` — where a connector touches. Prop `side`.
- `flow-diagram-header` — props `icon`, `eyebrow`, `status`, `severity`.
- `flow-diagram-title` — prop `href`; `actions` slot. Every title row is one control high with `--spacing-sm` below it, so a button keeps that space to the divider or border below and rows with and without controls line their connectors up.
- `flow-diagram-description`, `flow-diagram-footer`, `flow-diagram-item` (prop `label`).
- `flow-diagram-bind` — companion (not attached): bind with Apply and Cancel. Props `label`, `options`, `value`, `removable`; events `bind`, `remove`, `create`.

`./flow-diagram` also exports `useFlowDiagramContext` and the `FlowDiagramContext` type (`CODE_QUALITY.md` § 3.5); the composable throws outside a `FlowDiagram`.

## v-model

- **`v-model:openKeys`** — `string[]`, no default. Ids of the open groups and of the nodes whose details are open. Unbound, every group starts open and every node's details closed; bound, it lists exactly what is open.
- **`v-model:selectedKey`** — `string | null`, default `null`. The node the reader selected; its path lights and the rest fades.
- **`v-model:orientation`** — `'horizontal' | 'vertical' | 'responsive'`, default `'responsive'`. Lays the steps out as a graph (row), a list (column), or a graph only when it fits; the Graph and List switch writes it.
- **`v-model:positions`** — `Record<string, FlowDiagramNodePosition>`, default `{}`. Where people moved nodes, by node id, while `movable` is on. The component keeps no storage: the page saves the record (the Arrange example uses `localStorage`) and passes it back; Reset the layout in the controls row writes `{}`.

## States

- List: `data-orientation`, `data-direction` (`row` or `column`, the layout in use), `data-align`, `data-uniform`, `data-labelled` (wider gap for edge labels), `data-stacked` (rail drawn, ports hidden), `data-show-ports` (present while `showPorts` is on; without it no port is drawn).
- Node: `data-disabled`, `data-dashed`, `data-terminal`, `data-node-key`, `data-entry` / `data-exit` (ports show only where a connector attaches).
- Data mode (`flow-diagram-map` part): `data-orientation`, `data-row` (graph drawn), `data-stacked` (list), `data-labelled` (wider gaps for edge labels), `data-align`. A data node (`data-map-id`, `data-slot="flow-diagram-node"`) carries `data-severity` (danger and warning tint the border), `data-selected` (accent outline), `data-faded` (muted border, title and icon), `data-disabled`, `data-dashed`, `data-state` for its details; an Azion node draws its icon on an orange tile (`flow-diagram-azion-tile`); `badge` is a primary `Tag`. A group (`flow-diagram-frame`, `data-state="open|closed"`, `data-type`, `data-dashed`) closes to its resource count and its worst status. Edges carry `data-severity`, `data-active`, `data-faded`, and a dash array when `dashed`; a `step` draws an orange numbered badge on the edge label.
- Actions (AM-9): the `actions` slot renders in a small raised toolbar (`flow-diagram-title-actions`) on the card's top edge, at the end, so the title keeps the whole width and never wraps around the buttons. On a fine pointer it shows while the card is hovered, holds focus, is selected or has a pending bind; the graph's scroll area gains top room (`data-actionable`) so it is never clipped. On a coarse pointer it is always shown, as a row inside the card under the title.
- Moving (AM-9): with `movable`, a graph node carries `data-movable` (grab cursor) and `data-moving` while dragged (raised, above the others); its place is a CSS `translate`, the connectors re-route in the next frame, and the diagram box grows to hold moved nodes. A move handle (`flow-diagram-move`, `az-move`) sits on the card's top edge. The list never moves nodes.
- Title: every row is one small control high (`min-h-7`) with `--spacing-sm` of bottom padding, so a button in the `actions` slot sits as far from the divider below as the header text sits from the border above, and cards with and without controls keep the same anchor height (their connectors stay level).
- Data card: `data-state="open|closed"`; an unbound bindable node is dashed with `Not bound`; a pending bind dashes it too.
- Loading: `aria-busy`, skeleton cards, and `Loading the diagram` spoken through the page's one live region (`useAnnouncer`) when loading starts; no status region of its own. Empty: `EmptyState` unless the `empty` slot replaces it.
- Load states (decision R1-L7-3, roadmap 1.11): loading, empty and a failed load share one box, at least 15 rem tall (`min-h-60` on the loading scroll area, `data-loading`, and on the state box), so a row of placeholder steps, the empty state and the failed state keep the same height and nothing moves when the diagram lands or fails; a loaded diagram keeps its own height. `loading` draws skeleton steps. Empty: no nodes and no composed steps draw the small `EmptyState` (Nothing is connected yet.) or the `empty` slot. A failed load (`error`, `data-error` on the root) is never shown as empty: in the same box, the `EmptyState` with `severity="danger"` (Couldn't load the diagram, the `error` message under it, `role="alert"`) and a secondary small Try again button when the consumer listens to `retry`; it wins over nodes and composed steps, and loading wins over it. Not enough data: one node is still a diagram, so there is no separate state. No match: the diagram has no filter or search of its own, so there is no no-match state; a page that filters nodes away passes no nodes and fills the `empty` slot with its no-match copy.
- Edge `severity` colours the connector (`--<severity>-mark`); default `--accent`.
- Scroll area (`__viewport`): `data-overflow-start` / `data-overflow-end` while content lies past that inline edge; it fades that edge and takes `tabindex="0"`, as it does whenever its content is taller than it.

- Its root carries `data-plain-ground`: it is content that must sit on a plain ground, so a `Texture` beside it hides itself, and the texture-backdrop check blocks placing it on a textured band (a texture is a backdrop for text only, RV-T2-1).

## Accessibility

- Root `role="group"` named by `ariaLabel`. Composed steps are a native `ul` of `li`; a data-mode group is a `section role="group"` named by its title.
- Connectors, ports and edge labels are `aria-hidden`; every data-mode node carries the sentence of what it connects to (visible in the list, `sr-only` in the graph).
- A node title is a toggle button (`aria-pressed`) that selects it and lights its path, or a link when the node has `href`. A group toggle is an `IconButton` with `aria-expanded` and the name Show or Hide plus the group title.
- `Tab` reaches the title, the actions, the Details toggle (`aria-expanded`, closed details `inert`), copy and bind controls, the group toggles and the controls row; `Enter` and `Space` select. The scroll area is a focusable named region only when it overflows, and in the server markup until it is measured.
- Moving: the mouse drags a node from anywhere but its controls; touch and pen drag from the move handle only, so a swipe still scrolls. The handle is a button named Move plus the node name (`aria-keyshortcuts`): arrow keys move 8 px, Shift + arrow 40 px, Escape cancels a drag (WCAG 2.5.7, a pointer drag has a keyboard and single-pointer alternative). Its touch target is 44 px on a coarse pointer.
- A faded node is faded by colour, never by opacity: its border goes to `--border-muted`, its title to `--text-muted` and its icon to half strength, so every text keeps WCAG AA and APCA contrast (AM-3); faded connectors and ports are `aria-hidden` and drop to 25%; a faded edge label (text, figures, the step badge) changes colour, not opacity: its border goes to `--border-muted`, its text to `--text-muted` with no severity colour, and the step badge to `--bg-surface-raised` behind `--text-muted`. Status is a dot plus text; focus ring `--ring-color`; every transition has `motion-reduce:transition-none`.

## Right-to-left

- Logical utilities only; the engine reads `direction`, mirrors elbows and ports, and puts the rail and its labels on the inline start. The overflow fade reads the scroll offset as a magnitude and flips its gradient under `rtl:`. Titles, descriptions, field values and item values keep `dir="auto"` for their own text and align with `text-align: match-parent` (with the `-webkit-` form), so an English subtitle on a right-to-left page sits on the same edge as its title and icon.

## Internationalization

| Key                                                                                 | English source                                                                                              | Override prop |
| ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ------------- |
| `flowDiagram.label`                                                                 | Diagram                                                                                                     | `ariaLabel`   |
| `flowDiagram.notBound`                                                              | Not bound                                                                                                   | node `status` |
| `flowDiagram.bind` / `change` / `remove` / `create` / `apply` / `cancel`            | Bind {kind} / Change {kind} / … / Cancel                                                                    | —             |
| `flowDiagram.pending` / `existing` / `noOptions` / `copy`                           | Pending / Existing / No options yet. / Copy {field}                                                         | —             |
| `flowDiagram.details`                                                               | Details                                                                                                     | —             |
| `flowDiagram.connectsTo` / `over` / `stepLink` / `danger` / `warning`               | Connects to {names} / {name} over {label} / {name} (step {step}) / {name}, at risk / {name}, with a warning | —             |
| `flowDiagram.show` / `hide` / `resources` / `times`                                 | Show {title} / Hide {title} / {count} resources / ×{count}                                                  | —             |
| `flowDiagram.layout` / `graph` / `list` / `zoomIn` / `zoomOut` / `fit` / `viewport` | Diagram layout / Graph / List / Zoom in / Zoom out / Fit the diagram / Scrollable diagram                   | —             |
| `flowDiagram.emptyTitle` / `loading`                                                | Nothing is connected yet. / Loading the diagram                                                             | `empty` slot  |
| `flowDiagram.errorTitle` / `retry`                                                  | Couldn't load the diagram / Try again                                                                       | —             |

- Formatting: the connection list uses `Intl.ListFormat` (unit) through `useLocale`; metrics and labels arrive formatted.

## Responsive

- Data mode: `responsive` measures the graph (a ResizeObserver on the box and the canvas, re-checked when either resizes or the data changes) and draws it when the whole row fits at 80% zoom or the box is at least 64rem wide; otherwise it shows the list, nodes and groups stacked in reading order, each node naming what it connects to (`__targets`, with the label, the step and the risk), so every edge stays readable on a phone. The resolved layout is `data-row` on the `flow-diagram-map` part (`data-stacked` when it is the list). This list replaces the phone rail of decisions R1-N3-6 and A7-218 (AM-8).
- In the graph the diagram zooms to fit down to 80%, then scrolls; the zoom buttons go to 20% and back to 150%. On a coarse pointer it stays at 100% and scrolls.
- `horizontal` always draws the graph; `vertical` always shows the list, capped at `var(--container-xl)` and centred.
- `uniform` gives every data card one size: one width in the graph and one height in both the graph and the list (the request path of the error page).
- Composed mode keeps its own row and rail: the row stays only when every step fits, the rail is capped at `var(--container-xl)`, and an overflowing row fades the inline edge that still has content (`data-overflow-start`, `data-overflow-end`), in the text direction.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

- Default: `examples/flow-diagram/default.vue`
- Architecture: `examples/flow-diagram/architecture.vue`
- Edit the architecture: `examples/flow-diagram/edit-architecture.vue`
