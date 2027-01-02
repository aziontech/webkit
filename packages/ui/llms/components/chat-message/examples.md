# Chat Message examples

> Every example of [Chat Message](../chat-message.md).

Each example ships in `@aziontech/ui`: open its file for the code.

## Default

Use it for one turn of a chat. The reader's question in a filled bubble at the inline end, and the AI assistant's response as plain text across the column. No avatar or name is drawn; both stay in each message's accessible name, and the time shows on hover over the bubble.

File: `examples/chat-message/default.vue`

## Statuses

### Pending

Use `status="pending"` before the first token arrives: the message shows the loading text (Generating a response) and is busy.

File: `examples/chat-message/pending.vue`

### Streaming

Use `status="streaming"` while the response is written: the message is busy, the text ends in a caret and no actions show.

File: `examples/chat-message/streaming.vue`

### Error

Use `status="error"` for a response that failed after streaming part of its text: the partial text stays, followed by the error line and Try again, which restarts the response.

File: `examples/chat-message/error.vue`

## Content

### Actions

Use it for a complete response the reader can act on. The action row sits on one line: Copy, Feedback (one button whose menu holds Good response and Bad response; the trigger shows the chosen thumb, and choosing it again clears it), Read aloud, Share (it says the link is copied), Try again (each press adds a version paged by `ResponseBranches` at the start of the row) and More with Branch in new chat (it says the new chat is open). Sources sits at the end of the row, in the `trailing` slot, and opens its list in a panel. In a row narrower than 480 px Good response, Bad response and Try again move into More.

File: `examples/chat-message/actions.vue`

### With app actions

Use the default slot of `ChatMessage.Actions` for the app's own controls. Copy and Read aloud (reading `read-aloud-text`), then the app's controls: a standalone `ChatMessage.Feedback` that shows its spinner while the choice is sent and a Save answer toggle. Sources sits at the end of the row, in the `trailing` slot, and opens its list in a panel. The group is named `Response actions`.

File: `examples/chat-message/with-app-actions.vue`

## Layout

### Thread

Use `from="system"` for a product line in the thread and `grouped` for a message that follows one by the same author. The system line is centered; the gap above the grouped message tightens so the two assistant messages read as one turn.

File: `examples/chat-message/thread.vue`

## Behavior

### Edit

Use it when the reader may rewrite a prompt they sent. Copy and Edit sit under the bubble (shown on hover or focus, always on touch screens). Edit reopens the prompt in the same `PromptInput` the chat uses, text only, with Cancel before Submit: Enter or Submit emits `edit` with the new text, Escape or Cancel closes it, and `v-model:editing` follows the state. Each sent edit is kept as a version paged by `ResponseBranches`, and the response under it regenerates (`Generating a new response`).

File: `examples/chat-message/edit.vue`

### Lifecycle

Use it as the model for driving `status` from a stream. The same response moves through pending (Generating a response), streaming (busy, caret, no actions) and success (actions appear). Replay restarts it.

File: `examples/chat-message/lifecycle.vue`
