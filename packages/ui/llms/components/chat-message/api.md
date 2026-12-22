# Chat Message API

> The sections of [Chat Message](../chat-message.md) this page holds in full: the API of each part.

Compound API through `index.ts` (`ChatMessage.Actions`, `ChatMessage.Feedback`); standalone entries `chat-message-root`, `chat-message-actions`, `chat-message-feedback`. The root provides `{ from, status, contentText }` (`injection-key.ts`; `contentText` reads the `StreamingResponse` text, or the whole content without one, `lib/content-text.ts`: it keeps line breaks, puts each block and table row on its own line and code as written, and leaves out citations and code block headers); `useChatMessageContext` throws outside a `ChatMessage`. `./chat-message` exports `useChatMessageContext` and the `ChatMessageContext` type, so an app can write its own context-aware part.

The context also carries `editing` and `edit()`, which Edit calls to open a user message.

Exported types: `ChatMessageFrom`, `ChatMessageStatus`, `ChatMessageFeedbackValue`. Composed DS components: `button`, `response-loading`, `prompt-input` (the editor, a lazy chunk), `icon-button`, `copy-button`, `tooltip`, `dropdown-menu`.

## ChatMessage.Actions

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

## ChatMessage.Feedback

Import: `import ChatMessageFeedback from '@aziontech/ui/chat-message-feedback'`

one medium ghost `IconButton` named `Feedback` (`__trigger`, a thumbs-up glyph) that opens a `DropdownMenu` (side `bottom`, align `start`) with two items: Good response (`__up`, thumbs up) and Bad response (`__down`, thumbs down). Both items are `menuitemradio` (`type="radio"`) with `aria-checked` `true` or `false`, so a screen reader announces one choice. Choosing one closes the menu, returns focus to the trigger and sets the value; the chosen item shows the radio dot and its filled thumb, and the trigger shows its filled thumb with `data-selected`; choosing it again clears the choice. While `loading` the trigger shows a spinner and the menu stays shut. The page announcer (`useAnnouncer`) says `Submitting feedback` when `loading` turns on, then `Thanks for your feedback` once a choice stands; nothing is written in the row and the component keeps no live region of its own. The menu (`parts/chat-message-feedback-menu.vue`) loads as a lazy chunk; until then an inert copy of the trigger holds its place.
- Props: `loading?: boolean` (default `false`).
- v-model: `'up' | 'down' | null` through `defineModel` (default `null`; emits `update:modelValue`).
- `data-testid` fallback: `chat-message-feedback`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `loading` | `boolean` | `false` | The choice is being sent: the Feedback button shows a spinner and the page announcer says `Submitting feedback`. |
| `modelValue` | `'up' \| 'down' \| null` | `null` | Two-way value (`v-model`). |
