# AiChatDrawer API (`ai/ai-chat-drawer`)

> The sections of [AiChatDrawer](../ai-chat-drawer.md) this page holds in full: Data.

## Data

The block draws a conversation in the message shape of TanStack AI: each message has an `id`, a `role` and its `parts` in order (`text`, `thinking`, `tool-call`, `tool-result`, `image`, `audio`, `video`, `document`, `activity`, `subagent`, `structured-output`, `ui-resource`), so the values `useChat` from `@tanstack/ai-vue` returns go straight into its props, with no conversion. The block calls no model and runs no AI library; `@aziontech/ui/utils/ai-chat` names TanStack AI's own message types, imported from `@tanstack/ai` as types only (an optional peer, `^1.5.0`), with the helpers that read them (`AiChatMessage`, `AiChatPart`, `AiChatTool`, `AiChatInterrupt`, `AiChatSendContent`; import the types from there), so the shape follows TanStack when you update it, and any source that produces it works. A part of another type is skipped. `sample.ts` holds the sample threads the variants pass. The draft in the composer stays local.

An activity step reads, by convention, `content.title` (else its `activityType`), `content.status` (`pending`, `running`, `success` or `complete`, `error`, `canceled` or `cancelled`, `skipped`; left out, running) and `content.detail` as the line under it.

What TanStack AI does not carry, the app adds in `metadata`: `sources` (the documents the response cites, numbered in order), `reasoningSeconds` (left out, the block measures the thinking time) and `stopped` (the block also marks the response that Stop ended). A message's time is its `createdAt`, formatted in the reader's locale.

Media from the model or a tool can point anywhere, so an `image`, `audio`, `video` or `document` part of an assistant message whose source is an `http` or `https` URL draws as a placeholder that names its host, and loads only when the reader picks Load. Parts the reader attached, base64 data and same-origin paths load on render. Give the page a Content-Security-Policy whose `img-src` and `media-src` list only the hosts you serve media from, so a part that is loaded still cannot reach another host.

| Prop | Type | What it does |
| --- | --- | --- |
| `messages` | `AiChatMessage[]` | The conversation, oldest first, as `useChat` returns it. Empty, the empty state renders. |
| `suggestions` | `SuggestionGroupItem[]` | The starter prompts under the empty state. |
| `followUps` | `SuggestionGroupItem[]` | Follow-up questions under the last finished response. |
| `loading` | `boolean` | `isLoading` from `useChat`: the last response thinks, then streams, and the composer shows Stop. |
| `error` | `string \| Error` | `error` from `useChat` shows the standard sentence on the last response with Try again; a string shows that sentence instead. |
| `tools` | `Record<string, AiChatTool>` | How each tool reads, by name: `title` for the call, `question`, `description`, `approveLabel`, `variant` `confirmationPhrase` and `editable` for its approval card.; `answerable` and `options` for a tool the reader answers. |
| `interrupts` | `interrupts` of `useChat` | The pending approvals and questions; the approve button and Deny resolve the one whose `toolCallId` matches the call, a generic one asks its question, and an unbound one asks it for the app to route. |
| `interruptErrors` | `interruptErrors` of `useChat` | Answers that were not sent: an alert with the reason, and Retry when one is retryable. |
| `queue` | `queue` of `useChat` | The messages waiting to be sent, shown above the composer; given, the composer sends while a response runs. |
| `moreMessages` | `boolean` | `hasOlderMessages` of `useChat`: the log offers Load earlier messages. |
| `loadingMore` | `boolean` | The older messages are loading. |
| `connection` | `connectionStatus` of `useChat` | `connecting` shows Reconnecting, `disconnected` or `error` shows Connection lost; default `connected`. |
| `resuming` | `boolean` | `resuming` of `useChat`: Reconnecting while a run is rejoined. |
| `hydrating` | `boolean` | `isHydrating` of `useChat`: placeholders stand in for the conversation and the composer waits. |
| `sessionGenerating` | `boolean` | `sessionGenerating` of `useChat`: Responding in another tab while this tab is not loading. |
| `attachable` | `boolean` | The Attach "+" at the start of the composer; `send` then hands over multimodal content. Default `true`. |
| `accept` | `string` | The files the reader may attach; default `image/*,application/pdf`. |
| `maxFiles` | `number` | Most files on one message; default 4. |
| `maxFileSize` | `number` | Largest file in bytes; default 10 MB. |
| `resolveAppUrl` | `(resource) => string \| Promise<string>` | Gives a widget that has no inline HTML a trusted `https` address; left out, only inline widgets show. |
| `toolOptions` | `PromptInputMenuOption[]` | The tools the composer's "+" menu turns on; left out, the sample tools. The turned-on ones are `v-model:toolKeys`. |
| `voice` | `boolean` | An empty composer shows Start voice conversation in place of Send; it emits `voice-start`. Default `true`. |
| `models` | `PromptInputMenuOption[]` | The models of the model picker; left out, the sample models. The choice is `v-model:modelKey`. |
| `modes` | `PromptInputMenuOption[]` | The effort levels of the model picker; left out, the sample levels. The choice is `v-model:modeKey`. |
| `contexts` | `PromptInputMenuOption[]` | The resources the drawer can be about; the picked one (`v-model:contextKey`) names the empty state and the placeholder. |
| `toggles` | `PromptInputMenuOption[]` | The switches in the model picker's Effort sub-menu; left out, Ultracode and Fast mode; `[]` leaves them out. The ones turned on are `v-model:toggleKeys`. |
| `accessModes` | `PromptInputMenuOption[]` | The access modes in the model picker footer; left out, the sample modes; `[]` leaves the picker out. The choice is `v-model:accessKey`. |
| `workload` | `AiChatDrawerWorkload` | The resource the page behind the drawer shows; left out, the sample workload. |
| `v-model:open` | `boolean` | Whether the drawer is open (open by default); Agent opens it and its close button closes it. |

