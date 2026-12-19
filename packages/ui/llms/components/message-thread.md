---
title: "Message Thread"
description: "The conversation of a support ticket, oldest first, as Help Scout, Front, Plain and the Zendesk Agent Workspace show it: each message names its author (avatar, name, customer or agent), the channel it came by, when it…"
import: "@aziontech/ui/message-thread"
structure: composition
stability: preview
url: https://design.azion.run/components/message-thread
md_url: https://design.azion.run/components/message-thread.md
json_url: https://design.azion.run/components/message-thread.json
---

# Message Thread

> The conversation of a support ticket, oldest first, as Help Scout, Front, Plain and the Zendesk Agent Workspace show it: each message names its author (avatar, name, customer or agent), the channel it came by, when it was sent and, for email, who received it; then the body, the attachments and the quoted previous messages behind a toggle. Three types of item share the list: a public reply, an internal note (a warning band labelled "Internal note", so it never reads as a reply sent to the customer), and a system event line ("Jane Doe changed status to Pending"). A long middle collapses behind "Show 6 earlier messages". It is not `ChatMessage`, which is the generative AI chat.

- Import (dot notation): `import MessageThread from '@aziontech/ui/message-thread'`
- Root only (tree-shakeable): `import MessageThreadRoot from '@aziontech/ui/message-thread-root'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- API as JSON: [message-thread.json](message-thread.json)

## Usage

```vue
<script setup>
  import MessageThread from '@aziontech/ui/message-thread'
  import FileTokenGroup from '@aziontech/ui/file-token-group'
  import IconButton from '@aziontech/ui/icon-button'

  const attachments = [{ file: { name: 'invoice-1042.pdf', size: 84000 } }]
</script>

<template>
  <MessageThread aria-label="Ticket 1042 conversation">
    <MessageThread.Item
      author="Alex Morgan"
      from="customer"
      channel="email"
      timestamp="2026-11-20T09:12:00Z"
      :to="['support@example.com']"
      :cc="['sam.lee@example.com']"
    >
      I was charged twice for the November invoice. Can you refund one of them?
      <template #attachments>
        <FileTokenGroup
          :items="attachments"
          readonly
        />
      </template>
      <template #quoted>On Nov 18, Acme Support wrote: Your invoice is ready.</template>
    </MessageThread.Item>
    <MessageThread.Group :count="2">
      <MessageThread.Item
        author="Jane Doe"
        from="agent"
        channel="email"
        timestamp="2026-11-20T10:02:00Z"
      >
        Thanks, Alex. I am checking the payment with our billing team.
      </MessageThread.Item>
      <MessageThread.Item
        type="note"
        author="Jane Doe"
        from="agent"
        timestamp="2026-11-20T10:05:00Z"
      >
        Duplicate charge confirmed in the billing console.
      </MessageThread.Item>
    </MessageThread.Group>
    <MessageThread.Item
      type="event"
      timestamp="2026-11-20T10:06:00Z"
    >
      Jane Doe changed status to Pending
    </MessageThread.Item>
    <MessageThread.Item
      author="Jane Doe"
      from="agent"
      channel="email"
      timestamp="2026-11-20T11:30:00Z"
    >
      The refund is on its way and will reach your card in 5 to 10 business days.
      <template #actions>
        <IconButton
          icon="az az-reply"
          variant="ghost"
          aria-label="Reply"
        />
      </template>
    </MessageThread.Item>
  </MessageThread>
</template>
```

Tree-shaking alternative: the standalone root and each part from its own entry:

```vue
<script setup>
  import MessageThread from '@aziontech/ui/message-thread-root'
  import MessageThreadItem from '@aziontech/ui/message-thread-item'
  import MessageThreadGroup from '@aziontech/ui/message-thread-group'
