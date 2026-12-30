# AiChatDrawer (`ai/ai-chat-drawer`)

> The AI assistant in a panel of the console, so people ask about what they see: it floats like a drawer or stays pinned, at the side or at the bottom, or in full screen. On a phone it covers the page. When the conversation is the page use `ai/ai-chat`; to ask only for permission, `ai/ai-action-approval`.

- Surface: app
- Source: `blocks/ai/ai-chat-drawer/ai-chat-drawer.vue` in `@aziontech/ui`
- MCP: `get_block("ai/ai-chat-drawer")`
- Stability: preview. The API may still change in a minor release, named in the changelog, until it is marked GA.
- Components: [AgentActivity](../../components/agent-activity.md), [AgentQuestion](../../components/agent-question.md), [Alert](../../components/alert.md), [AppLayout](../../components/app-layout.md), [AudioPlayer](../../components/audio-player.md), [Button](../../components/button.md), [Card](../../components/card.md), [ChatMessage](../../components/chat-message.md), [ChatMessage](../../components/chat-message.md), [CodeBlock](../../components/code-block.md), [Conversation](../../components/conversation.md), [DockedPanel](../../components/docked-panel.md), [EmptyState](../../components/empty-state.md), [FeedbackReasonDialog](../../components/feedback-reason-dialog.md), [FilePreview](../../components/file-preview.md), [GenerativeView](../../components/generative-view.md), [IconButton](../../components/icon-button.md), [ImageGallery](../../components/image-gallery.md), [KeyValueList](../../components/key-value-list.md), [McpAppFrame](../../components/mcp-app-frame.md), [PageHeader](../../components/page-header.md), `PromptInputAccessPicker`, `PromptInputAttachButton`, `PromptInputContextPicker`, `PromptInputDictateButton`, `PromptInputModelPicker`, [PromptInput](../../components/prompt-input.md), [PromptQueue](../../components/prompt-queue.md), [Reasoning](../../components/reasoning.md), [ResponseBranches](../../components/response-branches.md), [Skeleton](../../components/skeleton.md), [Sources](../../components/sources.md), [StatTile](../../components/stat-tile.md), [StatTileGroup](../../components/stat-tile-group.md), [StatusIndicator](../../components/status-indicator.md), [StreamingResponse](../../components/streaming-response.md), [SubagentCard](../../components/subagent-card.md), [SuggestionGroup](../../components/suggestion-group.md), [Tag](../../components/tag.md), [Toast](../../components/toast.md), [ToggleGroup](../../components/toggle-group.md), [ToolApproval](../../components/tool-approval.md), [ToolCall](../../components/tool-call.md), [Tooltip](../../components/tooltip.md), `use-ai-chat-tools`, `use-ai-chat-turn-status`, `use-ai-chat-versions`, `use-entry-focus`, `use-locale`, `use-model-bindings`, `utils/ai-chat`, `utils/generative`, [VideoPlayer](../../components/video-player.md)
- Skills: `azion-ui-ai-surfaces`, `azion-ui-states`, `azion-ui-microcopy`

## Asked as

