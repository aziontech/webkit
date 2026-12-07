# Message Thread

> The conversation of a support ticket, oldest first, as Help Scout, Front, Plain and the Zendesk Agent Workspace show it: each message names its author (avatar, name, customer or agent), the channel it came by, when it was sent and, for email, who received it; then the body, the attachments and the quoted previous messages behind a toggle. Three types of item share the list: a public reply, an internal note (a warning band labelled "Internal note", so it never reads as a reply sent to the customer), and a system event line ("Jane Doe changed status to Pending"). A long middle collapses behind "Show 6 earlier messages". It is not `ChatMessage`, which is the generative AI chat (decision SUP-03).

- Import: `import MessageThreadRoot from '@aziontech/ui/message-thread-root'`
- Compound import (dot notation, not tree-shakeable): `import MessageThread from '@aziontech/ui/message-thread'`
- Category: content · Surface: app · Structure: composition
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- API as JSON: [message-thread.json](message-thread.json)

## When to use

- The conversation on a support ticket or a customer case: the customer's emails and chats, the agents' replies, the internal notes agents leave each other, and the status changes in between.
- An email-style message history where each message shows its sender, recipients (To, Cc), channel, attachments and the quoted text of earlier messages.
- A ticket that mixes public replies and private notes, where an agent must see at a glance which messages the customer can read.

## Do

- Render the items oldest first; the newest message sits at the end, next to the reply composer.
- Put every message after the first two and before the last three in a `MessageThread.Group` once a thread holds more than eight, so the newest messages stay in view.
- Pass `count` on the Group with the number of items it holds; the button reads it.
- Use `type="note"` for anything only agents can read; never colour a reply to make it look private.
- Put the text of earlier messages that an email quotes in the `quoted` slot, not in the body, so the reader sees only what is new.
- Keep the `actions` slot short: Reply as an `IconButton`, Forward and the rest as items of a More `DropdownMenu`.
- Write an event line as one short sentence that names who did what ("Jane Doe changed status to Pending").

## Don’t

- A chat with the generative AI assistant → `chat-message` inside `conversation`.
- A log of what happened to a resource, with no messages (deploys, status changes, audit entries) → the Timeline component planned in SUP-01.
- A single notice on a page → `alert`.
- Comments on a code line or a review → not this component; it carries support semantics (channels, recipients, internal notes).
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [chat-message](chat-message.md) — the AI conversation turn (`from: user | assistant | system`, feedback thumbs, regenerate). A ticket has customers and agents, notes, channels and recipients instead (SUP-03).
- Timeline (planned in SUP-01) — an activity log of events; a thread interleaves a few event lines between messages.
- [timestamp](timestamp.md) — the sent time of each item; it opens the full date in every zone.
- [avatar](avatar.md) — the author's picture or initials.
- [file-token-group](file-token-group.md), `file-preview` — the attachments composed into an item's `attachments` slot.
- [icon-button](icon-button.md), `dropdown-menu` — the Reply button and the More menu (Forward, …) composed into an item's `actions` slot.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `timestampFormat` | `TimestampFormat` | `'relative'` | false | How every item's sent time reads: `relative` (`2 hours ago`, the default, so the header stays short; the Timestamp details give the full date), `local` date and time, `utc`, or `time` (hour and minute only) — Timestamp's own union. |
| `loading` | `boolean` | `false` | false | Shows three placeholder messages in place of the items while the thread loads, and marks it busy. |
| `ariaLabel` | `string` | `''` | false | Accessible name of the list. Empty uses the locale catalog (`Conversation`). |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The `MessageThread.Item` and `MessageThread.Group` children, oldest first. Not rendered while `loading`. |

## Sub-component imports

- `@aziontech/ui/message-thread-item`
- `@aziontech/ui/message-thread-group`

## Sub-components

Compound API through `index.ts` (`MessageThread.Item`, `MessageThread.Group`); standalone entries
`message-thread-root`, `message-thread-item`, `message-thread-group`. The root provides
`{ timestampFormat }` (`injection-key.ts`, `MessageThreadInjectionKey`, type `MessageThreadContext`);
`useMessageThreadContext()` (`composables/use-message-thread-context.ts`, a public named export of `index.ts`
with its type, `CODE_QUALITY.md` § 3.5 point 6, so an app can write its own context-aware part) throws outside a `MessageThread`, so a part rendered loose fails loudly.

The root is an `ol` (`role="list"`): every Item is an `li`, and a Group is an `li` holding a nested
`ol` of its Items once open. The parts never read their slot vnodes.

