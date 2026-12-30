# AiChat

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

### A. Header — `IconButton`, `Button`, `DropdownMenu`

No bar and no border: the thread scrolls under it. On a phone it is round-cornered floating controls, blurred over a translucent raised surface: Open conversation history at the inline start, and one grouped control with New chat and More conversation actions at the inline end; the page heading stays for assistive tech only. From the md breakpoint it is a quiet row over a fade of the canvas: a Show or Hide conversation history toggle (`aria-expanded`), the title of the open conversation (`AI assistant` before there is one; the model is chosen in the composer only), New chat while the history panel is folded away, and Share and More at the inline end. More holds Share (on a phone), Rename, Archive and Delete for the open conversation; each emits its event with `activeKey`, and the app does the work. Delete first opens a danger `ConfirmDialog` that names the conversation. New chat, Share and More are disabled while the thread is empty; New chat clears it without confirmation, and the previous thread stays in the history.

#### History — `Input`, `Popover`, `HoverCard`, `Drawer`

The reader's threads, grouped by date (Today, Yesterday, Previous 7 days, Previous 30 days, Older), under a search field, a project filter, Add project and New thread. From the md breakpoint it is a side panel at the inline start, open by default; on a phone, a start-side `Drawer` with the same fields and New chat at its top, closed by picking a thread or New chat.

Each thread is one menu row (hover `--bg-hover`, open `--bg-selected`): its project, its age, the title on one line with an ellipsis, and a meta line with the icon of the Azion product the thread started on, then how many products it touches or, when it edits one version, that version's id, then the model's provider. Resting on the meta line opens a `HoverCard` with every product, the environment, the model and the changes. A single-line view keeps only the title, the product icon and the age. Discard draft, Snooze and Settle sit outside the row button, fade in over the age on hover or focus and never move the row; snoozed and settled threads move to their own lists, Snoozed and Settled (a toggle with `aria-expanded`). Discard draft removes the thread at once and shows a `Draft discarded` toast with Undo, which puts it back. A search or filter that no thread matches says `No matching conversations` with Clear filters. With no `threads` the list says there are no chats yet. The block changes nothing on the server: each action emits its event (see Data).

### B. Empty state — `SuggestionGroup`, `PromptInput`

Before the first message there is no log: a welcome page with one question as its heading. On desktop the heading and the composer sit together in the middle of the page with the support prompts as chips under them; on a phone the heading sits in the middle and the prompts are one row of chips that scrolls sideways just above the composer at the foot of the screen. Selecting a prompt sends it as the first message. Once a message exists the composer moves to the foot of the log; when the reader sent from the composer, focus follows it.

### C. Message log — `Conversation`

Fills the page and is the only part that scrolls, in a centered reading column 752px wide (`--container-2xl`), the composer as wide, with 36px between messages (28px on a phone). A sent prompt glides to the top of the log, just under the floating header (the page sets `--conversation-scroll-top` to 64 px), and the answer grows below it without scrolling the log; once the answer runs past the composer, Scroll to the latest message appears. The log follows the end again only when the reader scrolls there or presses that button, and stops when they scroll up.

### D. Prompt — `ChatMessage`, `ImageGallery`, `FilePreview`

The reader's prompt at the inline end in a grey filled bubble with no border and the stacked composer's radius, no avatar, no visible name or time (both stay in its accessible name; the time is its tooltip). Under it, Copy and Edit show on hover or focus (always on a touch screen). Edit turns the bubble into a field with Cancel and Send; once the app has sent the new prompt the bubble carries a `ResponseBranches` pager (`‹ 2/2 ›`) to page back to the earlier prompt and its answers. Attached files draw under the text as media does in a response (section L).

### E. Response — `ChatMessage`, `Reasoning`, `StreamingResponse`

The assistant's response as plain text across the reading column, at the prose reading size (16px on 26px lines), with no avatar, bubble or visible name. It shows the loading text while pending, a collapsed `Reasoning` that reads Thinking and then Thought for N seconds, and the Markdown answer in `StreamingResponse` with a caret while it streams. Each citation is a small chip with the source's site name that links to it. On failure the partial text stays with the error line and Try again.

