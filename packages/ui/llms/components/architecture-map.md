# Architecture Map

> A map of a customer's whole architecture: the people, devices, bots and attackers that connect on one side, Azion in the middle, and the clouds, runtimes, databases and storage behind it on the other. The page passes `nodes`, `groups` and `edges`; the map lays out the columns, frames each cloud and lights the path through a selected node.

- Import: `import ArchitectureMap from '@aziontech/ui/architecture-map'`
- Category: data · Surface: app · Structure: monolithic
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- API as JSON: [architecture-map.json](architecture-map.json)

## When to use

- Showing everything a customer runs across clouds, and how traffic reaches it; use `count` for many alike resources.
- Showing an attack path from the internet to a database or a storage bucket.
- Finding what reaches a server without passing through Azion.

## Do

- Put who connects in one group, Azion in one group with `type: 'azion'`, and each cloud in its own group.
- Draw a connection from the node that starts it to the node that answers, so the map reads in one direction.
- Use `severity` on a connection only for a path that carries risk, name the risk with `status`, and write a highlighted path as numbered steps beside the map.
- Start large clouds closed with `v-model:open-keys`; a closed group still shows its worst status.

## Don’t

- The steps of one resource, with metrics, details and bind controls → use `flow-diagram`.
- A small marketing figure laid out by hand, or an official Azion diagram → use `diagram`.
- Locations on a world map → use `network-map`.
- Folders and other trees → use `tree`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [flow-diagram](flow-diagram.md) — one chain of resource cards; this map covers the whole estate in small cards.
- [diagram](diagram.md) — a fixed figure for marketing pages; this map is interactive and lays itself out.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `nodes` | `ArchitectureMapNode[]` | `[]` | false | The people, devices, services and data on the map. |
| `groups` | `ArchitectureMapGroup[]` | `[]` | false | The clouds, regions, networks and clusters that frame the nodes. |
| `edges` | `ArchitectureMapEdge[]` | `[]` | false | The connections between nodes or groups; they also decide the columns. |
| `highlightedKeys` | `string[]` | `[]` | false | Ids of the nodes on one path, such as an attack path; the rest of the map fades. |
| `showControls` | `boolean` | `true` | false | Shows the zoom controls and the buttons that open and close groups; turn off for a figure on a page. |
| `loading` | `boolean` | `false` | false | Shows a placeholder while the map loads. |
| `error` | `string` | `''` | false | Message of a load that failed; a danger state with this message replaces the map. |
| `ariaLabel` | `string` | `''` | false | Accessible name of the map. Empty uses the locale catalog (`Architecture map`). |
| `selectedKey` | `string \| null` | `null` | false | Two-way value (`v-model:selectedKey`). |
| `openKeys` | `string[]` | `undefined` | false | Two-way value (`v-model:openKeys`). |
| `layout` | `ArchitectureMapLayout` | `'auto'` | false | Two-way value (`v-model:layout`). |

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `retry` | `(event: MouseEvent)` | The Try again button of the failed state was pressed. It shows only when the page listens. |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `empty` | — | Replaces the empty state shown when there are no nodes. |
| `actions` | `{ item: ArchitectureMapNode | ArchitectureMapGroup }` \| Controls at the end of a node or a group header, such as a + that adds a resource below it. |

## v-model

| Model                  | Type                          | Default     | Emits                | Notes                                                                       |
| ---------------------- | ----------------------------- | ----------- | -------------------- | --------------------------------------------------------------------------- |
| `v-model:selected-key` | `string \| null`              | `null`      | `update:selectedKey` | Id of the selected node. Open its details in a panel beside the map.        |
| `v-model:layout`       | `'auto' \| 'graph' \| 'list'` | `'auto'`    | `update:layout`      | `auto`: graph when wide, list when narrow. Set by the switch under the map. |
| `v-model:open-keys`    | `string[] \| undefined`       | `undefined` | `update:openKeys`    | Ids of the open groups. `undefined` opens every group.                      |

## States

- **Layout.** Connections decide the columns, inside every group and between groups. A connection that skips a column takes a lane through it, so one that skips Azion is drawn around it.
- **Selected and hovered.** The node and everything connected to it stay lit; the rest fades (`data-faded`).
- **Highlighted.** `highlightedKeys` lights a path while nothing is selected or hovered.
- **Azion.** A node inside the `azion` group draws its icon on an orange tile.
- **Closed group.** One card with the number of resources and the worst status; its connections meet at the card.
- **Graph on a phone.** The Graph and List switch shows at every width.
- **Zoom.** Fits down to 80 % (100 % on touch), then scrolls; Fit shows the whole map.
- **Loops.** A connection closing a loop is drawn back, outside the column order.
- `data-state` values: `open` | `closed` on a group; its toggle is a chevron, so + stays free for adding.

## Accessibility