- `message-thread-item/message-thread-item.vue` — one item of the thread, an `li`.
  - `type="reply"` and `type="note"`: an `article` card. Header, three columns: the author's `Avatar` (`medium`, decorative, initials from `author` when `avatarSrc` is empty) at the inline start; in the middle a wrapping meta block of the identity (the name `__author`, the role `Customer` / `Agent` `__role`, the channel `via Email` with its glyph `__channel`, replies only) followed by the sent `Timestamp` (`__time`); and the `actions` slot (`__actions`) at the inline end, outside the meta block, so it never wraps away from the first line. Under the header, for a reply with recipients, a line `To: …` and `Cc: …` (`__recipients`, one `To` and one `Cc` line, the address list isolated). Then the body (`__content`, the default slot), the quoted-text toggle and region (`__quoted-toggle`, `__quoted`) when the `quoted` slot is given, and the `attachments` slot (`__attachments`).
  - `type="note"` adds a band across the top of the card (`__note`): a lock glyph and the words `Internal note`, on the warning fill. Channel and recipients are not shown on a note.
  - `type="event"`: no card, no article; one muted line (`__event`) with a history glyph, the default slot (the sentence) and the `Timestamp`. Author, avatar, role, channel, recipients, `quoted`, `attachments` and `actions` are not rendered.
  - Props: see the table below (`MessageThreadItemProps`).
  - v-model: `v-model:quotedOpen` — `boolean`, `defineModel('quotedOpen')`, default `false`, emits `update:quotedOpen`. The quoted-text toggle flips it.
  - Slots: `default` — the body (plain text keeps its line breaks, or composed content); `actions` — a Reply `IconButton` and a More `DropdownMenu` (Forward, …) at the end of the header; `attachments` — a read-only `FileTokenGroup` or `FilePreview`s under the body; `quoted` — the earlier messages an email quotes, hidden until the toggle opens it.
  - `data-testid` fallback `message-thread-item`; `data-slot="message-thread-item"`.
- `message-thread-group/message-thread-group.vue` — a run of items collapsed behind one button, an `li`.
  - Closed: a `Button` (`variant="outline"`, `size="small"`, `__toggle`) reading `Show {count} earlier messages`, centred between two hairlines. It reveals and is then replaced, like a load-more button, so it carries no `aria-expanded` or `aria-controls`; focus moves into what it revealed.
  - Open: a nested `ol` (`role="list"`, `__list`, named `Earlier messages`) holding the default slot. Opening moves focus to the first item's `article` (or `li` for an event) inside it, so a keyboard or screen reader user lands on the first revealed message.
  - Props: `count?: number` (default `0` — how many items the group holds, read in the button; `0` reads `Show earlier messages`).
  - v-model: `v-model:open` — `boolean`, `defineModel('open')`, default `false`, emits `update:open`.
  - Slots: `default` — the hidden `MessageThread.Item`s.
  - `data-testid` fallback `message-thread-group`; `data-slot="message-thread-group"`; `data-state="open|closed"`.

Exported types: `MessageThreadProps`, `MessageThreadItemProps`, `MessageThreadGroupProps`,
`MessageThreadItemType` (`'reply' | 'note' | 'event'`), `MessageThreadFrom`
(`'customer' | 'agent'`), `MessageThreadChannel` (`'email' | 'chat' | 'phone' | 'web' | 'api'`),
`MessageThreadContext`; `timestampFormat` reuses `TimestampFormat` exported by `timestamp`. Composed DS components: `timestamp`, `avatar`, `icon-button`, `button`,
`skeleton`.

```
packages/ui/src/components/content/message-thread/
├── message-thread.vue
├── message-thread.test.ts
├── index.ts
├── injection-key.ts
├── composables/use-message-thread-context.ts
├── message-thread-item/message-thread-item.vue
└── message-thread-group/message-thread-group.vue
```

Exports: `./message-thread` → `index.ts`, `./message-thread-root` → `message-thread.vue`,
`./message-thread-item`, `./message-thread-group` → their `.vue` files.

#### MessageThread.Item props

