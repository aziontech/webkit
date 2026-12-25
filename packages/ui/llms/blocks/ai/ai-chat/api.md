# AiChat API (`ai/ai-chat`)

> The sections of [AiChat](../ai-chat.md) this page holds in full: Asked as, Building blocks, Data, Copy, Variants.

On this page: [Asked as](#asked-as) · [Building blocks](#building-blocks) · [Data](#data) · [Copy](#copy) · [Variants](#variants)

## Asked as

ai chat; ai assistant; chatbot; copilot; chat with ai; generative ai chat; assistant page; ask ai; llm chat; conversational ui; prompt and response; streaming response; chat de ia; assistente de ia; assistente virtual; conversa com ia; chat con ia; asistente de ia; artifact; artifact canvas; generated file; code canvas; canvas de artefato; artefato gerado; full page chat; tanstack ai; usechat; agent activity; subagent; agent question; tool ui; generative ui; custom tool view; tool result component; render ui; model drawn view; generated components

## Building blocks

### A. Header — `IconButton`, `Button`, `DropdownMenu`

No bar and no border: the thread scrolls under it. On a phone it is round-cornered floating controls over the thread, blurred over a translucent raised surface: Open conversation history at the inline start, and at the inline end one grouped control holding New chat and More conversation actions; the page heading stays for assistive tech only. From the md breakpoint it is a quiet row over a fade of the canvas: a Show or Hide conversation history toggle (`aria-expanded`), the title of the open conversation (`AI assistant` before there is one; the model is chosen in the composer only, so the page never shows two pickers), New chat while the history panel is folded away, and at the inline end Share and More conversation actions. The More menu holds Share (on a phone), Rename, Archive and Delete for the open conversation; each emits `share-chat`, `rename-chat`, `archive-chat` or `remove-chat` with `activeKey`, and the app does the work. Delete first opens a danger `ConfirmDialog` that names the conversation; `remove-chat` fires only on its Delete. New chat, Share and More are disabled while the thread is empty; New chat clears it without confirmation, and the previous thread stays in the history.

### A2. History — `Input`, `Popover`, `HoverCard`, `Drawer`

The reader's threads, grouped by date (Today, Yesterday, Previous 7 days, Previous 30 days, Older), under a search field, a project filter, Add project and New thread. Each thread is one menu row (hover fill `--bg-hover`, the open thread `--bg-selected`, the inset fill of the menu rows): its project, its age, the title cut with an ellipsis on one line, and a meta line with the icon of the Azion product the thread started on, then how many products it touches or, when it edits one version, that version's id, then the model's provider. Resting on the meta line opens a `HoverCard` with every product, the environment, the model and the changes. Discard draft, Snooze and Settle sit outside the row button, fade in over the age on hover or focus and never move the row; snoozed and settled threads move to their own lists, Snoozed and Settled (a toggle with `aria-expanded`), in the side panel and in the phone drawer alike. A search or a project filter that no thread matches says `No matching conversations` with Clear filters. Discard draft removes the thread at once and shows a `Draft discarded` toast with Undo, which puts it back where it was. A single-line view keeps only the title, the product icon and the age. From the md breakpoint a side panel at the inline start, open by default and folded away by the header toggle; on a phone a start-side `Drawer` the round menu button opens, with the same search field and project filter and New chat at its top, closed by picking a thread or New chat. The open thread is `v-model:activeKey`, and the header shows its title. The rows are the `threads` prop and the project filter the `projects` prop; left out, `sample.ts`. The block changes nothing on its own server-side: Snooze, Settle and Add project emit `snooze-chat`, `settle-chat` and `create-project`, and a discarded draft emits `discard-chat` only once its Undo toast closes, so Undo never reaches the app.

### B. Empty state — `SuggestionGroup`, `PromptInput`

Before the first message there is no log: a welcome page with one question as its heading ("What can I help with?"). On desktop the heading and the composer sit together in the middle of the page with the support prompts as chips under them; on a phone the heading sits in the middle and the prompts are one row of chips that scrolls sideways just above the composer at the foot of the screen. Selecting a prompt sends it as the first message. Once a message exists the composer moves to the foot of the log; when the reader sent from the composer, focus follows it there.

### C. Message log — `Conversation`

Fills the page and is the only part that scrolls, in a centered reading column 752px wide (`--container-2xl`), the composer as wide, with 36px between messages (28px on a phone); the header controls and the composer float over it. When the reader sends a prompt it glides to the top of the log, just under the floating header (the page sets `--conversation-scroll-top` to 64 px), and the answer grows below it without scrolling the log, as ChatGPT does; once the answer runs past the composer, Scroll to the latest message appears. The log follows the end again only when the reader scrolls there or presses that button, and stops when they scroll up. It announces each finished response once; streaming text is never read token by token.

### D. Prompt — `ChatMessage`, `ImageGallery`, `FilePreview`

The reader's prompt at the inline end in a filled bubble with the stacked composer's radius, no avatar, no visible name or time (both stay in its accessible name; the time is its tooltip). Under it, Copy and Edit show on hover or focus (always on a touch screen). Edit turns the bubble into a field with Cancel and Send; Send emits `edit`, and once the app has sent the new prompt the bubble carries a `ResponseBranches` pager (`‹ 2/2 ›`) to page back to the earlier prompt and its answers. The files they attached draw under the text the way media draws in a response (section L): images in an `ImageGallery`, a document in a `FilePreview`, audio and video in their players.

### E. Response — `ChatMessage`, `Reasoning`, `StreamingResponse`

The assistant's response as plain text across the reading column, at the prose reading size (16px on 26px lines), with no avatar, bubble or visible name. It shows the loading text while pending, a collapsed `Reasoning` that reads Thinking and then Thought for N seconds, and the Markdown answer in `StreamingResponse` with a caret while it streams. Each citation is a small chip with the source's site name that links to it. On failure the partial text stays with the error line and Try again.

### F. Sources — `Sources`

Under a complete response that used documents, above its action row and never inside it: a pill with up to three overlapping site marks, named by the count, that opens the list in place; a citation opens it too. Item n is citation [n].

### G. Response actions — `ChatMessage`, `ResponseBranches`, `FeedbackReasonDialog`

`ChatMessage.Actions` under a complete response, always visible and always one line, with its built-in actions in ChatGPT's order: Copy, Feedback (one button whose menu holds Good response and Bad response), Read aloud (hidden where the browser has no speech synthesis), Share, Try again (disabled while another response is generating), More (Branch in new chat). The Sources list sits under the answer, above the row: the stacked marks of three sites, `+N` for the rest and `Sources`, opening the list in place. When the row is narrower than 480px (a phone, the drawer) it keeps Copy, Read aloud, Share and More, and More also holds Good response, Bad response and Try again. A rating shows its filled thumb on the Feedback button and checks its item in the menu; choosing it again clears it. Good response raises the toast Thanks for your feedback; Bad response opens `FeedbackReasonDialog`, and sending it emits `feedback` again with the reason, then the toast. After Try again the row starts with a `ResponseBranches` pager (`‹ 2/2 ›`) over the versions of that response. Icons draw at 18px in the muted grey inside 32px buttons, with a 44px target on a touch screen.

### H. Follow-up questions — `SuggestionGroup`

After the last complete response, two or three questions that narrow it, as wrapping pills aligned with the response text. They disappear as soon as the reader sends anything else.

### I. Composer — `PromptInput`, `PromptInputAttachButton`, `PromptInputModelPicker`, `PromptInputDictateButton`, `PromptInputContextPicker`

The `#composer` of `Conversation`: one floating box at the foot of the reading column, pinned there while the thread scrolls behind it (the log keeps room for it, and it keeps the phone's bottom safe area under it), over a fade of the canvas the thread scrolls under, with the connection status, an alert and the queue above it. It ships with the full `PromptInput` feature set by default so apps start complete and only turn off controls they do not offer: `PromptInputAttachButton` with `tools` in `#actions`, `PromptInputDictateButton` in `#end`, `voice` on by default, and in `#footer` the `PromptInputContextPicker`, the access mode `PromptInputAccessPicker` and, at the row's inline end, `PromptInputModelPicker` (the starred models, an Effort sub-menu with its description, badges and the Ultracode and Fast mode switches, and More models, as in the `PromptInput` default example; model icons are the colour logos). The bar's controls are all 40 px and the row under it holds only small ghost controls (the disclaimer is not in the composer: see Disclaimer). The tools live in the "+" menu only, so `PromptInputTools` is not added to `#footer` (both would list the enabled tools as chips). It stacks into a rounded rectangle when the text runs to more lines or files are attached. Enter submits, Shift+Enter adds a line, a 4,000-character limit shows its counter once the prompt passes 3,200 characters, and Submit becomes Stop while a response is pending or streaming. While the composer is empty the button at the end is Start voice conversation (`voice`, on by default), which emits `voice-start` for the app to open its audio session. The "+" at the start (`attachable`, on by default: a `PromptInputAttachButton` with `tools`, and drop and paste) opens a menu with Camera (touch screens), Photos and Files, then the tools of `toolOptions` (Web search, Deep research, Create image); a turned-on tool rides in the composer as a removable chip and is `v-model:toolKeys`. It attaches up to `maxFiles` files of `accept` (images and PDF by default) under `maxFileSize` (10 MB); `send` then hands over TanStack AI's multimodal content, the text and one `image`, `audio`, `video` or `document` part per file with its base64 bytes, ready for `sendMessage`. Dictate (a `PromptInputDictateButton`, the microphone before Send) writes speech into the prompt with the browser's speech recognition and hides itself where the browser has none; an app that runs its own transcriber swaps in `PromptInputDictateButton` with `transcriber="app"` and writes the text itself. The composer is disabled while the conversation is restored.

### J. Artifact canvas — `ChatMessage`, `PromptInput` (Artifact)

Variant Artifact only; it fills the `turn-end` and `canvas` slots of the chat with `ArtifactPreview`, `ArtifactCanvas`, `Resizable`, `CodeBlock` and a `Drawer` for narrow screens.

When an answer produces something longer than a message (a query, a configuration, a table), the message carries an `ArtifactPreview` with Open and the whole artifact opens in an `ArtifactCanvas` beside the conversation: a `Resizable.Pane` (`min` 320, `max` 880) after a `Resizable.Handle` named `Resize the artifact`, so the reader widens or narrows it with the pointer or the arrow keys. The conversation pane never narrows below 320px. Under the lg breakpoint (1024px), where the history panel, the conversation and the pane would not fit side by side, the pane and handle are hidden and Open shows the same canvas in a full-height `Drawer`. Every follow-up that changes the artifact adds a version: the canvas moves to it, `streaming` locks the pager and marks the body busy while it is written, and each message's preview names its version (`Version 3`) and opens that one. Open moves focus to the canvas title; Close (or Escape inside the canvas) hides it and returns focus to the Open that showed it, and any preview's Open brings it back. The Artifact state is the same chat as every other state (history panel, header, composer): the preview goes in its `turn-end` slot and the handle and pane in its `canvas` slot, so an app keeps one chat shell.

### K. Tool calls — `ToolCall`, `ToolApproval`, `CodeBlock`

A `tool-call` part draws in its place in the response as a `ToolCall` with the tool name in code, the `title` the `tools` prop gives it, and its input and output in a `CodeBlock` when opened; it reads streaming (its arguments arriving), running, completed, failed, canceled (a `cancelled` result) or denied from the call's `state` and its `tool-result`. A call that needs approval draws a `ToolApproval` card first, with the question, verb and danger variant from `tools` and the call's input in a `CodeBlock`; a tool with `editable` shows its arguments as JSON the reader can edit, Approve staying off while they do not parse. Deny and the approve button resolve the matching `useChat` interrupt (an edit as `{ editedArgs }`), and an approved call runs as a `ToolCall` under the card. The card stays busy until the run that asked for it ends. See `ai/ai-action-approval` for the whole approval flow. A `tool-result` whose `content` is a list of text and image parts draws as text and an `ImageGallery` in the output, not as JSON. A tool marked `answerable` in `tools` is one the reader answers (a client tool with no `execute`): until it has an output it draws as an `AgentQuestion` with its `question` and `options` (else a text field), and Submit emits `answer-tool` with the payload `addToolResult` takes.

### L. Media — `ImageGallery`, `AudioPlayer`, `VideoPlayer`, `FilePreview`

Media parts draw in their place in the response. Consecutive `image` parts are one `ImageGallery` (a URL becomes `src`, base64 data becomes `data` with its `mimeType`, `metadata.alt` its alternative text); an `audio` part is an `AudioPlayer` and a `video` part a `VideoPlayer`, each from its URL or a `data:` URL; a `document` part is a `FilePreview` from its URL or base64, named by `metadata.name` (else `Document`). A `file` source (a provider file handle) has no bytes to draw and is skipped. In an assistant message, a media or document part given as an `http` or `https` URL waits behind a Load button that names its host; parts the reader attached, base64 data and same-origin paths load as soon as they draw. The address still comes from the model or a tool, so before the parts reach the block, keep URLs only from origins the app trusts (its own, its storage bucket) and turn any other into a plain link the reader chooses to open. `FilePreview` accepts only `http(s)`, `blob:` and `data:` addresses; a policy with `object-src 'none'` stops its PDF viewer, so allow `object-src 'self' blob:` where documents preview.

### M. Agent work — `AgentActivity`, `SubagentCard`, `AgentQuestion`

The `activity` parts of a response, and the `activity` messages between the reader's prompt and it, are one `AgentActivity` at the top of the response. A `subagent` part is a `SubagentCard` named by the helper, with its input in a `CodeBlock` and its own answer in `StreamingResponse` when opened: running is running, finished is completed, suspended waits, and an error reads canceled when its message is `Stopped`; Stop shows when the part carries `stop()` and calls it. A pending generic interrupt is an `AgentQuestion` in an assistant message after the turn it arrived in: its `message` is the question, `metadata.options` (or `payload.options`) the choices, else a text field; Submit calls `resolveInterrupt(answer)` and Skip calls `cancel()`. The card stays with the answer, or Skipped, after the interrupt leaves `interrupts`. An `unbound` interrupt (one the chat cannot resolve, such as a workflow engine's approval) is asked the same way without Skip; Submit emits `answer-interrupt` so the app routes the answer to whatever owns the pause, and the card shows it as sending until the interrupt leaves.

### N. Queue and connection — `PromptQueue`, `StatusIndicator`, `Alert`

With `queue` the composer keeps Submit beside Stop while a response runs (`queueable`), and the waiting messages show in a `PromptQueue` above it, each removable. Above the composer a warning `StatusIndicator` reads Reconnecting while `connection` is `connecting` or `resuming` is set, a danger `Alert` says the connection was lost while it is `disconnected` or `error`, and an info `StatusIndicator` reads Responding in another tab while `sessionGenerating` is set and this tab is not loading. When `interruptErrors` holds a failed answer, a danger `Alert` says Your answer was not sent with its reason, and Try again (shown when one is retryable) emits `retry-interrupts`.

### O. Tool widgets — `McpAppFrame`

A `ui-resource` part (an MCP app a tool returned) draws as a `McpAppFrame` under its call: a sandboxed frame with no network and no reach into the page, titled from `tools` or the tool name. Inline HTML shows as it is; a widget given only by address shows when `resolveAppUrl` returns a trusted `https` address for it. Every message the widget sends reaches the app through `app-message` with a `reply` that answers the widget; the block never acts on one, so the app decides which tool a widget may call and sends sensitive ones through approval.

### P. Structured answers — `CodeBlock`, `Alert`

A `structured-output` part (an answer against a schema) draws as a JSON `CodeBlock`: the progressive `partial` (else `raw`) while it streams, `data` once complete. Its `reasoning` joins the response's `Reasoning`. On `error` a danger `Alert` says The structured answer failed with its `errorMessage`. Give the `structured` slot to draw it as your own component instead (see Your own view of a tool).

### P2. Your own view of a tool — `tool` and `structured` slots

An app shows its own Azion UI component for a tool's result or a structured answer, the way TanStack AI's `toolsComponents` does, without losing the record of the call. The `tool` slot draws once per tool call, under its `ToolCall` row, with `{ call, result, status, tool }` (`status` is the row's status, `tool` the app's `tools[call.name]` entry); it draws only while the row shows, never while the reader answers the tool or an approval is pending or denied, and only for the calls you return something for, so every other tool keeps only its row. The row keeps its own input and output. The `structured` slot gets `{ part, data }` and replaces the JSON `CodeBlock` when it returns something; `data` is the partial object while the answer streams (each field may still be missing) and `data` of the part once complete. A failed structured answer keeps the block's `Alert`.

```vue
<AiChat :messages="messages" :tools="tools">
  <template #tool="{ call, result, status }">
    <AiChatMetricsView
      v-if="call.name === 'get_metrics'"
      :call="call"
      :result="result"
      :status="status"
      aria-label="shop.example.com, last hour"
    />
  </template>
  <template #structured="{ part, data }">
    <AiChatStructuredFields
      :data="data"
      :fields="sampleDiagnosisFields"
      :streaming="part.status === 'streaming'"
      aria-label="Workload diagnosis"
    />
  </template>
</AiChat>
```

The block ships both views as parts. `AiChatMetricsView` reads the tool's output with `toolOutputOf(call, result)` (`call.output`, else the JSON of `result.content`) and draws four `StatTile`s (requests, cache hit ratio, error rate and latency p95, with their trends) that load while the call runs and disappear when it fails, is denied or is canceled; the slot picks it by `call.name`. `AiChatStructuredFields` draws a structured answer as a `KeyValueList` from a list of fields (`{ key, label, type }`, `type: 'status'` for a `StatusIndicator`); with `streaming` each field that has not arrived holds a `Skeleton` and the list is busy, so the answer fills in as the model writes it.

### P3. A view the model draws — `GenerativeView` in the slots

With generative UI the model writes the view itself: a tree of catalog components (`@aziontech/ui/catalog/generative.json`) that `GenerativeView` (`@aziontech/ui/generative-view`) draws, loading each component only when the tree names it. By convention the app gives the model a `render_ui` tool whose input is `{ tree }` and draws it in `#tool`; a structured answer whose data is `{ tree }` draws the same way in `#structured`. Pass `streaming` while the call or the answer is still arriving, so a half-written node holds a `Skeleton` and keeps its place; an unknown component or a prop outside its schema shows a warning `Alert` in its place, and the rest of the view still draws. A node with an `action` (a `Button`) emits `action (event, action, node)`: the view runs nothing, and the app looks the name up in its own allow-list, checks `args` like any input and sends a sensitive one through `ToolApproval`.

```vue
<AiChat :messages="messages" :tools="tools">
  <template #tool="{ call, status }">
    <GenerativeView
      v-if="call.name === 'render_ui'"
      :tree="generativeTreeOf(call.input, call.arguments)"
      :streaming="status === 'streaming'"
      aria-label="Cache of acme-store"
      @action="onAction"
    />
  </template>
</AiChat>
```

`call.input` is set once the arguments are complete. `generativeTreeOf(call.input, call.arguments)` (`@aziontech/ui/utils/generative`) returns its tree, and while the arguments still stream it reads the tree from a partial parse of `call.arguments`, so the view grows while the model writes it; pass `streaming` with it. `onAction` looks the action up in the app's own allow-list: `sampleGenerativeActions` in `sample.ts` (a `purge_cache` on acme-store sends Purge the cache of acme-store) is sample data that shows the shape, not a list to ship.

`sampleUnsafeTree` in `sample.ts` is a tree the view refuses (an unknown component, markup in a title, an `onClick` prop and an action nothing allows), to test that path.

### Q. Restoring — `Skeleton`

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
| `tools` | `Record<string, AiChatTool>` | How each tool reads, by name: `title` for the call, `question`, `description`, `approveLabel`, `variant` `confirmationPhrase` and `editable` for its approval card; `answerable` and `options` for a tool the reader answers. |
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
| `voice` | `boolean` | An empty composer shows Start voice conversation in place of Send; it emits `voice-start`. Default `true`. |
| `accept` | `string` | The files the reader may attach; default `image/*,application/pdf`. |
| `maxFiles` | `number` | Most files on one message; default 4. |
| `maxFileSize` | `number` | Largest file in bytes; default 10 MB. |
| `resolveAppUrl` | `(resource) => string \| Promise<string>` | Gives a widget that has no inline HTML a trusted `https` address; left out, only inline widgets show. |
| `models` | `PromptInputMenuOption[]` | The models the composer's model picker offers; left out, the sample models. The choice is `v-model:modelKey`. |
| `toolOptions` | `PromptInputMenuOption[]` | The tools the composer's "+" menu turns on; left out, the sample tools. The turned-on ones are `v-model:toolKeys`. |
| `history` | `boolean` | Shows the history panel and its header toggles (the phone menu and Show conversation history). `false` leaves them out, for an app that keeps the history elsewhere (a shell side menu). Default `true`. |
| `threads` | `AiChatThread[]` | The reader's conversations in the history panel (`id`, `title`, `projectId`, `updatedAt`, `age`, `products`, `draft`…); left out, the sample threads. |
| `projects` | `AiChatProject[]` | The projects of the history's project filter; left out, the sample projects. |
| `now` | `string \| number \| Date` | The clock the history groups by date against; left out, the reader's clock (or the sample clock with the sample threads). |
| `modes` | `PromptInputMenuOption[]` | The effort levels of the model picker; left out, the sample levels. The choice is `v-model:modeKey`. |
| `contexts` | `PromptInputMenuOption[]` | The projects of the composer's context picker; left out, the sample projects; `[]` leaves the picker out. The choice is `v-model:contextKey`. |
| `toggles` | `PromptInputMenuOption[]` | The switches in the model picker's Effort sub-menu; left out, Ultracode and Fast mode; `[]` leaves them out. The ones turned on are `v-model:toggleKeys`. |
| `accessModes` | `PromptInputMenuOption[]` | The modes of the access picker in the composer footer; left out, the sample modes; `[]` leaves the picker out. The choice is `v-model:accessKey`. |

The open conversation of the history is `v-model:activeKey` (`string | null`): picking a row sets it, New chat clears it; load that conversation's messages when it changes. Opening another conversation forgets the prompt and answer versions of the last one; naming the chat just created (`null` to its id) keeps them. The model of the composer is `v-model:modelKey` and the tools turned on in the "+" menu are `v-model:toolKeys`: pass both with each message, `sendMessage(content, { body: { model: modelKey, tools: toolKeys } })`, and read them from `forwardedProps` on the server. The rest of the composer's settings are models too, so the app owns them: `v-model:modeKey` (effort), `v-model:contextKey` (the project the question is about), `v-model:toggleKeys` (the Ultracode and Fast mode switches turned on), `v-model:accessKey`, `v-model:favoriteKeys` (the starred models) and `v-model:voiceActive` (true from Start voice conversation until the app ends its audio session).

Two slots let a state add to the shell without a second copy of it: `turn-end` (`{ turn }`) puts content after an assistant response, such as the `ArtifactPreview` of a file it wrote, and `canvas` puts a `Resizable.Handle` and `Resizable.Pane` beside the conversation (variant Artifact).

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
| `share-chat` | `(event, key)` | Share in the header: make a link to the conversation `key` (`activeKey`). |
| `rename-chat` | `(event, key)` | Rename in the More menu: rename the conversation `key`. |
| `archive-chat` | `(event, key)` | Archive in the More menu: archive the conversation `key`. |
| `remove-chat` | `(event, key)` | Delete in the More menu, after the reader confirms in the block's danger `ConfirmDialog`: delete the conversation `key`. |
| `approve` | `(event, call, input?)` | The approve button on an approval card; `input` is the edited arguments of an `editable` tool. The block already resolved the matching interrupt. |
| `remove-queued` | `(event, item)` | Remove on a queued message: call `cancelQueued(item.id)`. |
| `app-message` | `(message, part, reply)` | A widget sent a message: check it against the tools the widget may call, then answer with `reply(message)`. |
| `load-more` | `(event)` | Load earlier messages, or the top of the log reached: call `loadOlderMessages()`. |
| `deny` | `(event, call)` | Deny on an approval card; the block already resolved the matching interrupt. |
| `answer-tool` | `(event, answer)` | The reader answered an `answerable` tool: call `addToolResult(answer)` (`{ toolCallId, tool, output }`). |
| `answer-interrupt` | `(event, interrupt, value)` | The reader answered an unbound interrupt: send `value` to whatever owns it. |
| `retry-interrupts` | `(event)` | Try again on the alert of `interruptErrors`: call `retryInterrupts()`. |
| `snooze-chat` | `(event, key)` | Snooze on a history row: snooze the conversation `key`. |
| `settle-chat` | `(event, key)` | Settle on a history row: mark the conversation `key` settled. |
| `discard-chat` | `(event, key)` | Discard draft on a history row, once its Undo toast closes without Undo: delete the draft `key`. |
| `create-project` | `(event, project)` | Add project in the history: create `project` (`AiChatProject`). |
| `pin-project` | `(event, key)` | The reader pinned or unpinned the project `key` in the project filter. |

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

  function edit(message, text) {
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
- **Elsewhere and failed answers:** `Responding in another tab`; `Your answer was not sent` with the reason and Try again; `The structured answer failed`.

## Variants

- `Empty` — primary (the files of the block page)
- `Streaming` — A response arriving: the reader asked why storefront returns 502 errors and the answer streams in with its caret, a table on the way, the region busy and Stop in the composer; when it ends the sources, actions and follow-up questions appear.
- `Error` — A response that failed mid-stream: the partial text stays, the error line says the connection was interrupted and Try again regenerates the response in place.
- `LongThread` — Six earlier turns about one workload that overflow the log: it opens on the newest response and its Sources list, stops following when the reader scrolls up, and the round Scroll to the latest message button above the composer brings them back; follow-up questions close the thread.
- `Artifact` — An answer that produced a file: the message carries an `ArtifactPreview` of top-orders.sql and the `ArtifactCanvas` sits beside the conversation in a `Resizable` pane of the same chat shell (the `turn-end` and `canvas` slots of the chat) (a `Drawer` under the lg breakpoint) with its versions, Copy, Download and Close; a follow-up question is sent like in every other state. While a new version is written the canvas takes `streaming`, which locks its pager.
- `Media` — A prompt with an attached image, then an answer with a chart tool result, two charts in an `ImageGallery`, a structured answer, a CSV in a `FilePreview` and an audio summary; the composer attaches files.
- `Agent` — `AgentActivity` steps, a finished `SubagentCard` and a pending `AgentQuestion` that keeps its answer.
- `ToolViews` — The app's own components inside an answer through the `tool` and `structured` slots: a `get_metrics` call keeps its `ToolCall` row and shows its result under it with the `AiChatMetricsView` part (four `StatTile`s with trends: requests, cache hit ratio, error rate and latency p95), a `purge_cache` call keeps only its row, and a structured diagnosis draws with the `AiChatStructuredFields` part as a `KeyValueList` with a `StatusIndicator` in place of its JSON.
- `Generative` — The model draws its own answer with `GenerativeView`: a `render_ui` tool call's tree (stat tiles, a requests chart, a key-value list and a Purge the cache button) under its row and a structured answer whose data is a tree (a timeline of WAF events); the trees are read with `generativeTreeOf`, so a tree still streaming draws, and the button's action goes through the allow-list in `sampleGenerativeActions`, which sends Purge the cache of acme-store.

Each variant is the same screen in another state: `get_block("ai/ai-chat", { variant })`, or the file under `blocks/ai/ai-chat/variants/`.
