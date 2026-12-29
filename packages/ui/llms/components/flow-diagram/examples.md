# Flow Diagram examples

> Every example of [Flow Diagram](../flow-diagram.md).

Each example ships in `@aziontech/ui`: open its file for the code.

On this page: [Default](#default) · [States](#states) · [Icons](#icons) · [Content](#content) · [Layout](#layout) · [Behavior](#behavior) · [Compositions](#compositions)

## Default

Use the data-driven default to draw a flow from data. It draws every field it is given: an icon and type over the name, a location, a status dot and text, metrics in the footer, details that open, and labelled edges with their timing. The edges also set the columns, so the two services that serve in parallel share one.

File: `examples/flow-diagram/default.vue`

## States

### Loading

Use `loading` while the data loads: it draws a row of placeholder steps in the box the empty and failed states share, so nothing moves when the diagram lands.

File: `examples/flow-diagram/loading.vue`

### Empty

Use the empty state when there are no nodes and no composed steps: the small empty state (Nothing is connected yet) in the same box as loading and error. Fill the `empty` slot with your own copy.

File: `examples/flow-diagram/empty.vue`

### Error

Use `error` when the diagram failed to load: it shows a danger state with the message in the box of the loading and empty states, never the empty state. Try again shows because the page listens to `retry`; here it loads the request path.

File: `examples/flow-diagram/error.vue`

## Icons

### Node types

Use it to pick a node `type`: every type with its icon, grouped by job. Any icon class, such as a brand logo, replaces it through `icon`.

File: `examples/flow-diagram/node-types.vue`

## Content

### Composed

Use the naked root when you write the parts by hand: plain labelled steps, a group of parallel steps, and one node built from Header, Title, Description and Footer items. The connectors are drawn the same way as in the data mode.

File: `examples/flow-diagram/composed.vue`

## Layout

### Request path

Use `uniform` for a short explanation such as an error page: three equal boxes, You, Azion and the Application, with the failing hop as a danger edge labelled 502. When the row does not fit its container it stacks into a vertical rail, so a phone needs no second list and no box is ever cut off. It leaves out `movable`, so the boxes stay where the layout puts them, which suits a short explanation like this.

File: `examples/flow-diagram/request-path.vue`

## Behavior

### Arrange

Use `movable` to let people arrange the diagram: they drag a node to a new place, click its move handle for the four directions, or focus it and use the arrow keys, and the connectors follow. Most examples here set it; the request path leaves it out. `v-model:positions` holds the places, so the page can keep them; this example also saves them in the browser's localStorage and draws them again on the next visit. Reset the layout from the controls.

File: `examples/flow-diagram/arrange.vue`

### Highlight

Use these to point at something: `highlightedKeys` lights one path and fades the rest, `badge` tags a node, `severity` colours a node or a connector, `dashed` marks a change not made yet, and `step` numbers the connectors of a story.

File: `examples/flow-diagram/highlight.vue`

### Attack path

Use `highlightedKeys` to light one attack path and fade the rest, next to the same path written as steps. The path runs around Azion, so it is drawn around it.

File: `examples/flow-diagram/attack-path.vue`

### Multi cloud

Use `v-model:openKeys` to start some clouds closed, which keeps a large diagram short. A closed group shows how many resources it holds and its worst status.

File: `examples/flow-diagram/multi-cloud.vue`

### Edit architecture

Use the `actions` and `group-actions` slots to put a + and a remove button on nodes and groups. Here + opens a menu that adds a database, cache, storage or queue below the store or inside the cloud; a new resource carries a `badge` and a dashed outline until it is deployed.

File: `examples/flow-diagram/edit-architecture.vue`

## Compositions

### Architecture

Use it to map a whole architecture: customers, devices and attackers on one side, Azion in the middle, clouds and their data on the other. `groups` frame the nodes, `type` picks each icon, and `show-controls` adds the Graph and List switch and the zoom buttons. Select a node to light everything it reaches and everything that reaches it.

File: `examples/flow-diagram/architecture.vue`

### Topology

Use it for a deployment topology from domains to storage, with the FlowDiagramBind companion in the `actions` slot: the policy can be changed or removed, the unbound error page offers Bind, and every pick waits for Apply.

File: `examples/flow-diagram/topology.vue`

### Origin behind azion

Start here for a site or store that keeps its origin in a cloud: one app in one cloud behind Azion DNS, WAF, cache and Connectors.

File: `examples/flow-diagram/origin-behind-azion.vue`

### Azion native

Start here for an app built on Azion alone: Functions with KV Store, SQL Database, Object Storage and AI Inference, and no other cloud.

File: `examples/flow-diagram/azion-native.vue`

### Hybrid

Start here when part of the system still runs in your own building: a cloud and an on-premises data center reached over a VPN, both behind Azion.

File: `examples/flow-diagram/hybrid.vue`

### Migration

Start here to show a move from another provider: a dashed current CDN beside Azion, both reaching the same origin while traffic moves over.

File: `examples/flow-diagram/migration.vue`

### API platform

Start here for an API business: apps, partners, AI agents and API clients reach an API gateway and services through Azion, inside nested cloud, region and network groups.

File: `examples/flow-diagram/api-platform.vue`

### AI application

Start here for a chat or agent product: people and AI agents reach AI Gateway and AI Inference, which use a vector database and an LLM provider and send logs to a SIEM.

File: `examples/flow-diagram/ai-application.vue`

### Iot and stores

Start here for devices in the field: sensors, vans, payment terminals and machines send data through Azion to a stream, a data lake, a warehouse and reports.

File: `examples/flow-diagram/iot-and-stores.vue`

### Observability

Start here to show where Azion data goes: Data Stream and Real-Time Metrics feed monitoring, logs, SIEM and alerting tools.

File: `examples/flow-diagram/observability.vue`

### Markdown

Use it in a docs page: `DocMarkdown` turns a `<FlowDiagram nodes={[…]} edges={[…]} />` tag into a real `FlowDiagram`. The attribute values are JSON, so a docs author copies the arrays from the API or a page entry and never imports the component.

File: `examples/flow-diagram/markdown.vue`

### Page JSON

Use it in the marketing site's page JSON: `FlowDiagram` is a scene, so a band places it by name in its `scene` slot (here `console-showcase-section` with `variant: "diagram"`) and `SitePage` renders the entry with no code.

File: `examples/flow-diagram/page-entry.vue`
