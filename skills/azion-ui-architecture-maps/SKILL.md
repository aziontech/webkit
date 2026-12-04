---
name: azion-ui-architecture-maps
description: How to draw a customer's whole architecture with FlowDiagram (the one diagram component) — who connects on the left, Azion in the middle, clouds, runtimes and data on the right — from a plain request such as "draw our architecture" or "show the attack path to the database". Covers the data model (nodes, groups, edges), which type or logo each piece takes, how to mark Azion and other providers, the eight common shapes, and how to check the result. Use when a screen, docs page or site band shows an architecture, a topology, an attack path or how traffic reaches an app.
status: active
last_updated: 2026-12-02
scope: general
enforced_by: [azion-ui-example-data, azion-ui-content-channels, ui-verify]
---

# Skill: azion-ui-architecture-maps

## Purpose

`FlowDiagram` draws a whole architecture from data: the people, devices, bots and attackers that
connect, Azion in the middle, and the clouds, runtimes, databases and storage behind it. It is the
same component the console uses for a deployment topology and a request path: one data model, one
node card (status, metrics, details, bind and the `actions` slot), one docs page. There is no
separate architecture-map component. You never
place anything: you list what exists, frame it in groups and connect it, and the map works out the
columns, routes the lines (a line that skips Azion is drawn around it), lights the path through a
selected node and turns into a list on a phone (with a Graph switch to see the lines there too).

Start from the closest example on the component page (`/components/flow-diagram`), then change
its data. Each shape below is one example file in `examples/flow-diagram/`.

## When to use

- An overview of what a customer runs, across clouds, and how traffic reaches it.
- An attack path from the internet to a database, a bucket or a secret.
- What reaches a server without passing through Azion (an exposed origin).
- A migration: what sits behind another provider today and what moves to Azion.

## When not to use

- One chain of resources with metrics and bind controls: use `FlowDiagram`.
- An official marketing drawing of an Azion product: use `Diagram`.
- Locations on a world map: use `NetworkMap`.

## How to build one from a request

1. **List the pieces** in the request and pick a `type` for each from the table below. A piece
   with a known brand gets the brand logo as `icon` and keeps its `type` (`{ type: 'database',
icon: 'az-color az-postgresql', description: 'PostgreSQL' }`).
2. **Frame them.** One group for who connects (`type: 'internet'`), one group for Azion
   (`{ id: 'azion', title: 'Azion', type: 'azion' }`), one group per cloud or data center, and
   groups inside a cloud for a region, a network or a cluster (`group: '<parent id>'`).
3. **Connect them** with `edges`, always from the side that starts the request to the side that
   answers: user → Azion → app → database. The direction gives the columns, so the map reads left
   to right. A connection may join a group as a whole (`{ from: 'users', to: 'azion' }`).
4. **Tell the story in order** when the map explains a flow: number the connections with `step`
   (an orange badge on the line) and write the same steps as a numbered list beside the map. A
   reply, an asynchronous call or a call to a third party takes `dashed: true`.
5. **Mark risk only where it is.** `severity` on the risky connections, and on the node a `status`
   that names the risk (`Critical`, `Public`, `Sensitive data`). Never colour alone.
6. **Keep it readable.** About 8 to 25 nodes. Use `count` for many alike resources
   (`{ title: 'Web servers', type: 'server', count: 42 }`) and start big clouds closed with
   `v-model:open-keys`; a closed group shows its resource count and worst status.
7. **Name it.** `aria-label` says what the map shows ("Acme store architecture").

```vue
<script setup>
  import FlowDiagramRoot from '@aziontech/ui/flow-diagram-root'

  const groups = [
    { id: 'internet', title: 'From the internet', type: 'internet' },
    { id: 'azion', title: 'Azion', type: 'azion' },
    { id: 'aws', title: 'Amazon Web Services', icon: 'az-color az-amazon-web-services' }
  ]
  const nodes = [
    { id: 'users', title: 'Customers', type: 'user', group: 'internet' },
    { id: 'bots', title: 'Bots', type: 'bot', group: 'internet' },
    { id: 'waf', title: 'WAF', icon: 'az az-waf', group: 'azion' },
    { id: 'connectors', title: 'Connectors', icon: 'az az-connectors', group: 'azion' },
    { id: 'store', title: 'Store', type: 'container', icon: 'az-color az-kubernetes', group: 'aws' },
    { id: 'orders', title: 'Orders', type: 'database', icon: 'az-color az-postgresql', group: 'aws' }
  ]
  const edges = [
    { from: 'users', to: 'waf' },
    { from: 'bots', to: 'waf' },
    { from: 'waf', to: 'connectors' },
    { from: 'connectors', to: 'store' },
    { from: 'store', to: 'orders' }
  ]
</script>

<template>
  <FlowDiagramRoot
    show-controls
    :nodes="nodes"
    :groups="groups"
    :edges="edges"
    aria-label="Acme store architecture"
  />
</template>
```