| Prop        | Type                                             | Default      | Required | JSDoc                                                                                                 |
| ----------- | ------------------------------------------------ | ------------ | -------- | ----------------------------------------------------------------------------------------------------- |
| `type`      | `'reply' \| 'note' \| 'event'`                   | `'reply'`    | false    | What the item is: a public reply, an internal note only agents read, or a system event line.          |
| `author`    | `string`                                         | `''`         | false    | Name of who wrote the message, shown in the header and read in the item's accessible name.            |
| `avatarSrc` | `string`                                         | `''`         | false    | Image URL of the author's avatar. Empty shows the initials of `author`.                               |
| `from`      | `'customer' \| 'agent'`                          | `'customer'` | false    | Whether the author is the customer or an agent; shown as the role beside the name.                    |
| `channel`   | `'email' \| 'chat' \| 'phone' \| 'web' \| 'api'` | `undefined`  | false    | How a reply came in or went out, shown as `via Email` with its glyph. Unset shows no channel.         |
| `timestamp` | `string \| number \| Date`                       | `undefined`  | false    | When the item was sent: an ISO string, an epoch in milliseconds or a `Date`, rendered by `Timestamp`. |
| `to`        | `string[]`                                       | `[]`         | false    | Email addresses the reply was sent to, shown on the recipients line.                                  |
| `cc`        | `string[]`                                       | `[]`         | false    | Email addresses copied on the reply, shown on the recipients line.                                    |

## States

- Root: `data-testid` fallback `message-thread`, `data-slot="message-thread"`, `data-loading` and `aria-busy="true"` while `loading`; `data-timestamp-format` mirrors `timestampFormat`.
- Loading: three `li` placeholders (`__placeholder`), each an avatar circle and two text lines built from `Skeleton`, in place of the slot. When `loading` turns on, `Loading conversation` is announced through `useAnnouncer`; when it turns off, `Conversation loaded`.
- No empty state (`emptyTitle` is not taken, the second exception to § 3.7): a ticket always holds its first message; an app with nothing to show renders `EmptyState` instead of the thread.
- Item: `data-type` (`reply` | `note` | `event`), `data-from` (`customer` | `agent`, not on events), `data-channel` when `channel` is set. The quoted region (`__quoted`) carries `data-state` (`open` | `closed`).
- Group: `data-state` (`open` | `closed`).
- Quoted region: always rendered once the `quoted` slot is given, with the `hidden` attribute while closed, so the toggle's `aria-controls` always points at an element.
- States the thread does not own: `disabled`, `readonly` and `invalid` do not apply (the items are display-only; the controls in `actions` carry their own); there is no `error` / `retry` either. The thread is one region of a ticket page that loads the ticket as a whole, so a failed load is the page's own state (an `Alert` or `EmptyState` with Try again in place of the thread), as the `detail` blocks do. This is the explicit exception to the list state contract of `CODE_QUALITY.md` § 3.7, which is written for pickers and data lists that fetch and page their own rows; the thread keeps only its `loading`.
- Invalid or missing `timestamp`: the item shows no time (Timestamp is not rendered) and its accessible name is the author alone.

## Accessibility

- Structure: the root is an `ol` with `role="list"` (kept under `list-style: none`), named by `ariaLabel` or `Conversation`; each Item is an `li`. A reply or note is an `article` named by `aria-labelledby`: for a note the `Internal note` band, then the author name, then the Timestamp's text — so every message has a unique name ("Internal note Jane Doe Nov 20, 2026, 10:05 AM"). An event line is plain text in its `li`. It is a list of articles, not the APG Feed pattern (`role="feed"`): the thread does not load more as the reader scrolls; it collapses its middle behind a Group button instead.
- Never colour alone: a note carries the visible words `Internal note` and a lock glyph; the role is written (`Customer`, `Agent`); the channel is written beside its glyph. Every glyph is `aria-hidden`.
- The avatar is decorative (`aria-hidden`): the name beside it is the text.
- Keyboard map: `Tab` moves through the controls in reading order — each Timestamp, the item's actions, the quoted-text toggle, links and attachments in the content, the Group button. `Enter` / `Space` activate. Opening a Group moves focus to the first revealed item (`tabindex="-1"` on its `article` or `li`); nothing else moves focus.
- Quoted text: the toggle follows the WAI-ARIA APG Disclosure (Show/Hide) pattern: a small ghost `IconButton` (ellipsis glyph) named `Show quoted text` / `Hide quoted text`, with `aria-expanded` and `aria-controls` pointing at the region (`useId`), which is `hidden` while closed.
- Group: the button is a native `Button` that reveals and is replaced (no `aria-expanded`); open, the nested list is named `Earlier messages` and focus is on its first item.
- Loading: `aria-busy="true"` on the list; the placeholders are `aria-hidden`; the start and end are announced through `useAnnouncer`.
- Visible focus: the composed controls draw the ring token; the focused `article` after opening a Group draws `focus-visible:ring-2 focus-visible:ring-(--ring-color)`.
- Contrast: `--text-default` and `--text-muted` on `--bg-surface`, `--warning-foreground` on `--warning` — documented pairs in both themes.
- Touch target: the quoted toggle and the app's `IconButton`s are 32 px with a 44 px hit area on a coarse pointer; the Group button is a `Button` with the same hit area.

