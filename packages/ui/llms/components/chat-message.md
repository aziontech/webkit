---
title: "Chat Message"
description: "One message in a generative AI conversation (Cloudscape's chat bubble, AI Elements' Message): the content and (once the response is complete) the action row a reader uses on it (copy, a Feedback menu with good / bad r…"
import: "@aziontech/ui/chat-message"
structure: composition
stability: preview
url: https://design.azion.run/components/chat-message
md_url: https://design.azion.run/components/chat-message.md
json_url: https://design.azion.run/components/chat-message.json
---

# Chat Message

> One message in a generative AI conversation (Cloudscape's chat bubble, AI Elements' Message): the content and (once the response is complete) the action row a reader uses on it (copy, a Feedback menu with good / bad response, read aloud, share, try again, branch in new chat; the sources sit above it, under the answer), and on the reader's own prompt Copy and Edit.

- Import (dot notation): `import ChatMessage from '@aziontech/ui/chat-message'`
- Root only (tree-shakeable): `import ChatMessageRoot from '@aziontech/ui/chat-message-root'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- API as JSON: [chat-message.json](chat-message.json)

It owns the message lifecycle: `pending` (waiting for the first token: the loading text), `streaming` (content arriving, busy, no actions), `success` (actions shown; announced once to screen readers through the `Conversation`) and `error` (an error line with Try again). Assistant messages are plain text across the reading column at the prose reading size (`.text-body-prose-md`, 16 px on 26 px lines): no avatar, name, time or bubble. User messages are a filled bubble with a muted border at the inline end, at most 70 % wide; system messages a muted centered line. A user message opens for editing (`v-model:editing`) in the same `PromptInput` the chat uses, text only, and Submit emits `edit` with the new text for the app's `setMessages` and `sendMessage`. Author and time live in the accessible name (the time also shows on hover over the user's bubble). Alignment comes from the enclosing `Conversation`.

## Usage

```vue
<script setup>
  import { ref } from 'vue'
  import ChatMessage from '@aziontech/ui/chat-message'
  import Sources from '@aziontech/ui/sources'
  import StreamingResponse from '@aziontech/ui/streaming-response'

  const feedback = ref(null)
  const sources = [{ title: 'Real-Time Purge', href: 'https://www.azion.com/en/documentation/' }]
  const answer = 'Open **Real-Time Purge** and choose *URL* [1].'
</script>

<template>
  <ChatMessage
    from="assistant"
    timestamp="10:42"
    status="success"
  >
    <StreamingResponse
      :content="answer"
      :sources="sources"
    />
    <Sources :items="sources" />
    <template #actions>
      <ChatMessage.Actions
        v-model:feedback="feedback"
        copyable
        show-feedback
        show-read-aloud
        shareable
        retryable
        branchable
      />
    </template>
  </ChatMessage>
</template>
```

## When to use

- Every turn of a chat with the generative AI assistant: the person's prompt, the assistant's response, a system note ("Conversation restarted").
- A response that must show its lifecycle (loading, streaming, failure) and its actions.

## When not to use

- A generated block outside a conversation (a summary on a page): `StreamingResponse` alone.
- A notification or toast about the product: `alert` / `toast`.
- A comment thread between people: not this component; it carries AI semantics (feedback thumbs, regenerate).

## Do

- Pass `status` from your request: `pending` until the first token, `streaming` while tokens arrive, then `success` or `error`.
- Turn on the built-in actions with props instead of composing buttons: `copyable`, `show-feedback`, `show-read-aloud`, `shareable`, `retryable`, `branchable` on a response; `copyable`, `editable` on a prompt. The row keeps one order and moves Good response, Bad response and Try again into More when it is narrow.
- Put a `ResponseBranches` pager in `#leading` once a response or prompt has versions.
- Put `Sources` in the message content, under the answer and above the action row, never in the row: opened, its list would stretch the row and squeeze beside the actions.
- Raise a toast after a rating, and open `FeedbackReasonDialog` after Bad response; the row itself shows no confirmation text.
- Use `grouped` for a second message by the same author so stacked messages read as one turn.
- Never put the feedback thumbs on non-AI content.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- Slot `#avatar` was removed: ChatMessage draws no avatar in 6.0: the author and time are in the message's accessible name, so drop the avatar template.
- `state` is now `status`; values: `complete` → `success`.

