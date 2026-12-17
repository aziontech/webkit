# Generative UI: Chat and MCP

> The render_ui convention in the chat blocks, and the MCP tools a model writes with.

A tree reaches a reader in an AI chat answer, and reaches a model through the MCP server. This
page covers both. For the tree itself, see [Component trees](generative-ui-trees.md).

## In the chat

By convention the app gives the model a `render_ui` tool whose input is `{ tree }`. The chat
blocks draw it in the `tool` slot, after the call's row:

```vue
<script setup lang="ts">
  import GenerativeView from '@aziontech/ui/generative-view'
  import { generativeTreeOf } from '@aziontech/ui/utils/generative'
</script>

<template>
  <AiChat :messages="messages">
    <template #tool="{ call, status }">
      <GenerativeView
        v-if="call.name === 'render_ui'"
        :tree="generativeTreeOf(call.input, call.arguments)"
        :streaming="status === 'streaming'"
        @action="onAction"
      />
    </template>
    <template #structured="{ part, data }">
      <GenerativeView
        v-if="generativeTreeOf(data).length"
        :tree="generativeTreeOf(data)"
        :streaming="part.status === 'streaming'"
        @action="onAction"
      />
    </template>
  </AiChat>
</template>
```

`generativeTreeOf(call.input, call.arguments)` returns the tree, and while the arguments still
stream it reads the tree from a partial parse of `call.arguments`, so the view grows in place. A
structured answer whose data is `{ tree }` draws the same way in the `structured` slot, with
`streaming` set while the part is still partial.

The chat blocks bind TanStack AI's `useChat` output directly, so `messages` and their tool calls
come straight from it. Each block's `Generative` variant shows both slots drawing a tree, and the demos' `/assistant`
streams one end to end.

## The MCP server

`@aziontech/ui-mcp` gives a model what it needs to write a tree:

| Tool                       | What it does                                                                      |
| -------------------------- | --------------------------------------------------------------------------------- |
| `get_generative_catalog`   | Returns the catalog in a compact form and explains how to write a tree            |
| `validate_generative_tree` | Checks a tree against the catalog and lists each issue with its JSON path         |
| `render_ui`                | Returns the MCP App `ui://azion-ui/generative-view`, which draws the tree it gets |

`render_ui` answers with an MCP App: one self-contained HTML page that draws the tree with Azion UI
components. Hosts that speak MCP Apps show it, and so does `McpAppFrame` in your own chat.

## The open-ended level

An MCP server can also return its own HTML app for a tool. `McpAppFrame` draws it in a sandboxed
frame. Use it only for an MCP server's own widget, never when a catalog component can show the
answer.
