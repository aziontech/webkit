# Conversation

> The scrolling message log of a generative AI chat. It holds the thread (`ChatMessage` items, then whatever follows the last response: suggestions, an approval card). When the reader sends a prompt, the log glides that prompt to the top of the view and the answer grows below it, as ChatGPT does: the log does not follow the end while the answer streams, and a "Jump to latest" button appears once the answer runs past the bottom (OD-1129-15). It follows the end only when the reader is there by their own scrolling or through that button, and stops the moment they scroll up to read or copy an older message. It is a `role="log"` whose own live behavior is off, so streamed tokens are never read one by one; instead each `ChatMessage` that finishes (or fails) hands its text to the conversation, which announces it once through the page's one polite live region (`useAnnouncer`). With `moreMessages`, a Load earlier messages button opens the thread and the log also emits `load-more` as the reader scrolls near the top; prepended messages never move what the reader sees. It also sets where messages sit for the whole thread (`layout`): `split` for a full chat page, `start` for a dense side panel or drawer (Cloudscape's rule for embedded surfaces). The thread is a centred reading column 752 px wide (`--container-2xl`, closest to ChatGPT's 48 rem) inside a 16 px gutter, with one even gap between messages: 24 px from `sm`, 16 px on a phone. The `composer` slot floats the composer over the bottom of the column: the thread scrolls under it behind a fade and is padded by its height; the Scroll to latest button floats just above it.

- Import: `import Conversation from '@aziontech/ui/conversation'`
- Category: ai · Surface: app · Structure: monolithic
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- API as JSON: [conversation.json](conversation.json)

## When to use

- Any surface where a person and the generative AI assistant exchange messages: the assistant page, the assistant drawer, an in-flow helper.
- A transcript that grows while the reader watches it (streaming responses, tool calls appearing).

## Do

- Put the prompt input in the `composer` slot; only the log scrolls, and the thread scrolls under the composer.
- Never auto-scroll while the reader is reading an older message: the component already stops following when they scroll up.
- Do not call `scrollToBottom()` after a send: the log moves the new prompt to the top itself.
- Under a floating header, set `--conversation-scroll-top` on an ancestor to the header's height plus the gap (`[--conversation-scroll-top:--spacing(16)]` under a 56 px header), so a sent prompt stops below it.
- Use `layout="start"` in drawers and side panels, `split` on a full page.
- Keep one conversation per surface; a second thread is a second page or a history list.
- Prepend older messages in the same update that sets `loadingMore` back to `false`.

## Don’t

- A one-shot generated block on a page (a summary card, an explanation beside a chart): render `StreamingResponse` in place.
- A log of system events with timestamps and filtering: use `log-viewer`.
- A list of past conversations: a `table` or `item` list; this is one thread.
- A lost or resuming connection (`Reconnecting…`): the app's state, not the log's: an `Alert` or `StatusIndicator` above the prompt input.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [chat-message](chat-message.md): the item the log holds; announces itself through this component.
- [prompt-input](prompt-input.md): the composer, floated over the bottom of the log through the `composer` slot (outside the log; only the log scrolls).
- [suggestion-group](suggestion-group.md): follow-up questions after the last response, or support prompts in the empty state.
- [empty-state](empty-state.md): what the panel shows before the first message; render it in the default slot (the thread column is at least the log's height, so `my-auto` centres it) so the composer in `composer` never remounts when the first message is sent.
- [log-viewer](log-viewer.md): machine logs, not conversations.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `ariaLabel` | `string` | `''` | false | Accessible name of the message log. Empty uses the locale catalog (`Conversation`). |
| `layout` | `'split' \| 'start'` | `'split'` | false | `split` puts the user's messages at the inline end (a full chat page); `start` keeps every message at the inline start (a side panel or drawer). |
| `moreMessages` | `boolean` | `false` | false | Older messages exist above the first one. A Load earlier messages button opens the thread and the log emits `load-more` as the reader scrolls near the top. |
| `loadingMore` | `boolean` | `false` | false | The older messages are loading; the button at the top of the thread shows its spinner and holds further `load-more` requests. |

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `load-more` | `(event: Event)` | The button's click, or the top row came within 200 px of the viewport (`new Event('load-more')`). Not repeated while `loadingMore`, nor until older messages were prepended (the first message changed); after a failed load only the button asks again. |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The thread: `ChatMessage` items in order, oldest first, plus anything that follows the last response (suggestions, an approval card), or the empty state before the first message. |
| `composer` | — | The composer floating over the bottom of the thread, in the reading column: `PromptInput`, with any status, alert or queue above it. Rendered outside the log, after it in the reading order. |

## Sub-components

_None: a single root. Messages reach it through `provide`/`inject` (`injection-key.ts`): the
conversation provides its layout (context member `alignment`), a `ready` flag (true after mount, so only messages added later are
announced) and `announce(author, text)`._

Exports: `"./conversation": "./src/components/ai/conversation/conversation.vue"`. Exported type:
`ConversationLayout = 'split' | 'start'`. Composed DS components: `icon-button` (scroll to latest),
`button` (load earlier messages: ghost, small, `az-arrow-up`, centered first row; its `loading` state).

Announcing: a message announces on mount only while the context's `ready` is true. `ready` is false
from a request (or `loadingMore`) until the render that ends the load, so prepended messages are
never read as new.

## States

- `data-pinned` on the root while the log follows the newest message; absent once the reader scrolled up, and during a turn. Only the reader's own scrolling unpins it (wheel, touch, pointer on the scrollbar, keys): a scroll the browser causes (a host moving the log in the DOM, a drawer opening) is corrected back to the end while pinned.
- Turn: a `ChatMessage` with `from="user"` that appears as the last prompt after mount, with no finished (`success` or `error`) reply after it, starts a turn: the log unpins and glides the prompt's top to the view's top (the log's `scroll-padding-top`: `var(--conversation-scroll-top)`, or `var(--spacing-md)` when no ancestor sets it, plus any `scroll-margin-top` of the prompt). While the turn lasts the thread's bottom padding grows by a runway (`--conversation-runway`, set on the thread) exactly as tall as the prompt and what follows it leave free, so the prompt can sit at the top while the answer is short; the runway shrinks as the answer grows, so nothing moves. Growth never scrolls the log during a turn. The Scroll to latest button shows while the end is out of view. The turn ends, and the log follows the end again, when the reader scrolls to the end themselves once the runway is used up, or presses Scroll to latest (`scrollToBottom()`). A last prompt that already has a finished reply after it (another thread loaded, history restored) starts no turn, and a load of earlier messages never does.
- `data-layout` mirrors `layout`; each message carries it as `data-alignment`.
- With the `composer` slot, the root sets `--conversation-composer-height` (the measured height of the composer area, its fade included); the thread's bottom padding and the Scroll to latest button's offset read it. `--conversation-scroll-top` (unset: `var(--spacing-md)`) is where a sent prompt stops below the top of the log; a host whose header floats over the log sets it on any ancestor. `--conversation-composer-fade` is the colour the fade blends into; the root does not set it and falls back to `var(--bg-canvas)`, so a host on another surface sets it on any ancestor (a panel or a drawer body: `class="[--conversation-composer-fade:var(--bg-surface)]"`) and the fade matches that surface.
- `data-loading-more` on the root and `aria-busy` on the log while `loadingMore`; the button is in its `loading` state.
- With `moreMessages` or `loadingMore` the first row (`__older`, observed by an `IntersectionObserver`) holds the button (`__load-more`).
- Scroll anchoring: while not pinned, the first message in view (or the button, while it has focus) is the anchor; growth above it is offset in the scroll position. Native `overflow-anchor` is off.
- Load failure: `loadingMore` returns to `false` with nothing prepended; the idle button is the retry path, nothing is announced, the error is the app's (an `Alert`).
- No `disabled`, `readonly`, `invalid`, `empty` or `error` state of its own.
- No `data-state`: nothing opens or closes.

## Accessibility

- Visible focus: the log is focusable (`tabindex="0"`) so keyboard users can scroll it; it shows an inset `focus-visible:ring-2 focus-visible:ring-(--ring-color)`.
- Keyboard map: `Tab` reaches the log, arrows / Page Up / Page Down scroll it; `Tab` continues into the messages' controls (the Load earlier messages button first); the Scroll to latest button is a normal button.
- Focus: the button stays focusable while loading (`aria-disabled`); if it leaves while focused, the log takes focus.
- ARIA: `role="log"` with `aria-live="off"` (streaming chunks are not read) and `aria-label`; the page's one polite live region (`useAnnouncer`) receives `"<author>: <text>"` when an assistant or system message completes or fails. User messages are not announced (the reader just typed them). It also says `Loading earlier messages`, then `Earlier messages loaded` once older messages were prepended.
- Contrast ≥4.5:1 (text) / ≥3:1 (icons) on both buttons, idle and loading (`Button`'s own colors).
- Reduced motion: smooth scrolling (Scroll to latest, the glide of a sent prompt) is replaced by a jump.
- Focus: a send never moves focus; the glide only scrolls the log, so focus stays in the composer.
- Touch target: the scroll button is a small `Button` (28 px, 44 px on coarse pointers through the `Button` touch-target layer).
- Reading order: the composer area follows the log in the DOM, so `Tab` leaves the log's last control and reaches the composer.

## Right-to-left

- Layout: logical utilities only; `split` puts user messages at the inline end, so they move to the left under `dir="rtl"`.
- Icons: the arrow-down and arrow-up glyphs are vertical and not mirrored.
- Keyboard: no horizontal keys.
- User data: messages carry their own `dir` where needed (`StreamingResponse` code is `dir="ltr"`).

## Internationalization

| Key                           | English source             | Override prop |
| ----------------------------- | -------------------------- | ------------- |
| `conversation.label`          | `Conversation`             | `ariaLabel`   |
| `conversation.scrollToLatest` | `Jump to latest`           | —             |
| `conversation.announcement`   | `{author}: {text}`         | —             |
| `conversation.loadMore`       | `Load earlier messages`    | —             |
| `conversation.loadingMore`    | `Loading earlier messages` | —             |
| `conversation.moreLoaded`     | `Earlier messages loaded`  | —             |

- Formatting: none.

## Responsive

- Container queries: none; the thread and the composer centre at `--container-2xl` and fill narrower hosts with the `--spacing-md` gutter.
- Narrow (≤ 640 px or a drawer): full width; the owner should pass `layout="start"`.
- Touch: the scroll button and the Load earlier messages button meet 44 px on coarse pointers (both through their own `pointer-coarse` hit area).
- Safe area: the composer row keeps at least the bottom safe-area inset (`env(safe-area-inset-bottom)`) under it, so on a phone with a home indicator the composer stays above it while the thread scrolls behind.
- Reflow: no horizontal scroll at 320 px; wide code and tables scroll inside their own blocks; the Load earlier messages label fits at 320 px and 200 % zoom without horizontal scroll.

## Examples

### Default

````vue
<script setup>
  import ChatMessageRoot from '@aziontech/ui/chat-message-root'
  import Conversation from '@aziontech/ui/conversation'
  import PromptInput from '@aziontech/ui/prompt-input-root'
  import StreamingResponse from '@aziontech/ui/streaming-response'
  import SuggestionGroup from '@aziontech/ui/suggestion-group'
  import { ref } from 'vue'

  const followUps = [
    { id: 'wildcard', label: 'How do I purge a whole folder?' },
    { id: 'ttl', label: 'What TTL should my images use?' }
  ]

  const prompt = ref('')
</script>

<template>
  <div
    class="flex h-[32rem] w-full max-w-(--container-3xl) flex-col overflow-hidden rounded-(--shape-card) border border-(--border-default)"
  >
    <Conversation>
      <ChatMessageRoot
        from="user"
        timestamp="10:41"
      >
        How do I purge the cache of one URL?
      </ChatMessageRoot>
      <ChatMessageRoot timestamp="10:41">
        <StreamingResponse
          content="Open Real-Time Purge, choose URL as the purge type and paste the address."
        />
      </ChatMessageRoot>
      <ChatMessageRoot
        from="user"
        timestamp="10:43"
      >
        Can I do it from the CLI?
      </ChatMessageRoot>
      <ChatMessageRoot timestamp="10:43">
        <StreamingResponse
          :content="'Yes:\n\n```bash\nazion purge urls --urls https://www.example.com/styles.css\n```'"
        />
      </ChatMessageRoot>
      <SuggestionGroup
        :items="followUps"
        aria-label="Follow-up questions"
      />
      <template #composer>
        <PromptInput
          v-model="prompt"
          aria-label="Ask the AI assistant"
          @submit="prompt = ''"
        />
      </template>
    </Conversation>
  </div>
</template>
````

### StartAlignment

````vue
<script setup>
  import ChatMessageRoot from '@aziontech/ui/chat-message-root'
  import Conversation from '@aziontech/ui/conversation'
  import StreamingResponse from '@aziontech/ui/streaming-response'
  import SuggestionGroup from '@aziontech/ui/suggestion-group'

  const followUps = [
    { id: 'wildcard', label: 'How do I purge a whole folder?' },
    { id: 'ttl', label: 'What TTL should my images use?' }
  ]
</script>

<template>
  <div
    class="flex h-[28rem] w-full max-w-(--container-xs) flex-col rounded-(--shape-card) border border-(--border-default)"
  >
    <Conversation layout="start">
      <ChatMessageRoot
        from="user"
        timestamp="10:41"
      >
        How do I purge the cache of one URL?
      </ChatMessageRoot>
      <ChatMessageRoot timestamp="10:41">
        <StreamingResponse
          content="Open Real-Time Purge, choose URL as the purge type and paste the address."
        />
      </ChatMessageRoot>
      <ChatMessageRoot
        from="user"
        timestamp="10:43"
      >
        Can I do it from the CLI?
      </ChatMessageRoot>
      <ChatMessageRoot timestamp="10:43">
        <StreamingResponse
          :content="'Yes:\n\n```bash\nazion purge urls --urls https://www.example.com/styles.css\n```'"
        />
      </ChatMessageRoot>
      <SuggestionGroup
        :items="followUps"
        aria-label="Follow-up questions"
      />
    </Conversation>
  </div>
</template>
````

### EarlierMessages

```vue
<script setup>
  import ChatMessageRoot from '@aziontech/ui/chat-message-root'
  import Conversation from '@aziontech/ui/conversation'
  import { computed, onBeforeUnmount, ref } from 'vue'

  const history = [
    ['Which domains does storefront answer on?', 'www.example.com and shop.example.com.'],
    [
      'Is the certificate of shop.example.com valid?',
      'Yes, it is a valid Let’s Encrypt certificate.'
    ],
    ['When does it expire?', 'On 14 January, in 64 days.'],
    ['Can it renew on its own?', 'Yes. Automatic renewal is on for both domains.'],
    ['What is the cache hit ratio today?', '91% over the last 24 hours.'],
    [
      'Which paths miss the cache most?',
      'The search pages, because every query is a new cache key.'
    ],
    ['Can I cache them anyway?', 'Yes. Add a cache rule that ignores the query string on /search.'],
    ['Will that serve stale results?', 'For up to 60 seconds, the TTL of the rule.'],
    ['Add the rule with a 60 second TTL.', 'Done. The rule is live on storefront.']
  ]

  const PAGE = 3
  const start = ref(history.length - PAGE)
  const loading = ref(false)
  const turns = computed(() => history.slice(start.value))
  let timer

  function loadOlder() {
    loading.value = true
    timer = setTimeout(() => {
      start.value = Math.max(0, start.value - PAGE)
      loading.value = false
    }, 800)
  }

  onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div
    class="flex h-[24rem] w-full max-w-(--container-3xl) flex-col rounded-(--shape-card) border border-(--border-default)"
  >
    <Conversation
      :more-messages="start > 0"
      :loading-more="loading"
      @load-more="loadOlder"
    >
      <template
        v-for="[question, answer] in turns"
        :key="question"
      >
        <ChatMessageRoot from="user">{{ question }}</ChatMessageRoot>
        <ChatMessageRoot>{{ answer }}</ChatMessageRoot>
      </template>
    </Conversation>
  </div>
</template>
```
