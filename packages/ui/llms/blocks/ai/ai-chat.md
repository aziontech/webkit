# AiChat (`ai/ai-chat`)

> The full-page chat with an AI assistant: the past conversations at the side, a welcome with prompts to start from, then the thread with its composer. Use it when the conversation is the page. To ask about a page without leaving it use `ai/ai-chat-drawer`; a chat product wraps it in `shell/shell-ai-chat`.

- Surface: app
- Source: `blocks/ai/ai-chat/ai-chat.vue` in `@aziontech/ui`
- MCP: `get_block("ai/ai-chat")`
- Stability: preview. The API may still change in a minor release, named in the changelog, until it is marked GA.
- Components: [AgentActivity](../../components/agent-activity.md), [AgentQuestion](../../components/agent-question.md), [Alert](../../components/alert.md), [ArtifactCanvas](../../components/artifact-canvas.md), [ArtifactPreview](../../components/artifact-preview.md), `branches`, `placeholderAudio`, `usageChart`, [AudioPlayer](../../components/audio-player.md), [Button](../../components/button.md), [ChatMessage](../../components/chat-message.md), [ChatMessage](../../components/chat-message.md), [CodeBlock](../../components/code-block.md), [ConfirmDialog](../../components/confirm-dialog.md), [Conversation](../../components/conversation.md), [ConversationHistory](../../components/conversation-history.md), `DrawerBody`, `DrawerContent`, `DrawerHeader`, [Drawer](../../components/drawer.md), `DrawerTitle`, `DropdownMenuGroup`, `DropdownMenuItem`, [DropdownMenu](../../components/dropdown-menu.md), `DropdownMenuTrigger`, [FeedbackReasonDialog](../../components/feedback-reason-dialog.md), [FilePreview](../../components/file-preview.md), [GenerativeView](../../components/generative-view.md), `HoverCardContent`, [HoverCard](../../components/hover-card.md), `HoverCardTrigger`, [IconButton](../../components/icon-button.md), [ImageGallery](../../components/image-gallery.md), [Input](../../components/input.md), [KeyValueList](../../components/key-value-list.md), [ListState](../../components/list-state.md), [McpAppFrame](../../components/mcp-app-frame.md), `PopoverContent`, [Popover](../../components/popover.md), `PopoverTrigger`, `PromptInputAccessPicker`, `PromptInputAttachButton`, `PromptInputContextPicker`, `PromptInputDictateButton`, `PromptInputModelPicker`, [PromptInput](../../components/prompt-input.md), [PromptQueue](../../components/prompt-queue.md), [Reasoning](../../components/reasoning.md), `ResizableHandle`, `ResizablePane`, [Resizable](../../components/resizable.md), [ResponseBranches](../../components/response-branches.md), [Skeleton](../../components/skeleton.md), [Sources](../../components/sources.md), [StatTile](../../components/stat-tile.md), [StatTileGroup](../../components/stat-tile-group.md), [StatusIndicator](../../components/status-indicator.md), [StreamingResponse](../../components/streaming-response.md), [SubagentCard](../../components/subagent-card.md), [SuggestionGroup](../../components/suggestion-group.md), [Toast](../../components/toast.md), [ToggleGroup](../../components/toggle-group.md), [ToolApproval](../../components/tool-approval.md), [ToolCall](../../components/tool-call.md), [Tooltip](../../components/tooltip.md), `use-ai-chat-tools`, `use-ai-chat-turn-status`, `use-ai-chat-versions`, `use-entry-focus`, `use-locale`, `use-media-query`, `use-model-bindings`, `utils/ai-chat`, `utils/generative`, [VideoPlayer](../../components/video-player.md)
- Skills: `azion-ui-ai-surfaces`, `azion-ui-states`, `azion-ui-microcopy`

## Asked as