- Visible focus: a 2 px ring on every node, button and on the scroll area.
- Keyboard map: `Tab` moves through the nodes and groups in reading order; `Enter` or `Space` selects a node or opens a group; arrow keys scroll the focused map.
- ARIA: the root is a `group` named by `ariaLabel`; each node is a button with `aria-pressed`, and its text names what it connects to, with the connection label and its risk; each group is a named `group` with the same connection text, and its button has `aria-expanded`. The scroll area is a focusable region (`Scrollable map`) only while the map overflows it. The drawn lines are hidden from assistive technology.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): faded entries drop to 50 % and return on focus; each node's text keeps the facts. The resting fade of `highlightedKeys` awaits an owner decision (AM-3).
- Colour is never the only sign: a node's risk is written in its status tag.
- `motion-reduce:transition-none` on every transition.

## Right-to-left

- Layout: the columns run from right to left and the connections mirror with them.
- Icons: the icons of the types do not mirror.
- Keyboard: nothing depends on direction.
- User data: titles and descriptions keep their own direction.

## Internationalization

| Key                          | English source                           | Override prop |
| ---------------------------- | ---------------------------------------- | ------------- |
| `architectureMap.label`      | `Architecture map`                       | `ariaLabel`   |
| `architectureMap.show`       | `Show {title}`                           | —             |
| `architectureMap.hide`       | `Hide {title}`                           | —             |
| `architectureMap.resources`  | `{count} resource` / `{count} resources` | —             |
| `architectureMap.times`      | `×{count}`                               | —             |
| `architectureMap.over`       | `{name} over {label}`                    | —             |
| `architectureMap.danger`     | `{name}, at risk`                        | —             |
| `architectureMap.warning`    | `{name}, with a warning`                 | —             |
| `architectureMap.viewport`   | `Scrollable map`                         | —             |
| `architectureMap.stepLink`   | `{name} (step {step})`                   | —             |
| `architectureMap.connectsTo` | `Connects to {names}`                    | —             |
| `architectureMap.layout`     | `Map layout`                             | —             |
| `architectureMap.graph`      | `Graph`                                  | —             |
| `architectureMap.list`       | `List`                                   | —             |
| `architectureMap.zoomIn`     | `Zoom in`                                | —             |
| `architectureMap.zoomOut`    | `Zoom out`                               | —             |
| `architectureMap.fit`        | `Fit the map`                            | —             |
| `architectureMap.emptyTitle` | `Nothing on the map yet.`                | —             |
| `architectureMap.loading`    | `Loading the map`                        | —             |
| `architectureMap.errorTitle` | `Couldn't load the map`                  | —             |
| `architectureMap.retry`      | `Try again`                              | —             |

- Formatting: counts follow the locale; the list of connections is joined with `Intl.ListFormat`.

## Responsive

- Container queries: the root is a container. From the `xl` container width the columns sit side by side.
- Narrow (≤ 640 px): with `auto` the columns stack, lines are not drawn and each node lists what it connects to; the Graph switch draws the graph instead, which scrolls in its box.
- Touch: on a coarse pointer the map never zooms below 100 %, so every node keeps a 44 px target; it scrolls instead. A tap selects a node.
- Reflow: the map scrolls inside its own box and never widens the page.

## Examples

### Default

```vue
<script setup>
  import ArchitectureMap from '@aziontech/ui/architecture-map'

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
      icon: 'az-color az-kubernetes',
      description: 'Kubernetes',
      count: 24,
      group: 'aws'
    },
    {
      id: 'orders-db',
      title: 'Orders data',
      icon: 'az-color az-postgresql',
      description: 'PostgreSQL',
      group: 'aws-data'
    },
    {
      id: 'sessions',
      title: 'Sessions',
      icon: 'az-color az-redis',
      description: 'Redis',
      group: 'aws-data'
    },
    {
      id: 'receipts',
      title: 'Receipts',
      type: 'storage',
      description: 'Object storage',
      group: 'aws-data'
    },
    {
      id: 'search',
      title: 'Recommendations',
      type: 'container',
      description: 'Containers',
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
  <ArchitectureMap
    :nodes="nodes"
    :groups="groups"
    :edges="edges"
    aria-label="Acme store architecture"
  />
</template>
```

### Attack path

