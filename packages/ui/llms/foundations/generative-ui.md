# Generative UI

> A model answers with Azion UI components: the controlled, declarative and open-ended levels, the tree, the generative catalog, actions, the chat convention, the MCP tools and the A2UI adapter.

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

Only actionable catalog components (`Button`, `Link`, `IntegrationCard`) take an `action`. When the reader activates one, the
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

[A2UI](https://a2ui.org) 1.0 is another protocol for agent-written views. Azion UI keeps its own
tree as the one format it draws and reads A2UI through an adapter at the edge,
`@aziontech/ui/utils/a2ui`:

```ts
import { fromA2ui } from '@aziontech/ui/utils/a2ui'
import { loadGenerativeCatalog } from '@aziontech/ui/utils/generative'

const catalog = await loadGenerativeCatalog()
const { tree, issues } = fromA2ui(messages, { catalog })
```

Draw `tree` with `GenerativeView` like any other tree. `fromA2ui` never throws: what it cannot
draw it leaves out and lists in `issues`, each with a path that names the A2UI part, such as
`components.submit_button.action` or `messages[3]`.

### What it reads

- **Input**: a list of A2UI 1.0 messages, one message, a JSON Lines string, an A2UI sample
  (`{ messages }`) or an assembled surface (`{ components, dataModel }`).
- **Messages**: `createSurface` (with its inline `components` and `dataModel`), `updateComponents`
  (replaces a component by id), `updateDataModel` (a JSON Pointer path; `null` removes the key; no
  path replaces the model) and `deleteSurface`. Function call messages draw nothing. A message of
  another version is skipped with an issue.
- **One surface**: the first one, or the one named by `surfaceId`.
- **The adjacency list**: components by id from `root`, children by `child`, `children` and the
  template `{ componentId, path }`, expanded once per item with relative paths and keyed
  `<id>/<index>`.
- **Bindings**: `{ "@path" }` (absolute, or relative to the template item) and `formatString` with
  `${path}` placeholders, read once from the data model. A value that has not arrived yet is left
  out with an issue, which is normal while the stream is still arriving.
- **Actions**: an `event` becomes the node's `action`, `{ name, args }`, with `args` the resolved
  `context`. `openUrl` with a safe link becomes the action `openUrl` with `{ url }`, so the link
  goes through your allow-list like every other action.

### Mapping

The table is data, `a2uiComponentMap`, and every target in it is a component of the generative
catalog. A test fails when a target or a prop it sets leaves the catalog.

| A2UI                                                               | Azion UI                                     | Notes                                                                                                                                                                                  |
| ------------------------------------------------------------------ | -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Text`                                                             | plain text                                   | Kept where the parent takes text (`Card`, `KeyValueListItem`, `TableCell`…); anywhere else it is left out with an issue. Markdown is reduced to plain text.                            |
| `Row`                                                              | `BentoGrid`, `CardGrid`                      | Two to four children that draw a component sit side by side as `BentoGrid` cells, five or more as `CardGrid` cells; a child `Column` fills one cell. A `Row` of text alone stays text. |
| `Column`, `List`                                                   | flattened                                    | The children are kept in order in the parent, which already stacks them.                                                                                                               |
| `Card`                                                             | `Card`                                       | `child` becomes the children.                                                                                                                                                          |
| `Button`                                                           | `Button`                                     | The text of `child` becomes `label`; `variant` `primary` → `primary`, `default` → `secondary`, `borderless` → `ghost`. A button with no event and no safe `openUrl` is left out.       |
| `Image`, `Video`, `AudioPlayer`                                    | `ImageGallery`, `VideoPlayer`, `AudioPlayer` | `url` becomes `src` (an https URL or a path on the app).                                                                                                                               |
| `Divider`                                                          | not drawn                                    | Each part keeps its own spacing.                                                                                                                                                       |
| `Icon`, `Tabs`, `Modal`                                            | not drawn                                    | An issue says why.                                                                                                                                                                     |
| `TextField`, `CheckBox`, `ChoicePicker`, `Slider`, `DateTimeInput` | not drawn                                    | A generated view shows results and actions; it takes no input.                                                                                                                         |

Any other component is not drawn, with an issue. Run `validateGenerativeTree` on the result, or let
`GenerativeView` replace an invalid node with its notice.

### Targeting Azion UI directly

The basic catalog says little. To get stat tiles, charts and lists, give the agent the Azion UI
catalog instead: `toA2uiCatalog(catalog)` writes the generative catalog as an A2UI 1.0 catalog
definition, id `A2UI_AZION_CATALOG_ID` (or your own `catalogId`). Send it in `inlineCatalogs` of the
renderer capabilities when the agent accepts inline catalogs, or put it in the agent's prompt. Each
component lists its props (each also takes a `@path` binding), `text` when it takes text,
`children` with `allowedChildren` when it takes components, and `action` when it is actionable.

A surface whose catalog is that id is read without the mapping table: the component name is the
Azion UI name, `text` becomes the first child and every other property but `id`, `component`,
`child`, `children` and `action` is a prop. Pass the same `catalogId` to `fromA2ui` when you chose
your own.

### Limits

- **A snapshot.** Bindings are read once. Two-way binding, `@checks` and live updates are not
  supported: convert again when new messages arrive.
- **No functions** but `formatString` with path placeholders and `openUrl`. `formatCurrency`,
  `formatDate`, `pluralize` and calls inside `${}` are left out with an issue. `userMessage`,
  `@accessibility`, `weight`, `justify`, `align`, `fit` and Text `variant` are not carried.
- **Caps.** `maxDepth` (12) and `maxNodes` (400) bound the tree; a cycle is cut where it closes; a
  missing id is an issue.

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
- Don't make A2UI your core format; convert it with `fromA2ui` and keep the tree.
