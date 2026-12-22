---
name: chat-message
category: ai
structure: composition
status: implemented
stability: preview
spec_version: 12
checksum: d6befbcc6a601237e0b43641c613ac08a948dea2ec60db64787a5eb47b00dc8d
template: 2
created: 2026-11-11
last_updated: 2026-12-22
---

# ChatMessage — Component Spec

## Purpose

One message in a generative AI conversation (Cloudscape's chat bubble, AI Elements' Message): the
content and (once the response is complete) the action row a reader uses on it (copy, a
Feedback menu with good / bad response, read aloud, share, try again, branch in new chat; the sources
sit above it, under the answer), and on
the reader's own prompt Copy and Edit. It owns the message lifecycle:
`pending` (waiting for the first token: the loading text), `streaming` (content arriving, busy, no
actions), `success` (actions shown; announced once to screen readers through the `Conversation`) and
`error` (an error line with Try again).

Assistant messages are plain text across the reading column at the prose reading size
(`.text-body-prose-md`, 16 px on 26 px lines): no avatar, name, time or bubble. User messages are a
filled bubble with a muted border at the inline end, at most 70 % wide; system
messages a muted centered line. A user message opens for editing (`v-model:editing`)
in the same `PromptInput` the chat uses, text only, and Submit emits `edit` with the new text for the app's `setMessages` and `sendMessage`. Author and time live in the accessible name (the time also shows on
hover over the user's bubble). Alignment comes from the enclosing `Conversation`.

## When to use

- Every turn of a chat with the generative AI assistant: the person's prompt, the assistant's response, a system note ("Conversation restarted").
- A response that must show its lifecycle (loading, streaming, failure) and its actions.

## When NOT to use

- A generated block outside a conversation (a summary on a page): `StreamingResponse` alone.
- A notification or toast about the product: `alert` / `toast`.
- A comment thread between people: not this component; it carries AI semantics (feedback thumbs, regenerate).

## Related

- `conversation`: the log that holds messages, sets alignment and announces finished ones.
- `streaming-response`: the safe Markdown renderer for assistant content.
- `reasoning`, `sources`, `tool-call`, `artifact-preview`: parts that stack inside an assistant message.
- `copy-button`, `icon-button`: the actions composed into `ChatMessage.Actions`.
- `response-loading`: what `pending` renders.

## Best practices

- Pass `status` from your request: `pending` until the first token, `streaming` while tokens arrive, then `success` or `error`.
- Turn on the built-in actions with props instead of composing buttons: `copyable`, `show-feedback`, `show-read-aloud`, `shareable`, `retryable`, `branchable` on a response; `copyable`, `editable` on a prompt. The row keeps one order and moves Good response, Bad response and Try again into More when it is narrow.
- Put a `ResponseBranches` pager in `#leading` once a response or prompt has versions.
- Put `Sources` in the message content, under the answer and above the action row, never in the row: opened, its list would stretch the row and squeeze beside the actions.
- Raise a toast after a rating, and open `FeedbackReasonDialog` after Bad response; the row itself shows no confirmation text.
- Use `grouped` for a second message by the same author so stacked messages read as one turn.
- Never put the feedback thumbs on non-AI content.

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

## Sub-components

Compound API through `index.ts` (`ChatMessage.Actions`, `ChatMessage.Feedback`); standalone entries
`chat-message-root`, `chat-message-actions`, `chat-message-feedback`. The root provides
`{ from, status, contentText }` (`injection-key.ts`; `contentText()` reads the `StreamingResponse` text, or the whole content without one, `lib/content-text.ts`: it keeps line breaks, puts each block and table row on its own line and code as written, and leaves out citations and code block headers); `useChatMessageContext()` throws outside a `ChatMessage`. `./chat-message` exports `useChatMessageContext` and the `ChatMessageContext` type, so an app can write its own context-aware part (`CODE_QUALITY.md` § 3.5).