## Right-to-left

- Layout: logical utilities only (`ps-`, `border-s-2`, `text-start`); the avatar sits at the inline start and the actions at the inline end; the time sits at the inline end of the meta block when it fits beside the identity, and under the name at the inline start when it wraps; the quoted rule is on the inline-start edge.
- Icons: lock, history, ellipsis and the channel glyphs (mail, comments, phone, globe, code) are not mirrored; the app's `az-reply` glyph mirrors through the stylesheet's directional set (there is no forward-mail glyph; Forward is a text item in the More menu).
- Keyboard: no arrow keys.
- User data: the author name renders in `bdi` and the address list inside Unicode isolates (U+2068 … U+2069); the body is `dir="auto"` so a message written in another script keeps its own direction.

## Internationalization

| Key                            | English source                                                                                   | Override prop |
| ------------------------------ | ------------------------------------------------------------------------------------------------ | ------------- |
| `messageThread.label`          | `Conversation`                                                                                   | `ariaLabel`   |
| `messageThread.loading`        | `Loading conversation`                                                                           | —             |
| `messageThread.loaded`         | `Conversation loaded`                                                                            | —             |
| `messageThread.customer`       | `Customer`                                                                                       | —             |
| `messageThread.agent`          | `Agent`                                                                                          | —             |
| `messageThread.via`            | `via {channel}`                                                                                  | —             |
| `messageThread.email`          | `Email`                                                                                          | —             |
| `messageThread.chat`           | `Chat`                                                                                           | —             |
| `messageThread.phone`          | `Phone`                                                                                          | —             |
| `messageThread.web`            | `Web form`                                                                                       | —             |
| `messageThread.api`            | `API`                                                                                            | —             |
| `messageThread.internalNote`   | `Internal note`                                                                                  | —             |
| `messageThread.to`             | `To: {addresses}`                                                                                | —             |
| `messageThread.cc`             | `Cc: {addresses}`                                                                                | —             |
| `messageThread.showQuoted`     | `Show quoted text`                                                                               | —             |
| `messageThread.hideQuoted`     | `Hide quoted text`                                                                               | —             |
| `messageThread.showEarlier`    | `{ one: 'Show {count} earlier message', other: 'Show {count} earlier messages' }` (plural forms) | —             |
| `messageThread.showEarlierAll` | `Show earlier messages`                                                                          | —             |
| `messageThread.earlier`        | `Earlier messages`                                                                               | —             |