## Related

- [conversation](conversation.md): the log that holds messages, sets alignment and announces finished ones.
- [streaming-response](streaming-response.md): the safe Markdown renderer for assistant content.
- [reasoning](reasoning.md), `sources`, `tool-call`, `artifact-preview`: parts that stack inside an assistant message.
- [copy-button](copy-button.md), `icon-button`: the actions composed into `ChatMessage.Actions`.
- [response-loading](response-loading.md): what `pending` renders.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `from` | `'user' \| 'assistant' \| 'system'` | `'assistant'` | Who wrote the message: the person (`user`), the generative AI assistant, or the product (`system`). |
| `author` | `string` | `''` | Author name read in the message's accessible name; it is not shown. Empty uses the locale catalog (`You`, `AI assistant`, `System`). |
| `timestamp` | `string` | `''` | Time the message was sent, already formatted for display (`10:42`). Added to the accessible name; a user message shows it at the start of its action row. |
| `status` | `'pending' \| 'streaming' \| 'success' \| 'error'` | `'success'` | Lifecycle: `pending` shows the loading text, `streaming` marks the content busy, `success` shows the actions, `error` shows the error line with Try again. |
| `grouped` | `boolean` | `false` | Follows a message by the same author: tightens the gap above it so stacked messages read as one turn. |
| `errorMessage` | `string` | `''` | Error text shown while `status` is `error`. Empty uses the locale catalog. |
| `loadingLabel` | `string` | `''` | Loading text shown while `status` is `pending`. Empty uses `ResponseLoading`'s own (`Generating a response`). |

