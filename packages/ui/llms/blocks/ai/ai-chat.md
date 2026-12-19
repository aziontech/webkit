# AiChat (`ai/ai-chat`)

> The full-page generative AI assistant in the chat-app look: a thread history grouped by date (search, a project filter, New thread; each row shows its project, the Azion product it started on with how many it touches or the version it edits, a `HoverCard` of details, and Snooze and Settle) in a side panel on desktop and a start `Drawer` behind a floating menu button on a phone; no header bar, only floating controls over the thread: on a phone the menu button and one grouped New chat and More control, on desktop the title of the open conversation with Share and More (Rename, Archive, Delete) at the end; before the first message a welcome page with "What can I help with?", the composer in the middle on desktop and at the foot on a phone, and the support prompts as `SuggestionGroup` chips; then a `Conversation` in a centered reading column where the reader's prompts sit in bubbles at the inline end and each response is plain text in a `ChatMessage` that goes pending, thinking (`Reasoning`), streaming (`StreamingResponse` with site-name citation chips) and complete (Copy, Feedback with Good and Bad response, Read aloud, Share, Try again and More, with the `Sources` pill under the answer, above the row; a `FeedbackReasonDialog` after Bad response and a `ResponseBranches` pager over regenerated answers and edited prompts, which carry Copy and Edit), followed by follow-up questions; a `PromptInput` pinned at the foot of the column while the thread scrolls behind it, with the "+" menu at the start (Camera, Photos, Files, then tools such as Web search that ride in the composer as chips, `v-model:toolKeys`), the model picker (`v-model:modelKey`, with an Effort sub-menu holding the Ultracode and Fast mode switches, `v-model:toggleKeys`), the access picker beside it and Dictate before the button at the end (Voice while empty, Send once there is text, Stop while generating), a 4,000-character limit with a counter near it; the disclaimer only on the welcome page, at its foot. The primary state is the empty assistant; sending a support prompt runs the whole response cycle. Its `tool` slot shows your own Azion UI component under a tool call's row (a `StatTileGroup` for a metrics tool) and its `structured` slot draws a structured answer as your own component (a `KeyValueList`) in place of its JSON. A model's own view, a `render_ui` tree, draws in the same slots with `GenerativeView`. Takes TanStack AI's `useChat` messages as they are and reports share, edit, branch, version and feedback for the app to run with `setMessages`, `sendMessage` and `reload`. A page body for ConsoleLayout that fills its content region (`data-layout-fill`).

- Surface: app
- Source: `blocks/ai/ai-chat/ai-chat.vue` in `@aziontech/ui`
- MCP: `get_block("ai/ai-chat")`
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- Components: [AgentActivity](../../components/agent-activity.md), [AgentQuestion](../../components/agent-question.md), [Alert](../../components/alert.md), [ArtifactCanvas](../../components/artifact-canvas.md), [ArtifactPreview](../../components/artifact-preview.md), `branches`, `placeholderAudio`, `usageChart`, [AudioPlayer](../../components/audio-player.md), [Button](../../components/button.md), [ChatMessage](../../components/chat-message.md), [ChatMessage](../../components/chat-message.md), [CodeBlock](../../components/code-block.md), [ConfirmDialog](../../components/confirm-dialog.md), [Conversation](../../components/conversation.md), [ConversationHistory](../../components/conversation-history.md), `DrawerBody`, `DrawerContent`, `DrawerHeader`, [Drawer](../../components/drawer.md), `DrawerTitle`, `DropdownMenuGroup`, `DropdownMenuItem`, [DropdownMenu](../../components/dropdown-menu.md), `DropdownMenuTrigger`, [FeedbackReasonDialog](../../components/feedback-reason-dialog.md), [FilePreview](../../components/file-preview.md), [GenerativeView](../../components/generative-view.md), `HoverCardContent`, [HoverCard](../../components/hover-card.md), `HoverCardTrigger`, [IconButton](../../components/icon-button.md), [ImageGallery](../../components/image-gallery.md), [Input](../../components/input.md), [KeyValueList](../../components/key-value-list.md), [McpAppFrame](../../components/mcp-app-frame.md), `PopoverContent`, [Popover](../../components/popover.md), `PopoverTrigger`, `PromptInputAccessPicker`, `PromptInputAttachButton`, `PromptInputContextPicker`, `PromptInputDictateButton`, `PromptInputModelPicker`, [PromptInput](../../components/prompt-input.md), [PromptQueue](../../components/prompt-queue.md), [Reasoning](../../components/reasoning.md), `ResizableHandle`, `ResizablePane`, [Resizable](../../components/resizable.md), [ResponseBranches](../../components/response-branches.md), [Skeleton](../../components/skeleton.md), [Sources](../../components/sources.md), [StatTile](../../components/stat-tile.md), [StatTileGroup](../../components/stat-tile-group.md), [StatusIndicator](../../components/status-indicator.md), [StreamingResponse](../../components/streaming-response.md), [SubagentCard](../../components/subagent-card.md), [SuggestionGroup](../../components/suggestion-group.md), [Toast](../../components/toast.md), [ToolApproval](../../components/tool-approval.md), [ToolCall](../../components/tool-call.md), [Tooltip](../../components/tooltip.md), `use-ai-chat-tools`, `use-ai-chat-turn-status`, `use-ai-chat-versions`, `use-locale`, `use-media-query`, `use-model-bindings`, `utils/ai-chat`, `utils/generative`, [VideoPlayer](../../components/video-player.md)
- Skills: `azion-ui-ai-surfaces`, `azion-ui-states`, `azion-ui-microcopy`