## Where Azion is, and where another provider is

- **Azion is one group** with `type: 'azion'`: it has a dotted orange border, carries the Azion mark, and every node
  in it draws its icon on an orange tile, so Azion reads apart from every cloud at a glance. Inside it, each piece takes its product icon: `az az-waf`,
  `az az-firewall`, `az az-ddos-protection`, `az az-bot-manager`, `az az-edge-dns`,
  `az az-cache`, `az az-tiered-cache`, `az az-load-balancer`, `az az-applications`,
  `az az-functions`, `az az-connectors`, `az az-kv-store`, `az az-sql-database`,
  `az az-object-storage`, `az az-ai-inference`, `az az-ai-gateway`, `az az-image-processor`,
  `az az-data-stream`, `az az-real-time-metrics`, `az az-real-time-events`,
  `az az-certificate-manager`.
- **Another provider is never drawn with its logo.** A CDN, WAF, edge or hosting vendor that is not
  Azion takes `type: 'provider'` (a plain hexagon) and a plain title ("Current CDN", "Other WAF"),
  in a `dashed` group when it is outside what Azion protects.
- **A cloud service takes its own icon.** A node inside an AWS, Azure or Google Cloud group takes
  the provider's service icon, with the service name as its `description`: `az-color az-amazon-ec2`,
  `az-color az-aws-lambda`, `az-color az-amazon-eks`, `az-color az-amazon-rds`,
  `az-color az-amazon-s3`, `az-color az-azure-functions`, `az-color az-azure-kubernetes-service`,
  `az-color az-azure-sql-database`, `az-color az-google-cloud-run`,
  `az-color az-google-kubernetes-engine`, `az-color az-google-cloud-sql`. A Google Cloud product
  without its own icon takes its category icon (`az-color az-google-cloud-category-databases`). The
  full list is the External › Clouds, Databases and Observability groups of `@aziontech/icons`. A
  CDN, WAF or DDoS product of another provider (CloudFront, AWS WAF, Azure Front Door) has no icon
  here: it is `type: 'provider'`, as below.
- **Your own servers and anything left exposed** sit in a `dashed` group ("Without Azion").

## Types

Every node and group takes a `type`; it picks the icon. The full list, by job:

| Job                | Types                                                                                                                                                      |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| People and devices | `internet`, `user`, `employee`, `tv`, `device`, `browser`, `sensor`, `vehicle`, `machine`, `store`, `partner`, `api-client`, `ai-agent`, `bot`, `attacker` |
| Edge and network   | `azion`, `provider`, `dns`, `firewall`, `waf`, `load-balancer`, `api-gateway`, `router`, `vpn`, `mobile-network`                                           |
| Places (groups)    | `cloud`, `region`, `data-center`, `network`, `cluster`                                                                                                     |
| Compute            | `server`, `container`, `microservices`, `function`, `worker`, `managed-service`, `application`, `api`                                                      |
| Data               | `database`, `cache`, `warehouse`, `data-lake`, `storage`, `disk`, `backup`, `queue`, `stream`, `search`, `vector-database`, `ai-model`                     |
| Security           | `identity`, `identity-provider`, `secret`, `siem`, `vulnerability`                                                                                         |
| Operations         | `monitoring`, `logs`, `alerting`, `pipeline`, `repository`, `registry`                                                                                     |
| Business           | `payment`, `email`, `crm`, `commerce`, `analytics`, `cms`, `saas`, `media`, `game`, `music`                                                                |

## Logos

A brand logo goes in `icon` as `az-color az-<name>`. These ship in `@aziontech/icons`:

| Kind                   | Logos                                                                                                                                                                                                                                      |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Clouds and platforms   | `amazon-web-services`, `microsoft-azure`, `google-cloud`, `oracle`, `digitalocean`, `kubernetes`, `openshift`, `docker`, `podman`, `helm`, `istio`, `linkerd`, `rancher`, `consul`                                                         |
| Cloud services         | `amazon-s3`, `amazon-kinesis`, `google-bigquery`, `microsoft-entra`                                                                                                                                                                        |
| Web servers, gateways  | `nginx`, `apache-http-server`, `envoy`, `kong`, `haproxy`                                                                                                                                                                                  |
| Databases and data     | `postgresql`, `mysql`, `mariadb`, `mongodb`, `redis`, `cassandra`, `couchbase`, `neo4j`, `elasticsearch`, `opensearch`, `clickhouse`, `snowflake`, `databricks`, `minio`, `supabase`, `neon`, `turso`, `tidb`, `upstash`, `dbt`, `airflow` |
| Messaging and streams  | `apache-kafka`, `rabbitmq`, `nats`, `apache-pulsar`, `mqtt`, `apache-spark`, `apache-flink`                                                                                                                                                |
| Observability          | `datadog`, `splunk`, `elastic`, `grafana`, `prometheus`, `kibana`, `opentelemetry`, `new-relic`, `sentry`, `fluentd`, `pagerduty`, `tableau`, `looker`                                                                                     |
| Identity and secrets   | `okta`, `auth0`, `keycloak`, `microsoft-entra`, `hashicorp-vault`                                                                                                                                                                          |
| Code and delivery      | `github`, `gitlab`, `bitbucket`, `github-actions`, `azure-devops`, `jenkins`, `argo`, `terraform`                                                                                                                                          |
| Runtimes and languages | `linux`, `nodejs`, `python`, `java`, `go`, `php`, `dotnet`, `rust`, `spring`, `django`, `laravel`, `rails`, `nextjs`, `nuxt`, `react`, `vue`                                                                                               |
| Business services      | `stripe`, `salesforce`, `hubspot`, `zendesk`, `sap`, `shopify`, `vtex`, `magento`, `wordpress`, `drupal`, `strapi`, `contentful`, `sanity`, `twilio`, `sendgrid`, `resend`                                                                 |
| AI providers           | `openai`, `claude`, `gemini`, `mistral`, `meta`, `hugging-face`, `nvidia`                                                                                                                                                                  |

