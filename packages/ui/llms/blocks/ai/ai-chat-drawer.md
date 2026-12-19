# AiChatDrawer (`ai/ai-chat-drawer`)

> The generative AI assistant in a right-side drawer over a resource page, so the reader asks about what they are looking at without leaving it: a workload page (`PageHeader` with an Agent `Button`, the name the console header gives the assistant, a `Card` of `KeyValueList` with a `StatusIndicator`) beside a medium `Drawer` that is not modal from `lg` (no overlay), so the page stays readable, and modal below `lg`, where it covers the page, whose `PanelHeader` holds `DrawerTitle`, a Preview `Tag`, New chat and the drawer's own close button. Inside, an `EmptyState` with support prompts about this workload (`SuggestionGroup`), then a `Conversation` with the reader's prompts in bubbles at the inline end and plain-text responses that think (`Reasoning`), stream (`StreamingResponse` with site-name citation chips) and carry Copy, Read aloud, Share and More (with Good response, Bad response, Try again and Branch in new chat) with a `Sources` pill under the answer, prompts with Copy and Edit, and `ResponseBranches` over their versions, and a `PromptInput` pill floating at the foot with the disclaimer until the first message, the thread on the canvas. Built from `Drawer`, `DrawerContent`, `DrawerTitle`, `PanelHeader`, `ChatMessage`, `Conversation`, `PromptInput`, `IconButton`, `ResponseBranches` and `FeedbackReasonDialog`. Takes TanStack AI's `useChat` messages as they are. Two scoped slots let the app show its own components: `#tool` draws your view of a tool's result under its `ToolCall` row (a `StatTileGroup`), and `#structured` draws a structured answer in place of its JSON (a `KeyValueList`); a model's own view, a `render_ui` tree, draws in the same slots with `GenerativeView`. A page body for ConsoleLayout, rendered in its default slot; inside ConsoleLayout on a wide screen the same conversation can go in the layout's tools region (`v-model:tools-open`) instead.

- Surface: app
- Source: `blocks/ai/ai-chat-drawer/ai-chat-drawer.vue` in `@aziontech/ui`
- MCP: `get_block("ai/ai-chat-drawer")`
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- Components: [AgentActivity](../../components/agent-activity.md), [AgentQuestion](../../components/agent-question.md), [Alert](../../components/alert.md), [AudioPlayer](../../components/audio-player.md), [Button](../../components/button.md), [Card](../../components/card.md), [ChatMessage](../../components/chat-message.md), [ChatMessage](../../components/chat-message.md), [CodeBlock](../../components/code-block.md), [Conversation](../../components/conversation.md), `DrawerContent`, [Drawer](../../components/drawer.md), `DrawerTitle`, [EmptyState](../../components/empty-state.md), [FeedbackReasonDialog](../../components/feedback-reason-dialog.md), [FilePreview](../../components/file-preview.md), [GenerativeView](../../components/generative-view.md), [IconButton](../../components/icon-button.md), [ImageGallery](../../components/image-gallery.md), [KeyValueList](../../components/key-value-list.md), [McpAppFrame](../../components/mcp-app-frame.md), [PageHeader](../../components/page-header.md), `PanelHeader`, `PromptInputAccessPicker`, `PromptInputAttachButton`, `PromptInputContextPicker`, `PromptInputDictateButton`, `PromptInputModelPicker`, [PromptInput](../../components/prompt-input.md), [PromptQueue](../../components/prompt-queue.md), [Reasoning](../../components/reasoning.md), [ResponseBranches](../../components/response-branches.md), [Skeleton](../../components/skeleton.md), [Sources](../../components/sources.md), [StatTile](../../components/stat-tile.md), [StatTileGroup](../../components/stat-tile-group.md), [StatusIndicator](../../components/status-indicator.md), [StreamingResponse](../../components/streaming-response.md), [SubagentCard](../../components/subagent-card.md), [SuggestionGroup](../../components/suggestion-group.md), [Tag](../../components/tag.md), [Toast](../../components/toast.md), [ToolApproval](../../components/tool-approval.md), [ToolCall](../../components/tool-call.md), `use-ai-chat-tools`, `use-ai-chat-turn-status`, `use-ai-chat-versions`, `use-locale`, `use-media-query`, `use-model-bindings`, `utils/ai-chat`, `utils/generative`, [VideoPlayer](../../components/video-player.md)
- Skills: `azion-ui-ai-surfaces`, `azion-ui-states`, `azion-ui-microcopy`

## Asked as