- `chat-message-actions/chat-message-actions.vue`: `role="group"` row of actions on one line (it never wraps); renders nothing unless `status` is `success`. Built-in actions are turned on by props and keep one order: `leading`, Copy, Edit, Feedback, Read aloud, Share, Try again, `default`, More, `trailing`. It measures its own width: below 480 px (`data-compact`) Feedback's two choices and Try again move into More, so a phone shows Copy, Read aloud, Share and More. More is a `DropdownMenu` (an ellipsis `IconButton`, `More actions`) holding the moved actions and Branch in new chat: Good response and Bad response in a first group, `menuitemradio` like Feedback's menu (choosing one closes More), then Try again and Branch in new chat in a second; it renders only when it holds an item. On a user message the row sits at the inline end and is transparent until the message is hovered or holds focus (always visible on a coarse pointer).
  - Props: `ariaLabel?: string` (default `''`: empty uses `Message actions`); `copyable?: boolean` (default `false`: shows Copy, a `CopyButton`); `copyText?: string` (default `''`: what Copy copies; empty copies `contentText()`); `editable?: boolean` (default `false`: shows Edit on a user message, which opens the root's editor); `showFeedback?: boolean` (default `false`: shows Feedback, a `ChatMessage.Feedback` bound to `v-model:feedback`); `showReadAloud?: boolean` (default `false`: shows Read aloud); `readAloudText?: string` (default `''`: the text Read aloud speaks; empty reads `contentText()`); `shareable?: boolean` (default `false`: shows Share); `retryable?: boolean` (default `false`: shows Try again); `branchable?: boolean` (default `false`: adds Branch in new chat to More); `disabled?: boolean` (default `false`: locks Edit, Try again and Branch in new chat).
  - v-model: `v-model:feedback`: `'up' | 'down' | null` through `defineModel('feedback')` (default `null`; emits `update:feedback`). Choosing the chosen item again clears it, in Feedback and in More.
  - Events: `share`: `(event: MouseEvent)`, Share pressed; `retry`: `(event: MouseEvent | KeyboardEvent)`, Try again pressed or chosen in More; `branch`: `(event: MouseEvent | KeyboardEvent)`, Branch in new chat chosen.
  - Slots: `leading`: before Copy, a `ResponseBranches` pager; `default`: app actions after the built-in ones; `trailing`: one compact control at the end of the same line (`__trailing`, which may shrink and clips past its end rather than widen the row; it keeps 4 px around the control for its focus ring). Never `Sources`: it opens a list, which belongs under the answer.
  - Test ids: `__copy`, `__edit`, `__feedback`, `__read-aloud`, `__share`, `__retry`, `__more`, `__trailing`.
  - Read aloud (private part `parts/chat-message-read-aloud.vue`, test id `chat-message-actions__read-aloud`): a 32 px ghost `IconButton` (`size="medium"`, a 44 px target on a coarse pointer) that speaks the text with `speechSynthesis` in the active locale; while speaking it is `Stop reading` (`data-speaking`) with the filled stop glyph `az az-stop-fill`. Pressing it again, another message's Read aloud or unmounting stops it. Rendered after mount, only where the browser has speech synthesis.
  - `data-testid` fallback: `chat-message-actions`.
- `chat-message-feedback/chat-message-feedback.vue`: one medium ghost `IconButton` named `Feedback` (`__trigger`, a thumbs-up glyph) that opens a `DropdownMenu` (side `bottom`, align `start`) with two items: Good response (`__up`, thumbs up) and Bad response (`__down`, thumbs down). Both items are `menuitemradio` (`type="radio"`) with `aria-checked` `true` or `false`, so a screen reader announces one choice. Choosing one closes the menu, returns focus to the trigger and sets the value; the chosen item shows the radio dot and its filled thumb, and the trigger shows its filled thumb with `data-selected`; choosing it again clears the choice. While `loading` the trigger shows a spinner and the menu stays shut. The page announcer (`useAnnouncer`) says `Submitting feedback` when `loading` turns on, then `Thanks for your feedback` once a choice stands; nothing is written in the row and the component keeps no live region of its own. The menu (`parts/chat-message-feedback-menu.vue`) loads as a lazy chunk; until then an inert copy of the trigger holds its place.
  - Props: `loading?: boolean` (default `false`).
  - v-model: `'up' | 'down' | null` through `defineModel` (default `null`; emits `update:modelValue`).
  - `data-testid` fallback: `chat-message-feedback`.

The context also carries `editing` and `edit()`, which Edit calls to open a user message.

Exported types: `ChatMessageFrom`, `ChatMessageStatus`, `ChatMessageFeedbackValue`. Composed DS
components: `button`, `response-loading`, `prompt-input` (the editor, a lazy chunk), `icon-button`, `copy-button`, `tooltip`,
`dropdown-menu`.

```
packages/ui/src/components/ai/chat-message/
├── chat-message.vue
├── chat-message.test.ts
├── index.ts
├── injection-key.ts
├── composables/use-chat-message-context.ts
├── composables/use-chat-message-editor.ts
├── lib/content-text.ts
├── lib/feedback-icon.ts
├── parts/chat-message-read-aloud.vue
├── parts/chat-message-more.vue
├── parts/chat-message-feedback-menu.vue
├── chat-message-actions/chat-message-actions.vue
└── chat-message-feedback/chat-message-feedback.vue
```

## Props

| Prop           | Type                                               | Default       | Required | JSDoc                                                                                                                                                      |
| -------------- | -------------------------------------------------- | ------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `from`         | `'user' \| 'assistant' \| 'system'`                | `'assistant'` | false    | Who wrote the message: the person (`user`), the generative AI assistant, or the product (`system`).                                                        |
| `author`       | `string`                                           | `''`          | false    | Author name read in the message's accessible name; it is not shown. Empty uses the locale catalog (`You`, `AI assistant`, `System`).                       |
| `timestamp`    | `string`                                           | `''`          | false    | Time the message was sent, already formatted for display (`10:42`). Added to the accessible name; a user message shows it at the start of its action row.  |
| `status`       | `'pending' \| 'streaming' \| 'success' \| 'error'` | `'success'`   | false    | Lifecycle: `pending` shows the loading text, `streaming` marks the content busy, `success` shows the actions, `error` shows the error line with Try again. |
| `grouped`      | `boolean`                                          | `false`       | false    | Follows a message by the same author: tightens the gap above it so stacked messages read as one turn.                                                      |
| `errorMessage` | `string`                                           | `''`          | false    | Error text shown while `status` is `error`. Empty uses the locale catalog.                                                                                 |
| `loadingLabel` | `string`                                           | `''`          | false    | Loading text shown while `status` is `pending`. Empty uses `ResponseLoading`'s own (`Generating a response`).                                              |

## v-model

| Model             | Type      | Default | Emits            | Notes                                                                                                                                       |
| ----------------- | --------- | ------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `v-model:editing` | `boolean` | `false` | `update:editing` | A user message is open for editing. Edit in `ChatMessage.Actions` sets it; Cancel, `Escape` and Submit clear it. Ignored on other messages. |

## Events

| Event   | Payload                                              | When                                                                                                                                |
| ------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `retry` | `(event: MouseEvent)`                                | The reader pressed Try again on a failed response.                                                                                  |
| `edit`  | `(event: MouseEvent \| KeyboardEvent, text: string)` | The reader sent an edited prompt (Submit, or `Enter` in the editor); `text` is trimmed. The app runs `setMessages` + `sendMessage`. |

## Slots

| Slot      | Scope | Notes                                                                                                    |
| --------- | ----- | -------------------------------------------------------------------------------------------------------- |
| `default` | —     | The content: text, `StreamingResponse`, `Reasoning`, `Sources`, artifacts. Not rendered while `pending`. |
| `actions` | —     | The action row, usually `ChatMessage.Actions`; shown only when `status` is `success`.                    |

## States

- `data-from` (`user` | `assistant` | `system`), `data-status` (mirrors `status`), `data-alignment` (from the conversation), `data-grouped`.
- A visually hidden line (`__author`, dropped when `grouped`) reads the accessible name; a user message with a `timestamp` shows it (`__time`, `aria-hidden`: the accessible name already holds it) at the start of its action row, which shows on hover or focus; the row renders for the time alone when there are no actions.
- `aria-busy="true"` while `pending` or `streaming`.
- `pending`: `ResponseLoading` (inline, no delay, the owner decides when a message exists) in place of the content.
- `error`: the content (whatever streamed) stays; an error line with a danger glyph and a Try again `Button` follows.
- `success`: the `actions` slot renders (`__actions`, `data-from`).
- Not applicable: `disabled`, `readonly`, `invalid`, `empty` and `loading` as states of the root (a waiting message is `status="pending"`; the row's `disabled` is `ChatMessage.Actions`', which locks Edit, Try again and Branch in new chat). Nothing opens or closes, so there is no `data-state`.
- Editing (`v-model:editing` on a user message): the column takes the full width (`data-editing`) and the bubble becomes `__editor`, holding the chat's own `PromptInput` (`__field`, `Edit your message`, 1 to 12 rows, loaded as a lazy chunk) in its text-only form: no attach, model, access or tools controls, only the text, a ghost medium Cancel (`__cancel`) in its `end` slot and its Submit control, disabled while the text is empty. `Enter` or Submit sends, `Shift` + `Enter` adds a line, `Escape` or Cancel closes it. The field opens with the prompt's text, line breaks kept, and takes focus, also when the message mounts with `editing` already on (the body renders first, then the field) or leaves `pending` with it on; `Escape` closes an open tooltip before the editor; the actions are hidden meanwhile; closing returns focus to the control that opened it.

## Motion & Animations

| Trigger                                            | Animation / Transition                                            | Token                                          | Reduced-motion fallback         |
| -------------------------------------------------- | ----------------------------------------------------------------- | ---------------------------------------------- | ------------------------------- |
| hover or focus on a user message shows its actions | `transition-opacity` on the actions (`opacity-0` > `opacity-100`) | `duration-fast-02`, `ease-productive-entrance` | `motion-reduce:transition-none` |

`ResponseLoading` owns the spinner shown while `pending`, `IconButton` its loading spinner and hover fades.

## Tokens

| Region              | Token                                                                                                                                                                                                                             |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| user bubble surface | `var(--bg-surface-raised)` with a 1 px `var(--border-default)` border, `var(--shape-card)` (the radius of `PromptInput` and every card) with the inline-end bottom corner square, at most 70 % wide                                 |
| bubble padding      | `var(--spacing-md)` / `var(--spacing-sm)`                                                                                                                                                                                         |
| content             | `.text-body-prose-md`, `var(--text-default)`; blocks `var(--spacing-md)` apart                                                                                                                                                    |
| system line         | `.text-body-sm`, `var(--text-muted)`                                                                                                                                                                                              |
| error line          | `.text-body-sm`, `var(--text-danger)`                                                                                                                                                                                             |
| gaps                | `var(--spacing-sm)`, `var(--spacing-xs)`, `var(--spacing-2xs)`                                                                                                                                                                    |
| grouped message     | `var(--spacing-md)` off the gap above it                                                                                                                                                                                          |
| action row          | medium ghost `IconButton`s (32 px; 44 px target on a coarse pointer), icons `.text-body-lg` in `var(--text-muted)`, `var(--text-default)` on hover and when pressed; the assistant row starts `var(--spacing-xs)` before the text |

## Theme gaps

_None._

## Accessibility (WCAG 2.1 AA)

- Visible focus: the composed controls (`IconButton`, `Button`, `CopyButton`, the menu items) draw their own theme focus utilities (`focus-ring`, `focus-ring-inset`); the message adds none, and links in the content take `DocProse`'s outline in `--ring-color` (see `streaming-response`).
- Keyboard map: `Tab` through links in the content, then the actions in order; Enter / Space activate; Feedback and More open their menus with Enter, Space or the arrow keys (arrows move, Enter chooses, `Esc` closes and returns focus to the button). In the editor, `Escape` cancels, `Enter` sends and `Shift` + `Enter` adds a line.
- The user message's actions are transparent, never hidden from the tab order: focusing one shows the row.
- ARIA: `<article aria-label="<author> at <time>">` so each message has a unique name (Cloudscape), repeated in a visually hidden line at its start for browse mode; `aria-busy` while loading or streaming; actions are a `role="group"` named `Message actions`; Feedback is a menu button (`aria-haspopup="menu"`, `aria-expanded`) whose chosen item is `aria-checked`, the feedback status is spoken through the page announcer, in a narrow row too, where the choice is made in More; the editor field is named `Edit your message`.
- Announcement: when an assistant or system message turns `success` or `error` (or mounts finished after the conversation is ready), its text is read once through the `Conversation` live region.
- Never rely on alignment alone: every message names its author in its accessible name and hidden line (or is `grouped` after one that does).
- Contrast, documented pairs only (`rules/azion-ui-tokens.md`): `--text-default` on `--bg-surface-raised` (the user bubble), `--text-muted` on `--bg-canvas` or the host's `--bg-surface` (the system line, the hover time, the action icons: Lc 45 for the glyphs, 4.5:1 for the text), `--text-danger` on the same surface (the error line). Nothing muted sits on the bubble.
- Extension points (`CODE_QUALITY.md` § 3.5): the root `article` carries `data-slot="chat-message"` and the `data-testid` fallback `chat-message` (a consumer `data-testid` wins), and `Actions` and `Feedback` carry `data-slot="chat-message-actions"` and `"chat-message-feedback"`; a consumer `class` and every attribute reach the root through `$attrs`. `ChatMessageProps`, `ChatMessageActionsProps`, `ChatMessageFeedbackProps`, `ChatMessageFrom`, `ChatMessageStatus`, `ChatMessageFeedbackValue`, `ChatMessageContext` and `useChatMessageContext` are exported from `./chat-message`.

## Internationalization

| Key                              | English source                         | Override prop         |
| -------------------------------- | -------------------------------------- | --------------------- |
| `chatMessage.user`               | `You`                                  | `author`              |
| `chatMessage.assistant`          | `AI assistant`                         | `author`              |
| `chatMessage.system`             | `System`                               | `author`              |
| `chatMessage.labelWithTime`      | `{author} at {time}`                   | —                     |
| `chatMessage.error`              | `The response could not be generated.` | `errorMessage`        |
| `chatMessage.retry`              | `Try again`                            | —                     |
| `chatMessage.actions`            | `Message actions`                      | `ariaLabel` (Actions) |
| `chatMessage.goodResponse`       | `Good response`                        | —                     |
| `chatMessage.badResponse`        | `Bad response`                         | —                     |
| `chatMessage.feedback`           | `Feedback`                             | —                     |
| `chatMessage.feedbackSubmitting` | `Submitting feedback`                  | —                     |
| `chatMessage.feedbackThanks`     | `Thanks for your feedback`             | —                     |
| `chatMessage.readAloud`          | `Read aloud`                           | —                     |
| `chatMessage.stopReading`        | `Stop reading`                         | —                     |
| `chatMessage.share`              | `Share`                                | —                     |
| `chatMessage.more`               | `More actions`                         | —                     |
| `chatMessage.branch`             | `Branch in new chat`                   | —                     |
| `chatMessage.edit`               | `Edit message`                         | —                     |
| `chatMessage.editField`          | `Edit your message`                    | —                     |
| `chatMessage.cancel`             | `Cancel`                               | —                     |

- Formatting: the owner formats `timestamp` (`Intl.DateTimeFormat` with the provider locale).

## Right-to-left

- Layout: logical utilities; in `split` the user bubble sits at the inline end (left in RTL); the action row's pull is `-ms` on a response; a prompt's row ends flush with the bubble.
- Icons: thumbs, refresh, speaker, stop, share, pencil, ellipsis and branch are not mirrored.
- Keyboard: no arrow key depends on the direction; the Feedback and More menus move with up and down, the same in right-to-left.
- User data: content renders `dir` per block (code is `dir="ltr"`).

## Responsive

- Container queries: none; user bubbles cap at 70 % of the thread width, assistant content fills it.
- Narrow: the action row stays one line; below 480 px of its own width it moves Good response, Bad response and Try again into More (measured with a resize observer, so a response in a narrow drawer gets the phone row too).
- Touch: every action is a 32 px `IconButton` with a 44 px target on a coarse pointer; a prompt's Copy and Edit are always visible on a coarse pointer. The action row spaces its buttons `--spacing-sm` apart on a coarse pointer, so no hit area is cut by its neighbour.
- Reflow: long words break (`break-words`); code and tables scroll in their own blocks.

## Performance

- Bundle budget: see `.size-limit.json` (`chat-message`, `chat-message-root`, `chat-message-actions`, `chat-message-feedback`).
- Runtime budget: no work per token; the announcement reads `textContent` once on completion; the action row has one resize observer. Inside a `Conversation` the action row renders its actions (and its `leading`, `default` and `trailing` slots) only once it comes within 600 px of the log's visible area, watched with one intersection observer on the log, so a long thread mounts only the rows near the view; the empty row keeps its 32 px height, so nothing shifts when the actions arrive. The perf suite holds it to the `ai-chat-long-thread` budget.
- Heavy parts: the `PromptInput` editor (`prompt-input-root`) is a lazy chunk: `chat-message.vue` wraps it in `defineAsyncComponent(() => import('../prompt-input/prompt-input.vue'))` and renders it only while a user message is open for editing (`v-model:editing`), so it is not in the `chat-message-root` entryOnly budget and a thread that never opens an editor never downloads it. More (`parts/chat-message-more.vue`) and the Feedback menu (`parts/chat-message-feedback-menu.vue`), both `DropdownMenu`s, load as lazy chunks when first shown; until then an inert `IconButton` holds each place, so the row does not shift.

## Examples

_Examples in `packages/ui/examples/chat-message/`: Default (user bubble and plain assistant text), Actions (the showcase of the `ChatMessage.Actions` part: the built-in row with every action prop on, `share` and `branch` handled, versions in `#leading`; justified: the only example of the row as the part it is), WithAppActions (justified: the only example of the `default` slot of `ChatMessage.Actions` holding the app's own controls, of a standalone `ChatMessage.Feedback` with `loading`, and of `read-aloud-text`; it also shows the Sources list under the answer and a named group), Edit (a prompt's Copy and Edit, the `PromptInput` editor bound with `v-model:editing`, its versions and the regenerated response with `loading-label`), Lifecycle (pending, streaming and success), Error with retry, Thread (grouped and system)._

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
- Do not add examples beyond Default + Types + Sizes + state examples (`Loading`, `Disabled`) for the props the component actually declares, unless the spec's "Examples" section explicitly justifies the addition. Do not split Types/Sizes into one-example-per-variant — the composite examples are the canonical pattern.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