A brand that is not listed keeps its `type` icon and names the brand in `description`.

## The common shapes

| Shape                | Example file              | What it shows                                                             |
| -------------------- | ------------------------- | ------------------------------------------------------------------------- |
| Whole architecture   | `architecture.vue`        | People and attackers, Azion, two clouds and an exposed data center        |
| One app behind Azion | `origin-behind-azion.vue` | DNS, WAF, cache and Connectors in front of one origin                     |
| Everything on Azion  | `azion-native.vue`        | Functions with KV, SQL, Object Storage and AI Inference, no other cloud   |
| Hybrid               | `hybrid.vue`              | A cloud and an on-premises data center over a VPN                         |
| Migration            | `migration.vue`           | Another provider, dashed, beside Azion, both reaching the same origin     |
| API platform         | `api-platform.vue`        | Apps, partners and agents to an API gateway and microservices in a region |
| AI application       | `ai-application.vue`      | AI Gateway and AI Inference, a vector database and an LLM provider        |
| Devices and stores   | `iot-and-stores.vue`      | Sensors, vehicles and terminals to a stream, a data lake and a warehouse  |
| Observability        | `observability.vue`       | Data Stream and metrics to monitoring, logs, SIEM and alerts              |
| Attack path          | `attack-path.vue`         | `highlightedKeys` lights one path, written as steps beside the map        |
| Many clouds          | `multi-cloud.vue`         | Big clouds start closed with `v-model:open-keys`                          |

## In docs and on the site

The same data renders in a docs page as a `<FlowDiagram groups={[…]} nodes={[…]} edges={[…]} />`
tag (braced values are JSON) and on a site page as the `FlowDiagram` scene of a band. Leave
`show-controls` off there, so the figure has no buttons (rule `azion-ui-content-channels`). In an app
screen turn it on: it adds the Graph and List switch, the zoom buttons and the group toggles.

## Do

- Use one group per place: who connects, Azion, each cloud, each data center.
- Draw every connection from the requester to the answerer.
- Give each risk a `status` and the risky connections a `severity`.
- Use brand logos in `icon` and keep the `type`, so the type stays in the data.
- Put the details of a selected node in a panel beside the map (`v-model:selected-key`).
- Let people change the architecture from the diagram: a + in the `actions` slot (`#actions="{ node }"`) opens a menu of types and adds a node connected below it, a + in the `group-actions` slot (`#group-actions="{ group }"`) adds one inside the group, and a remove button deletes it (`edit-architecture.vue`). The page calls its API and passes the new arrays back.
- Let people arrange the graph with `movable`: they drag a node (or move it with the arrow keys from its handle) and the connectors follow. Bind `v-model:positions` and save the record where the page keeps settings, such as `localStorage` under a key per architecture, wrapped in `try`/`catch`; the controls row offers Reset the layout (`arrange.vue`).
- Mark what is new or not deployed yet with `badge: 'New'` and `dashed: true` until it ships.
- Point at what matters with the five highlights (`highlight.vue`): `highlightedKeys` for one path, `badge` for a tag beside the title, `severity` on a node or connector, `dashed` for a change not made yet, `step` to number a story.

## Don't

- Don't draw a competitor's logo; use `type: 'provider'`.
- Don't place nodes by hand, nest wrappers to align them, or add spacer nodes; the map lays them out.
- Don't connect from the database back to the app to show a reply; one connection per pair.
- Don't put more than about 25 nodes open at once; close groups and use `count`.
- Don't use real company names, hosts or people in sample data (rule `azion-ui-example-data`).

## How to check it works

1. Every node sits in the column of its job: who connects, then Azion, then apps, then data.
2. No line runs behind a card it does not belong to; if one does, an edge points the wrong way.
3. Selecting a node lights its path; Escape is not needed, a second press clears it.
4. At 390 px the list reads in order and the Graph switch shows the lines.
5. Both themes: logos stay visible, the Azion group stays tinted.