### F. Sources — `Sources`

On the action row of a complete response that used documents, after the last action: a pill with up to three overlapping site marks, `Sources` and `+N` for the rest, named by the count, that opens the list in a panel over the page. A citation opens its own card. Item n is citation [n].

### G. Response actions — `ChatMessage`, `ResponseBranches`, `FeedbackReasonDialog`

`ChatMessage.Actions` under a complete response, always visible and always one line, with its built-in actions in this order: Copy, Feedback (one button whose menu holds Good response and Bad response), Read aloud (hidden where the browser has no speech synthesis), Share, Try again (disabled while another response is generating), More (Branch in new chat), then Sources in the `trailing` slot (section F). Narrower than 480px, Good response, Bad response and Try again move into More. Choosing a rating again clears it. Good response raises the toast Thanks for your feedback; Bad response opens `FeedbackReasonDialog`, whose answer is a second `feedback`, then the toast. After Try again the row starts with a `ResponseBranches` pager over the versions of that response.

### H. Follow-up questions — `SuggestionGroup`

After the last complete response, two or three questions that narrow it, as wrapping pills, each with an icon, aligned with the response text. They disappear as soon as the reader sends anything else.

### I. Composer — `PromptInput`, `PromptInputAttachButton`, `PromptInputModelPicker`, `PromptInputDictateButton`, `PromptInputContextPicker`