31 request phrases: [ai-chat-drawer/api.md](ai-chat-drawer/api.md#asked-as).

The generative AI assistant beside the work: the reader is on a resource page and opens the assistant in a panel to ask about what they see, without losing the page. The panel carries the same conversation as the full assistant page, laid out for a narrow column: every message at the inline start, a shorter composer, and support prompts written about the resource. The app renders it once, in the `docked-panels` slot of `ConsoleLayout` (or of `shell/shell-console`), outside the page, so the conversation, the draft and the place in the log stay while the reader changes page. The reader chooses how it shows: floating or pinned, at the side or at the bottom, wider, taller or full screen.

## When to use

- Use ai-chat-drawer when the questions are about the page the user is on and they should keep it in view.
- A resource or list page where questions are about what is on screen: why a metric moved, what a setting does, how to fix a status.
- A global Agent entry point in the console header, when the reader should keep their place.
- A short exchange that ends back on the page (the reader acts on the answer there).

## When not to use

- Long, open-ended work with the assistant as the main task: use `ai/ai-chat`.
- Static help about the page that does not need a conversation: use `HelpPanel` in the console's tools region.
- An action the assistant proposes: show `ai/ai-action-approval` inside this conversation; never let the assistant change the page on its own.
- A create or edit form: use `create/create-drawer`.

## Building blocks

- A. Panel frame — `DockedPanel`
- B. Entry point — `DockedPanel`
- C. Header — `Tag`, `IconButton`, `Tooltip`
- D. Empty state — `EmptyState`, `SuggestionGroup`
- E. Message log — `Conversation`
- F. Messages — `ChatMessage`, `Reasoning`, `StreamingResponse`, `Sources`, `ResponseBranches`, `FeedbackReasonDialog`
- G. Follow-up questions — `SuggestionGroup`
- H. Composer — `PromptInput`, `PromptInputAttachButton`, `PromptInputModelPicker`, `PromptInputDictateButton`
- I. Tool calls — `ToolCall`, `ToolApproval`, `CodeBlock`
- J. Media — `ImageGallery`, `AudioPlayer`, `VideoPlayer`, `FilePreview`
- K. Agent work — `AgentActivity`, `SubagentCard`, `AgentQuestion`
- L. Queue and connection — `PromptQueue`, `StatusIndicator`, `Alert`
- M. Tool widgets — `McpAppFrame`
- N. Structured answers — `CodeBlock`, `Alert`
- O. Restoring — `Skeleton`

What each part takes: [ai-chat-drawer/api.md](ai-chat-drawer/api.md#building-blocks).

## Your own view of a tool

The block draws every tool call as a `ToolCall` row with its input and output as JSON, and every structured answer as a JSON `CodeBlock`. Two scoped slots let the app show its own Azion UI components for them, the way TanStack AI's `toolsComponents` does, without losing the record of the call.

- `#tool="{ call, result, status, tool }"` draws under the call's `ToolCall` row, once per call, while the row shows: not while the call waits for approval, after it was denied, or while the reader answers it. `status` is the row's status (`streaming`, `running`, `success`, `error`, `canceled`), and `tool` is the call's entry in `tools` (left out when it has none). Render nothing for a call you leave to the row: the block draws no wrapper for a slot that renders nothing, and the row keeps its own input and output.
- `#structured="{ part, data }"` draws a `structured-output` part in place of its JSON. `data` is the partial object while the answer streams and the final `data` once it is complete, so the view fills in as the answer arrives. A failed answer still shows the block's danger `Alert`; the slot is not called for it.

```vue
<AiChatDrawer :messages="messages" :tools="tools">
  <template #tool="{ call, result, status }">
    <StatTileGroup v-if="call.name === 'get_workload_metrics' && status === 'success'" aria-label="Storefront, last hour">
      <StatTile label="Error rate" :value="toolOutputOf<{ errorRate: number }>(call, result)?.errorRate" unit="%" inverse />
    </StatTileGroup>
  </template>
  <template #structured="{ part, data }">
    <AiChatStructuredFields
      :data="data"
      :fields="diagnosisFields"
      :streaming="part.status === 'streaming'"
      aria-label="Diagnosis"
    />
  </template>
</AiChatDrawer>
```

- **Do:** pick the view by `call.name` and draw it only once `status` is `success`; read the values with `toolOutputOf(call, result)` (`call.output`, else the JSON of `result.content`), keep each view a real component (`StatTile`, `Chart`, `KeyValueList`) with an accessible name, and let `#structured` draw what is there while `data` is partial: `AiChatStructuredFields` (a part of this block) lists the fields and holds a `Skeleton` for each one that has not arrived, not a spinner.
- **Don't:** hide or repeat the `ToolCall` row (the row is the record of what the assistant ran, and the view sits under it), or act on a tool's result from the slot (navigate, change a setting); a view shows the result, and an action goes through approval.

## A view the model draws

With generative UI the model writes the view as a tree of catalog components, and `GenerativeView` (`@aziontech/ui/generative-view`) draws it in the same slots. The app gives the model a `render_ui` tool whose input is `{ tree }` and draws it in `#tool`; a structured answer whose data is `{ tree }` draws in `#structured`. `streaming` keeps half-written nodes as `Skeleton` placeholders; an unknown component or an invalid prop becomes a warning `Alert` in its place. `generativeTreeOf(call.input, call.arguments)` reads the tree from the partial arguments while they stream, so the view grows as the model writes it. A generated `Button` with an `action` emits `action (event, action, node)`, and only the app's allow-list decides what runs; the rollback check in the Generative variant is sample data.

```vue
<AiChatDrawer :messages="messages" :tools="tools">
  <template #tool="{ call, status }">
    <GenerativeView
      v-if="call.name === 'render_ui'"
      :tree="generativeTreeOf(call.input, call.arguments)"
      :streaming="status === 'streaming'"
      aria-label="storefront errors"
      @action="onAction"
    />
  </template>
</AiChatDrawer>
```

- **Do:** check `action.name` against the app's allow-list and `action.args` against what the action takes; a rollback, purge or deploy goes through `ToolApproval` first.
- **Don't:** run an action the allow-list does not name, or draw the tree's strings as HTML.

## Data

The block draws a conversation in the message shape of TanStack AI: each message has an `id`, a `role` and its `parts` in order (`text`, `thinking`, `tool-call`, `tool-result`, `image`, `audio`, `video`, `document`, `activity`, `subagent`, `structured-output`, `ui-resource`), so the values `useChat` from `@tanstack/ai-vue` returns go straight into its props, with no conversion. The block calls no model and runs no AI library; `@aziontech/ui/utils/ai-chat` names TanStack AI's own message types, imported from `@tanstack/ai` as types only (an optional peer, `^1.5.0`), with the helpers that read them (`AiChatMessage`, `AiChatPart`, `AiChatTool`, `AiChatInterrupt`, `AiChatSendContent`; import the types from there), so the shape follows TanStack when you update it, and any source that produces it works. A part of another type is skipped. `sample.ts` holds the sample threads the variants pass. The draft in the composer stays local.

An activity step reads, by convention, `content.title` (else its `activityType`), `content.status` (`pending`, `running`, `success` or `complete`, `error`, `canceled` or `cancelled`, `skipped`; left out, running) and `content.detail` as the line under it.

What TanStack AI does not carry, the app adds in `metadata`: `sources` (the documents the response cites, numbered in order), `reasoningSeconds` (left out, the block measures the thinking time) and `stopped` (the block also marks the response that Stop ended). A message's time is its `createdAt`, formatted in the reader's locale.

Media from the model or a tool can point anywhere, so an `image`, `audio`, `video` or `document` part of an assistant message whose source is an `http` or `https` URL draws as a placeholder that names its host, and loads only when the reader picks Load. Parts the reader attached, base64 data and same-origin paths load on render. Give the page a Content-Security-Policy whose `img-src` and `media-src` list only the hosts you serve media from, so a part that is loaded still cannot reach another host.

Prop: `messages`, `suggestions`, `followUps`, `loading`, `error`, `tools`, `interrupts`, `interruptErrors`, `queue`, `moreMessages`, `loadingMore`, `connection`, `resuming`, `hydrating`, `sessionGenerating`, `attachable`, `accept`, `maxFiles`, `maxFileSize`, `resolveAppUrl`, `toolOptions`, `voice`, `models`, `providers`, `modes`, `contexts`, `speeds`, `toggles`, `accessModes`, `v-model:open`, `v-model:dock`, `v-model:full-screen`, `labels`, `v-model:model-key`, `v-model:mode-key`, `v-model:context-key`, `v-model:tool-keys`, `v-model:access-key`, `v-model:speed-key`, `v-model:toggle-keys`, `v-model:favorite-keys`, `v-model:voice-active`.

Event: `send`, `stop`, `retry`, `edit`, `version-change`, `share`, `branch`, `new-chat`, `feedback`, `approve`, `remove-queued`, `app-message`, `load-more`, `deny`, `answer-tool`, `answer-interrupt`, `retry-interrupts`, `voice-start`.

Slot: `tool`, `structured`.

A tool that needs approval is declared once with `toolDefinition({ name, inputSchema, needsApproval: true })`, run on the server with `.server(...)` and passed to `useChat({ tools: [definition] })` too, so the client can match the approval request to the call. Then you may delete `sample.ts`, `parts/sample-console.vue` and the variants: no other file imports it. To try the screen with no server and no key, run `useChat` on TanStack AI's `fakeText` model.

Every prop, event and type, with the go-live code: [ai-chat-drawer/api.md](ai-chat-drawer/api.md#data).

## Do

- Write support prompts and the placeholder about the resource on screen.
- Render it once in `docked-panels`, never inside a page: a page unmounts when the route changes.
- Store the reader's choices of place, size and pin.
- Use `layout="start"` for every message in the panel.
- Leave the typed draft and its attached files in the composer when the reader picks a starter prompt or a follow-up: only the suggestion's text is sent.

## Don't

- Don't change the page from a response; propose the change and ask for approval.
- Don't open a drawer from the assistant; link to the page that does the job.
- Don't open it on its own; the reader opens it, or left it pinned.
- Don't repeat the page title in every response; the context is implied.

## Copy

In full on the API page: [ai-chat-drawer/api.md](ai-chat-drawer/api.md#copy).

## Accessibility

- On open, focus goes to the prompt, never to New chat, so a stray Enter sends nothing and wipes nothing. On a touch screen no field takes focus on arrival, so the on-screen keyboard stays closed until the reader taps a field (`useEntryFocus`). When a response finishes, focus returns to the prompt only if it is idle or already in the composer, never away from the page beside it. Closing returns focus to Agent.
- The panel is a region named AI assistant, and a dialog in full screen, with the page behind `inert`. Escape takes an open menu first, then full screen, then a floating panel; it never closes a pinned one.
- Agent exposes `aria-expanded`.
- The log is a named `role="log"` with live behavior off; finished responses are announced once through the conversation's polite region.
- New chat is an icon button with an accessible name; it is disabled while the thread is empty.
- Keyboard order inside the panel: separator, header controls, log, message actions, follow-ups, composer.
- Reconnecting is a polite status and Connection lost an alert; the queued messages are a list named Queued messages, each with Remove from queue; a question card is a group named by its question; the placeholders while restoring are a status named Loading the conversation.

## States

- Empty: open with `messages` left out, on the empty state with the prompts in `suggestions`.
- Streaming: `loading` with a response part-way written about the errors of the workload on the page.
- Error: `error` set: a failed response with its partial text and Try again.
- Tools: a `tool-call` part draws as a `ToolCall` titled from `tools`; one with `approval` draws the `ToolApproval` card first (see `ai/ai-action-approval`).
- ToolViews: the app's own views: a metrics tool's result as a `StatTileGroup` under its `ToolCall` row, and the structured diagnosis with `AiChatStructuredFields` in place of its JSON (`#tool`, `#structured`).
- Generative: a `render_ui` call drawn with `GenerativeView` (error rate and latency tiles, a 5xx chart and a Roll back to b-4790 button whose action the app checks against its allow-list) and a structured diagnosis whose data is a tree.
- Pinned: `dock` with `pinned`; the page reflows beside the conversation.
- Bottom: `dock` with `pinned` and `side: 'bottom'`; the conversation keeps its reading column in the middle.
- FullScreen: `full-screen`; the conversation covers the console in a centered reading column, over a page that is `inert`.
- LongThread: six earlier turns as `messages` that overflow the log.
- Media and agent parts, attachments, structured answers, rich tool results, the queue, older messages, restoring and the connection draw as in `ai/ai-chat` (its Media and Agent variants).

## Related

- `ai/ai-chat`: the full-page assistant.
- `ai/ai-action-approval`: authorization of an action the assistant proposes.
- `view/view-events-explorer`: the Events of a resource in the same kind of panel (`parts/events-panel.vue`).
- `create/create-drawer`: the panel for forms, not conversations.
- `skills/azion-ui-ai-surfaces`: the rules for generative AI surfaces.

## Variants

`Empty` (primary) · `Streaming` · `Error` · `LongThread` · `Pinned` · `Bottom` · `FullScreen` · `ToolViews` · `Generative`. What each one shows: [ai-chat-drawer/api.md](ai-chat-drawer/api.md#variants).

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add ai/ai-chat-drawer`, or read every file on [ai-chat-drawer/code.md](ai-chat-drawer/code.md).
