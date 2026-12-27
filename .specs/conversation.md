---
name: conversation
category: ai
structure: monolithic
status: implemented
checksum: 6dfb74cb3581aa541a92ac62ce5e451843c9e923189872e3b2fb5413abc851a6
stability: preview
spec_version: 17
template: 2
created: 2026-11-11
last_updated: 2026-12-27
---

# Conversation — Component Spec

## Purpose

The scrolling message log of a generative AI chat. It holds the thread (`ChatMessage` items, then
whatever follows the last response: suggestions, an approval card). When the reader sends a prompt,
the log glides that prompt to the top of the view and the answer grows below it, as ChatGPT does:
the log does not follow the end while the answer streams, and a "Jump to latest"
button appears once the answer runs past the bottom (OD-1129-15). It follows the end only when the
reader is there by their own scrolling or through that button, and stops the moment they scroll up
to read or copy an older message. It is a `role="log"` whose
own live behavior is off, so streamed tokens are never read one by one; instead each `ChatMessage`
that finishes (or fails) hands its text to the conversation, which announces it once through the page's one polite live region (`useAnnouncer`).

With `moreMessages`, a Load earlier messages button opens the thread and the log also emits
`load-more` as the reader scrolls near the top; prepended messages never move what the reader sees.

It also sets where messages sit for the whole thread (`layout`): `split` for a full chat page,
`start` for a dense side panel or drawer (Cloudscape's rule for embedded surfaces).

The thread is a centred reading column 752 px wide (`--container-2xl`, closest to ChatGPT's 48 rem)
inside a 16 px gutter, with one even gap between messages: 24 px from `sm`, 16 px on a phone. The `composer` slot floats the composer over the bottom of
the column: the thread scrolls under it behind a fade and is padded by its height, so at the end of
the scroll the last message sits one message gap (`--spacing-lg`) above the composer, with no blank
space under it; the Scroll to latest button floats just above it.

## When to use

- Any surface where a person and the generative AI assistant exchange messages: the assistant page, the assistant drawer, an in-flow helper.
- A transcript that grows while the reader watches it (streaming responses, tool calls appearing).

## When NOT to use

- A one-shot generated block on a page (a summary card, an explanation beside a chart): render `StreamingResponse` in place.
- A log of system events with timestamps and filtering: use `log-viewer`.
- A list of past conversations: a `table` or `item` list; this is one thread.
- A lost or resuming connection (`Reconnecting…`): the app's state, not the log's: an `Alert` or `StatusIndicator` above the prompt input.

## Related

- `chat-message`: the item the log holds; announces itself through this component.
- `prompt-input`: the composer, floated over the bottom of the log through the `composer` slot (outside the log; only the log scrolls).
- `suggestion-group`: follow-up questions after the last response, or support prompts in the empty state.
- `empty-state`: what the panel shows before the first message; render it in the default slot (the thread column is at least the log's height, so `my-auto` centres it) so the composer in `composer` never remounts when the first message is sent.
- `log-viewer`: machine logs, not conversations.

## Best practices

- Put the prompt input in the `composer` slot; only the log scrolls, and the thread scrolls under the composer.
- Never auto-scroll while the reader is reading an older message: the component already stops following when they scroll up.
- Do not call `scrollToBottom()` after a send: the log moves the new prompt to the top itself.
- Under a floating header, set `--conversation-scroll-top` on an ancestor to the header's height plus the gap (`[--conversation-scroll-top:--spacing(16)]` under a 56 px header), so a sent prompt stops below it.
- Use `layout="start"` in drawers and side panels, `split` on a full page.
- Keep one conversation per surface; a second thread is a second page or a history list.
- Prepend older messages in the same update that sets `loadingMore` back to `false`.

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

## Props

A single root. Messages reach it through `provide`/`inject` (`injection-key.ts`): the
conversation provides its layout (context member `alignment`), a `ready` flag (true after mount, so only messages added later are
announced) and `announce(author, text)`.

Exports: `"./conversation": "./src/components/ai/conversation/conversation.vue"`. Exported type:
`ConversationLayout = 'split' | 'start'`. Composed DS components: `button` twice: Scroll to latest (a small outline pill with `az-arrow-down` and its visible label) and Load earlier messages (ghost, small, `az-arrow-up`, centered first row; its `loading` state).

Announcing: a message announces on mount only while the context's `ready` is true. `ready` is false
from a request (or `loadingMore`) until the render that ends the load, so prepended messages are
never read as new.

| Prop           | Type                 | Default   | Required | JSDoc                                                                                                                                                       |
| -------------- | -------------------- | --------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ariaLabel`    | `string`             | `''`      | false    | Accessible name of the message log. Empty uses the locale catalog (`Conversation`).                                                                         |
| `layout`       | `'split' \| 'start'` | `'split'` | false    | `split` puts the user's messages at the inline end (a full chat page); `start` keeps every message at the inline start (a side panel or drawer).            |
| `moreMessages` | `boolean`            | `false`   | false    | Older messages exist above the first one. A Load earlier messages button opens the thread and the log emits `load-more` as the reader scrolls near the top. |
| `loadingMore`  | `boolean`            | `false`   | false    | The older messages are loading; the button at the top of the thread shows its spinner and holds further `load-more` requests.                               |

## Events

| Event       | Payload          | Notes                                                                                                                                                                                                                                                    |
| ----------- | ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `load-more` | `(event: Event)` | The button's click, or the top row came within 200 px of the viewport (`new Event('load-more')`). Not repeated while `loadingMore`, nor until older messages were prepended (the first message changed); after a failed load only the button asks again. |

`scrollToBottom()` is exposed for owners that need to jump to the end (it ends the turn and follows the end again); a send needs no call.

## Slots

| Slot       | Scope | Notes                                                                                                                                                                                         |
| ---------- | ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `default`  | —     | The thread: `ChatMessage` items in order, oldest first, plus anything that follows the last response (suggestions, an approval card), or the empty state before the first message.            |
| `composer` | —     | The composer floating over the bottom of the thread, in the reading column: `PromptInput`, with any status, alert or queue above it. Rendered outside the log, after it in the reading order. |

## States

- `data-pinned` on the root while the log follows the newest message; absent once the reader scrolled up, and during a turn. Only the reader's own scrolling unpins it (wheel, touch, pointer on the scrollbar, keys): a scroll the browser causes (a host moving the log in the DOM, a drawer opening) is corrected back to the end while pinned.
- Turn: a `ChatMessage` with `from="user"` that appears as the last prompt after mount, with no finished (`success` or `error`) reply after it, starts a turn: the log unpins and glides the prompt's top to the view's top (the log's `scroll-padding-top`: `var(--conversation-scroll-top)`, or `var(--spacing-md)` when no ancestor sets it, plus any `scroll-margin-top` of the prompt). While the turn lasts the thread's bottom padding grows by a runway (`--conversation-runway`, set on the thread) exactly as tall as the prompt and what follows it leave free, so the prompt can sit at the top while the answer is short; the runway shrinks as the answer grows, so nothing moves. Growth never scrolls the log during a turn. The Scroll to latest button shows while the end is out of view. The turn ends, and the log follows the end again, when the reader scrolls to the end themselves once the runway is used up, or presses Scroll to latest (`scrollToBottom()`). A last prompt that already has a finished reply after it (another thread loaded, history restored) starts no turn, and a load of earlier messages never does.
- `data-layout` mirrors `layout`; each message carries it as `data-alignment`.
- With the `composer` slot, the root sets `--conversation-composer-height` (the measured height of the composer area, its fade included); the thread's bottom padding and the Scroll to latest button's offset read it. `--conversation-scroll-top` (unset: `var(--spacing-md)`) is where a sent prompt stops below the top of the log; a host whose header floats over the log sets it on any ancestor. `--conversation-composer-fade` is the colour the fade blends into; the root does not set it and falls back to `var(--bg-canvas)`, so a host on another surface sets it on any ancestor (a panel or a drawer body: `class="[--conversation-composer-fade:var(--bg-surface)]"`) and the fade matches that surface.
- `data-loading-more` on the root and `aria-busy` on the log while `loadingMore`; the button is in its `loading` state.
- With `moreMessages` or `loadingMore` the first row (`__older`, observed by an `IntersectionObserver`) holds the button (`__load-more`).
- Scroll anchoring: while not pinned, the first message in view (or the button, while it has focus) is the anchor; growth above it is offset in the scroll position. Native `overflow-anchor` is off.
- Load failure: `loadingMore` returns to `false` with nothing prepended; the idle button is the retry path, nothing is announced, the error is the app's (an `Alert`).
- Not applicable: `disabled`, `readonly`, `invalid`, `empty` and `error` (the empty state is the app's `EmptyState` in the default slot; a failed load is the app's `Alert`); `loading` is `loadingMore`.
- No `data-state`: nothing opens or closes.
- Stacking: the root is its own stacking context (`isolate`, `z-index` auto), so its layers never compete with the page around it. Inside it, the composer area and the Scroll to latest pill are the only raised layers, both `z-1`; the pill follows the composer in the DOM so it paints over the fade. The scrolling log is a stacking context too (`isolate`), so a raised layer inside a message (a code header, a sticky table head) never paints over the composer. A sticky page header, a drawer or any layer placed after or above the conversation with `z-index` 1 or more stays on top of the composer and the pill.

## Motion & Animations

| Trigger                         | Animation / Transition                                                                                                                                                                                                           | Token                                                              | Reduced-motion fallback                                      |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------ |
| Scroll to latest button         | `scrollTo({ behavior: 'smooth' })`                                                                                                                                                                                               | browser                                                            | `prefers-reduced-motion: reduce` jumps (`auto`)              |
| A sent prompt glides to the top | `scrollTo({ behavior: 'smooth' })`                                                                                                                                                                                               | browser                                                            | `prefers-reduced-motion: reduce` jumps (`auto`)              |
| Scroll to latest shows or hides | Vue `Transition`: enter `transition duration-moderate-02 ease-expressive-entrance` from `translate-y-2 scale-96 opacity-0`; leave `duration-fast-02 ease-productive-exit` back to it (the pill rises 8 px and settles from 96 %) | `moderate-02`, `fast-02`, `expressive-entrance`, `productive-exit` | `motion-reduce:transition-none` (appears and leaves at once) |
| New content while pinned        | instant jump to the end                                                                                                                                                                                                          | none                                                               | same                                                         |
| The answer grows during a turn  | none: the runway shrinks, the view stays                                                                                                                                                                                         | none                                                               | same                                                         |
| Older messages prepended        | instant scroll correction (no motion)                                                                                                                                                                                            | none                                                               | same                                                         |
| Loading earlier messages        | the `Button` spinner                                                                                                                                                                                                             | `Button`'s own                                                     | `Button`'s own `motion-reduce:` fallback                     |

## Tokens

| Region                | Token (TOKENS.md)                                                                                                                                                                                                                                         |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| gap between messages  | `var(--spacing-lg)` (24 px from `sm`, 16 px on a phone), the same before every message                                                                                                                                                                    |
| padding of the thread | `var(--spacing-md)`; bottom `--conversation-composer-height` (the composer and its `var(--spacing-lg)` fade, so the last message ends one message gap above the composer; `var(--spacing-md)` without a composer) + `--conversation-runway` during a turn |
| top of a sent prompt  | `scroll-padding-top` on the log: `--conversation-scroll-top`, which a host under a floating header sets                                                                                                                                                   |
| reading width         | `--container-2xl` (the container scale, TOKENS.md) of content inside the `var(--spacing-md)` gutter, the thread and the composer alike                                                                                                                    |
| scroll button surface | small outline `Button` with `az-arrow-down` and the visible label, a pill (`rounded-full`): `var(--bg-surface-raised)` at 88 %, `backdrop-blur-md`, `var(--shadow-md)`                                                                                    |
| composer area         | fade `linear-gradient` from `--conversation-composer-fade`; padding `var(--spacing-lg)` / `var(--spacing-md)`                                                                                                                                             |
| focus ring of the log | `var(--ring-color)`                                                                                                                                                                                                                                       |
| stacking              | `isolate` on the root; composer area and Scroll to latest pill `z-1`; nothing higher                                                                                                                                                                      |

## Theme gaps

The `--conversation-*` names in Tokens are component-local custom properties the root or the host sets (Extension points); they are not theme tokens and have no TOKENS.md entry.

## Accessibility (WCAG 2.1 AA)

- Visible focus: the log is focusable (`tabindex="0"`) so keyboard users can scroll it; it shows the `focus-ring-inset` theme utility (the ring token `--ring-color`, drawn inside the log's own edge).
- Keyboard map: `Tab` reaches the log, arrows / Page Up / Page Down scroll it; `Tab` continues into the messages' controls (the Load earlier messages button first); the Scroll to latest button is a normal button.
- Focus: the button stays focusable while loading (`aria-disabled`); if it leaves while focused, the log takes focus. The same holds for Jump to latest, which leaves when pressed or when the log reaches its end.
- ARIA: `role="log"` with `aria-live="off"` (streaming chunks are not read) and `aria-label`; the page's one polite live region (`useAnnouncer`) receives `"<author>: <text>"` when an assistant or system message completes or fails. User messages are not announced (the reader just typed them). It also says `Loading earlier messages`, then `Earlier messages loaded` once older messages were prepended.
- Contrast, documented pairs only (`rules/azion-ui-tokens.md`): Scroll to latest is `Button`'s outline pair, `--text-default` on `--bg-surface-raised` (mixed 88 % with the thread behind it) with a `--border-default` edge; Load earlier messages is `Button`'s ghost pair on the thread's surface; both hold 4.5:1 for text and 3:1 for the glyph, idle and loading. The log itself paints no text.
- Extension points (`CODE_QUALITY.md` § 3.5): the root carries `data-slot="conversation"` and the `data-testid` fallback `conversation` (a consumer `data-testid` wins); a consumer `class` and every attribute reach the root through `$attrs`, and a host styles the log from outside with `--conversation-scroll-top` and `--conversation-composer-fade`. `ConversationProps` and `ConversationLayout` are exported, and the root exposes `scrollToBottom()`. The context (`injection-key.ts`) is internal: only `ChatMessage` reads it.
- Reduced motion: smooth scrolling (Scroll to latest, the glide of a sent prompt) is replaced by a jump.
- Focus: a send never moves focus; the glide only scrolls the log, so focus stays in the composer.
- Touch target: the scroll button is a small `Button` (28 px, 44 px on coarse pointers through the `Button` touch-target layer).
- Reading order: the composer area follows the log in the DOM, so `Tab` leaves the log's last control and reaches the composer.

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

## Right-to-left

- Layout: logical utilities only; `split` puts user messages at the inline end, so they move to the left under `dir="rtl"`.
- Icons: the arrow-down and arrow-up glyphs are vertical and not mirrored.
- Keyboard: no horizontal keys.
- User data: messages carry their own `dir` where needed (`StreamingResponse` code is `dir="ltr"`).

## Responsive

- Height: the log fills the height its host gives it. In a host with no height it stops at the screen height (`max-h-dvh`) and scrolls inside itself, so a long chat never stretches the page.
- Container queries: none; the thread and the composer centre at `--container-2xl` and fill narrower hosts with the `--spacing-md` gutter.
- Narrow (≤ 640 px or a drawer): full width; the owner should pass `layout="start"`.
- Touch: the scroll button and the Load earlier messages button meet 44 px on coarse pointers (both through their own `pointer-coarse` hit area).
- Safe area: the composer row keeps at least the bottom safe-area inset (`env(safe-area-inset-bottom)`) under it, so on a phone with a home indicator the composer stays above it while the thread scrolls behind.
- Reflow: no horizontal scroll at 320 px; wide code and tables scroll inside their own blocks; the Load earlier messages label fits at 320 px and 200 % zoom without horizontal scroll.

## Performance

- Bundle budget: see `.size-limit.json` (`conversation`, 8.6 KB gzip; it includes the composed `Button`, which shares `Spinner` with `IconButton`, and the scroll anchoring).
- Runtime budget: one `ResizeObserver` on the thread and one `MutationObserver` on its direct children (a new turn); no per-token work beyond a scroll assignment while pinned, or one measurement of the runway during a turn. With `moreMessages`, one `IntersectionObserver` on the top row; the scroll anchor is found with a binary search over the thread's children on each scroll event.
- Heavy parts: none; long threads are the owner's to window (keep the last N turns rendered).

## Examples

_Examples in `packages/ui/examples/conversation/`: Default (a short thread with the composer in `composer` and a named log), Start alignment (`layout="start"`, in a drawer), Long thread (scroll to latest above the floating composer; every code sample is a `CodeBlock` with its language), Earlier messages (`more-messages` + `@load-more` prepending three turns after a simulated delay; justified: a distinct behavior with its own loading state)._

## Constraints — DO NOT

<!-- This block is injected VERBATIM into every sub-agent prompt.
     spec-validator rejects the spec if this block is missing or shorter than the template. -->

- Do not add props beyond the Props table above. If you need a prop that is not listed, emit `BLOCKED: missing prop <name>` and stop — do not invent.
- Do not add events beyond the Events table above. Same rule for slots and sub-components.
- Do not invent imports. Every `@aziontech/ui/*` path must exist in `packages/ui/package.json#exports`. Every relative import must resolve to a real file. Every npm package must be installed.
- Do not use HEX/RGB/HSL colors, Tailwind palette names (e.g. `bg-blue-500`), raw typography classes (e.g. `text-sm`), `any`, `@ts-ignore`, or `class` inside `defineProps`.
- Do not install or import positioning/animation libraries (`@floating-ui/*`, `popper.js`, `tippy.js`, `gsap`, `framer-motion`, `motion`, `@vueuse/motion`, `@formkit/auto-animate`, drag-drop runtimes, scroll virtualization libs). Use CSS + Vue primitives (`<Teleport>`, `<Transition>`). See `contributing/rules/dependencies.md`.
- Do not improvise animations. Every `animate-*` / `transition-*` class must come from `packages/theme/src/tokens/primitives/animations/animate.js`; every motion-bearing class pairs with `motion-reduce:*` on the same class string; no component-local `@keyframes`.
- Do not create class presets in JavaScript (`const kindClasses = {...}`, `const sharedClasses = [...]`, `const sizeClasses = {...}`, `const rootClasses = computed(...)`). Variants live on `data-*` attributes consumed by Tailwind `data-[attr=value]:`. All utilities live inline on the root element's `class` attribute. No `<style>` block, no component-local `.css`/`.scss`. See `contributing/rules/styling.md`.
- Do not inherit artifacts as-is from another design system, Figma file, library, or pre-existing `CONTRACT.md` / `README.md`. Rewrite to our conventions. See `contributing/rules/migration.md`.
- Do not add Figma references to examples. No Figma URLs or node IDs in `examples/<name>/` files or `examples.json`. The Figma link is owned by `<name>.figma.ts` (Code Connect). See `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not add examples beyond those `contributing/rules/naming.md` § 4 lists (`default.vue` first, one file per value of a meaning axis, one comparison file per ordered scale, one file per state the component declares), unless the spec's "Examples" section explicitly justifies the addition.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
