# Generative UI

Generative UI means a model answers with a view, not only with text: the metrics it read as stat
tiles, a resource's details as a list, the next step as a button. In Azion UI the model never
writes markup or code for that view. It picks Azion UI components, and the app draws them with
the same theme, tokens and accessibility as the rest of the screen.

## Three levels

| Level       | Who decides the view                      | What you use                                  |
| ----------- | ----------------------------------------- | --------------------------------------------- |
| Controlled  | Your app maps a tool to its own component | The AiChat `tool` and `structured` slots      |
| Declarative | The model writes a tree from a catalog    | `GenerativeView` and the generative catalog   |
| Open-ended  | A tool returns its own HTML app           | `McpAppFrame`, a sandboxed frame for MCP Apps |

Start with the controlled level: when your app already knows how to show a tool's result, draw
your own component in the `tool` slot. Reach for the declarative level when the model should
choose how to show an answer. Use the open-ended level only for an MCP server's own widget.

## The controlled level

The AiChat and AiChatDrawer blocks take a `tool` slot. It runs once for each tool call, under the
call's row, and receives the call, its result and its status. Draw a component for the tools you
know and nothing for the rest:

```vue
<AiChat :messages="messages" :tools="tools">
  <template #tool="{ call, status }">
    <StatTileGroup v-if="call.name === 'get_metrics' && status === 'success'" aria-label="Traffic, last hour">
      <StatTile label="Requests" :value="call.output.requests" />
      <StatTile label="Cache hit ratio" :value="call.output.hitRatio" unit="%" />
    </StatTileGroup>
  </template>
</AiChat>
```

The `structured` slot does the same for a structured answer: it replaces the JSON the block shows,
and receives the partial object while it streams.

## The declarative level

`GenerativeView` (`@aziontech/ui/generative-view`) draws a tree the model wrote. Each node names a
component of the **generative catalog** and gives its props as JSON:

```ts
interface GenerativeNode {
  component: string // a catalog name, such as 'StatTile'
  props?: Record<string, unknown> // the component's props, as JSON
  children?: (GenerativeNode | string)[] // child nodes, or plain text
  key?: string // keeps a node's identity while it streams
  action?: { name: string; args?: Record<string, unknown> } // only on actionable components
}

type GenerativeTree = GenerativeNode[]
```

It is the same `{ component, props, children }` shape a site page uses for its scenes, plus `key`
and `action`. The types, the catalog loader and the validator come from
`@aziontech/ui/utils/generative`.

### A full tree

```json
[
  {
    "component": "StatTileGroup",
    "key": "traffic",
    "props": { "ariaLabel": "Traffic for acme-store, last hour" },
    "children": [
      { "component": "StatTile", "key": "requests", "props": { "label": "Requests", "value": 182400 } },
      {
        "component": "StatTile",
        "key": "hit-ratio",
        "props": { "label": "Cache hit ratio", "value": 94.2, "unit": "%" }
      },
      { "component": "StatTile", "key": "latency", "props": { "label": "Latency p95", "value": 38, "unit": "ms" } }
    ]
  },
  {
    "component": "KeyValueList",
    "key": "workload",
    "props": { "ariaLabel": "Workload details" },
    "children": [
      { "component": "KeyValueListItem", "props": { "label": "Domain" }, "children": ["shop.example.com"] },
      { "component": "KeyValueListItem", "props": { "label": "Region" }, "children": ["US East"] }
    ]
  },
  {
    "component": "Button",
    "key": "purge",
    "props": { "label": "Purge cache", "variant": "outline" },
    "action": { "name": "purge_cache", "args": { "domain": "shop.example.com" } }
  }
]
```

Draw it with:

```vue
<script setup>
  import GenerativeView from '@aziontech/ui/generative-view'
</script>

<template>
  <GenerativeView :tree="tree" aria-label="Traffic for acme-store" @action="onAction" />
</template>
```

### The catalog

The catalog, `@aziontech/ui/catalog/generative.json`, lists every component a model may draw at
run time: its name, one sentence on when to use it, a JSON Schema of its props, what it takes as
children, and whether it takes an action. It is the `chat` way in to a component, next to the app,
the docs and the site. A component joins it only when it works from JSON alone: plain-data props,
it renders with only its required props, it renders partial props while streaming and it owns its
empty and error states.

