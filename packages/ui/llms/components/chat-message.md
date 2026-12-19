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

On this page: [Usage](#usage) · [When to use](#when-to-use) · [When not to use](#when-not-to-use) · [Do](#do) · [Common mistakes](#common-mistakes) · [Related](#related) · [API](#api) · [v-model](#v-model) · [States](#states) · [Accessibility](#accessibility) · [Right-to-left](#right-to-left) · [Responsive](#responsive) · [Internationalization](#internationalization) · [Examples](#examples)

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

Compound API through `index.ts` (`ChatMessage.Actions`, `ChatMessage.Feedback`); standalone entries `chat-message-root`, `chat-message-actions`, `chat-message-feedback`. The root provides `{ from, status, contentText }` (`injection-key.ts`; `contentText` reads the `StreamingResponse` text, `lib/content-text.ts`); `useChatMessageContext` throws outside a `ChatMessage`. `./chat-message` exports `useChatMessageContext` and the `ChatMessageContext` type, so an app can write its own context-aware part.

The context also carries `editing` and `edit()`, which Edit calls to open a user message.

Exported types: `ChatMessageFrom`, `ChatMessageStatus`, `ChatMessageFeedbackValue`. Composed DS components: `button`, `response-loading`, `prompt-input` (the editor, a lazy chunk), `icon-button`, `copy-button`, `tooltip`, `dropdown-menu`.

### ChatMessage.Actions

Import: `import ChatMessageActions from '@aziontech/ui/chat-message-actions'`

`role="group"` row of actions on one line (it never wraps); renders nothing unless `status` is `success`. Built-in actions are turned on by props and keep one order: `leading`, Copy, Edit, Feedback, Read aloud, Share, Try again, `default`, More, `trailing`. It measures its own width: below 480 px (`data-compact`) Feedback's two choices and Try again move into More, so a phone shows Copy, Read aloud, Share and More. More is a `DropdownMenu` (an ellipsis `IconButton`, `More actions`) holding the moved actions and Branch in new chat: Good response and Bad response in a first group, `menuitemradio` like Feedback's menu (choosing one closes More), then Try again and Branch in new chat in a second; it renders only when it holds an item. On a user message the row sits at the inline end and is transparent until the message is hovered or holds focus (always visible on a coarse pointer).
- Props: `ariaLabel?: string` (default `''`: empty uses `Message actions`); `copyable?: boolean` (default `false`: shows Copy, a `CopyButton`); `copyText?: string` (default `''`: what Copy copies; empty copies `contentText()`); `editable?: boolean` (default `false`: shows Edit on a user message, which opens the root's editor); `showFeedback?: boolean` (default `false`: shows Feedback, a `ChatMessage.Feedback` bound to `v-model:feedback`); `showReadAloud?: boolean` (default `false`: shows Read aloud); `readAloudText?: string` (default `''`: the text Read aloud speaks; empty reads `contentText()`); `shareable?: boolean` (default `false`: shows Share); `retryable?: boolean` (default `false`: shows Try again); `branchable?: boolean` (default `false`: adds Branch in new chat to More); `disabled?: boolean` (default `false`: locks Edit, Try again and Branch in new chat).
- v-model: `v-model:feedback`: `'up' | 'down' | null` through `defineModel('feedback')` (default `null`; emits `update:feedback`). Choosing the chosen item again clears it, in Feedback and in More.
- Events: `share`: `(event: MouseEvent)`, Share pressed; `retry`: `(event: MouseEvent | KeyboardEvent)`, Try again pressed or chosen in More; `branch`: `(event: MouseEvent | KeyboardEvent)`, Branch in new chat chosen.
- Slots: `leading`: before Copy, a `ResponseBranches` pager; `default`: app actions after the built-in ones; `trailing`: one compact control at the end of the same line (`__trailing`, which may shrink and clips past its end rather than widen the row; it keeps 4 px around the control for its focus ring). Never `Sources`: it opens a list, which belongs under the answer.
- Test ids: `__copy`, `__edit`, `__feedback`, `__read-aloud`, `__share`, `__retry`, `__more`, `__trailing`.
- Read aloud (private part `parts/chat-message-read-aloud.vue`, test id `chat-message-actions__read-aloud`): a 32 px ghost `IconButton` (`size="medium"`, a 44 px target on a coarse pointer) that speaks the text with `speechSynthesis` in the active locale; while speaking it is `Stop reading` (`data-speaking`) with the filled stop glyph `az az-stop-fill`. Pressing it again, another message's Read aloud or unmounting stops it. Rendered after mount, only where the browser has speech synthesis.
- `data-testid` fallback: `chat-message-actions`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `ariaLabel` | `string` | `''` | Accessible name of the action group. Empty uses the locale catalog (`Message actions`). |
| `copyable` | `boolean` | `false` | Shows Copy first in the row; it copies `copyText`, or the text of the message when that is empty. |
| `copyText` | `string` | `''` | Text Copy puts on the clipboard. Empty copies the text of the message's `StreamingResponse` content. |
| `editable` | `boolean` | `false` | Shows Edit after Copy on a user message: it opens the bubble as a field with Cancel and Send. |
| `showFeedback` | `boolean` | `false` | Shows the Feedback button, a menu with Good response and Bad response bound to `v-model:feedback`; in a narrow row the two move into More. |
| `showReadAloud` | `boolean` | `false` | Shows Read aloud after the thumbs: it speaks the response with the browser's speech synthesis, turns into Stop while speaking, and is hidden where the browser has none. |
| `readAloudText` | `string` | `''` | Text Read aloud speaks. Empty reads the text of the message's `StreamingResponse` content. |
| `shareable` | `boolean` | `false` | Shows Share after Read aloud; it emits `share` and the app makes the link. |
| `retryable` | `boolean` | `false` | Shows Try again after Share; it emits `retry`. In a narrow row it moves into More. |
| `branchable` | `boolean` | `false` | Adds Branch in new chat to More; it emits `branch`. |
| `disabled` | `boolean` | `false` | Locks the actions that start a response (Edit, Try again, Branch in new chat), for example while another response runs. |
| `feedback` | `'up' \| 'down' \| null` | `null` | Two-way value (`v-model:feedback`). |

### ChatMessage.Feedback

Import: `import ChatMessageFeedback from '@aziontech/ui/chat-message-feedback'`

one medium ghost `IconButton` named `Feedback` (`__trigger`, a thumbs-up glyph) that opens a `DropdownMenu` (side `bottom`, align `start`) with two items: Good response (`__up`, thumbs up) and Bad response (`__down`, thumbs down). Both items are `menuitemradio` (`type="radio"`) with `aria-checked` `true` or `false`, so a screen reader announces one choice. Choosing one closes the menu, returns focus to the trigger and sets the value; the chosen item shows the radio dot and its filled thumb, and the trigger shows its filled thumb with `data-selected`; choosing it again clears the choice. While `loading` the trigger shows a spinner and the menu stays shut. The page announcer (`useAnnouncer`) says `Submitting feedback` when `loading` turns on, then `Thanks for your feedback` once a choice stands; nothing is written in the row and the component keeps no live region of its own. The menu (`parts/chat-message-feedback-menu.vue`) loads as a lazy chunk; until then an inert copy of the trigger holds its place.
- Props: `loading?: boolean` (default `false`).
- v-model: `'up' | 'down' | null` through `defineModel` (default `null`; emits `update:modelValue`).
- `data-testid` fallback: `chat-message-feedback`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `loading` | `boolean` | `false` | The choice is being sent: the Feedback button shows a spinner and the page announcer says `Submitting feedback`. |
| `modelValue` | `'up' \| 'down' \| null` | `null` | Two-way value (`v-model`). |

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
- Editing (`v-model:editing` on a user message): the column takes the full width (`data-editing`) and the bubble becomes `__editor`, holding the chat's own `PromptInput` (`__field`, `Edit your message`, 1 to 12 rows, loaded as a lazy chunk) in its text-only form: no attach, model, access or tools controls, only the text, a ghost medium Cancel (`__cancel`) in its `end` slot and its Submit control, disabled while the text is empty. `Enter` or Submit sends, `Shift` + `Enter` adds a line, `Escape` or Cancel closes it. The field opens with the prompt's text and takes focus; the actions are hidden meanwhile; closing returns focus to the control that opened it.

## Accessibility

- Keyboard map: `Tab` through links in the content, then the actions in order; Enter / Space activate; Feedback and More open their menus with Enter, Space or the arrow keys (arrows move, Enter chooses, `Esc` closes and returns focus to the button). In the editor, `Escape` cancels, `Enter` sends and `Shift` + `Enter` adds a line.
- The user message's actions are transparent, never hidden from the tab order: focusing one shows the row.
- ARIA: `<article aria-label="<author> at <time>">` so each message has a unique name (Cloudscape), repeated in a visually hidden line at its start for browse mode; `aria-busy` while loading or streaming; actions are a `role="group"` named `Message actions`; Feedback is a menu button (`aria-haspopup="menu"`, `aria-expanded`) whose chosen item is `aria-checked`, the feedback status is spoken through the page announcer; the editor field is named `Edit your message`.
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
- Touch: every action is a 32 px `IconButton` with a 44 px target on a coarse pointer; a prompt's Copy and Edit are always visible on a coarse pointer.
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

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it for one turn of a chat. The reader's question in a filled bubble at the inline end, and the AI assistant's response as plain text across the column. No avatar or name is drawn; both stay in each message's accessible name, and the time shows on hover over the bubble.

File: `examples/chat-message/default.vue`

### Statuses

#### Pending

Use `status="pending"` before the first token arrives: the message shows the loading text (Generating a response) and is busy.

File: `examples/chat-message/pending.vue`

#### Streaming

Use `status="streaming"` while the response is written: the message is busy, the text ends in a caret and no actions show.

File: `examples/chat-message/streaming.vue`

#### Error

Use `status="error"` for a response that failed after streaming part of its text: the partial text stays, followed by the error line and Try again, which restarts the response.

File: `examples/chat-message/error.vue`

### Content

#### Actions

Use it for a complete response the reader can act on. The action row sits on one line: Copy, Feedback (one button whose menu holds Good response and Bad response; the trigger shows the chosen thumb, and choosing it again clears it), Read aloud, Share (it says the link is copied), Try again (each press adds a version paged by `ResponseBranches` at the start of the row) and More with Branch in new chat (it says the new chat is open). The Sources list sits under the answer, above the row. In a row narrower than 480 px Good response, Bad response and Try again move into More.

File: `examples/chat-message/actions.vue`

#### With app actions

Use the default slot of `ChatMessage.Actions` for the app's own controls. Copy and Read aloud (reading `read-aloud-text`), then the app's controls: a standalone `ChatMessage.Feedback` that shows its spinner while the choice is sent and a Save answer toggle. The Sources list sits under the answer, above the row. The group is named `Response actions`.

File: `examples/chat-message/with-app-actions.vue`

### Layout

#### Thread

Use `from="system"` for a product line in the thread and `grouped` for a message that follows one by the same author. The system line is centered; the gap above the grouped message tightens so the two assistant messages read as one turn.

File: `examples/chat-message/thread.vue`

### Behavior

#### Edit

Use it when the reader may rewrite a prompt they sent. Copy and Edit sit under the bubble (shown on hover or focus, always on touch screens). Edit reopens the prompt in the same `PromptInput` the chat uses, text only, with Cancel before Submit: Enter or Submit emits `edit` with the new text, Escape or Cancel closes it, and `v-model:editing` follows the state. Each sent edit is kept as a version paged by `ResponseBranches`, and the response under it regenerates (`Generating a new response`).

File: `examples/chat-message/edit.vue`

#### Lifecycle

Use it as the model for driving `status` from a stream. The same response moves through pending (Generating a response), streaming (busy, caret, no actions) and success (actions appear). Replay restarts it.

File: `examples/chat-message/lifecycle.vue`