37 request phrases: [ai-chat/api.md](ai-chat/api.md#asked-as).

A full page where a person talks with the generative AI assistant about their account: one reading column the thread scrolls in, the header controls and the composer floating over it, and the conversation history beside it. Use it as the assistant's home; on a resource page, open the same conversation in a drawer with `ai/ai-chat-drawer`. It is a page body for `ConsoleLayout`: its root carries `data-layout-fill`, so it fills the layout's content region (`grow basis-0 min-h-0`, never `h-dvh`), only the log scrolls, and the layout owns the rail, the header and the `main`.

## When to use

- Use ai-chat when the conversation is the page: a dedicated assistant page (Console > AI assistant) where it is the main task.
- Open-ended questions across the whole account: how-to, troubleshooting, explaining settings or metrics.
- A conversation the reader expects to scroll back through and continue.

## When not to use

- Help about the page the reader is on, next to their work: use `ai/ai-chat-drawer`.
- The assistant proposes an action that changes the account: add `ai/ai-action-approval` to the conversation, never run it from a response.
- One generated paragraph in a page (a summary of a chart): render `StreamingResponse` in place, no chat.
- Searching documentation by keyword: a search field and results list are faster than a conversation.

## Building blocks

- A. Header — `IconButton`, `Button`, `DropdownMenu`
- B. Empty state — `SuggestionGroup`, `PromptInput`
- C. Message log — `Conversation`
- D. Prompt — `ChatMessage`, `ImageGallery`, `FilePreview`
- E. Response — `ChatMessage`, `Reasoning`, `StreamingResponse`
- F. Sources — `Sources`
- G. Response actions — `ChatMessage`, `ResponseBranches`, `FeedbackReasonDialog`
- H. Follow-up questions — `SuggestionGroup`
- I. Composer — `PromptInput`, `PromptInputAttachButton`, `PromptInputModelPicker`, `PromptInputDictateButton`, `PromptInputContextPicker`
- J. Document panel — `ArtifactPreview`, `ArtifactCanvas`
- K. Tool calls — `ToolCall`, `ToolApproval`, `CodeBlock`
- L. Media — `ImageGallery`, `AudioPlayer`, `VideoPlayer`, `FilePreview`
- M. Agent work — `AgentActivity`, `SubagentCard`, `AgentQuestion`
- N. Queue and connection — `PromptQueue`, `StatusIndicator`, `Alert`
- O. Tool widgets — `McpAppFrame`
- P. Structured answers — `CodeBlock`, `Alert`
- Q. Restoring — `Skeleton`

What each part takes: [ai-chat/api.md](ai-chat/api.md#building-blocks).

## Data

The block draws a conversation in the message shape of TanStack AI: each message has an `id`, a `role` and its `parts` in order (`text`, `thinking`, `tool-call`, `tool-result`, `image`, `audio`, `video`, `document`, `activity`, `subagent`, `structured-output`, `ui-resource`), so the values `useChat` from `@tanstack/ai-vue` returns go straight into its props, with no conversion. The block calls no model and runs no AI library, so any source that produces that shape works. Import the types (`AiChatMessage`, `AiChatPart`, `AiChatTool`, `AiChatInterrupt`, `AiChatSendContent`) from `@aziontech/ui/utils/ai-chat`, which takes them from `@tanstack/ai` (an optional peer, `^1.5.0`, types only). A part of another type is skipped. `sample.ts` holds the sample threads the variants pass. The draft in the composer stays local.

An activity step reads, by convention, `content.title` (else its `activityType`), `content.status` (`pending`, `running`, `success` or `complete`, `error`, `canceled` or `cancelled`, `skipped`; left out, running) and `content.detail` as the line under it.

What TanStack AI does not carry, the app adds in `metadata`: `sources` (the documents the response cites, numbered in order), `reasoningSeconds` (left out, the block measures the thinking time) and `stopped` (the block also marks the response that Stop ended). A message's time is its `createdAt`, formatted in the reader's locale.

Prop: `messages`, `suggestions`, `followUps`, `artifacts`, `loading`, `error`, `tools`, `interrupts`, `interruptErrors`, `queue`, `moreMessages`, `loadingMore`, `connection`, `resuming`, `hydrating`, `sessionGenerating`, `attachable`, `voice`, `accept`, `maxFiles`, `maxFileSize`, `resolveAppUrl`, `v-model:artifactKey`, `models`, `providers`, `toolOptions`, `history`, `threads`, `projects`, `now`, `modes`, `contexts`, `speeds`, `accessModes`, `toggles`, `labels`, `v-model:active-key`, `v-model:model-key`, `v-model:tool-keys`, `v-model:mode-key`, `v-model:context-key`, `v-model:speed-key`, `v-model:access-key`, `v-model:toggle-keys`, `v-model:favorite-keys`, `v-model:voice-active`.

Picking a row of the history sets `activeKey` and New chat clears it. Opening another conversation forgets the prompt and answer versions of the last one; naming the chat just created (`null` to its id) keeps them. Pass the model and the tools with each message, `sendMessage(content, { body: { model: modelKey, tools: toolKeys } })`, and read them from `forwardedProps` on the server.

Event: `send`, `stop`, `voice-start`, `retry`, `new-chat`, `feedback`, `share`, `edit`, `version-change`, `branch`, `share-chat`, `rename-chat`, `archive-chat`, `remove-chat`, `approve`, `remove-queued`, `app-message`, `load-more`, `deny`, `answer-tool`, `answer-interrupt`, `retry-interrupts`, `snooze-chat`, `settle-chat`, `discard-chat`, `create-project`, `pin-project`.

Slot: `turn-end`, `canvas`, `tool`, `structured`.

A tool that needs approval is declared once with `toolDefinition({ name, inputSchema, needsApproval: true })`, run on the server with `.server(...)` and passed to `useChat({ tools: [definition] })` too, so the client can match the approval request to the call. Then you may delete `sample.ts` and the variants: no other file imports it. To try the screen with no server and no key, run `useChat` on TanStack AI's `fakeText` model.

Every prop, event and type, with the go-live code: [ai-chat/api.md](ai-chat/api.md#data).

## Do

- Show the loading text only after a second; a response that arrives faster streams directly.
- Let the reader stop a response and keep what streamed, marked as stopped.
- Keep the composer usable while a response streams so the reader can draft the next prompt.
- Return focus to the composer when a response finishes, unless the reader has moved it elsewhere.
- Leave the typed draft and its files in the composer when the reader picks a suggestion: only the suggestion's text is sent.
- Keep the allow-list of generated actions in the app, map each to what the app itself runs, and route deploy, purge, delete or pay through `ToolApproval` first.
- Validate a generated tree you did not write against the catalog (`validateGenerativeTree(tree, await loadGenerativeCatalog())`) before you act on it.

## Don't

- Don't auto-scroll while the reader is reading an older message, or follow a streaming answer past the view.
- Don't render model output as HTML; `StreamingResponse` renders Markdown as elements only.
- Don't show actions or feedback on a response that is still loading or streaming.
- Don't use the feedback thumbs for anything but the AI response.
- Don't put more than five support prompts or three follow-ups on screen.
- Don't call the assistant by a person's name or make it apologize; state what happened.
- Don't hide or repeat the `ToolCall` row under a tool view, or show a figure before `status` is `success`.
- Don't run a generated action because the model named it, build a URL or a command from `args` without checking it, or draw a generated tree with `v-html` or your own renderer.
- Don't ship `sampleUnsafeTree` or `sampleGenerativeActions`: they are sample data.

## Copy

In full on the API page: [ai-chat/api.md](ai-chat/api.md#copy).

## Accessibility

- The log is a named `role="log"` whose own live behavior is off; one polite live region reads each finished response once, with its author, never token by token.
- Each message is an `article` named by its author and time, visually hidden, never removed: alignment never carries meaning alone.
- Responses are `aria-busy` while loading or streaming; the caret is hidden.
- A prompt's Copy and Edit are transparent until hover or focus, never removed from the tab order; the editor's field is named Edit your message, `Escape` cancels and `Ctrl`/`Cmd` + `Enter` sends.
- A new chat and an existing one open with focus in the composer. On a touch screen no field takes focus on arrival, so the on-screen keyboard stays closed until the reader taps a field (`useEntryFocus`).
- Keyboard order: history panel, header, log (focusable to scroll), each message's links and actions, follow-ups, composer. On the welcome page: header, heading, support prompts, composer.
- The phone history is a `Drawer` named Conversation history that returns focus to the menu button.
- The queued messages are a list named Queued messages, each with Remove from queue; a question card is a group named by its question.

## States

- Empty: `messages` left out or `[]`, with the prompts in `suggestions`.
- Streaming: `loading` with the last assistant message part-way written: its caret, the busy region and Stop in the composer.
- Error: `error` set: the last response keeps its partial text, with the error line and Try again; with no response yet, a pending response shows the error.
- Tools: `tool-call` parts, one with `approval` (section K).
- Artifact: two turns that wrote top-orders.sql in two versions, the canvas open beside them on version 2, in the same chat shell as the other states.
- LongThread: six earlier turns that overflow the log, opened on the newest response with its Sources list, with `followUps`.
- Media: an answer with two charts, a CSV report and an audio summary, a prompt with an image and a PDF, a `structured-output` part as JSON and a tool result with text and an image.
- Agent: activity steps, a finished `SubagentCard` and a pending `AgentQuestion`; answering it resolves the interrupt and the card keeps the answer.
- ToolViews: `AiChatMetricsView` in the `tool` slot under a metrics tool's row while another tool keeps only its row, and `AiChatStructuredFields` in the `structured` slot for a diagnosis.
- Generative: a `render_ui` call's tree (stat tiles, a requests chart, a key-value list and a Purge the cache button) under its row, and a structured answer whose data is a tree (a timeline of WAF events); the button's action passes `sampleGenerativeActions` and sends Purge the cache of acme-store.
- Restoring: `hydrating` with no messages yet (section Q).
- Queue, older messages and connection: `queue`, `moreMessages` and `connection` (section N).

## Related

- `artifact-canvas`: the side panel of the Artifact variant; `artifact-preview`: its card in the message.
- `ai/ai-chat-drawer`: the same conversation in a panel of the console, floating or pinned.
- `ai/ai-action-approval`: when a response proposes a change the reader must authorize.
- `state/state-async-submit`: long-running work outside a conversation.
- `skills/azion-ui-ai-surfaces`: the rules this block follows: loading stages, streaming, citations, feedback, authorization.

## Variants

`Empty` (primary) · `Streaming` · `Error` · `LongThread` · `Artifact` · `Media` · `Agent` · `ToolViews` · `Generative`. What each one shows: [ai-chat/api.md](ai-chat/api.md#variants).

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add ai/ai-chat`, or read every file on [ai-chat/code.md](ai-chat/code.md).