`GenerativeView` uses the shipped catalog by default. Pass your own `catalog` to narrow it for a
task, for example only the stat and list components on a metrics screen.

### What the view does with a node

- **Valid**: drawn as the component, with its props and children.
- **Still streaming**: with `streaming` set, a node that is not complete yet holds a placeholder the
  size of the component. Clear `streaming` when the tool call or the answer completes.
- **Invalid**: a small notice in its place names the component and the first problem, such as a
  prop of the wrong type. The rest of the view still renders, and the raw JSON is never shown.
- **Unknown**: a component the catalog does not list gets the same notice.

The view loads each component the first time a tree names it, so importing it adds no component
to your bundle until a model uses one.

### Safety

A model's output is untrusted: a web page or a document it read may have steered it. The view
treats every tree that way:

- only catalog components are drawn, and only the props their schema lists;
- text is always text, never HTML;
- links must be safe URLs (`https:`, `mailto:`, `tel:`), or the node shows a notice;
- no prop can carry an event handler, a class or a style;
- each node fails on its own, without breaking the message;
- the view never runs an action.

### Actions and the allow-list

Only actionable catalog components (a `Button`) take an `action`. When the reader activates one, the
view emits `action` with the DOM event, the action and the node. Your app decides what happens:

```ts
const allowedActions = ['purge_cache', 'open_logs']

function onAction(event: MouseEvent | KeyboardEvent, action: GenerativeAction) {
  if (!allowedActions.includes(action.name)) return
  runAction(action)
}
```

Check `action.name` against your allow-list and check `action.args` as you would any user input.
Send an action that changes something (deploy, delete, pay) through `ToolApproval` first.

## In the chat

By convention the app gives the model a `render_ui` tool whose input is `{ tree }`. The chat
blocks draw it in the `tool` slot, after the call's row:

```vue
<template #tool="{ call, status }">
  <GenerativeView
    v-if="call.name === 'render_ui'"
    :tree="call.input?.tree ?? []"
    :streaming="status === 'streaming'"
    @action="onAction"
  />
</template>
```

`call.input` is set once the arguments are complete; an app that parses the arguments while they
stream passes the partial tree with `streaming` set. A structured answer whose data is `{ tree }`
draws the same way in the `structured` slot, with
`streaming` set while the part is still partial.

## The MCP server

`@aziontech/ui-mcp` gives a model what it needs to write a tree:

| Tool                       | What it does                                                                      |
| -------------------------- | --------------------------------------------------------------------------------- |
| `get_generative_catalog`   | Returns the catalog in a compact form and explains how to write a tree            |
| `validate_generative_tree` | Checks a tree against the catalog and lists each issue with its JSON path         |
| `render_ui`                | Returns the MCP App `ui://azion-ui/generative-view`, which draws the tree it gets |

`render_ui` answers with an MCP App: one self-contained HTML page that draws the tree with Azion UI
components. Hosts that speak MCP Apps show it, and so does `McpAppFrame` in your own chat.

## A2UI

A2UI is another format for agent-written views. Azion UI keeps its own tree as the core format and
reads A2UI through an adapter, `@aziontech/ui/utils/a2ui` (planned): `fromA2ui()` turns an A2UI
message into a `GenerativeTree` and lists what it could not map. Draw the result with
`GenerativeView` like any other tree.

## Do

- Start from the controlled level when you know the tool; use a tree when the model should choose
  the view.
- Give the model the catalog through `get_generative_catalog`, and validate its tree with
  `validate_generative_tree` while you build the prompt.
- Set `streaming` while the tree arrives, so half-written nodes show placeholders, not notices.
- Check every `action` against your allow-list, and send a sensitive one through `ToolApproval`.
- Keep the meaning of the answer in the message text too; the view shows the data.
- Give the view an `aria-label` that says what it shows.

## Don't

- Don't render model output as HTML, and don't add `v-html` to show a tree another way.
- Don't add a component to the catalog because a model asked for it; a catalog entry is a promise
  that the component is safe and works from JSON alone.
- Don't run an action because the view emitted it; the event says what the reader clicked, not
  what is allowed.
- Don't use `GenerativeView` for a page a person or a coding agent writes; write the Vue.
- Don't use the open-ended level when a catalog component can show the answer.
