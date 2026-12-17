# Generative UI: Controlled components

> The model calls a tool and your app draws its own component with the result.

At the controlled level the model calls a tool, and your app draws a component it chose for that
tool. The model never picks the component: it only chooses to call the tool and with which
arguments. This is the level to start from, because the view is your own Vue code, reviewed like
the rest of the app. For the other levels, see [Generative UI](generative-ui.md).

## When it is enough

- Your app already knows how to show a tool's result, such as `get_metrics` as stat tiles.
- The same tool always needs the same view.
- The view needs something a tree cannot carry, such as your own state or an input.

When the model should choose how to show an answer, write a [component tree](generative-ui-trees.md) instead.

## The `tool` slot

The AiChat and AiChatDrawer blocks take a `tool` slot. It runs once for each tool call, under the
call's row, and receives the call, its result, its status and your app's entry for the tool. Draw a
component for the tools you know and nothing for the rest; the row still shows every call.

```vue
<script setup lang="ts">
  import { toolOutputOf } from '@aziontech/ui/utils/ai-chat'
</script>

<template>
  <AiChat :messages="messages" :tools="tools">
    <template #tool="{ call, result, status }">
      <StatTileGroup v-if="call.name === 'get_metrics' && status === 'success'" aria-label="Traffic, last hour">
        <StatTile label="Requests" :value="toolOutputOf(call, result)?.requests ?? 0" />
        <StatTile label="Cache hit ratio" :value="toolOutputOf(call, result)?.hitRatio ?? 0" unit="%" />
      </StatTileGroup>
    </template>
  </AiChat>
</template>
```

## From a tool call to props

The slot hands your view four things, and each maps onto the component's props:

| Field        | What it holds                                                                                                                            | Maps to                                                                     |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `call.name`  | the tool the model called                                                                                                                | which component you draw, if any                                            |
| `call.input` | the arguments the model chose, parsed, once they are complete                                                                            | props the model decides, such as a domain or a time range                   |
| `result`     | what your tool returned; read it with `toolOutputOf(call, result)`, which takes `call.output` and otherwise the JSON of `result.content` | the data props, such as a `value` or a `trend`                              |
| `status`     | where the call is: `pending`, `streaming`, `running`, `success`, `error`, `canceled` or `denied`                                         | when to draw: wait for `success`, or show the component's own loading state |
| `tool`       | your app's entry for the tool                                                                                                            | its `title`, if your view names the tool                                    |

Read the data from your tool's result: it comes from your tool, not from the model. Read
`call.input` as you would any user input. The props keep their own names and types, so a
`StatTile` drawn here takes the same props as in a Vue app.

## The `structured` slot

The `structured` slot does the same for a structured answer: it replaces the JSON the block shows,
and receives the part and its data, the partial object while it streams. Draw the fields you know,
and show the component's own loading state for a field that has not arrived yet.

Each AI chat block's `ToolViews` variant shows both slots, and the demos assistant draws its
`get_metrics` tool as stat tiles.
