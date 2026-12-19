# Message Thread API

> The sections of [Message Thread](../message-thread.md) this page holds in full: the API of each part.

Compound API through `index.ts` (`MessageThread.Item`, `MessageThread.Group`); standalone entries `message-thread-root`, `message-thread-item`, `message-thread-group`. The root provides `{ timestampFormat }` (`injection-key.ts`, `MessageThreadInjectionKey`, type `MessageThreadContext`); `useMessageThreadContext` throws outside a `MessageThread`, so a part rendered loose fails loudly.

The root is an `ol` (`role="list"`): every Item is an `li`, and a Group is an `li` holding a nested `ol` of its Items once open. The parts never read their slot vnodes.

Exported types: `MessageThreadProps`, `MessageThreadItemProps`, `MessageThreadGroupProps`, `MessageThreadItemType` (`'reply' | 'note' | 'event'`), `MessageThreadFrom` (`'customer' | 'agent'`), `MessageThreadChannel` (`'email' | 'chat' | 'phone' | 'web' | 'api'`), `MessageThreadContext`; `timestampFormat` reuses `TimestampFormat` exported by `timestamp`. Composed DS components: `timestamp`, `avatar`, `icon-button`, `button`, `skeleton`.

Exports: `./message-thread` > `index.ts`, `./message-thread-root` > `message-thread.vue`, `./message-thread-item`, `./message-thread-group` > their `.vue` files.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `type` | `'reply' \| 'note' \| 'event'` | `'reply'` | What the item is: a public reply, an internal note only agents read, or a system event line. |
| `author` | `string` | `''` | Name of who wrote the message, shown in the header and read in the item's accessible name. |
| `avatarSrc` | `string` | `''` | Image URL of the author's avatar. Empty shows the initials of `author`. |
| `from` | `'customer' \| 'agent'` | `'customer'` | Whether the author is the customer or an agent; shown as the role beside the name. |
| `channel` | `'email' \| 'chat' \| 'phone' \| 'web' \| 'api'` | `undefined` | How a reply came in or went out, shown as `via Email` with its glyph. Unset shows no channel. |
| `timestamp` | `string \| number \| Date` | `undefined` | When the item was sent: an ISO string, an epoch in milliseconds or a `Date`, rendered by `Timestamp`. |
| `to` | `string[]` | `[]` | Email addresses the reply was sent to, shown on the recipients line. |
| `cc` | `string[]` | `[]` | Email addresses copied on the reply, shown on the recipients line. |

## MessageThread.Item

Import: `import MessageThreadItem from '@aziontech/ui/message-thread-item'`

one item of the thread, an `li`.
- `type="reply"` and `type="note"`: an `article` card. Header, three columns: the author's `Avatar` (`medium`, decorative, initials from `author` when `avatarSrc` is empty) at the inline start; in the middle a wrapping meta block of the identity (the name `__author`, the role `Customer` / `Agent` `__role`, the channel `via Email` with its glyph `__channel`, replies only) followed by the sent `Timestamp` (`__time`); and the `actions` slot (`__actions`) at the inline end, outside the meta block, so it never wraps away from the first line. Under the header, for a reply with recipients, a line `To: …` and `Cc: …` (`__recipients`, one `To` and one `Cc` line, the address list isolated). Then the body (`__content`, the default slot), the quoted-text toggle and region (`__quoted-toggle`, `__quoted`) when the `quoted` slot is given, and the `attachments` slot (`__attachments`).
- `type="note"` adds a band across the top of the card (`__note`): a lock glyph and the words `Internal note`, on the warning fill. Channel and recipients are not shown on a note.
- `type="event"`: no card, no article; one muted line (`__event`) with a history glyph, the default slot (the sentence) and the `Timestamp`. Author, avatar, role, channel, recipients, `quoted`, `attachments` and `actions` are not rendered.
- Props: see the table below (`MessageThreadItemProps`).
- v-model: `v-model:quotedOpen`: `boolean`, `defineModel('quotedOpen')`, default `false`, emits `update:quotedOpen`. The quoted-text toggle flips it.
- Slots: `default`: the body (plain text keeps its line breaks, or composed content); `actions`: a Reply `IconButton` and a More `DropdownMenu` (Forward, …) at the end of the header; `attachments`: a read-only `FileTokenGroup` or `FilePreview`s under the body; `quoted`: the earlier messages an email quotes, hidden until the toggle opens it.
- `data-testid` fallback `message-thread-item`; `data-slot="message-thread-item"`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `type` | `'reply' \| 'note' \| 'event'` | `'reply'` | What the item is: a public reply, an internal note only agents read, or a system event line. |
| `author` | `string` | `''` | Name of who wrote the message, shown in the header and read in the item's accessible name. |
| `avatarSrc` | `string` | `''` | Image URL of the author's avatar. Empty shows the initials of the author. |
| `from` | `'customer' \| 'agent'` | `'customer'` | Whether the author is the customer or an agent; shown as the role beside the name. |
| `channel` | `'email' \| 'chat' \| 'phone' \| 'web' \| 'api'` | `undefined` | How a reply came in or went out, shown as "via Email" with its glyph. Unset shows no channel. |
| `timestamp` | `string \| number \| Date` | `undefined` | When the item was sent: an ISO string, an epoch in milliseconds or a Date, rendered by Timestamp. |
| `to` | `string[]` | `[]` | Email addresses the reply was sent to, shown on the recipients line. |
| `cc` | `string[]` | `[]` | Email addresses copied on the reply, shown on the recipients line. |
| `quotedOpen` | `boolean` | `false` | Two-way value (`v-model:quotedOpen`). |

## MessageThread.Group

Import: `import MessageThreadGroup from '@aziontech/ui/message-thread-group'`

a run of items collapsed behind one button, an `li`.
- Closed: a `Button` (`variant="outline"`, `size="small"`, `__toggle`) reading `Show {count} earlier messages`, centred between two hairlines. It reveals and is then replaced, like a load-more button, so it carries no `aria-expanded` or `aria-controls`; focus moves into what it revealed.
- Open: a nested `ol` (`role="list"`, `__list`, named `Earlier messages`) holding the default slot. Opening moves focus to the first item's `article` (or `li` for an event) inside it, so a keyboard or screen reader user lands on the first revealed message.
- Props: `count?: number` (default `0`: how many items the group holds, read in the button; `0` reads `Show earlier messages`).
- v-model: `v-model:open`: `boolean`, `defineModel('open')`, default `false`, emits `update:open`.
- Slots: `default`: the hidden `MessageThread.Item`s.
- `data-testid` fallback `message-thread-group`; `data-slot="message-thread-group"`; `data-state="open|closed"`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `count` | `number` | `0` | How many items the group holds, read in the button. 0 reads "Show earlier messages". |
| `open` | `boolean` | `false` | Two-way value (`v-model:open`). |