| Event | Payload | When |
| --- | --- | --- |
| `send` | `(event, content)` | The composer, a starter prompt or a follow-up: call `sendMessage(content)`. `content` is the text, or with attachments `{ content: parts }`. |
| `stop` | `(event)` | Stop while the response streams: call `stop()`. The block marks the stopped response. |
| `retry` | `(event, message)` | Try again: call `reload()`. The block keeps the earlier answer as a version. |
| `edit` | `(event, message, text)` | The reader sent an edited prompt: call `setMessages` with the messages before `message`, then `sendMessage(text)`. The block keeps the earlier prompt as a version. |
| `version-change` | `(messages)` | The reader paged to another version of a prompt or an answer: call `setMessages(messages)`. |
| `share` | `(event, message)` | Share on a response: make a link to it. |
| `branch` | `(event, message)` | Branch in new chat: start a new chat with the messages up to `message`. |
| `new-chat` | `(event)` | New chat: call `clear()`. |
| `feedback` | `(value, message, reason?)` | The reader rated a response (`value` is `null` when cleared); after Bad response a second `feedback` carries `reason` (`{ reason, details }`) from the dialog. |
| `approve` | `(event, call, input?)` | The approve button on an approval card; `input` is the edited arguments of an `editable` tool. The block already resolved the matching interrupt. |
| `remove-queued` | `(event, item)` | Remove on a queued message: call `cancelQueued(item.id)`. |
| `app-message` | `(message, part, reply)` | A widget sent a message: check it against the tools the widget may call, then answer with `reply(message)`. |
| `load-more` | `(event)` | Load earlier messages, or the top of the log reached: call `loadOlderMessages()`. |
| `deny` | `(event, call)` | Deny on an approval card; the block already resolved the matching interrupt. |
| `answer-tool` | `(event, answer)` | The reader answered an `answerable` tool: call `addToolResult(answer)` (`{ toolCallId, tool, output }`). |
| `answer-interrupt` | `(event, interrupt, value)` | The reader answered an unbound interrupt: send `value` to whatever owns it. |
| `retry-interrupts` | `(event)` | Retry on the alert of `interruptErrors`: call `retryInterrupts()`. |
| `voice-start` | `(event)` | Start voice conversation on an empty composer: open the app's audio session (set `voice` to `false` when there is none). |

| Slot | Props | What it draws |
| --- | --- | --- |
| `tool` | `{ call, result?, status, tool? }` | Your view of a tool's result, under its `ToolCall` row; render nothing to leave a call to the row. |
| `structured` | `{ part, data }` | Your view of a structured answer, in place of its JSON; `data` is partial while it streams. |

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

  import AiChatDrawer from './ai-chat-drawer.vue'

  const {
    messages,
    isLoading,
    error,
    interrupts,
    interruptErrors,
    queue,
    hasOlderMessages,
    connectionStatus,
    resuming,
    isHydrating,
    sessionGenerating,
    sendMessage,
    addToolResult,
    retryInterrupts,
    stop,
    reload,
    setMessages,
    clear,
    cancelQueued,
    loadOlderMessages
  } = useChat({
    connection: fetchServerSentEvents('/api/chat'),
    threadId: 'assistant'
  })

  function edit(message, text) {
    setMessages(messages.value.slice(0, messages.value.findIndex((entry) => entry.id === message.id)))
    sendMessage(text)
  }
</script>

<template>
  <AiChatDrawer
    :messages="messages"
    :loading="isLoading"
    :error="error"
    :interrupts="interrupts"
    :interrupt-errors="interruptErrors"
    :queue="queue"
    :more-messages="hasOlderMessages"
    :connection="connectionStatus"
    :resuming="resuming"
    :hydrating="isHydrating"
    :session-generating="sessionGenerating"
    attachable
    @send="(_event, content) => sendMessage(content)"
    @answer-tool="(_event, answer) => addToolResult(answer)"
    @retry-interrupts="retryInterrupts()"
    @remove-queued="(_e, item) => cancelQueued(item.id)"
    @load-more="loadOlderMessages()"
    @stop="stop()"
    @retry="reload()"
    @edit="(_event, message, text) => edit(message, text)"
    @version-change="(next) => setMessages(next)"
    @new-chat="clear()"
  />
</template>
```

A tool that needs approval is declared once with `toolDefinition({ name, inputSchema, needsApproval: true })`, run on the server with `.server(...)` and passed to `useChat({ tools: [definition] })` too, so the client can match the approval request to the call. Then delete `sample.ts` and its import. `apps/demos` runs this block on `useChat` with TanStack AI's `fakeText` model, no server and no key.