On this page: [Asked as](#asked-as) · [When to use](#when-to-use) · [When not to use](#when-not-to-use) · [Building blocks](#building-blocks) · [Data](#data) · [Do](#do) · [Don't](#dont) · [Copy](#copy) · [Accessibility](#accessibility) · [States](#states) · [Related](#related) · [Variants](#variants) · [Files](#files)

## Asked as

ai chat; ai assistant; chatbot; copilot; chat with ai; generative ai chat; assistant page; ask ai; llm chat; conversational ui; prompt and response; streaming response; chat de ia; assistente de ia; assistente virtual; conversa com ia; chat con ia; asistente de ia; artifact; artifact canvas; generated file; code canvas; canvas de artefato; artefato gerado; full page chat; tanstack ai; usechat; agent activity; subagent; agent question; tool ui; generative ui; custom tool view; tool result component; render ui; model drawn view; generated components

A full page where a person talks with the generative AI assistant about their account: they ask in their own words, watch the response arrive, check where it came from, and keep going with a follow-up or a new question. The page is the conversation: one reading column the thread scrolls in, with the header controls and the composer floating over it. Beside it, the conversation history. Use it as the assistant's home; on a resource page, open the same conversation in a drawer with `ai/ai-chat-drawer`. It is a page body for `ConsoleLayout`: its root carries `data-layout-fill`, so it fills the layout's content region (`grow basis-0 min-h-0`, never `h-dvh`), only the log scrolls, and the layout owns the rail, the header and the `main`.

## When to use

- Use ai-chat when the conversation is the page (an assistant page).
- A dedicated assistant page (Console > AI assistant) where the conversation is the main task.
- Open-ended questions across the whole account: how-to, troubleshooting, explaining settings or metrics.
- A conversation the reader expects to scroll back through and continue.

## When not to use

- Help about the page the reader is on, next to their work: use `ai/ai-chat-drawer`.
- The assistant proposes an action that changes the account: add `ai/ai-action-approval` to the conversation, never run it from a response.
- One generated paragraph in a page (a summary of a chart): render `StreamingResponse` in place, no chat.
- Searching documentation by keyword: a search field and results list are faster than a conversation.

## Building blocks

- A. Header — `IconButton`, `Button`, `DropdownMenu`
- A2. History — `Input`, `Popover`, `HoverCard`, `Drawer`
- B. Empty state — `SuggestionGroup`, `PromptInput`
- C. Message log — `Conversation`
- D. Prompt — `ChatMessage`, `ImageGallery`, `FilePreview`
- E. Response — `ChatMessage`, `Reasoning`, `StreamingResponse`
- F. Sources — `Sources`
- G. Response actions — `ChatMessage`, `ResponseBranches`, `FeedbackReasonDialog`
- H. Follow-up questions — `SuggestionGroup`
- I. Composer — `PromptInput`, `PromptInputAttachButton`, `PromptInputModelPicker`, `PromptInputDictateButton`, `PromptInputContextPicker`
- J. Artifact canvas — `ChatMessage`, `PromptInput` (Artifact)
- K. Tool calls — `ToolCall`, `ToolApproval`, `CodeBlock`
- L. Media — `ImageGallery`, `AudioPlayer`, `VideoPlayer`, `FilePreview`
- M. Agent work — `AgentActivity`, `SubagentCard`, `AgentQuestion`
- N. Queue and connection — `PromptQueue`, `StatusIndicator`, `Alert`
- O. Tool widgets — `McpAppFrame`
- P. Structured answers — `CodeBlock`, `Alert`
- P2. Your own view of a tool — `tool` and `structured` slots
- P3. A view the model draws — `GenerativeView` in the slots
- Q. Restoring — `Skeleton`

What each part takes: [ai-chat/api.md](ai-chat/api.md#building-blocks).

## Data

The block draws a conversation in the message shape of TanStack AI: each message has an `id`, a `role` and its `parts` in order (`text`, `thinking`, `tool-call`, `tool-result`, `image`, `audio`, `video`, `document`, `activity`, `subagent`, `structured-output`, `ui-resource`), so the values `useChat` from `@tanstack/ai-vue` returns go straight into its props, with no conversion. The block calls no model and runs no AI library; `@aziontech/ui/utils/ai-chat` names TanStack AI's own message types, imported from `@tanstack/ai` as types only (an optional peer, `^1.5.0`), with the helpers that read them (`AiChatMessage`, `AiChatPart`, `AiChatTool`, `AiChatInterrupt`, `AiChatSendContent`; import the types from there), so the shape follows TanStack when you update it, and any source that produces it works. A part of another type is skipped. `sample.ts` holds the sample threads the variants pass. The draft in the composer stays local.

An activity step reads, by convention, `content.title` (else its `activityType`), `content.status` (`pending`, `running`, `success` or `complete`, `error`, `canceled` or `cancelled`, `skipped`; left out, running) and `content.detail` as the line under it.

What TanStack AI does not carry, the app adds in `metadata`: `sources` (the documents the response cites, numbered in order), `reasoningSeconds` (left out, the block measures the thinking time) and `stopped` (the block also marks the response that Stop ended). A message's time is its `createdAt`, formatted in the reader's locale.

Media from the model or a tool can point anywhere, so an `image`, `audio`, `video` or `document` part of an assistant message whose source is an `http` or `https` URL draws as a placeholder that names its host, and loads only when the reader picks Load. Parts the reader attached, base64 data and same-origin paths load on render. Give the page a Content-Security-Policy whose `img-src` and `media-src` list only the hosts you serve media from, so a part that is loaded still cannot reach another host.

Prop: `messages`, `suggestions`, `followUps`, `loading`, `error`, `tools`, `interrupts`, `interruptErrors`, `queue`, `moreMessages`, `loadingMore`, `connection`, `resuming`, `hydrating`, `sessionGenerating`, `attachable`, `voice`, `accept`, `maxFiles`, `maxFileSize`, `resolveAppUrl`, `models`, `toolOptions`, `history`, `threads`, `projects`, `now`, `modes`, `contexts`, `toggles`, `accessModes`.

The open conversation of the history is `v-model:activeKey` (`string | null`): picking a row sets it, New chat clears it; load that conversation's messages when it changes. The model of the composer is `v-model:modelKey` and the tools turned on in the "+" menu are `v-model:toolKeys`: pass both with each message, `sendMessage(content, { body: { model: modelKey, tools: toolKeys } })`, and read them from `forwardedProps` on the server. The rest of the composer's settings are models too, so the app owns them: `v-model:modeKey` (effort), `v-model:contextKey` (the project the question is about), `v-model:toggleKeys` (the Ultracode and Fast mode switches turned on), `v-model:accessKey`, `v-model:favoriteKeys` (the starred models) and `v-model:voiceActive` (true from Start voice conversation until the app ends its audio session).

Two slots let a state add to the shell without a second copy of it: `turn-end` (`{ turn }`) puts content after an assistant response, such as the `ArtifactPreview` of a file it wrote, and `canvas` puts a `Resizable.Handle` and `Resizable.Pane` beside the conversation (variant Artifact).

Event: `send`, `stop`, `voice-start`, `retry`, `new-chat`, `feedback`, `share`, `edit`, `version-change`, `branch`, `share-chat`, `rename-chat`, `archive-chat`, `remove-chat`, `approve`, `remove-queued`, `app-message`, `load-more`, `deny`, `answer-tool`, `answer-interrupt`, `retry-interrupts`, `snooze-chat`, `settle-chat`, `discard-chat`, `create-project`, `pin-project`.

A tool that needs approval is declared once with `toolDefinition({ name, inputSchema, needsApproval: true })`, run on the server with `.server(...)` and passed to `useChat({ tools: [definition] })` too, so the client can match the approval request to the call. Then delete `sample.ts` and its import. `apps/demos` runs this block on `useChat` with TanStack AI's `fakeText` model, no server and no key.

Every prop, event and type, with the go-live code: [ai-chat/api.md](ai-chat/api.md#data).

## Do

- Show the loading text only after a second; a response that arrives faster streams directly.
- Keep actions visible on every complete response, not on hover.
- Cite sources inline with site-name chips and open the list from the Sources toggle under the answer.
- Let the reader stop a response and keep what streamed, marked as stopped.
- Keep the composer usable while a response streams so the reader can draft the next prompt.
- Return focus to the composer when a response finishes.
- In the `tool` and `structured` slots, match on `call.name` and render a real component (`StatTile`, `Chart`, `KeyValueList`, `Table`) from the result the tool returned; render nothing for the other tools.
- Keep the allow-list of generated actions in the app, map each allowed action to what the app itself runs, and route deploy, purge, delete or pay through `ToolApproval` before anything happens.
- Validate a generated tree you did not write against the catalog (`validateGenerativeTree(tree, await loadGenerativeCatalog())`) before you act on it.

## Don't

- Don't auto-scroll while the reader is reading an older message, and don't follow a streaming answer past the view: the sent prompt stays at the top until the reader scrolls on.
- Don't render model output as HTML; `StreamingResponse` renders Markdown as elements only.
- Don't show actions or feedback on a response that is still loading or streaming.
- Don't use the feedback thumbs for anything but the AI response.
- Don't put more than five support prompts or three follow-ups on screen.
- Don't call the assistant by a person's name or make it apologize; state what happened.
- Don't hide or repeat the `ToolCall` row under a tool view, draw HTML the model wrote (a server-made widget is a `ui-resource` part and draws in `McpAppFrame`), or show a figure before `status` is `success`.
- Don't run a generated action because the model named it, build a URL or a command from `args` without checking it, or draw a `GenerativeView` tree with `v-html` or your own renderer.
- Don't ship `sampleUnsafeTree` or `sampleGenerativeActions` as they are; they are sample data, and the allow-list of generated actions belongs to the app.

## Copy

- **Translate or reword through `labels`:** every string lives in `lib/ai-chat-copy.ts`; pass `labels` with any key (`{ startTitle: 'Como posso ajudar?' }`) to replace it.
- **Title of the page:** `AI assistant`, with the chosen model after it on desktop.
- **Empty state:** "What can I help with?".
- **Support prompts and follow-ups:** written as the reader would ask, under 72 characters, e.g. "How do I purge the cache of one URL?".
- **Placeholder:** `Ask a question`, no end punctuation.
- **Disclaimer:** "The AI assistant can make mistakes. Check important information before you act on it." It shows only before the first message: the welcome page starts with the composer in the middle of the page on desktop, and the disclaimer sits at the foot of the page (under the composer at the foot on a phone). Once the first message is sent the composer moves to the foot of the conversation and the disclaimer is gone. `ai/ai-chat-drawer` follows the same rule; `ai/ai-action-approval`, always mid-conversation, shows none.
- **Loading:** `Generating a response` (built in); `Loading <what>` when fetching data.
- **Error:** what happened, in one sentence, e.g. "The connection was interrupted before the response finished.", with Try again.
- **Stopped:** "You stopped this response."
- **Feedback:** the Feedback menu with Good response and Bad response (built in); the toast says Thanks for your feedback.
- Follow `skills/azion-ui-microcopy`: sentence case, "select" not "click", "response" not "answer", no "please".
- **Connection:** `Reconnecting`; `Connection lost` with "Your messages send when the connection returns."
- **Elsewhere and failed answers:** `Responding in another tab`; `Your answer was not sent` with the reason and Retry; `The structured answer failed`.

## Accessibility

- The log is a named `role="log"` whose own live behavior is off; a polite live region reads each finished response once, with its author.
- Each message is an `article` named by author and time; the author and time are visually hidden, never removed.
- Responses are `aria-busy` while loading or streaming; the caret is hidden.
- The composer is named Prompt, described by its counter; Enter submits and an IME composition never does.
- Feedback is a menu button (`aria-haspopup="menu"`) whose chosen item is `aria-checked`, and the rating is confirmed by a visually hidden status message and the toast; the row shows no text.
- A prompt's Copy and Edit are transparent until hover or focus, never removed from the tab order; the editor's field is named Edit your message, `Escape` cancels and `Ctrl`/`Cmd` + `Enter` sends.
- Keyboard order: history panel, header, log (focusable to scroll), each message's links and actions, follow-ups, composer. On the welcome page: header, heading, support prompts, composer.
- The More and "+" menus are `DropdownMenu`s: arrows, typeahead, Escape and focus return come from it; the composer's model picker is a `DropdownMenu` whose trigger's name is its visible text.
- The phone history is a `Drawer` named Conversation history that returns focus to the menu button; the desktop toggle names what it does and carries `aria-expanded`.
- Alignment never carries meaning alone: every message's accessible name says who wrote it.
- Reconnecting is a polite status and Connection lost an alert; the queued messages are a list named Queued messages, each with Remove from queue; a question card is a group named by its question; the placeholders while restoring are a status named Loading the conversation.

## States

- Empty: `messages` left out or `[]`, with the welcome heading, the composer and four support prompts; selecting one emits `send`.
- Streaming: `loading` with the last assistant message part-way written: its caret, the busy region and Stop in the composer.
- Error: `error` set: the last response keeps its partial text, with the error line and Try again; with no response yet, a pending response shows the error.
- Tools: a `tool-call` part draws as a `ToolCall` titled from `tools`, its input and output in code; one with `approval` draws the `ToolApproval` card first (see `ai/ai-action-approval`).
- Artifact: two turns that wrote top-orders.sql in two versions, the canvas open beside them on version 2, in the same chat shell as the other states.
- LongThread: six earlier turns as `messages` that overflow the log, opened on the newest response with its Sources list, with `followUps`.
- Media: an answer with two charts in an `ImageGallery`, a CSV report in a `FilePreview` and an audio summary.
- Agent: activity steps, a finished `SubagentCard` and a pending `AgentQuestion`; answering it resolves the interrupt and the card keeps the answer.
- ToolViews: the `tool` slot shows a metrics tool's result with `AiChatMetricsView` (four `StatTile`s with trends) under its row while another tool keeps only its row, and the `structured` slot draws a diagnosis with `AiChatStructuredFields` (a `KeyValueList` with a `StatusIndicator`).
- Generative: the model draws its own answers with `GenerativeView`: a `render_ui` call's tree (stat tiles, a requests chart, a key-value list and a Purge the cache button) under its row, and a structured answer whose data is a tree (a timeline of WAF events); both are read with `generativeTreeOf`, so a partial tree draws while it streams; the button's action passes the allow-list `sampleGenerativeActions` (sample data: the allow-list is the app's) and sends Purge the cache of acme-store.
- Restoring: `hydrating` with no messages yet shows `Skeleton` bubbles and lines and a disabled composer.
- History: the side panel on desktop, the start drawer on a phone, with New chat and search.
- Attachments, structured answers and rich tool results: a prompt with an image and a PDF, a `structured-output` part as JSON and a tool result with text and an image (variant Media).
- Queue, older messages and connection: `queue` shows a `PromptQueue` over the composer, `moreMessages` a Load earlier messages button, and `connection` a Reconnecting status or a Connection lost alert.

## Related

- `artifact-canvas`: the side panel of the Artifact variant; `artifact-preview`: its card in the message.
- `ai/ai-chat-drawer`: the same conversation in a drawer over a resource page.
- `ai/ai-action-approval`: when a response proposes a change the reader must authorize.
- `state/state-async-submit`: long-running work outside a conversation.
- `skills/azion-ui-ai-surfaces`: the rules this block follows: loading stages, streaming, citations, feedback, authorization.

## Variants

- `Empty` — primary (the files below)
- `Streaming` — A response arriving: the reader asked why storefront returns 502 errors and the answer streams in with its caret, a table on the way, the region busy and Stop in the composer; when it ends the sources, actions and follow-up questions appear.
- `Error` — A response that failed mid-stream: the partial text stays, the error line says the connection was interrupted and Try again regenerates the response in place.
- `LongThread` — Six earlier turns about one workload that overflow the log: it opens on the newest response and its Sources list, stops following when the reader scrolls up, and the round Scroll to the latest message button above the composer brings them back; follow-up questions close the thread.
- `Artifact` — An answer that produced a file: the message carries an `ArtifactPreview` of top-orders.sql and the `ArtifactCanvas` sits beside the conversation in a `Resizable` pane of the same chat shell (the `turn-end` and `canvas` slots of the chat) (a `Drawer` under the lg breakpoint) with its versions, Copy, Download and Close; a follow-up question is sent like in every other state. While a new version is written the canvas takes `streaming`, which locks its pager.
- `Media` — A prompt with an attached image, then an answer with a chart tool result, two charts in an `ImageGallery`, a structured answer, a CSV in a `FilePreview` and an audio summary; the composer attaches files.
- `Agent` — `AgentActivity` steps, a finished `SubagentCard` and a pending `AgentQuestion` that keeps its answer.
- `ToolViews` — The app's own components inside an answer through the `tool` and `structured` slots: a `get_metrics` call keeps its `ToolCall` row and shows its result under it with the `AiChatMetricsView` part (four `StatTile`s with trends: requests, cache hit ratio, error rate and latency p95), a `purge_cache` call keeps only its row, and a structured diagnosis draws with the `AiChatStructuredFields` part as a `KeyValueList` with a `StatusIndicator` in place of its JSON.
- `Generative` — The model draws its own answer with `GenerativeView`: a `render_ui` tool call's tree (stat tiles, a requests chart, a key-value list and a Purge the cache button) under its row and a structured answer whose data is a tree (a timeline of WAF events); the trees are read with `generativeTreeOf`, so a tree still streaming draws, and the button's action goes through the allow-list in `sampleGenerativeActions`, which sends Purge the cache of acme-store.

Each variant is the same screen in another state: `get_block("ai/ai-chat", { variant })`, or the file under `blocks/ai/ai-chat/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add ai/ai-chat`, or read every file on [ai-chat/code.md](ai-chat/code.md).

- `blocks/ai/ai-chat/ai-chat.vue` (`Empty`)
- `blocks/ai/ai-chat/sample.ts`
- `blocks/ai/ai-chat/lib/ai-chat-failure.ts`
- `blocks/ai/ai-chat/lib/ai-chat-thread-actions.ts`
- `blocks/ai/ai-chat/lib/ai-chat-history.ts`
- `blocks/ai/ai-chat/lib/ai-chat-bindings.ts`
- `blocks/ai/ai-chat/composables/use-composer-focus.ts`
- `blocks/ai/ai-chat/parts/ai-chat-artifact.vue`
- `blocks/ai/ai-chat/parts/ai-chat-artifact-pane.vue`
- `blocks/ai/ai-chat/parts/ai-chat-composer.vue`
- `blocks/ai/ai-chat/parts/ai-chat-connection-status.vue`
- `blocks/ai/ai-chat/parts/ai-chat-header.vue`
- `blocks/ai/ai-chat/parts/ai-chat-history.vue`
- `blocks/ai/ai-chat/parts/ai-chat-history-list.vue`
- `blocks/ai/ai-chat/parts/ai-chat-remove-dialog.vue`
- `blocks/ai/ai-chat/parts/ai-chat-media-segment.vue`
- `blocks/ai/ai-chat/parts/ai-chat-metrics-view.vue`
- `blocks/ai/ai-chat/parts/ai-chat-structured-fields.vue`
- `blocks/ai/ai-chat/parts/ai-chat-skeleton.vue`
- `blocks/ai/ai-chat/parts/ai-chat-split.vue`
- `blocks/ai/ai-chat/parts/ai-chat-start.vue`
- `blocks/ai/ai-chat/parts/ai-chat-tool-segment.vue`
- `blocks/ai/ai-chat/parts/ai-chat-turn.vue`
- `blocks/ai/ai-chat/parts/ai-chat-history-actions.vue`
- `blocks/ai/ai-chat/parts/ai-chat-history-row.vue`
- `blocks/ai/ai-chat/parts/ai-chat-project-filter.vue`
- `blocks/ai/ai-chat/lib/ai-chat-copy.ts`
