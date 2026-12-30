# AiChatDrawer API (`ai/ai-chat-drawer`)

> The sections of [AiChatDrawer](../ai-chat-drawer.md) this page holds in full: Asked as, Building blocks, Data, Copy, Variants.

On this page: [Asked as](#asked-as) · [Building blocks](#building-blocks) · [Data](#data) · [Copy](#copy) · [Variants](#variants)

## Asked as

ai assistant drawer; ask ai about this page; contextual ai help; copilot panel; ai side panel; chat drawer; assistant over console page; ai help drawer; assistente de ia na gaveta; perguntar à ia; painel lateral de ia; asistente de ia en panel lateral; ask about this page; assistant side panel; full screen chat; expand chat drawer; tanstack ai; usechat; tool ui; generative ui; custom tool view; tool result component; render ui; model drawn view; generated components; pinned chat; docked chat; chat that stays between pages; chat at the bottom; chat fixo; fixar o chat

## Building blocks

### A. Panel frame — `DockedPanel`

The block is a `DockedPanel`: it opens floating at the side, over the page and with no backdrop, and the reader pins it, moves it to the bottom, resizes it or takes it to full screen from its header. Nothing mounts again on any of these, so the conversation, the draft and its files, the place in the log and a running response stay. Floating, it closes when the page changes; pinned, it stays. Below the desktop width of the console (1024 px), where there is no room beside the page, it is a modal drawer with no pin, move or resize, and it covers the screen on a phone.

Bind `v-model:open` and `v-model:dock`, and store them so the reader finds the assistant where they left it: `dock` always, `open` only while pinned. A first-time visitor starts with it closed. Under 1024 px a pinned assistant is hidden and `open` stays true, so it is back in a wide window: a button that opens it reads `shown()` and calls `toggle()`, both exposed by the block. A panel at the same side, such as Events, replaces it: the assistant closes and opens again as it was.

The page stays usable and undimmed, because the support prompts and the answers talk about it. `parts/sample-console.vue` stands in for the console in the variants; delete it with `sample.ts`.

### B. Entry point — `DockedPanel`

Agent in the header of `shell/shell-console` opens it (`agent-panel` and `v-model:agent-open`), with `aria-expanded`. The full page of the assistant, `ai/ai-chat`, hides the panel: the conversation is already on screen.

### C. Header — `Tag`, `IconButton`, `Tooltip`

The panel's own header: its title, a Preview `Tag` after it, New chat before the controls of the panel. Full screen keeps the reading column of the full page (`Conversation`) in the middle, and shows no documents panel and no history: when a conversation needs those, open `ai/ai-chat`.

### D. Empty state — `EmptyState`, `SuggestionGroup`

A small `EmptyState` titled with the context picked in `v-model:contextKey` ("Ask about storefront", the label of that entry of `contexts`; "Ask the AI assistant" when none is picked; the composer placeholder says the same) and three support prompts about it, stacked, centered inside the log so the composer stays mounted when the thread starts.

### E. Message log — `Conversation`

The same layout as the full page: the reader's prompts in a bubble at the inline end, responses as plain text across the panel, no avatars. It is the only part of the panel that scrolls, and it sits on the panel's own surface: the body sets `--conversation-composer-fade` to `--bg-surface` so the fade under the composer matches it, and the prompt bubbles (`--bg-selected`) stand apart from it in both themes; the composer floats over its foot. A sent prompt glides to the top of the log and the answer grows below it without scrolling the log; Scroll to the latest message appears once it runs past the composer, as on the full page.

### F. Messages — `ChatMessage`, `Reasoning`, `StreamingResponse`, `Sources`, `ResponseBranches`, `FeedbackReasonDialog`

The same prompt and response anatomy as the full page: loading, thinking, streaming with site-name citation chips, and `ChatMessage.Actions` with Copy, Feedback (Good response and Bad response in a menu), Read aloud, Share, Try again and More (in the panel's narrow column Good response, Bad response and Try again sit in More), the Sources pill at the end of the same row (the stacked marks, `Sources` and `+N`, opening its list in a panel), a `ResponseBranches` pager after Try again, and Copy and Edit under each prompt. The files a reader attached draw under their prompt as media does in a response (section J).

### G. Follow-up questions — `SuggestionGroup`

After the last complete response, aligned with its text.

### H. Composer — `PromptInput`, `PromptInputAttachButton`, `PromptInputModelPicker`, `PromptInputDictateButton`

The `#composer` of `Conversation`: one floating pill at the foot of the panel, no divider, four rows at most, a placeholder that names the resource, Stop while generating, and the short disclaimer as its hint until the first message is sent, then no disclaimer. The "+" menu (`attachable`, `toolOptions`, `v-model:toolKeys`; pass the keys as `sendMessage(content, { body: { tools: toolKeys } })`), attachments (`accept`, `maxFiles`, `maxFileSize`), the multimodal `send` content, the model picker beside Dictate inside the pill (its icon alone in the panel's width; its dialog holds the models, the Thinking Level, and at its foot the Standard / Fast speed, the Ultracode button and the access mode `PromptInputAccessPicker`) work as in `ai/ai-chat`. The composer is disabled while the conversation is restored. Every composer setting is a model the app owns: `v-model:modelKey`, `v-model:modeKey`, `v-model:contextKey`, `v-model:toolKeys`, `v-model:speedKey`, `v-model:toggleKeys`, `v-model:accessKey`, `v-model:favoriteKeys` and `v-model:voiceActive` (true from Start voice conversation until the app ends its audio session).

### I. Tool calls — `ToolCall`, `ToolApproval`, `CodeBlock`

A `tool-call` part draws in its place in the response as a `ToolCall` with the tool name in code, the `title` the `tools` prop gives it, and its input and output in a `CodeBlock` when opened; it reads streaming (its arguments arriving), running, completed, failed, canceled (a `cancelled` result) or denied from the call's `state` and its `tool-result`. A call that needs approval draws a `ToolApproval` card first, with the question, verb and danger variant from `tools` and the call's input in a `CodeBlock`; a tool with `editable` shows its arguments as JSON the reader can edit, Approve staying off while they do not parse. Deny and the approve button resolve the matching `useChat` interrupt (an edit as `{ editedArgs }`), and an approved call runs as a `ToolCall` under the card. The card stays busy until the run that asked for it ends. See `ai/ai-action-approval` for the whole approval flow. A `tool-result` whose `content` is a list of text and image parts draws as text and an `ImageGallery` in the output, not as JSON. A tool marked `answerable` in `tools` is one the reader answers (a client tool with no `execute`): until it has an output it draws as an `AgentQuestion` with its `question` and `options` (else a text field), and Submit emits `answer-tool` with the payload `addToolResult` takes.

### J. Media — `ImageGallery`, `AudioPlayer`, `VideoPlayer`, `FilePreview`

Media parts draw in their place in the response. Consecutive `image` parts are one `ImageGallery` (a URL becomes `src`, base64 data becomes `data` with its `mimeType`, `metadata.alt` its alternative text); an `audio` part is an `AudioPlayer` and a `video` part a `VideoPlayer`, each from its URL or a `data:` URL; a `document` part is a `FilePreview` from its URL or base64, named by `metadata.name` (else `Document`). A `file` source (a provider file handle) has no bytes to draw and is skipped. In an assistant message, a media or document part given as an `http` or `https` URL waits behind a Load button that names its host; parts the reader attached, base64 data and same-origin paths load as soon as they draw. The address still comes from the model or a tool, so before the parts reach the block, keep URLs only from origins the app trusts (its own, its storage bucket) and turn any other into a plain link the reader chooses to open. `FilePreview` accepts only `http(s)`, `blob:` and `data:` addresses; a policy with `object-src 'none'` stops its PDF viewer, so allow `object-src 'self' blob:` where documents preview.

### K. Agent work — `AgentActivity`, `SubagentCard`, `AgentQuestion`

The `activity` parts of a response, and the `activity` messages between the reader's prompt and it, are one `AgentActivity` at the top of the response. A `subagent` part is a `SubagentCard` named by the helper, with its input in a `CodeBlock` and its own answer in `StreamingResponse` when opened: running is running, finished is completed, suspended waits, and an error reads canceled when its message is `Stopped`; Stop shows when the part carries `stop()` and calls it. A pending generic interrupt is an `AgentQuestion` in an assistant message after the turn it arrived in: its `message` is the question, `metadata.options` (or `payload.options`) the choices, else a text field; Submit calls `resolveInterrupt(answer)` and Skip calls `cancel()`. The card stays with the answer, or Skipped, after the interrupt leaves `interrupts`. An `unbound` interrupt (one the chat cannot resolve, such as a workflow engine's approval) is asked the same way without Skip; Submit emits `answer-interrupt` so the app routes the answer to whatever owns the pause, and the card shows it as sending until the interrupt leaves.

### L. Queue and connection — `PromptQueue`, `StatusIndicator`, `Alert`

With `queue` the composer keeps Submit beside Stop while a response runs (`queueable`), and the waiting messages show in a `PromptQueue` above it, each removable. Above the composer a warning `StatusIndicator` reads Reconnecting while `connection` is `connecting` or `resuming` is set, a danger `Alert` says the connection was lost while it is `disconnected` or `error`, and an info `StatusIndicator` reads Responding in another tab while `sessionGenerating` is set and this tab is not loading. When `interruptErrors` holds a failed answer, a danger `Alert` says Your answer was not sent with its reason, and Try again (shown when one is retryable) emits `retry-interrupts`.

### M. Tool widgets — `McpAppFrame`

A `ui-resource` part (an MCP app a tool returned) draws as a `McpAppFrame` under its call: a sandboxed frame with no network and no reach into the page, titled from `tools` or the tool name. Inline HTML shows as it is; a widget given only by address shows when `resolveAppUrl` returns a trusted `https` address for it. Every message the widget sends reaches the app through `app-message` with a `reply` that answers the widget; the block never acts on one, so the app decides which tool a widget may call and sends sensitive ones through approval.

### N. Structured answers — `CodeBlock`, `Alert`

A `structured-output` part (an answer against a schema) draws as a JSON `CodeBlock`: the progressive `partial` (else `raw`) while it streams, `data` once complete. Its `reasoning` joins the response's `Reasoning`. On `error` a danger `Alert` says The structured answer failed with its `errorMessage`.

### O. Restoring — `Skeleton`

While `hydrating` (`isHydrating` of `useChat`) and no message is in place yet, three `Skeleton` rows stand in for the conversation in a status named Loading the conversation, instead of the empty state.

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
| `interruptErrors` | `interruptErrors` of `useChat` | Answers that were not sent: an alert with the reason, and Try again when one is retryable. |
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
| `toolOptions` | `PromptInputMenuOption[]` | The tools the composer's "+" menu turns on; left out, it offers none. The turned-on ones are `v-model:toolKeys`. |
| `voice` | `boolean` | An empty composer shows Start voice conversation in place of Send; it emits `voice-start`. Default `true`. |
| `models` | `PromptInputMenuOption[]` | The models of the model picker; left out, the composer has no model picker. The choice is `v-model:modelKey`. |
| `providers` | `PromptInputMenuOption[]` | The makers of `models`, with their marks; each model names its own in `provider`. Left out, the picker shows no provider filter. |
| `modes` | `PromptInputMenuOption[]` | The thinking levels of the model picker; left out, the picker shows none. The choice is `v-model:modeKey`. |
| `contexts` | `PromptInputMenuOption[]` | The resources the conversation can be about; the picked one (`v-model:contextKey`) names the empty state and the placeholder. |
| `speeds` | `PromptInputMenuOption[]` | The response speeds at the foot of the model picker, one chosen at a time, such as Standard and Fast; left out, none show. The choice is `v-model:speedKey`. |
| `toggles` | `PromptInputMenuOption[]` | The on/off buttons at the foot of the model picker, such as Ultracode; left out, none show. The ones turned on are `v-model:toggleKeys`. |
| `accessModes` | `PromptInputMenuOption[]` | The access modes at the foot of the model picker, or under the composer with no `models`; left out, the composer has no access picker. The choice is `v-model:accessKey`. |
| `v-model:open` | `boolean` | Whether the assistant is open; closed by default. |
| `v-model:dock` | `DockedPanelDock` | Where the reader keeps it: `pinned` (off), `side` (`end` or `bottom`) and `sizes` in pixels; store it. |
| `v-model:full-screen` | `boolean` | The conversation covers the console; the button in the header and Escape bring it back. No effect below 640 px. |
| `labels` | `AiChatDrawerLabels` | Copy that replaces the English defaults, key by key. |
| `v-model:model-key` | `string` | The model chosen in the composer, one of `models`. |
| `v-model:mode-key` | `string` | The thinking level chosen in the composer, one of `modes`. |
| `v-model:context-key` | `string` | The project or workload chosen in the composer footer, one of `contexts`. |
| `v-model:tool-keys` | `string[]` | The tools turned on in the composer, in `toolOptions` order; pass them to `sendMessage` as `{ body: { tools } }`. |
| `v-model:access-key` | `string` | The access mode chosen in the model picker's footer, one of `accessModes`. |
| `v-model:speed-key` | `string` | The response speed chosen at the foot of the model picker, one of `speeds`. |
| `v-model:toggle-keys` | `string[]` | The values of `toggles` turned on in the model picker's footer. |
| `v-model:favorite-keys` | `string[]` | The models starred as favorites in the model picker. |
| `v-model:voice-active` | `boolean` | A voice conversation is on: set by Start voice conversation and cleared by End; the app runs the audio session and may end it. |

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
| `retry-interrupts` | `(event)` | Try again on the alert of `interruptErrors`: call `retryInterrupts()`. |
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
  import type { AiChatMessage } from '@aziontech/ui/utils/ai-chat'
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

  const open = defineModel<boolean>('open', { default: false })

  function edit(message: AiChatMessage, text: string) {
    setMessages(messages.value.slice(0, messages.value.findIndex((entry) => entry.id === message.id)))
    sendMessage(text)
  }
</script>

<template>
  <AiChatDrawer
    v-model:open="open"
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

A tool that needs approval is declared once with `toolDefinition({ name, inputSchema, needsApproval: true })`, run on the server with `.server(...)` and passed to `useChat({ tools: [definition] })` too, so the client can match the approval request to the call. Then you may delete `sample.ts`, `parts/sample-console.vue` and the variants: no other file imports it. To try the screen with no server and no key, run `useChat` on TanStack AI's `fakeText` model.

## Copy

- **Translate or reword through `labels`:** every string lives in `chat-drawer-copy.ts`; pass `labels` with any key (`{ heading: 'Assistente de IA' }`) to replace it.
- **Entry point:** `Agent`, the name the console header's `HighlightButton` gives the same assistant; the panel title says what it is, `AI assistant`.
- **Panel title:** `AI assistant`, with the Preview tag while in preview.
- **Panel controls:** `Pin AI assistant`, `Move AI assistant to the bottom` and the rest come from the catalog of `DockedPanel`, in the app's language.
- **Empty state:** "Ask about <resource>" and one sentence saying the assistant reads the settings and metrics of the account's resources.
- **Placeholder:** "Ask about <resource>".
- **Disclaimer:** "The AI assistant can make mistakes. Check important information before you act on it.", word for word the one `ai/ai-chat` uses, shown only before the first message.
- Errors, loading and feedback strings follow `ai/ai-chat` and `skills/azion-ui-microcopy`.
- **Connection:** `Reconnecting`; `Connection lost` with "Your messages send when the connection returns."
- **Elsewhere and failed answers:** `Responding in another tab`; `Your answer was not sent` with the reason and Try again; `The structured answer failed`.

## Variants

- `Empty` — primary (the files of the block page)
- `Streaming` — Use while an answer arrives: pass `loading`; the composer shows Stop until it ends.
- `Error` — Use when an answer broke off: pass `error`; what arrived stays and Try again asks for it anew.
- `LongThread` — Use to check a thread longer than the drawer: it opens on the newest answer and a button leads back to it.
- `Pinned` — Use when the reader pins the assistant: `dock` holds `pinned`; the page reflows beside it and a page change leaves it open.
- `Bottom` — Use when the reader moves the assistant to the bottom: `dock` holds its `side`; the conversation keeps a readable column in the middle.
- `FullScreen` — Use to open the conversation over the whole screen: pass `full-screen`; the messages and the composer keep a readable column in the middle.
- `ToolViews` — Use to show the result of a tool, or a structured answer, with the app's own components.
- `Generative` — Use when the model draws its own answer from catalog components, and the app checks the actions it asks for.

Each variant is the same screen in another state: `get_block("ai/ai-chat-drawer", { variant })`, or the file under `blocks/ai/ai-chat-drawer/variants/`.
