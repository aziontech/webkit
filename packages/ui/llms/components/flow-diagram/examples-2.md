# Flow Diagram examples, page 2 of 2

> Part of [the examples of Flow Diagram](../flow-diagram/examples.md).

Each example ships in `@aziontech/ui`: open its file for the code.

## Compositions: Azion native

Start here for an app built on Azion alone: Functions with KV Store, SQL Database, Object Storage and AI Inference, and no other cloud.

File: `examples/flow-diagram/azion-native.vue`

## Compositions: Hybrid

Start here when part of the system still runs in your own building: a cloud and an on-premises data center reached over a VPN, both behind Azion.

File: `examples/flow-diagram/hybrid.vue`

## Compositions: Migration

Start here to show a move from another provider: a dashed current CDN beside Azion, both reaching the same origin while traffic moves over.

File: `examples/flow-diagram/migration.vue`

## Compositions: API platform

Start here for an API business: apps, partners, AI agents and API clients reach an API gateway and services through Azion, inside nested cloud, region and network groups.

File: `examples/flow-diagram/api-platform.vue`

## Compositions: AI application

Start here for a chat or agent product: people and AI agents reach AI Gateway and AI Inference, which use a vector database and an LLM provider and send logs to a SIEM.

File: `examples/flow-diagram/ai-application.vue`

## Compositions: Iot and stores

Start here for devices in the field: sensors, vans, payment terminals and machines send data through Azion to a stream, a data lake, a warehouse and reports.

File: `examples/flow-diagram/iot-and-stores.vue`

## Compositions: Observability

Start here to show where Azion data goes: Data Stream and Real-Time Metrics feed monitoring, logs, SIEM and alerting tools.

File: `examples/flow-diagram/observability.vue`

## Compositions: Markdown

Use it in a docs page: `DocMarkdown` turns a `<FlowDiagram nodes={[…]} edges={[…]} />` tag into a real `FlowDiagram`. The attribute values are JSON, so a docs author copies the arrays from the API or a page entry and never imports the component.

File: `examples/flow-diagram/markdown.vue`

## Compositions: Page JSON

Use it in the marketing site's page JSON: `FlowDiagram` is a scene, so a band places it by name in its `scene` slot (here `console-showcase-section` with `variant: "diagram"`) and `SitePage` renders the entry with no code.

File: `examples/flow-diagram/page-entry.vue`