- Formatting: the sent time goes through `Timestamp` (`Intl` in the provider's locale and time zone); `showEarlier` is a plural forms object; `useLocale` picks the form for `count` with `Intl.PluralRules` and formats the count in the provider locale, as `FileTokenGroup`'s `showMore` does. `{addresses}` is the list joined with `Intl.ListFormat` (`useLocale().formatList`, `type: 'unit'`) in the provider locale and wrapped in Unicode isolates (U+2068 … U+2069), the text form of `bdi`, so the addresses keep their order. Addresses and names are not translated.

## Responsive

- Container queries: none. The header is a non-wrapping row of three columns (avatar, meta block, actions), top-aligned (`items-start`): the avatar and the actions line up with the first line of the meta block, which is vertically centred against the avatar while it is one line tall. Only the meta block wraps.
- Narrow: there is no breakpoint; at any width, and with every `timestampFormat` (a full `local` or `utc` date is the longest), the header wraps word by word and never letter by letter. The avatar and the `actions` stay on the first line at the inline start and end (they never shrink). The meta block between them takes the remaining width and wraps: the identity grows to fill its line, so on a wide card the time sits at the inline end next to the actions; when the identity and the time do not fit on one line, the time moves under the name, at the inline start. Inside the identity, the name, the role and the channel are separate pieces: the role and the channel never break inside (`whitespace-nowrap`) and move to the next line as a whole, and the name breaks only between words, unless one word is wider than the whole meta block (then it breaks inside that word, `[overflow-wrap:anywhere]`, which also lowers its min-content width so the card never overflows). The time text wraps at its spaces.
- Recipients wrap address by address; long words and URLs in the body break (`break-words`).
- Checked in a styled suite (`src/test/message-thread-header.test.ts`, with the theme): at 280, 320 and 390 px, with `timestampFormat` `local` and `utc`, under `dir="ltr"` and `dir="rtl"`, nothing overflows the card, the name is never narrower than its longest word, and the actions stay on the avatar's line.
- Touch: every control is a `Button` or `IconButton` with a 44 px hit area on `pointer: coarse`; nothing appears only on hover.
- Reflow: no horizontal scroll at 320 px and 200 % zoom; attachments wrap inside their own group.

## Examples

### Default

```vue
<script setup>
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import FileTokenGroup from '@aziontech/ui/file-token-group'
  import IconButton from '@aziontech/ui/icon-button'
  import MessageThread from '@aziontech/ui/message-thread'

  const attachments = [{ file: { name: 'invoice-1042.pdf', size: 84000, type: 'application/pdf' } }]
  const body =
    'Hi, I was charged twice for the November invoice. Can you refund one of the payments?\n\nThanks,\nAlex'
  const quoted = 'On Nov 18, 2026, Acme Billing wrote:\nYour invoice 1042 for $49.00 is ready.'
</script>

<template>
  <MessageThread aria-label="Ticket 1042 conversation">
    <MessageThread.Item
      author="Alex Morgan"
      from="customer"
      channel="email"
      timestamp="2026-11-08T09:12:00Z"
      :to="['support@example.com']"
      :cc="['sam.lee@example.com']"
    >
      {{ body }}
      <template #attachments>
        <FileTokenGroup
          :items="attachments"
          orientation="horizontal"
          readonly
        />
      </template>
      <template #quoted>{{ quoted }}</template>
    </MessageThread.Item>
    <MessageThread.Item
      type="event"
      timestamp="2026-11-08T09:40:00Z"
    >
      Jane Doe changed status to Pending
    </MessageThread.Item>
    <MessageThread.Item
      author="Jane Doe"
      from="agent"
      channel="email"
      timestamp="2026-11-08T10:02:00Z"
      :to="['alex.morgan@example.com']"
    >
      Hi Alex, thanks for letting us know. The refund for the second payment is on its way and will
      reach your card in 5 to 10 business days.
      <template #actions>
        <IconButton
          icon="az az-reply"
          variant="ghost"
          size="small"
          aria-label="Reply"
        />
        <DropdownMenu>
          <DropdownMenu.Trigger>
            <IconButton
              icon="az az-ellipsis"
              variant="ghost"
              size="small"
              aria-label="More actions"
            />
          </DropdownMenu.Trigger>
          <DropdownMenu.Group>
            <DropdownMenu.Item
              value="forward"
              label="Forward"
            />
            <DropdownMenu.Item
              value="copy-link"
              label="Copy link"
            />
          </DropdownMenu.Group>
        </DropdownMenu>
      </template>
    </MessageThread.Item>
  </MessageThread>
</template>
```

### Types

```vue
<script setup>
  import MessageThread from '@aziontech/ui/message-thread'
</script>

<template>
  <MessageThread aria-label="Ticket 2187 conversation">
    <MessageThread.Item
      type="reply"
      author="Priya Patel"
      from="customer"
      channel="chat"
      timestamp="2026-11-09T14:05:00Z"
    >
      My site returns a 502 error since this morning.
    </MessageThread.Item>
    <MessageThread.Item
      type="note"
      author="John Smith"
      from="agent"
      timestamp="2026-11-09T14:09:00Z"
    >
      The origin for acme-store is timing out. Escalating to the networking team.
    </MessageThread.Item>
    <MessageThread.Item
      type="event"
      timestamp="2026-11-09T14:10:00Z"
    >
      John Smith assigned the ticket to Networking
    </MessageThread.Item>
  </MessageThread>
</template>
```

### Channels

```vue
<script setup>
  import MessageThread from '@aziontech/ui/message-thread'
</script>

<template>
  <MessageThread aria-label="Messages by channel">
    <MessageThread.Item
      author="Alex Morgan"
      channel="email"
      timestamp="2026-11-07T08:00:00Z"
      :to="['support@example.com']"
    >
      Sent by email.
    </MessageThread.Item>
    <MessageThread.Item
      author="Sam Lee"
      channel="chat"
      timestamp="2026-11-07T09:00:00Z"
    >
      Sent from the chat on example.com.
    </MessageThread.Item>
    <MessageThread.Item
      author="Jane Doe"
      from="agent"
      channel="phone"
      timestamp="2026-11-07T10:00:00Z"
    >
      Call summary: the customer confirmed the new billing address.
    </MessageThread.Item>
    <MessageThread.Item
      author="Priya Patel"
      channel="web"
      timestamp="2026-11-07T11:00:00Z"
    >
      Sent from the contact form at example.com/support.
    </MessageThread.Item>
    <MessageThread.Item
      author="Acme Monitoring"
      channel="api"
      timestamp="2026-11-07T12:00:00Z"
    >
      Created through the API by the monitoring integration.
    </MessageThread.Item>
  </MessageThread>
</template>
```
