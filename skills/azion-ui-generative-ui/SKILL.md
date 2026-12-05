---
name: azion-ui-generative-ui
description: Generative UI on @aziontech/ui — a model answers a chat with a view drawn from real Azion UI components instead of text. Teaches the model and the app builder the tree format ({ component, props, children, key, action }), the generative catalog (the chat channel, catalog/generative.json, one JSON Schema per component), validation with validateGenerativeTree or the MCP tool validate_generative_tree, stable keys for streaming, and the safety line: text is never HTML, links and handlers are never props, and an action runs only when the app's allow-list names it. Use when a model should answer with StatTiles, a Chart, a KeyValueList or a Table, when building the app side that draws such a tree, or when reviewing either.
status: active
last_updated: 2026-12-05
scope: general
enforced_by: [azion-ui-content-channels, azion-ui-generative-ready, azion-ui-example-data, ui-verify]
---

# Skill: azion-ui-generative-ui

## Purpose

A chat answer about traffic reads better as three stat tiles and a chart than as a paragraph of
numbers. Generative UI lets the model say which components to draw and with which data, while the
app keeps every decision that matters: which components exist, what their props may hold, and what
a button may run. The model writes a small JSON tree; Azion UI checks it against a catalog and draws
it with the same components the console uses, so the answer looks like the product, in both themes,
on a phone and with a screen reader, and nothing the model writes can run code in the page.

## How to use

- [Generative UI](../azion-ui-generative-ui/SKILL.md) — apply these rules when a model answers with components, or when you build the app side that draws its tree.
- `/azion-ui-generative-ui <file>` — review a prompt, a tool definition or the code that draws a tree, and report each gap with the rule it breaks and the fix.

## The catalog comes first

Only the components in the generative catalog can be drawn. It is the **chat** channel of the
component registry: the pieces whose props a JSON can carry and that render from their props
alone, such as `StatTile`, `StatTileGroup`, `Chart` and its marks, `BarList`, `DonutChart`,
`GaugeChart`, `SparkChart`, `Tracker`, `KeyValueList`, `Table`, `Timeline`, `FlowDiagram`,
`CodeBlock`, `Card`, `Accordion`, `Alert`, `EmptyState`, `Tag`, `Badge`, `StatusIndicator` and
`Progress`; lists of resources (`ItemGroup`, `ItemList`, `Item`), people and vendors (`Avatar`,
`AvatarGroup`, `ThirdPartyLogo`), small facts (`Timestamp`, `StatusCode`, `PriorityTag`,
`CurrencyAmount`, `Kbd`, `CopyText`), layout (`BentoGrid`, `CardGrid`, `Separator`, `Tabs`), runs
(`Stepper`, `LogViewer`, `Trace`, `Tree`), threads (`MessageThread`), maps and calendars
(`MapChart`, `ContributionGraph`, `ChartCard`) and a `QrCode` of a link. `Button`, `Link` and
`IntegrationCard` are the entries that take an action.

- **Do:** lay tiles side by side with `BentoGrid` (cells that span) or `CardGrid` (even columns);
  both fold to one column on a phone. Seed the open tab with `Tabs` `defaultValue` and the current
  step with `Stepper` `modelValue`; the reader switches tabs, and the step only shows.
- **Do:** give a `Link` an `openUrl { url }` action and a `QrCode` an `https`, `mailto` or `tel`
  link; a model never sets an `href`. Name a value format with `MapChart` `valueFormat`
  (`number`, `percent`, `bytes`) and a vendor mark with `IntegrationCard` `logoName`.
- **Don't:** expect selection, editing, moving or loading more: the chat entries leave those props
  out. A list above 50 items exists only where the entry says why (`capReasons`): 500 log lines,
  371 days of a year.

| Who reads it             | Where                                                                                    |
| ------------------------ | ---------------------------------------------------------------------------------------- |
| A model, through MCP     | the tool `get_generative_catalog` (components, schemas, how to write a tree, an example) |
| An app, at run time      | `loadGenerativeCatalog()` from `@aziontech/ui/utils/generative`                          |
| A server or a build step | the file `@aziontech/ui/catalog/generative.json`                                         |

Each entry has a one-sentence `description` (when to use it), `props` as JSON Schema with
`additionalProperties: false`, `children` (`"none"`, `"text"`, or `{ components }`, where `"text"`
in the list allows plain strings too), `actionable`, and `capReasons` where a list may hold more
than 50 items. Give the model the catalog in its system
prompt or as a tool result; never let it guess a component or a prop.

## The tree

A generated view is an array of nodes. A node names a catalog component, its props, its children
and a stable key:

```json
[
  {
    "component": "StatTileGroup",
    "key": "traffic",
    "props": { "ariaLabel": "acme-store, last 24 hours" },
    "children": [
      { "component": "StatTile", "key": "requests", "props": { "label": "Requests", "value": 1284000, "delta": 12.5, "deltaLabel": "vs yesterday" } },
      { "component": "StatTile", "key": "errors", "props": { "label": "Error rate", "value": 0.4, "unit": "%", "inverse": true } }
    ]
  },
  {
    "component": "Button",
    "key": "purge",
    "props": { "label": "Purge cache", "variant": "secondary" },
    "action": { "name": "purge_cache", "args": { "domain": "app.example.com" } }
  }
]
```