ai assistant drawer; ask ai about this page; contextual ai help; copilot panel; ai side panel; chat drawer; assistant over console page; ai help drawer; assistente de ia na gaveta; perguntar à ia; painel lateral de ia; asistente de ia en panel lateral; ask about this page; assistant side panel; tanstack ai; usechat; tool ui; generative ui; custom tool view; tool result component; render ui; model drawn view; generated components

The generative AI assistant beside the work: the reader is on a resource page (here a workload whose error rate is up) and opens the assistant in a drawer to ask about what they see, without losing the page. The drawer carries the same conversation as the full assistant page, laid out for a narrow column: every message at the inline start, a shorter composer, and support prompts written about this resource. It is a page body for `ConsoleLayout`: the app renders it in the layout's default slot, and the layout owns the rail, the header and the `main`.

## When to use

- Use ai-chat-drawer when the questions are about the page the user is on and they should keep it in view.
- A resource or list page where questions are about what is on screen: why a metric moved, what a setting does, how to fix a status.
- A global Agent entry point in the console header, when the reader should keep their place.
- A short exchange that ends back on the page (the reader acts on the answer there).

## When not to use

- Long, open-ended work with the assistant as the main task: use `ai/ai-chat`.
- Static help about the page that does not need a conversation: use `HelpPanel` in a drawer.
- An action the assistant proposes: show `ai/ai-action-approval` inside this conversation; never let the drawer change the page on its own.
- A create or edit form: use `create/create-drawer`.

## Building blocks

- A. Page behind — `PageHeader`, `Card`, `KeyValueList`, `StatusIndicator`
- B. Entry point — `Button`
- C. Drawer frame — `Drawer`, `DrawerContent`
- D. Header — `PanelHeader`, `DrawerTitle`, `Tag`, `IconButton`
- E. Empty state — `EmptyState`, `SuggestionGroup`
- F. Message log — `Conversation`
- G. Messages — `ChatMessage`, `Reasoning`, `StreamingResponse`, `Sources`, `ResponseBranches`, `FeedbackReasonDialog`
- H. Follow-up questions — `SuggestionGroup`
- I. Composer — `PromptInput`, `PromptInputAttachButton`, `PromptInputModelPicker`, `PromptInputDictateButton`
- J. Tool calls — `ToolCall`, `ToolApproval`, `CodeBlock`
- K. Media — `ImageGallery`, `AudioPlayer`, `VideoPlayer`, `FilePreview`
- L. Agent work — `AgentActivity`, `SubagentCard`, `AgentQuestion`
- M. Queue and connection — `PromptQueue`, `StatusIndicator`, `Alert`
- N. Tool widgets — `McpAppFrame`
- O. Structured answers — `CodeBlock`, `Alert`
- P. Restoring — `Skeleton`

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
      :fields="sampleDiagnosisFields"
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

Prop: `messages`, `suggestions`, `followUps`, `loading`, `error`, `tools`, `interrupts`, `interruptErrors`, `queue`, `moreMessages`, `loadingMore`, `connection`, `resuming`, `hydrating`, `sessionGenerating`, `attachable`, `accept`, `maxFiles`, `maxFileSize`, `resolveAppUrl`, `toolOptions`, `voice`, `models`, `modes`, `contexts`, `toggles`, `accessModes`, `workload`, `v-model:open`.

Event: `send`, `stop`, `retry`, `edit`, `version-change`, `share`, `branch`, `new-chat`, `feedback`, `approve`, `remove-queued`, `app-message`, `load-more`, `deny`, `answer-tool`, `answer-interrupt`, `retry-interrupts`, `voice-start`.

Slot: `tool`, `structured`.

A tool that needs approval is declared once with `toolDefinition({ name, inputSchema, needsApproval: true })`, run on the server with `.server(...)` and passed to `useChat({ tools: [definition] })` too, so the client can match the approval request to the call. Then delete `sample.ts` and its import. `apps/demos` runs this block on `useChat` with TanStack AI's `fakeText` model, no server and no key.

