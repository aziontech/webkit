# Flow Diagram examples, page 1 of 2

> Part of [the examples of Flow Diagram](../flow-diagram/examples.md).

Each example ships in `@aziontech/ui`: open its file for the code.

On this page: [Default](#default) · [States: Loading](#states-loading) · [States: Empty](#states-empty) · [States: Error](#states-error) · [Icons: Node types](#icons-node-types) · [Content: Composed](#content-composed) · [Layout: Request path](#layout-request-path) · [Behavior: Arrange](#behavior-arrange) · [Behavior: Highlight](#behavior-highlight) · [Behavior: Attack path](#behavior-attack-path) · [Behavior: Multi cloud](#behavior-multi-cloud) · [Behavior: Edit architecture](#behavior-edit-architecture) · [Compositions: Architecture](#compositions-architecture) · [Compositions: Topology](#compositions-topology) · [Compositions: Origin behind azion](#compositions-origin-behind-azion)

## Default

Use the data-driven default to draw a flow from data. It draws every field it is given: an icon and type over the name, a location, a status dot and text, metrics in the footer, details that open, and labelled edges with their timing. The edges also set the columns, so the two services that serve in parallel share one.

File: `examples/flow-diagram/default.vue`

## States: Loading

Use `loading` while the data loads: it draws a row of placeholder steps in the box the empty and failed states share, so nothing moves when the diagram lands.

File: `examples/flow-diagram/loading.vue`

## States: Empty

Use the empty state when there are no nodes and no composed steps: the small empty state (Nothing is connected yet) in the same box as loading and error. Fill the `empty` slot with your own copy.

File: `examples/flow-diagram/empty.vue`

## States: Error

Use `error` when the diagram failed to load: it shows a danger state with the message in the box of the loading and empty states, never the empty state. Try again shows because the page listens to `retry`; here it loads the request path.

File: `examples/flow-diagram/error.vue`

## Icons: Node types

Use it to pick a node `type`: every type with its icon, grouped by job. Any icon class, such as a brand logo, replaces it through `icon`.

File: `examples/flow-diagram/node-types.vue`

## Content: Composed

Use the naked root when you write the parts by hand: plain labelled steps, a group of parallel steps, and one node built from Header, Title, Description and Footer items. The connectors are drawn the same way as in the data mode.

File: `examples/flow-diagram/composed.vue`

## Layout: Request path

Use `uniform` for a short explanation such as an error page: three equal boxes, You, Azion and the Application, with the failing hop as a danger edge labelled 502. When the row does not fit its container it stacks into a vertical rail, so a phone needs no second list and no box is ever cut off. It leaves out `movable`, so the boxes stay where the layout puts them, which suits a short explanation like this.

File: `examples/flow-diagram/request-path.vue`

## Behavior: Arrange

Use `movable` to let people arrange the diagram: they drag a node to a new place, click its move handle for the four directions, or focus it and use the arrow keys, and the connectors follow. Most examples here set it; the request path leaves it out. `v-model:positions` holds the places, so the page can keep them; this example also saves them in the browser's localStorage and draws them again on the next visit. Reset the layout from the controls.

File: `examples/flow-diagram/arrange.vue`

## Behavior: Highlight

Use these to point at something: `highlightedKeys` lights one path and fades the rest, `badge` tags a node, `severity` colours a node or a connector, `dashed` marks a change not made yet, and `step` numbers the connectors of a story.

File: `examples/flow-diagram/highlight.vue`

## Behavior: Attack path

Use `highlightedKeys` to light one attack path and fade the rest, next to the same path written as steps. The path runs around Azion, so it is drawn around it.

File: `examples/flow-diagram/attack-path.vue`

## Behavior: Multi cloud

Use `v-model:openKeys` to start some clouds closed, which keeps a large diagram short. A closed group shows how many resources it holds and its worst status.

File: `examples/flow-diagram/multi-cloud.vue`

## Behavior: Edit architecture

Use the `actions` and `group-actions` slots to put a + and a remove button on nodes and groups. Here + opens a menu that adds a database, cache, storage or queue below the store or inside the cloud; a new resource carries a `badge` and a dashed outline until it is deployed.

File: `examples/flow-diagram/edit-architecture.vue`

## Compositions: Architecture

Use it to map a whole architecture: customers, devices and attackers on one side, Azion in the middle, clouds and their data on the other. `groups` frame the nodes, `type` picks each icon, and `show-controls` adds the Graph and List switch and the zoom buttons. Select a node to light everything it reaches and everything that reaches it.

File: `examples/flow-diagram/architecture.vue`

## Compositions: Topology

Use it for a deployment topology from domains to storage, with the FlowDiagramBind companion in the `actions` slot: the policy can be changed or removed, the unbound error page offers Bind, and every pick waits for Apply.

File: `examples/flow-diagram/topology.vue`

## Compositions: Origin behind azion

Start here for a site or store that keeps its origin in a cloud: one app in one cloud behind Azion DNS, WAF, cache and Connectors.

File: `examples/flow-diagram/origin-behind-azion.vue`