- **Keys:** every node gets a `key` that does not change while the answer streams, so a growing
  node keeps its place and its state. Siblings never share a key.
- **Children:** a `Chart` takes its marks (`ChartAxis`, `ChartLine`, `ChartLegend`…) as children;
  a `KeyValueListItem`, a `TableCell` or an `AccordionTrigger` takes its value as text.
- **Sizes:** strings and lists are capped in the schema (a chart takes at most 8 series and 366
  points), and a tree holds at most 400 nodes, 8 levels deep. Summarize before you draw.

## Validate before you draw

`validateGenerativeTree(tree, catalog)` returns a list of issues, each with a JSON path such as
`[0].children[1].props.value`; an empty list means the tree is valid. The MCP tool
`validate_generative_tree` runs the same engine, so a model can check its own tree before it
answers.

```ts
import { loadGenerativeCatalog, validateGenerativeTree } from '@aziontech/ui/utils/generative'

export async function issuesOf(tree: unknown) {
  const catalog = await loadGenerativeCatalog()
  return validateGenerativeTree(tree, catalog)
}
```

While the answer streams, pass `{ partial: true }`: a required prop that has not arrived yet, or a
string cut mid-word, is not an issue. `generativeNodeState(node, catalog, partial)` gives one node's
state for the renderer: `valid` draws it, `pending` shows a skeleton until the stream completes it,
`invalid` shows an alert in its place. `GenerativeView` (`@aziontech/ui/generative-view`) does
this for you, and loads each component only when a tree names it.

```vue
<script setup lang="ts">
  import GenerativeView from '@aziontech/ui/generative-view'
  import type { GenerativeAction, GenerativeTree } from '@aziontech/ui/utils/generative'

  defineProps<{ tree: GenerativeTree; streaming: boolean }>()

  const emit = defineEmits<{ run: [name: string, args: Record<string, unknown>] }>()

  const allowed = ['purge_cache']

  function onAction(_event: Event, action: GenerativeAction) {
    if (allowed.includes(action.name)) emit('run', action.name, action.args ?? {})
  }
</script>

<template>
  <GenerativeView :tree="tree" :streaming="streaming" aria-label="Traffic for acme-store" @action="onAction" />
</template>
```

## In the chat

The chat blocks `ai/ai-chat` and `ai/ai-chat-drawer` draw a generated view through their slots:
the app gives the model a `render_ui` tool whose input is `{ tree }` and draws it with
`GenerativeView` in `#tool`, under the call's row; a structured answer whose data is `{ tree }`
draws the same way in `#structured`. Each block's `Generative` variant shows both, and the demos'
`/assistant` streams one end to end.

- **Do:** pass `streaming` while the call or the answer is still arriving, and draw the partial
  arguments (`parsePartialJSON(call.arguments)`) so the view grows in place; route an allowed
  action that changes something back to the model, whose tool asks through `ToolApproval`.
- **Don't:** wait for the whole tree before drawing anything, or answer an action the allow-list
  does not name with anything but a notice that nothing ran.

## Actions go through the app

A node may carry `action: { name, args }` only on an actionable component. The view never runs it:
it emits `action (event, action, node)`, and the app looks the name up in its own allow-list.

- **Do:** keep an allow-list of action names the model may ask for, check `args` against the tool's
  own schema, and send anything with side effects (deploy, delete, purge) through `ToolApproval`.
- **Don't:** run an action because its name looks familiar, build a URL or a command from `args`
  without checking it, or let the model choose an action you did not list.

## Safety

- Every string in the tree is untrusted plain text: it renders as text, never as HTML or Markdown.
- **Do:** give generated audio, video, images and files (`AudioPlayer`, `VideoPlayer`,
  `ImageGallery`, `FilePreview`) an `https://` URL or a path on the app, and limit the hosts with
  the app's Content-Security-Policy (`img-src`, `media-src`).
- **Don't:** add a prop, a component or a slot to the catalog for one answer, pass HTML, `href`,
  event handlers or functions through `props`, or fall back to `v-html` when a node is invalid.

## Hard rules

1. Draw only catalog components; an unknown component is an issue, never a guess.
2. Validate every tree (with `partial` while it streams) before it reaches the page.
3. Every node carries a stable `key`.
4. Model text is plain text; links and handlers are not props.
5. An action runs only when the app's allow-list names it, and a sensitive one only after
   `ToolApproval`.
6. A failed or invalid node shows an `Alert` in its place; the rest of the view still draws.
7. A component joins the catalog only when it meets the rule `azion-ui-generative-ready`: JSON
   props with caps, renders with only its required props and while streaming, owns its empty and
   error state, and draws every string as text.

## How to check it works

1. Ask the assistant for something with figures ("traffic for acme-store this week") and confirm the
   answer arrives as Azion UI components, at 390 px and 1280 px, in light and dark.
2. Send a tree with an unknown component and one with a prop outside the schema; confirm each shows
   an alert in its place and the rest still draws.
3. Stream a tree slowly; confirm incomplete nodes show a skeleton and keep their place as they grow.
4. Press a generated button with an action that is not on the allow-list; confirm nothing runs.
