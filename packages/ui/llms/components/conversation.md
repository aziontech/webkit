---
title: Conversation
description: "The scrolling message log of a generative AI chat."
import: "@aziontech/ui/conversation"
structure: monolithic
stability: preview
url: https://design.azion.run/components/conversation
md_url: https://design.azion.run/components/conversation.md
json_url: https://design.azion.run/components/conversation.json
---

# Conversation

> The scrolling message log of a generative AI chat. It holds the thread (`ChatMessage` items, then whatever follows the last response: suggestions, an approval card). When the reader sends a prompt, the log glides that prompt to the top of the view and the answer grows below it, as ChatGPT does: the log does not follow the end while the answer streams, and a "Jump to latest" button appears once the answer runs past the bottom.

- Import: `import Conversation from '@aziontech/ui/conversation'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Stability: preview. The API may still change in a minor release, named in the changelog, until it is marked GA.
- API as JSON: [conversation.json](conversation.json)

It follows the end only when the reader is there by their own scrolling or through that button, and stops the moment they scroll up to read or copy an older message. It is a `role="log"` whose own live behavior is off, so streamed tokens are never read one by one; instead each `ChatMessage` that finishes (or fails) hands its text to the conversation, which announces it once through the page's one polite live region (`useAnnouncer`). With `moreMessages`, a Load earlier messages button opens the thread and the log also emits `load-more` as the reader scrolls near the top; prepended messages never move what the reader sees. It also sets where messages sit for the whole thread (`layout`): `split` for a full chat page, `start` for a dense side panel or drawer (Cloudscape's rule for embedded surfaces). The thread is a centred reading column 752 px wide (`--container-2xl`, closest to ChatGPT's 48 rem) inside a 16 px gutter, with one even gap between messages: 24 px from `sm`, 16 px on a phone. The `composer` slot floats the composer over the bottom of the column: the thread scrolls under it behind a fade and is padded by its height, so at the end of the scroll the last message sits one message gap (`--spacing-lg`) above the composer, with no blank space under it; the Scroll to latest button floats just above it.

On this page: [Usage](#usage) · [When to use](#when-to-use) · [When not to use](#when-not-to-use) · [Do](#do) · [Common mistakes](#common-mistakes) · [Related](#related) · [API](#api) · [States](#states) · [Accessibility](#accessibility) · [Right-to-left](#right-to-left) · [Responsive](#responsive) · [Internationalization](#internationalization) · [Examples](#examples)

## Usage

```vue
<script setup>
  import Conversation from '@aziontech/ui/conversation'
  import ChatMessage from '@aziontech/ui/chat-message'
  import StreamingResponse from '@aziontech/ui/streaming-response'
</script>

<template>
  <Conversation class="h-96">
    <ChatMessage from="user">How do I purge the cache of one URL?</ChatMessage>
    <ChatMessage from="assistant">
      <StreamingResponse content="Open **Real-Time Purge**, choose *URL* and paste the address." />
    </ChatMessage>
  </Conversation>
</template>
```

Loading older messages (`moreMessages`, `loadingMore`, `load-more`):

```vue
<Conversation :more-messages="hasOlder" :loading-more="loadingOlder" @load-more="loadOlder">
  <ChatMessage v-for="message in messages" :key="message.id" :from="message.from">
    {{ message.text }}
  </ChatMessage>