The `#composer` of `Conversation`: one floating box at the foot of the reading column over a fade of the canvas, pinned while the thread scrolls behind it (the log keeps room for it, and it keeps the phone's bottom safe area under it), with the connection status, an alert and the queue above it. It ships with the full `PromptInput` feature set; turn off only what the app does not offer: `PromptInputAttachButton` with `tools` in `#actions`, `PromptInputModelPicker` then `PromptInputDictateButton` in `#end`, and the `PromptInputContextPicker` in `#footer`.

- **Model menu:** the makers' rail, the models with their stars, a Thinking Level column, and at its foot the speed (Standard / Fast), the Ultracode button and the access mode `PromptInputAccessPicker` (with no `models`, the access mode sits in `#footer`). Model icons are the colour logos.
- **"+" menu** (`attachable`; files also drop and paste): Camera (touch screens), Photos and Files, then the tools of `toolOptions` (Web search, Deep research, Create image); a turned-on tool rides in the composer as a removable chip. Do not add `PromptInputTools` to `#footer`: both would list the enabled tools.
- **Files:** `send` hands over TanStack AI's multimodal content, the text and one `image`, `audio`, `video` or `document` part per file with its base64 bytes, ready for `sendMessage`.
- **Dictate** writes speech into the prompt with the browser's speech recognition and hides itself where the browser has none; an app with its own transcriber passes `transcriber="app"` and writes the text itself.
- **Submit:** Enter submits, Shift+Enter adds a line, a 4,000-character limit shows its counter once the prompt passes 3,200 characters, and Submit becomes Stop while a response is pending or streaming. While the composer is empty the button is Start voice conversation (`voice`).
- **Layout:** the bar's controls are 40 px, the row under it only small ghost controls. The box stacks into a rounded rectangle when the text runs to more lines or files are attached. On a phone it stays on one line, the model shows as its icon and opens a dialog, and the project sits below.

The composer is disabled while the conversation is restored.

### J. Document panel — `ArtifactPreview`, `ArtifactCanvas`

Shows with `artifacts`. When an answer produces something longer than a message (a query, a configuration, a table), the message carries an `ArtifactPreview` with Open and the whole artifact opens in an `ArtifactCanvas` beside the conversation: a `Resizable.Pane` (`min` 320, `max` 880) after a `Resizable.Handle` named `Resize the artifact`; the conversation pane never narrows below 320px. Under the lg breakpoint (1024px) the pane and handle are hidden and Open shows the same canvas in a full-height `Drawer`. Every follow-up that changes the artifact adds a version: the canvas moves to it, `streaming` locks the pager and marks the body busy while it is written, and each message's preview names its version (`Version 3`) and opens that one. Open moves focus to the canvas title; Close (or Escape inside the canvas) hides it and returns focus to the Open that showed it. A new document or version opens on its own from the lg breakpoint; on a narrow screen it waits for Open.

### K. Tool calls — `ToolCall`, `ToolApproval`, `CodeBlock`

A `tool-call` part draws in its place in the response as a `ToolCall` with the tool name in code, the `title` the `tools` prop gives it, and its input and output in a `CodeBlock` when opened. It reads streaming (its arguments arriving), running, completed, failed, canceled (a `cancelled` result) or denied from the call's `state` and its `tool-result`; a result whose `content` is a list of text and image parts draws as text and an `ImageGallery`, not as JSON.

- **Approval** (the whole flow: `ai/ai-action-approval`): a `ToolApproval` card comes first, with the question, verb and danger variant from `tools` and the call's input in a `CodeBlock`; with `editable` the arguments are JSON the reader can edit, and Approve stays off while they do not parse. Deny and the approve button resolve the matching `useChat` interrupt (an edit as `{ editedArgs }`), the approved call runs as a `ToolCall` under the card, and the card stays busy until the run that asked for it ends.
- **A tool the reader answers** (`answerable`: a client tool with no `execute`): until it has an output it draws as an `AgentQuestion` with its `question` and `options` (else a text field), and Submit emits `answer-tool`.

### L. Media — `ImageGallery`, `AudioPlayer`, `VideoPlayer`, `FilePreview`

Media parts draw in their place in the response. Consecutive `image` parts are one `ImageGallery` (`metadata.alt` is the alternative text), an `audio` part an `AudioPlayer`, a `video` part a `VideoPlayer` and a `document` part a `FilePreview` named by `metadata.name` (else `Document`), each from its URL or its base64 data with its `mimeType`. A `file` source (a provider file handle) has no bytes to draw and is skipped.

In an assistant message, a part given as an `http` or `https` URL waits behind a Load button that names its host; parts the reader attached, base64 data and same-origin paths load as soon as they draw. The address still comes from the model or a tool, so before the parts reach the block, keep URLs only from origins the app trusts (its own, its storage bucket) and turn any other into a plain link. Give the page a Content-Security-Policy whose `img-src` and `media-src` list only the hosts you serve media from. `FilePreview` accepts only `http(s)`, `blob:` and `data:` addresses; `object-src 'none'` stops its PDF viewer, so allow `object-src 'self' blob:` where documents preview.

### M. Agent work — `AgentActivity`, `SubagentCard`, `AgentQuestion`

- **Activity:** the `activity` parts of a response, and the `activity` messages between the reader's prompt and it, are one `AgentActivity` at the top of the response.
- **Subagent:** a `subagent` part is a `SubagentCard` named by the helper, with its input in a `CodeBlock` and its own answer in `StreamingResponse` when opened: running is running, finished is completed, suspended waits, and an error reads canceled when its message is `Stopped`. Stop shows when the part carries `stop()` and calls it.
- **Question:** a pending generic interrupt is an `AgentQuestion` in an assistant message after the turn it arrived in: its `message` is the question, `metadata.options` (or `payload.options`) the choices, else a text field; Submit calls `resolveInterrupt(answer)` and Skip calls `cancel()`. The card stays with the answer, or Skipped, after the interrupt leaves `interrupts`.
- **Unbound question:** an `unbound` interrupt (one the chat cannot resolve, such as a workflow engine's approval) has no Skip; Submit emits `answer-interrupt` so the app routes the answer to whatever owns the pause, and the card shows it as sending until the interrupt leaves.

### N. Queue and connection — `PromptQueue`, `StatusIndicator`, `Alert`

With `queue` the composer keeps Submit beside Stop while a response runs (`queueable`), and the waiting messages show in a `PromptQueue` above it, each removable. Above the composer:

- a warning `StatusIndicator`, Reconnecting, while `connection` is `connecting` or `resuming` is set;
- a danger `Alert`, Connection lost, while `connection` is `disconnected` or `error`;
- an info `StatusIndicator`, Responding in another tab, while `sessionGenerating` is set and this tab is not loading;
- a danger `Alert`, Your answer was not sent, with the reason in `interruptErrors` and Try again when one is retryable.

### O. Tool widgets — `McpAppFrame`

A `ui-resource` part (an MCP app a tool returned) draws as a `McpAppFrame` under its call: a sandboxed frame with no network and no reach into the page, titled from `tools` or the tool name. Inline HTML shows as it is; a widget given only by address needs `resolveAppUrl`. Every message the widget sends reaches the app through `app-message`; the block never acts on one, so the app decides which tool a widget may call and sends sensitive ones through approval.

### P. Structured answers — `CodeBlock`, `Alert`

A `structured-output` part (an answer against a schema) draws as a JSON `CodeBlock`: the progressive `partial` (else `raw`) while it streams, `data` once complete. Its `reasoning` joins the response's `Reasoning`. On `error` a danger `Alert` says The structured answer failed with its `errorMessage`, whatever the `structured` slot draws.

#### Your own view of a tool — `tool` and `structured` slots

The `tool` slot draws your own Azion UI component under a call's `ToolCall` row, with `{ call, result, status, tool }` (`status` is the row's status, `tool` the app's `tools[call.name]` entry). The `structured` slot gets `{ part, data }` and replaces the JSON `CodeBlock` when it returns something; `data` is the partial object while the answer streams (each field may still be missing) and `data` of the part once complete. When to use each slot, with a sample and what never to draw: `skills/azion-ui-ai-surfaces`, Your own view of a tool.

The block ships both views as parts. `AiChatMetricsView` reads the tool's output with `toolOutputOf(call, result)` (`call.output`, else the JSON of `result.content`) and draws four `StatTile`s (requests, cache hit ratio, error rate and latency p95, with their trends) that load while the call runs and disappear when it fails, is denied or is canceled. `AiChatStructuredFields` goes in `#structured` with `:data="data"` and `:streaming="part.status === 'streaming'"`, and draws the answer as a `KeyValueList` from its `fields` (`{ key, label, type }`, `type: 'status'` for a `StatusIndicator`); with `streaming` each field that has not arrived holds a `Skeleton` and the list is busy.

#### A view the model draws — `GenerativeView` in the slots

With generative UI the model writes the view itself: a `render_ui` tool whose input is `{ tree }` draws in `#tool` with `GenerativeView` (`@aziontech/ui/generative-view`), and a structured answer whose data is `{ tree }` draws the same way in `#structured`. The tree format, its catalog, validation and the action rules are in `skills/azion-ui-generative-ui`. An unknown component or a prop outside its schema shows a warning `Alert` in its place, and the rest of the view still draws.

In `#tool`, draw it when `call.name === 'render_ui'`, with `:tree="generativeTreeOf(call.input, call.arguments)"`, `:streaming="status === 'streaming'"`, an `aria-label` and `@action`.

`generativeTreeOf(call.input, call.arguments)` (`@aziontech/ui/utils/generative`) returns the tree of a complete `call.input` and, while the arguments stream, reads it from a partial parse of `call.arguments`, so the view grows while the model writes it. The `action` handler looks the action up in the app's own allow-list, checks `args` like any input and sends a sensitive one through `ToolApproval`; `sampleGenerativeActions` in `sample.ts` shows the shape of that list. `sampleUnsafeTree` there is a tree the view refuses (an unknown component, markup in a title, an `onClick` prop and an action nothing allows), to test that path.

### Q. Restoring — `Skeleton`

While `hydrating` (`isHydrating` of `useChat`) and no message is in place yet, three `Skeleton` rows stand in for the conversation in a status named Loading the conversation, instead of the empty state.

## Data

The block draws a conversation in the message shape of TanStack AI: each message has an `id`, a `role` and its `parts` in order (`text`, `thinking`, `tool-call`, `tool-result`, `image`, `audio`, `video`, `document`, `activity`, `subagent`, `structured-output`, `ui-resource`), so the values `useChat` from `@tanstack/ai-vue` returns go straight into its props, with no conversion. The block calls no model and runs no AI library, so any source that produces that shape works. Import the types (`AiChatMessage`, `AiChatPart`, `AiChatTool`, `AiChatInterrupt`, `AiChatSendContent`) from `@aziontech/ui/utils/ai-chat`, which takes them from `@tanstack/ai` (an optional peer, `^1.5.0`, types only). A part of another type is skipped. `sample.ts` holds the sample threads the variants pass. The draft in the composer stays local.

An activity step reads, by convention, `content.title` (else its `activityType`), `content.status` (`pending`, `running`, `success` or `complete`, `error`, `canceled` or `cancelled`, `skipped`; left out, running) and `content.detail` as the line under it.

What TanStack AI does not carry, the app adds in `metadata`: `sources` (the documents the response cites, numbered in order), `reasoningSeconds` (left out, the block measures the thinking time) and `stopped` (the block also marks the response that Stop ended). A message's time is its `createdAt`, formatted in the reader's locale.

| Prop | Type | What it does |
| --- | --- | --- |
| `messages` | `AiChatMessage[]` | The conversation, oldest first, as `useChat` returns it. Empty, the empty state renders. |
| `suggestions` | `SuggestionGroupItem[]` | The starter prompts under the empty state. |
| `followUps` | `SuggestionGroupItem[]` | Follow-up questions under the last finished response. |
| `artifacts` | `AiChatArtifact[]` | The documents the assistant wrote, each with its versions (section J). |
| `loading` | `boolean` | `isLoading` from `useChat`: the last response thinks, then streams, and the composer shows Stop. |
| `error` | `string \| Error` | `error` from `useChat` shows the standard sentence on the last response with Try again; a string shows that sentence instead. |
| `tools` | `Record<string, AiChatTool>` | How each tool reads, by name: `title` for the call, `question`, `description`, `approveLabel`, `variant`, `confirmationPhrase` and `editable` for its approval card; `answerable` and `options` for a tool the reader answers. |
| `interrupts` | `interrupts` of `useChat` | The pending approvals (matched to their call by `toolCallId`) and questions (section M). |
| `interruptErrors` | `interruptErrors` of `useChat` | Answers that were not sent (section N). |
| `queue` | `queue` of `useChat` | The messages waiting to be sent; given, the composer sends while a response runs. |
| `moreMessages` | `boolean` | `hasOlderMessages` of `useChat`: the log offers Load earlier messages. |
| `loadingMore` | `boolean` | The older messages are loading. |
| `connection` | `connectionStatus` of `useChat` | The state of the connection (section N); default `connected`. |
| `resuming` | `boolean` | `resuming` of `useChat`: a run is being rejoined. |
| `hydrating` | `boolean` | `isHydrating` of `useChat` (section Q). |
| `sessionGenerating` | `boolean` | `sessionGenerating` of `useChat` (section N). |
| `attachable` | `boolean` | The Attach "+" at the start of the composer; `send` then hands over multimodal content. Default `true`. |
| `voice` | `boolean` | An empty composer shows Start voice conversation in place of Send; it emits `voice-start`. Default `true`. |
| `accept` | `string` | The files the reader may attach; default `image/*,application/pdf`. |
| `maxFiles`, `maxFileSize` | `number` | Most files on one message (default 4) and the largest file in bytes (default 10 MB). |
| `resolveAppUrl` | `(resource) => string \| Promise<string>` | The trusted `https` address of a widget with no inline HTML; left out, only inline widgets show. |
| `v-model:artifactKey` | `string \| null` | The document open in the side panel, one of `artifacts`; null closes the panel. |
| `models` | `PromptInputMenuOption[]` | The models the composer's model picker offers; left out, the composer has no model picker. |
| `providers` | `PromptInputMenuOption[]` | The makers of `models`, with their marks; each model names its own in `provider`. Left out, the picker shows no provider filter. |
| `toolOptions` | `PromptInputMenuOption[]` | The tools the composer's "+" menu turns on; left out, it offers none. |
| `history` | `boolean` | Shows the history panel and its header toggles; `false` for an app that keeps the history elsewhere (a shell side menu). Default `true`. |
| `threads` | `AiChatThread[]` | The conversations in the history panel (`id`, `title`, `projectId`, `updatedAt`, `age`, `products`, `draft`…). |
| `projects` | `AiChatProject[]` | The projects of the history's project filter. |
| `now` | `string \| number \| Date` | The clock the history groups by date against; left out, the reader's clock. |
| `modes`, `contexts`, `speeds`, `accessModes`, `toggles` | `PromptInputMenuOption[]` | The thinking levels, the projects of the context picker, the response speeds (such as Standard and Fast), the access modes and the on/off buttons (such as Ultracode) of the composer; each one left out does not show. |
| `labels` | `AiChatLabels` | Copy that replaces the English defaults, key by key. |
| `v-model:active-key` | `string \| null` | The open conversation of the history; `null` is a new chat. Load its messages when it changes. |
| `v-model:model-key` | `string` | The model chosen in the composer, one of `models`. |
| `v-model:tool-keys` | `string[]` | The tools turned on in the composer, in `toolOptions` order. |
| `v-model:mode-key`, `v-model:context-key`, `v-model:speed-key`, `v-model:access-key` | `string` | The choice in `modes`, `contexts`, `speeds` and `accessModes`. |
| `v-model:toggle-keys` | `string[]` | The values of `toggles` turned on. |
| `v-model:favorite-keys` | `string[]` | The models starred as favorites. |
| `v-model:voice-active` | `boolean` | A voice conversation is on: set by Start voice conversation and cleared by End; the app runs the audio session and may end it. |

Picking a row of the history sets `activeKey` and New chat clears it. Opening another conversation forgets the prompt and answer versions of the last one; naming the chat just created (`null` to its id) keeps them. Pass the model and the tools with each message, `sendMessage(content, { body: { model: modelKey, tools: toolKeys } })`, and read them from `forwardedProps` on the server.

| Event | Payload | When |
| --- | --- | --- |
| `send` | `(event, content)` | The composer, a starter prompt or a follow-up: call `sendMessage(content)`. `content` is the text, or with attachments `{ content: parts }`. |
| `stop` | `(event)` | Stop while the response streams: call `stop()`. The block marks the stopped response. |
| `voice-start` | `(event)` | Start voice conversation on an empty composer: open the app's audio session (set `voice` to `false` when there is none). |
| `retry` | `(event, message)` | Try again: call `reload()`. The block keeps the earlier answer as a version. |
| `new-chat` | `(event)` | New chat: call `clear()`. |
| `feedback` | `(value, message, reason?)` | The reader rated a response (`up`, `down`, or `null` when cleared); after Bad response a second `feedback` carries `reason` (`{ reason, details }`) from the dialog: store it. |
| `share` | `(event, message)` | Share on a response: make a link to it. |
| `edit` | `(event, message, text)` | Send on an edited prompt: `setMessages` with the messages before it, then `sendMessage(text)`. The block keeps the earlier prompt as a version. |
| `version-change` | `(messages)` | The reader paged to another version of a prompt or an answer: call `setMessages(messages)`. |
| `branch` | `(event, message)` | Branch in new chat on a response: start a new thread from the messages up to it. |
| `share-chat`, `rename-chat`, `archive-chat` | `(event, key)` | Share, Rename and Archive in the header: do it to the conversation `key` (`activeKey`). |
| `remove-chat` | `(event, key)` | Delete in the More menu, after the reader confirms in the block's danger `ConfirmDialog`: delete the conversation `key`. |
| `approve` | `(event, call, input?)` | The approve button on an approval card; `input` is the edited arguments of an `editable` tool. The block already resolved the matching interrupt. |
| `remove-queued` | `(event, item)` | Remove on a queued message: call `cancelQueued(item.id)`. |
| `app-message` | `(message, part, reply)` | A widget sent a message: check it against the tools the widget may call, then answer with `reply(message)`. |
| `load-more` | `(event)` | Load earlier messages, or the top of the log reached: call `loadOlderMessages()`. |
| `deny` | `(event, call)` | Deny on an approval card; the block already resolved the matching interrupt. |
| `answer-tool` | `(event, answer)` | The reader answered an `answerable` tool: call `addToolResult(answer)` (`{ toolCallId, tool, output }`). |
| `answer-interrupt` | `(event, interrupt, value)` | The reader answered an unbound interrupt: send `value` to whatever owns it. |
| `retry-interrupts` | `(event)` | Try again on the alert of `interruptErrors`: call `retryInterrupts()`. |
| `snooze-chat`, `settle-chat` | `(event, key)` | Snooze and Settle on a history row: do it to the conversation `key`. |
| `discard-chat` | `(event, key)` | Discard draft on a history row, once its Undo toast closes without Undo: delete the draft `key`. |
| `create-project` | `(event, project)` | Add project in the history: create `project` (`AiChatProject`). |
| `pin-project` | `(event, key)` | The reader pinned or unpinned the project `key` in the project filter. |

| Slot | Props | What it does |
| --- | --- | --- |
| `turn-end` | `{ turn: AiChatMessage }` | Content after an assistant response, such as the `ArtifactPreview` of a file it wrote. |
| `canvas` |  | Your own side pane in place of the document panel: a `Resizable.Handle` and `Resizable.Pane`. |
| `tool` | `AiChatToolView` | Your own view of a tool's result, shown under the call's row, such as a `StatTile` or a `Chart`: match on `call.name` and render nothing for the other tools. |
| `structured` | `AiChatStructuredView` | Your own view of a structured answer, in place of its JSON; `data` is the partial object while it streams. |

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

  import AiChat from './ai-chat.vue'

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

  function edit(message: AiChatMessage, text: string) {
    setMessages(messages.value.slice(0, messages.value.findIndex((entry) => entry.id === message.id)))
    sendMessage(text)
  }
</script>

<template>
  <AiChat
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

A tool that needs approval is declared once with `toolDefinition({ name, inputSchema, needsApproval: true })`, run on the server with `.server(...)` and passed to `useChat({ tools: [definition] })` too, so the client can match the approval request to the call. Then you may delete `sample.ts` and the variants: no other file imports it. To try the screen with no server and no key, run `useChat` on TanStack AI's `fakeText` model.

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

- **Translate or reword through `labels`:** every string lives in `lib/ai-chat-copy.ts`; pass `labels` with any key (`{ startTitle: 'Como posso ajudar?' }`) to replace it.
- **Title of the page:** `AI assistant`, with the chosen model after it on desktop.
- **Empty state:** "What can I help with?".
- **Support prompts and follow-ups:** written as the reader would ask, under 72 characters, e.g. "How do I purge the cache of one URL?".
- **Placeholder:** `Ask a question`, no end punctuation.
- **Disclaimer:** "The AI assistant can make mistakes. Check important information before you act on it." It shows only before the first message, at the foot of the page (under the composer on a phone). `ai/ai-chat-drawer` follows the same rule; `ai/ai-action-approval` shows none.
- **Loading:** `Generating a response` (built in); `Loading <what>` when fetching data.
- **Error:** what happened, in one sentence, e.g. "The connection was interrupted before the response finished.", with Try again.
- **Stopped:** "You stopped this response."
- Follow `skills/azion-ui-microcopy`: sentence case, "select" not "click", "response" not "answer", no "please".
- **Connection:** `Connection lost` with "Your messages send when the connection returns."; the other status texts are in sections N and P.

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
