# Generative UI: Component trees

> The JSON tree a model writes, and what GenerativeView does with each node.

At the declarative level the model writes a tree, and `GenerativeView`
(`@aziontech/ui/generative-view`) draws it. Each node names a component of the
[generative catalog](generative-ui-catalog.md) and gives its props as JSON. For when to pick this level, see
[Generative UI](generative-ui.md).

## The shape of a tree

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

## A full tree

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

## What the view does with a node

- **Valid**: drawn as the component, with its props and children.
- **Still streaming**: with `streaming` set, a node that is not complete yet holds a placeholder the
  size of the component. Clear `streaming` when the tool call or the answer completes.
- **Invalid**: a small notice in its place names the component and the first problem, such as a
  prop of the wrong type. The rest of the view still renders, and the raw JSON is never shown.
- **Unknown**: a component the catalog does not list gets the same notice.

## Streaming

Give every node a stable `key`, so a node keeps its identity while the tree grows and the view
does not draw it again.

## Loading

The view loads each component the first time a tree names it, so importing it adds no component
to your bundle until a model uses one.