</script>
```

## When to use

- The conversation on a support ticket or a customer case: the customer's emails and chats, the agents' replies, the internal notes agents leave each other, and the status changes in between.
- An email-style message history where each message shows its sender, recipients (To, Cc), channel, attachments and the quoted text of earlier messages.
- A ticket that mixes public replies and private notes, where an agent must see at a glance which messages the customer can read.

## When not to use

- A chat with the generative AI assistant: `chat-message` inside `conversation`.
- A log of what happened to a resource, with no messages (deploys, status changes, audit entries): the Timeline component planned.
- A single notice on a page: `alert`.
- Comments on a code line or a review: not this component; it carries support semantics (channels, recipients, internal notes).

## Do

- Render the items oldest first; the newest message sits at the end, next to the reply composer.
- Put every message after the first two and before the last three in a `MessageThread.Group` once a thread holds more than eight, so the newest messages stay in view.
- Pass `count` on the Group with the number of items it holds; the button reads it.
- Use `type="note"` for anything only agents can read; never colour a reply to make it look private.
- Put the text of earlier messages that an email quotes in the `quoted` slot, not in the body, so the reader sees only what is new.
- Keep the `actions` slot short: Reply as an `IconButton`, Forward and the rest as items of a More `DropdownMenu`.
- Write an event line as one short sentence that names who did what ("Jane Doe changed status to Pending").

## Related

- [chat-message](chat-message.md): the AI conversation turn (`from: user | assistant | system`, feedback thumbs, regenerate). A ticket has customers and agents, notes, channels and recipients instead.
- Timeline: an activity log of events; a thread interleaves a few event lines between messages.
- [timestamp](timestamp.md): the sent time of each item; it opens the full date in every zone.
- [avatar](avatar.md): the author's picture or initials.
- [file-token-group](file-token-group.md), `file-preview`: the attachments composed into an item's `attachments` slot.
- [icon-button](icon-button.md), `dropdown-menu`: the Reply button and the More menu (Forward, …) composed into an item's `actions` slot.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `timestampFormat` | `'relative' \| 'local' \| 'utc' \| 'time'` | `'relative'` | How every item's sent time reads: `relative` (`2 hours ago`, the default, so the header stays short; the Timestamp details give the full date), `local` date and time, `utc`, or `time` (hour and minute only) — Timestamp's own union. |
| `loading` | `boolean` | `false` | Shows three placeholder messages in place of the items while the thread loads, and marks it busy. |
| `ariaLabel` | `string` | `''` | Accessible name of the list. Empty uses the locale catalog (`Conversation`). |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The `MessageThread.Item` and `MessageThread.Group` children, oldest first. Not rendered while `loading`. |

### Parts

Props, events and slots of each part: [message-thread/api.md](message-thread/api.md).

- `MessageThread.Item`: `@aziontech/ui/message-thread-item`
- `MessageThread.Group`: `@aziontech/ui/message-thread-group`

## States

- Root: `data-testid` fallback `message-thread`, `data-slot="message-thread"`, `data-loading` and `aria-busy="true"` while `loading`; `data-timestamp-format` mirrors `timestampFormat`.
- Loading: three `li` placeholders (`__placeholder`), each an avatar circle and two text lines built from `Skeleton`, in place of the slot. When `loading` turns on, `Loading conversation` is announced through `useAnnouncer`; when it turns off, `Conversation loaded`.
- No empty state (`emptyTitle` is not taken, the second exception to § 3.7): a ticket always holds its first message; an app with nothing to show renders `EmptyState` instead of the thread.
- Item: `data-type` (`reply` | `note` | `event`), `data-from` (`customer` | `agent`, not on events), `data-channel` when `channel` is set. The quoted region (`__quoted`) carries `data-state` (`open` | `closed`).
- Group: `data-state` (`open` | `closed`).
- Quoted region: always rendered once the `quoted` slot is given, with the `hidden` attribute while closed, so the toggle's `aria-controls` always points at an element.
- States the thread does not own: `disabled`, `readonly` and `invalid` do not apply (the items are display-only; the controls in `actions` carry their own); there is no `error` / `retry` either. The thread is one region of a ticket page that loads the ticket as a whole, so a failed load is the page's own state (an `Alert` or `EmptyState` with Try again in place of the thread), as the `detail` blocks do. the thread keeps only its `loading`.
- Invalid or missing `timestamp`: the item shows no time (Timestamp is not rendered) and its accessible name is the author alone.

## Accessibility

- Structure: the root is an `ol` with `role="list"` (kept under `list-style: none`), named by `ariaLabel` or `Conversation`; each Item is an `li`. A reply or note is an `article` named by `aria-labelledby`: for a note the `Internal note` band, then the author name, then the Timestamp's text, so every message has a unique name ("Internal note Jane Doe Nov 20, 2026, 10:05 AM"). An event line is plain text in its `li`. It is a list of articles, not the APG Feed pattern (`role="feed"`): the thread does not load more as the reader scrolls; it collapses its middle behind a Group button instead.
- Never colour alone: a note carries the visible words `Internal note` and a lock glyph; the role is written (`Customer`, `Agent`); the channel is written beside its glyph. Every glyph is `aria-hidden`.
- The avatar is decorative (`aria-hidden`): the name beside it is the text.
- Keyboard map: `Tab` moves through the controls in reading order, each Timestamp, the item's actions, the quoted-text toggle, links and attachments in the content, the Group button. `Enter` / `Space` activate. Opening a Group moves focus to the first revealed item (`tabindex="-1"` on its `article` or `li`); nothing else moves focus.
- Quoted text: the toggle follows the WAI-ARIA APG Disclosure (Show/Hide) pattern: a small ghost `IconButton` (ellipsis glyph) named `Show quoted text` / `Hide quoted text`, with `aria-expanded` and `aria-controls` pointing at the region (`useId`), which is `hidden` while closed.
- Group: the button is a native `Button` that reveals and is replaced (no `aria-expanded`); open, the nested list is named `Earlier messages` and focus is on its first item.
- Loading: `aria-busy="true"` on the list; the placeholders are `aria-hidden`; the start and end are announced through `useAnnouncer`.
- Touch target: the quoted toggle and the app's `IconButton`s are 32 px with a 44 px hit area on a coarse pointer; the Group button is a `Button` with the same hit area.

## Right-to-left

- Icons: lock, history, ellipsis and the channel glyphs (mail, comments, phone, globe, code) are not mirrored; the app's `az-reply` glyph mirrors through the stylesheet's directional set (there is no forward-mail glyph; Forward is a text item in the More menu).
- User data: the author name renders in `bdi` and the address list inside Unicode isolates (U+2068 … U+2069); the body is `dir="auto"` so a message written in another script keeps its own direction.

## Responsive

- Container queries: none. The header is a non-wrapping row of three columns (avatar, meta block, actions), top-aligned (`items-start`): the avatar and the actions line up with the first line of the meta block, which is vertically centred against the avatar while it is one line tall. Only the meta block wraps.
- Narrow: there is no breakpoint; at any width, and with every `timestampFormat` (a full `local` or `utc` date is the longest), the header wraps word by word and never letter by letter. The avatar and the `actions` stay on the first line at the inline start and end (they never shrink). The meta block between them takes the remaining width and wraps: the identity grows to fill its line, so on a wide card the time sits at the inline end next to the actions; when the identity and the time do not fit on one line, the time moves under the name, at the inline start. Inside the identity, the name, the role and the channel are separate pieces: the role and the channel never break inside (`whitespace-nowrap`) and move to the next line as a whole, and the name breaks only between words, unless one word is wider than the whole meta block (then it breaks inside that word, `[overflow-wrap:anywhere]`, which also lowers its min-content width so the card never overflows). The time text wraps at its spaces.
- Recipients wrap address by address; long words and URLs in the body break (`break-words`).
- Checked in a styled suite: at 280, 320 and 390 px, with `timestampFormat` `local` and `utc`, under `dir="ltr"` and `dir="rtl"`, nothing overflows the card, the name is never narrower than its longest word, and the actions stay on the avatar's line.
- Touch: every control is a `Button` or `IconButton` with a 44 px hit area on `pointer: coarse`; nothing appears only on hover.
- Reflow: no horizontal scroll at 320 px and 200 % zoom; attachments wrap inside their own group.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `messageThread.label` | `Conversation` | `ariaLabel` |
| `messageThread.loading` | `Loading conversation` | — |
| `messageThread.loaded` | `Conversation loaded` | — |
| `messageThread.customer` | `Customer` | — |
| `messageThread.agent` | `Agent` | — |
| `messageThread.via` | `via {channel}` | — |
| `messageThread.email` | `Email` | — |
| `messageThread.chat` | `Chat` | — |
| `messageThread.phone` | `Phone` | — |
| `messageThread.web` | `Web form` | — |
| `messageThread.api` | `API` | — |
| `messageThread.internalNote` | `Internal note` | — |
| `messageThread.to` | `To: {addresses}` | — |
| `messageThread.cc` | `Cc: {addresses}` | — |
| `messageThread.showQuoted` | `Show quoted text` | — |
| `messageThread.hideQuoted` | `Hide quoted text` | — |
| `messageThread.showEarlier` | `{ one: 'Show {count} earlier message', other: 'Show {count} earlier messages' }` (plural forms) | — |
| `messageThread.showEarlierAll` | `Show earlier messages` | — |
| `messageThread.earlier` | `Earlier messages` | — |

- Formatting: the sent time goes through `Timestamp` (`Intl` in the provider's locale and time zone); `showEarlier` is a plural forms object; `useLocale` picks the form for `count` with `Intl.PluralRules` and formats the count in the provider locale, as `FileTokenGroup`'s `showMore` does. `{addresses}` is the list joined with `Intl.ListFormat` (`useLocale().formatList`, `type: 'unit'`) in the provider locale and wrapped in Unicode isolates (U+2068 … U+2069), the text form of `bdi`, so the addresses keep their order. Addresses and names are not translated.

## Examples

12 examples: Default, Reply, Note, Event, Loading, Email, Chat, Phone, Web, Via API, Quoted text, Earlier messages. Each one with its summary and code: [message-thread/examples.md](message-thread/examples.md).