```vue
<script setup>
  import ArchitectureMap from '@aziontech/ui/architecture-map'

  const groups = [
    { id: 'internet', title: 'From the internet', type: 'internet' },
    { id: 'azion', title: 'Azion', type: 'azion' },
    { id: 'aws', title: 'Amazon Web Services', icon: 'az-color az-amazon-web-services' }
  ]
  const nodes = [
    { id: 'users', title: 'Customers', type: 'user', group: 'internet' },
    { id: 'attackers', title: 'Attackers', type: 'attacker', group: 'internet' },
    { id: 'waf', title: 'WAF', icon: 'az az-waf', group: 'azion' },
    { id: 'functions', title: 'Functions', icon: 'az az-functions', group: 'azion' },
    { id: 'store', title: 'Store', icon: 'az-color az-kubernetes', group: 'aws' },
    {
      id: 'test',
      title: 'Test server',
      type: 'server',
      description: 'Log4j flaw',
      status: 'Critical',
      severity: 'danger',
      group: 'aws'
    },
    { id: 'role', title: 'Admin role', type: 'identity', group: 'aws' },
    {
      id: 'records',
      title: 'Customer records',
      icon: 'az-color az-postgresql',
      status: 'Sensitive data',
      severity: 'warning',
      group: 'aws'
    }
  ]
  const edges = [
    { from: 'users', to: 'waf' },
    { from: 'attackers', to: 'waf' },
    { from: 'waf', to: 'functions' },
    { from: 'functions', to: 'store' },
    { from: 'store', to: 'records' },
    { from: 'attackers', to: 'test', severity: 'danger', step: 1 },
    { from: 'test', to: 'role', severity: 'danger', step: 2 },
    { from: 'role', to: 'records', severity: 'danger', step: 3 }
  ]
  const path = ['attackers', 'test', 'role', 'records']
  const steps = [
    'An attacker reaches the test server, open to the internet, and uses its Log4j flaw to run commands.',
    'The server holds an admin role, which the attacker takes.',
    'The role can read the customer records.'
  ]
</script>

<template>
  <div class="flex flex-col gap-(--spacing-md)">
    <ArchitectureMap
      :nodes="nodes"
      :groups="groups"
      :edges="edges"
      :highlighted-keys="path"
      aria-label="Attack path to the customer records"
    />
    <ol
      class="m-0 flex list-decimal flex-col gap-(--spacing-2xs) ps-(--spacing-2xl) text-body-sm text-(--text-muted)"
    >
      <li
        v-for="step in steps"
        :key="step"
      >
        {{ step }}
      </li>
    </ol>
  </div>
</template>
```

### Multi cloud

```vue
<script setup>
  import ArchitectureMap from '@aziontech/ui/architecture-map'
  import { ref } from 'vue'

  const openKeys = ref(['internet', 'azion', 'azure', 'azure-network'])

  const groups = [
    { id: 'internet', title: 'From the internet', type: 'internet' },
    { id: 'azion', title: 'Azion', type: 'azion' },
    { id: 'azure', title: 'Microsoft Azure', icon: 'az-color az-microsoft-azure' },
    { id: 'azure-network', title: 'Production network', type: 'network', group: 'azure' },
    { id: 'aws', title: 'Amazon Web Services', icon: 'az-color az-amazon-web-services' },
    { id: 'oracle', title: 'Oracle Cloud', icon: 'az-color az-oracle' },
    { id: 'saas', title: 'Software services', type: 'saas' }
  ]
  const nodes = [
    { id: 'employees', title: 'Employees', type: 'user', group: 'internet' },
    { id: 'apps', title: 'Mobile apps', type: 'device', group: 'internet' },
    { id: 'sensors', title: 'Store sensors', type: 'sensor', count: 1800, group: 'internet' },
    { id: 'partners', title: 'Partners', type: 'partner', group: 'internet' },
    { id: 'bots', title: 'Bots', type: 'bot', group: 'internet' },
    { id: 'firewall', title: 'Firewall', icon: 'az az-firewall', group: 'azion' },
    { id: 'applications', title: 'Applications', icon: 'az az-applications', group: 'azion' },
    {
      id: 'api',
      title: 'Customer API',
      type: 'api',
      description: 'Containers',
      group: 'azure-network'
    },
    {
      id: 'queue',
      title: 'Order events',
      icon: 'az-color az-rabbitmq',
      description: 'RabbitMQ',
      group: 'azure-network'
    },
    { id: 'vault', title: 'Keys', type: 'secret', group: 'azure' },
    {
      id: 'customers',
      title: 'Customer records',
      icon: 'az-color az-postgresql',
      description: 'PostgreSQL',
      status: 'Sensitive data',
      severity: 'warning',
      group: 'azure-network'
    },
    { id: 'web', title: 'Web servers', type: 'server', count: 42, group: 'aws' },
    {
      id: 'media',
      title: 'Media',
      icon: 'az-color az-amazon-s3',
      group: 'aws',
      status: 'Public',
      severity: 'danger'
    },
    { id: 'erp', title: 'Finance', type: 'application', group: 'oracle' },
    { id: 'payments', title: 'Payments', icon: 'az-color az-stripe', group: 'saas' },
    { id: 'login', title: 'Sign-in', icon: 'az-color az-okta', group: 'saas' }
  ]
  const edges = [
    { from: 'employees', to: 'firewall' },
    { from: 'apps', to: 'firewall' },
    { from: 'sensors', to: 'firewall' },
    { from: 'partners', to: 'firewall' },
    { from: 'bots', to: 'firewall' },
    { from: 'firewall', to: 'applications' },
    { from: 'applications', to: 'api', label: 'HTTPS' },
    { from: 'applications', to: 'web' },
    { from: 'applications', to: 'payments' },
    { from: 'applications', to: 'erp' },
    { from: 'api', to: 'queue' },
    { from: 'api', to: 'customers' },
    { from: 'api', to: 'vault' },
    { from: 'web', to: 'media' },
    { from: 'bots', to: 'media', severity: 'danger' },
    { from: 'employees', to: 'login' }
  ]
</script>

<template>
  <ArchitectureMap
    v-model:open-keys="openKeys"
    :nodes="nodes"
    :groups="groups"
    :edges="edges"
    aria-label="Architecture across clouds"
  />
</template>
```