</Conversation>
```

## When to use

- Any surface where a person and the generative AI assistant exchange messages: the assistant page, the assistant drawer, an in-flow helper.
- A transcript that grows while the reader watches it (streaming responses, tool calls appearing).

## When not to use

- A one-shot generated block on a page (a summary card, an explanation beside a chart): render `StreamingResponse` in place.
- A log of system events with timestamps and filtering: use `log-viewer`.
- A list of past conversations: a `table` or `item` list; this is one thread.
- A lost or resuming connection (`Reconnecting…`): the app's state, not the log's: an `Alert` or `StatusIndicator` above the prompt input.

## Do

- Put the prompt input in the `composer` slot; only the log scrolls, and the thread scrolls under the composer.
- Never auto-scroll while the reader is reading an older message: the component already stops following when they scroll up.
- Do not call `scrollToBottom()` after a send: the log moves the new prompt to the top itself.
- Under a floating header, set `--conversation-scroll-top` on an ancestor to the header's height plus the gap (`[--conversation-scroll-top:--spacing(16)]` under a 56 px header), so a sent prompt stops below it.
- Use `layout="start"` in drawers and side panels, `split` on a full page.
- Keep one conversation per surface; a second thread is a second page or a history list.
- Prepend older messages in the same update that sets `loadingMore` back to `false`.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `alignment` is now `layout`.

## Related

- [chat-message](chat-message.md): the item the log holds; announces itself through this component.
- [prompt-input](prompt-input.md): the composer, floated over the bottom of the log through the `composer` slot (outside the log; only the log scrolls).
- [suggestion-group](suggestion-group.md): follow-up questions after the last response, or support prompts in the empty state.
- [empty-state](empty-state.md): what the panel shows before the first message; render it in the default slot (the thread column is at least the log's height, so `my-auto` centres it) so the composer in `composer` never remounts when the first message is sent.
- [log-viewer](log-viewer.md): machine logs, not conversations.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `ariaLabel` | `string` | `''` | Accessible name of the message log. Empty uses the locale catalog (`Conversation`). |
| `layout` | `'split' \| 'start'` | `'split'` | `split` puts the user's messages at the inline end (a full chat page); `start` keeps every message at the inline start (a side panel or drawer). |
| `moreMessages` | `boolean` | `false` | Older messages exist above the first one. A Load earlier messages button opens the thread and the log emits `load-more` as the reader scrolls near the top. |
| `loadingMore` | `boolean` | `false` | The older messages are loading; the button at the top of the thread shows its spinner and holds further `load-more` requests. |

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `load-more` | `(event: Event)` | The button's click, or the top row came within 200 px of the viewport (`new Event('load-more')`). Not repeated while `loadingMore`, nor until older messages were prepended (the first message changed); after a failed load only the button asks again. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The thread: `ChatMessage` items in order, oldest first, plus anything that follows the last response (suggestions, an approval card), or the empty state before the first message. |
| `composer` | — | The composer floating over the bottom of the thread, in the reading column: `PromptInput`, with any status, alert or queue above it. Rendered outside the log, after it in the reading order. |

## States

- `data-pinned` on the root while the log follows the newest message; absent once the reader scrolled up, and during a turn. Only the reader's own scrolling unpins it (wheel, touch, pointer on the scrollbar, keys): a scroll the browser causes (a host moving the log in the DOM, a drawer opening) is corrected back to the end while pinned.
- `data-layout` mirrors `layout`; each message carries it as `data-alignment`.
- `data-loading-more` on the root and `aria-busy` on the log while `loadingMore`; the button is in its `loading` state.
- With `moreMessages` or `loadingMore` the first row (`__older`, observed by an `IntersectionObserver`) holds the button (`__load-more`).
- Scroll anchoring: while not pinned, the first message in view (or the button, while it has focus) is the anchor; growth above it is offset in the scroll position. When that message starts above the top edge, the anchor is its first paragraph, row or block in view, so a new width (a drawer that goes full screen, a resized panel) keeps the reader on the same text. Native `overflow-anchor` is off.
- Load failure: `loadingMore` returns to `false` with nothing prepended; the idle button is the retry path, nothing is announced, the error is the app's (an `Alert`).
- Not applicable: `disabled`, `readonly`, `invalid`, `empty` and `error` (the empty state is the app's `EmptyState` in the default slot; a failed load is the app's `Alert`); `loading` is `loadingMore`.
- No `data-state`: nothing opens or closes.
- Stacking: the root is its own stacking context (`isolate`, `z-index` auto), so its layers never compete with the page around it. Inside it, the composer area and the Scroll to latest pill are the only raised layers, both `z-1`; the pill follows the composer in the DOM so it paints over the fade. The scrolling log is a stacking context too (`isolate`), so a raised layer inside a message (a code header, a sticky table head) never paints over the composer. A sticky page header, a drawer or any layer placed after or above the conversation with `z-index` 1 or more stays on top of the composer and the pill.

## Accessibility

- Keyboard map: `Tab` reaches the log, arrows / Page Up / Page Down scroll it; `Tab` continues into the messages' controls (the Load earlier messages button first); the Scroll to latest button is a normal button.
- Focus: the button stays focusable while loading (`aria-disabled`); if it leaves while focused, the log takes focus. The same holds for Jump to latest, which leaves when pressed or when the log reaches its end.
- ARIA: `role="log"` with `aria-live="off"` (streaming chunks are not read) and `aria-label`; the page's one polite live region (`useAnnouncer`) receives `"<author>: <text>"` when an assistant or system message completes or fails. User messages are not announced (the reader just typed them). It also says `Loading earlier messages`, then `Earlier messages loaded` once older messages were prepended.
- Extension points: the root carries `data-slot="conversation"` and the `data-testid` fallback `conversation` (a consumer `data-testid` wins); a consumer `class` and every attribute reach the root through `$attrs`, and a host styles the log from outside with `--conversation-scroll-top` and `--conversation-composer-fade`. `ConversationProps` and `ConversationLayout` are exported, and the root exposes `scrollToBottom`. The context (`injection-key.ts`) is internal: only `ChatMessage` reads it.
- Reduced motion: smooth scrolling (Scroll to latest, the glide of a sent prompt) is replaced by a jump.
- Focus: a send never moves focus; the glide only scrolls the log, so focus stays in the composer.
- Reading order: the composer area follows the log in the DOM, so `Tab` leaves the log's last control and reaches the composer.

## Right-to-left

- Icons: the arrow-down and arrow-up glyphs are vertical and not mirrored.
- User data: messages carry their own `dir` where needed (`StreamingResponse` code is `dir="ltr"`).

## Responsive

- Height: the log fills the height its host gives it. In a host with no height it stops at the screen height (`max-h-dvh`) and scrolls inside itself, so a long chat never stretches the page.
- Container queries: none; the thread and the composer centre at `--container-2xl` and fill narrower hosts with the `--spacing-md` gutter.
- Narrow (≤ 640 px or a drawer): full width; the owner should pass `layout="start"`.
- Touch: the scroll button and the Load earlier messages button meet 44 px on coarse pointers (both through their own `pointer-coarse` hit area).
- Safe area: the composer row keeps at least the bottom safe-area inset (`env(safe-area-inset-bottom)`) under it, so on a phone with a home indicator the composer stays above it while the thread scrolls behind.
- Reflow: no horizontal scroll at 320 px; wide code and tables scroll inside their own blocks; the Load earlier messages label fits at 320 px and 200 % zoom without horizontal scroll.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `conversation.label` | `Conversation` | `ariaLabel` |
| `conversation.scrollToLatest` | `Jump to latest` | — |
| `conversation.announcement` | `{author}: {text}` | — |
| `conversation.loadMore` | `Load earlier messages` | — |
| `conversation.loadingMore` | `Loading earlier messages` | — |
| `conversation.moreLoaded` | `Earlier messages loaded` | — |

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it for a chat page with the composer under the thread. A short thread in a fixed-height log with the composer floating over its bottom (`composer` slot): the reader's questions at the inline end, the assistant's responses at the start, follow-up questions after the last one, and the thread scrolling under the composer.

File: `examples/conversation/default.vue`

### Layout

#### Start alignment

Use `layout="start"` in a drawer or side panel. The same thread in a narrow panel with every message at the inline start.

File: `examples/conversation/start-alignment.vue`

### Behavior

#### Earlier messages

Use `more-messages` and `@load-more` when the thread is longer than what you load first. The log opens on the three latest turns: Load earlier messages (or scrolling near the top) loads three older turns at a time while the message in view stays in place, until the start of the thread.

File: `examples/conversation/earlier-messages.vue`

### Compositions

#### Long thread

Use it as the model for a working chat that overflows the log: answers that reason, call a tool, run steps and cite sources, a composer that sends and streams a reply you can stop, and follow-up suggestions. It opens at the newest message, stops following when the reader scrolls up, and the Jump to latest pill brings them back.

File: `examples/conversation/long-thread.vue`