Two-way values (`v-model:editing`) are in [v-model](#v-model).

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `retry` | `(event: MouseEvent)` |  |
| `edit` | `(event: MouseEvent \| KeyboardEvent, text: string)` |  |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The content: text, `StreamingResponse`, `Reasoning`, `Sources`, artifacts. Not rendered while `pending`. |
| `actions` | — | The action row, usually `ChatMessage.Actions`; shown only when `status` is `success`. |

### Parts

Props, events and slots of each part: [chat-message/api.md](chat-message/api.md).

- `ChatMessage.Actions`: `@aziontech/ui/chat-message-actions`
- `ChatMessage.Feedback`: `@aziontech/ui/chat-message-feedback`

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model:editing` | `boolean` | `false` | `update:editing` | A user message is open for editing. Edit in `ChatMessage.Actions` sets it; Cancel, `Escape` and Submit clear it. Ignored on other messages. |

## States

- `data-from` (`user` | `assistant` | `system`), `data-status` (mirrors `status`), `data-alignment` (from the conversation), `data-grouped`.
- A visually hidden line (`__author`, dropped when `grouped`) reads the accessible name; a user message with a `timestamp` shows it (`__time`, `aria-hidden`: the accessible name already holds it) at the start of its action row, which shows on hover or focus; the row renders for the time alone when there are no actions.
- `aria-busy="true"` while `pending` or `streaming`.
- `pending`: `ResponseLoading` (inline, no delay, the owner decides when a message exists) in place of the content.
- `error`: the content (whatever streamed) stays; an error line with a danger glyph and a Try again `Button` follows.
- `success`: the `actions` slot renders (`__actions`, `data-from`).
- Not applicable: `disabled`, `readonly`, `invalid`, `empty` and `loading` as states of the root (a waiting message is `status="pending"`; the row's `disabled` is `ChatMessage.Actions`', which locks Edit, Try again and Branch in new chat). Nothing opens or closes, so there is no `data-state`.
- Editing (`v-model:editing` on a user message): the column takes the full width (`data-editing`) and the bubble becomes `__editor`, holding the chat's own `PromptInput` (`__field`, `Edit your message`, 1 to 12 rows, loaded as a lazy chunk) in its text-only form: no attach, model, access or tools controls, only the text, a ghost medium Cancel (`__cancel`) in its `end` slot and its Submit control, disabled while the text is empty. `Enter` or Submit sends, `Shift` + `Enter` adds a line, `Escape` or Cancel closes it. The field opens with the prompt's text, line breaks kept, and takes focus, also when the message mounts with `editing` already on (the body renders first, then the field) or leaves `pending` with it on; `Escape` closes an open tooltip before the editor; the actions are hidden meanwhile; closing returns focus to the control that opened it.

## Accessibility

- Keyboard map: `Tab` through links in the content, then the actions in order; Enter / Space activate; Feedback and More open their menus with Enter, Space or the arrow keys (arrows move, Enter chooses, `Esc` closes and returns focus to the button). In the editor, `Escape` cancels, `Enter` sends and `Shift` + `Enter` adds a line.
- The user message's actions are transparent, never hidden from the tab order: focusing one shows the row.
- ARIA: `<article aria-label="<author> at <time>">` so each message has a unique name (Cloudscape), repeated in a visually hidden line at its start for browse mode; `aria-busy` while loading or streaming; actions are a `role="group"` named `Message actions`; Feedback is a menu button (`aria-haspopup="menu"`, `aria-expanded`) whose chosen item is `aria-checked`, the feedback status is spoken through the page announcer, in a narrow row too, where the choice is made in More; the editor field is named `Edit your message`.
- Announcement: when an assistant or system message turns `success` or `error` (or mounts finished after the conversation is ready), its text is read once through the `Conversation` live region.
- Never rely on alignment alone: every message names its author in its accessible name and hidden line (or is `grouped` after one that does).
- Extension points: the root `article` carries `data-slot="chat-message"` and the `data-testid` fallback `chat-message` (a consumer `data-testid` wins), and `Actions` and `Feedback` carry `data-slot="chat-message-actions"` and `"chat-message-feedback"`; a consumer `class` and every attribute reach the root through `$attrs`. `ChatMessageProps`, `ChatMessageActionsProps`, `ChatMessageFeedbackProps`, `ChatMessageFrom`, `ChatMessageStatus`, `ChatMessageFeedbackValue`, `ChatMessageContext` and `useChatMessageContext` are exported from `./chat-message`.

## Right-to-left

- Layout: logical utilities; in `split` the user bubble sits at the inline end (left in RTL); the action row's pull is `-ms` on a response; a prompt's row ends flush with the bubble.
- Icons: thumbs, refresh, speaker, stop, share, pencil, ellipsis and branch are not mirrored.
- User data: content renders `dir` per block (code is `dir="ltr"`).

## Responsive

- Container queries: none; user bubbles cap at 70 % of the thread width, assistant content fills it.
- Narrow: the action row stays one line; below 480 px of its own width it moves Good response, Bad response and Try again into More (measured with a resize observer, so a response in a narrow drawer gets the phone row too).
- Touch: every action is a 32 px `IconButton` with a 44 px target on a coarse pointer; a prompt's Copy and Edit are always visible on a coarse pointer. The action row spaces its buttons `--spacing-sm` apart on a coarse pointer, so no hit area is cut by its neighbour.
- Reflow: long words break (`break-words`); code and tables scroll in their own blocks.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `chatMessage.user` | `You` | `author` |
| `chatMessage.assistant` | `AI assistant` | `author` |
| `chatMessage.system` | `System` | `author` |
| `chatMessage.labelWithTime` | `{author} at {time}` | — |
| `chatMessage.error` | `The response could not be generated.` | `errorMessage` |
| `chatMessage.retry` | `Try again` | — |
| `chatMessage.actions` | `Message actions` | `ariaLabel` (Actions) |
| `chatMessage.goodResponse` | `Good response` | — |
| `chatMessage.badResponse` | `Bad response` | — |
| `chatMessage.feedback` | `Feedback` | — |
| `chatMessage.feedbackSubmitting` | `Submitting feedback` | — |
| `chatMessage.feedbackThanks` | `Thanks for your feedback` | — |
| `chatMessage.readAloud` | `Read aloud` | — |
| `chatMessage.stopReading` | `Stop reading` | — |
| `chatMessage.share` | `Share` | — |
| `chatMessage.more` | `More actions` | — |
| `chatMessage.branch` | `Branch in new chat` | — |
| `chatMessage.edit` | `Edit message` | — |
| `chatMessage.editField` | `Edit your message` | — |
| `chatMessage.cancel` | `Cancel` | — |

- Formatting: the owner formats `timestamp` (`Intl.DateTimeFormat` with the provider locale).

## Examples

9 examples: Default, Pending, Streaming, Error, Actions, With app actions, Thread, Edit, Lifecycle. Each one with its summary and code: [chat-message/examples.md](chat-message/examples.md).