Every prop, event and type, with the go-live code: [ai-chat-drawer/api.md](ai-chat-drawer/api.md#data).

## Do

- Write support prompts and the placeholder about the resource on screen.
- Keep the page visible and unchanged while the drawer is open.
- Keep the conversation when the drawer closes and reopens during the visit.
- Use `layout="start"` for every message in the drawer.

## Don't

- Don't change the page from a response; propose the change and ask for approval.
- Don't stack a second drawer from the assistant; link to the page that does the job.
- Don't open the drawer on its own; the reader opens it.
- Don't repeat the page title in every response; the context is implied.

## Copy

In full on the API page: [ai-chat-drawer/api.md](ai-chat-drawer/api.md#copy).

## Accessibility

- On open, focus goes to the prompt, never to New chat, so a stray Enter sends nothing and wipes nothing. The drawer returns focus to Agent when it closes; `DrawerTitle` names the dialog.
- Agent exposes `aria-expanded`.
- The log is a named `role="log"` with live behavior off; finished responses are announced once through the conversation's polite region.
- New chat is an icon button with an accessible name; it is disabled while the thread is empty.
- Keyboard order inside the drawer: header controls, log, message actions, follow-ups, composer.
- Reconnecting is a polite status and Connection lost an alert; the queued messages are a list named Queued messages, each with Remove from queue; a question card is a group named by its question; the placeholders while restoring are a status named Loading the conversation.

## States

- Empty: the drawer open with `messages` left out, on the empty state with three support prompts about storefront.
- Streaming: `loading` with a response part-way written about the errors of the workload behind the drawer.
- Error: `error` set: a failed response with its partial text and Try again.
- Tools: a `tool-call` part draws as a `ToolCall` titled from `tools`; one with `approval` draws the `ToolApproval` card first (see `ai/ai-action-approval`).
- ToolViews: the app's own views: a metrics tool's result as a `StatTileGroup` under its `ToolCall` row, and the structured diagnosis with `AiChatStructuredFields` in place of its JSON (`#tool`, `#structured`).
- Generative: a `render_ui` call drawn with `GenerativeView` (error rate and latency tiles, a 5xx chart and a Roll back to b-4790 button whose action the app checks against its allow-list) and a structured diagnosis whose data is a tree.
- LongThread: six earlier turns as `messages` that overflow the drawer's log.
- Media and agent parts, attachments, structured answers, rich tool results, the queue, older messages, restoring and the connection draw as in `ai/ai-chat` (its Media and Agent variants).

## Related

- `ai/ai-chat`: the full-page assistant.
- `ai/ai-action-approval`: authorization of an action the assistant proposes.
- `create/create-drawer`: the drawer for forms, not conversations.
- `skills/azion-ui-ai-surfaces`: the rules for generative AI surfaces.

## Variants

- `Empty` — primary (the files below)
- `Streaming` — The drawer open on a response streaming in about the 502 errors of the workload behind it, with the caret, Stop in the composer and the busy region.
- `Error` — A response that failed mid-stream inside the drawer: the partial text, the error line and Try again.
- `LongThread` — Six earlier turns about the workload in the narrow drawer: the log opens on the newest response and Scroll to the latest message returns after scrolling up.
- `ToolViews` — A response about the workload's 502 errors where the app draws its own views: the metrics tool's result as a `StatTileGroup` under its `ToolCall` row, and the structured diagnosis with the `AiChatStructuredFields` part, a `KeyValueList`, in place of its JSON.
- `Generative` — The model draws its own answer with `GenerativeView`: a `render_ui` tool call's tree (error rate and latency tiles, a 5xx chart and a Roll back to b-4790 button) under its row and a structured diagnosis whose data is a tree; the button's action goes through the app's allow-list.

Each variant is the same screen in another state: `get_block("ai/ai-chat-drawer", { variant })`, or the file under `blocks/ai/ai-chat-drawer/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add ai/ai-chat-drawer`, or read every file on [ai-chat-drawer/code.md](ai-chat-drawer/code.md).

- `blocks/ai/ai-chat-drawer/ai-chat-drawer.vue` (`Empty`)
- `blocks/ai/ai-chat-drawer/sample.ts`
- `blocks/ai/ai-chat-drawer/parts/ai-chat-connection-status.vue`
- `blocks/ai/ai-chat-drawer/parts/ai-chat-media-segment.vue`
- `blocks/ai/ai-chat-drawer/parts/ai-chat-structured-fields.vue`
- `blocks/ai/ai-chat-drawer/parts/ai-chat-tool-segment.vue`
- `blocks/ai/ai-chat-drawer/parts/ai-chat-turn.vue`
- `blocks/ai/ai-chat-drawer/parts/drawer-chat-composer.vue`
- `blocks/ai/ai-chat-drawer/parts/drawer-chat-header.vue`
- `blocks/ai/ai-chat-drawer/parts/drawer-chat-start.vue`
- `blocks/ai/ai-chat-drawer/parts/workload-overview.vue`
- `blocks/ai/ai-chat-drawer/chat-drawer-copy.ts`
- `blocks/ai/ai-chat-drawer/chat-drawer-workload.ts`
- `blocks/ai/ai-chat-drawer/composables/use-drawer-composer-focus.ts`
