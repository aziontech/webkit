# AiActionApproval API (`ai/ai-action-approval`)

> The sections of [AiActionApproval](../ai-action-approval.md) this page holds in full: Data.

## Data

The block draws a conversation in the message shape of TanStack AI: each message has an `id`, a `role` and its `parts` in order (`text`, `thinking`, `tool-call`, `tool-result`, `structured-output`), so the values `useChat` from `@tanstack/ai-vue` returns go straight into its props, with no conversion. The block calls no model and runs no AI library; `@aziontech/ui/utils/ai-chat` names TanStack AI's own message types, imported from `@tanstack/ai` as types only (an optional peer, `^1.5.0`), with the helpers that read them (`AiChatMessage`, `AiChatPart`, `AiChatTool`, `AiChatInterrupt`; import the types from there), so the shape follows TanStack when you update it, and any source that produces it works. Parts it does not draw (images, audio) are skipped. `sample.ts` holds the sample threads the variants pass. The draft in the composer stays local; the composer's settings are models the app owns.

What TanStack AI does not carry, the app adds in `metadata`: `sources` (the documents the response cites, numbered in order), `reasoningSeconds` (left out, the block measures the thinking time) and `stopped` (the block also marks the response that Stop ended). A message's time is its `createdAt`, formatted in the reader's locale.

| Prop | Type | What it does |
| --- | --- | --- |
| `messages` | `AiChatMessage[]` | The conversation, oldest first, as `useChat` returns it. Left out, an empty state shows. |
| `loading` | `boolean` | `isLoading` from `useChat`: the last response thinks, then streams, and the composer shows Stop. |
| `error` | `string \| Error` | `error` from `useChat` shows the standard sentence on the last response with Try again; a string shows that sentence instead. |
| `tools` | `Record<string, AiChatTool>` | How each tool reads, by name: `title` for the call, `question`, `description`, `approveLabel`, `variant`, `confirmationPhrase` and `editable` for its approval card. |
| `interrupts` | `interrupts` of `useChat` | The pending approvals and questions; the approve button and Deny resolve the one whose `toolCallId` matches the call, a generic one asks its question, and an unbound one asks it for the app to route. |
| `interruptErrors` | `interruptErrors` of `useChat` | Decisions that were not sent: an alert with the reason, and Try again when one is retryable. |
| `attachable` | `boolean` | The Attach "+" at the start of the composer; `send` then hands over multimodal content. Default `true`. |
| `voice` | `boolean` | An empty composer shows Start voice conversation in place of Send; it emits `voice-start`. Default `true`. |
| `models` | `PromptInputMenuOption[]` | The models of the model picker; left out, the composer has no model picker. The choice is `v-model:modelKey`. |
| `modes` | `PromptInputMenuOption[]` | The effort levels of the model picker; left out, the picker shows none. The choice is `v-model:modeKey`. |
| `contexts` | `PromptInputMenuOption[]` | The projects of the context picker; left out, the composer has no context picker. The choice is `v-model:contextKey`. |
| `toolOptions` | `PromptInputMenuOption[]` | The tools the "+" menu turns on; left out, it offers none. The turned-on ones are `v-model:toolKeys`. |
| `labels` | `AiActionApprovalLabels` | Copy that replaces the English defaults, key by key. |
| `v-model:model-key` | `string` | The model chosen in the composer, one of `models`. |
| `v-model:mode-key` | `string` | The effort mode chosen in the composer, one of `modes`. |
| `v-model:context-key` | `string` | The project chosen in the composer footer, one of `contexts`. |
| `v-model:tool-keys` | `string[]` | The tools turned on in the composer, in `toolOptions` order. |
| `v-model:voice-active` | `boolean` | A voice conversation is on: set by Start voice conversation and cleared by End; the app runs the audio session and may end it. |

| Event | Payload | When |
| --- | --- | --- |
| `send` | `(event, content)` | The composer: call `sendMessage(content)`. `content` is the text, or with attachments `{ content: parts }`. |
| `stop` | `(event)` | Stop while the response streams: call `stop()`. The block marks the stopped response. |
| `retry` | `(event, message)` | Try again or Regenerate response: call `reload()`. |
| `approve` | `(event, call, input?)` | The approve button on an approval card; `input` is the edited arguments of an `editable` tool. The block already resolved the matching interrupt. |
| `deny` | `(event, call)` | Deny on an approval card; the block already resolved the matching interrupt. |
| `answer-interrupt` | `(event, interrupt, value)` | The reader answered an unbound interrupt: send `value` to whatever owns it. |
| `retry-interrupts` | `(event)` | Try again on the alert of `interruptErrors`: call `retryInterrupts()`. |
| `voice-start` | `(event)` | Start voice conversation on an empty composer: open the app's audio session (set `voice` to `false` when there is none). |

To go live, install `@tanstack/ai`, `@tanstack/ai-vue` and the adapter of your model (`@tanstack/ai-anthropic`, `@tanstack/ai-openai`…), add a server route that streams the model, and bind `useChat` to the block:

```ts chat.ts
// server: POST /api/chat
import { chat, chatParamsFromRequest, toServerSentEventsResponse } from '@tanstack/ai'

export async function POST(request: Request) {
  const params = await chatParamsFromRequest(request)
  return toServerSentEventsResponse(chat({ adapter: yourModelAdapter, ...params, tools: [] }))
}
```

```vue
<script setup lang="ts">
  import { fetchServerSentEvents, useChat } from '@tanstack/ai-vue'

  import AiActionApproval from './ai-action-approval.vue'

  const {
    messages,
    isLoading,
    error,
    interrupts,
    interruptErrors,
    sendMessage,
    retryInterrupts,
    stop,
    reload
  } = useChat({
    connection: fetchServerSentEvents('/api/chat'),
    threadId: 'assistant'
  })
</script>

<template>
  <AiActionApproval
    :messages="messages"
    :loading="isLoading"
    :error="error"
    :interrupts="interrupts"
    :interrupt-errors="interruptErrors"
    @send="(_event, content) => sendMessage(content)"
    @retry-interrupts="retryInterrupts()"
    @stop="stop()"
    @retry="reload()"
  />
</template>
```

A tool that needs approval is declared once with `toolDefinition({ name, inputSchema, needsApproval: true })`, run on the server with `.server(...)` and passed to `useChat({ tools: [definition] })` too, so the client can match the approval request to the call. Then you may delete `sample.ts` and the variants: no other file imports it. To try the screen with no server and no key, run `useChat` on TanStack AI's `fakeText` model.
