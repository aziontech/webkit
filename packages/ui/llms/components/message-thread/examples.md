# Message Thread examples

> Every example of [Message Thread](../message-thread.md).

Each example ships in `@aziontech/ui`: open its file for the code.

## Default

Use the thread for a support ticket: the customer's email with its recipients, an attachment and the quoted invoice behind the ellipsis toggle, a status event line, and the agent's reply with a Reply button and a More menu holding Forward.

File: `examples/message-thread/default.vue`

## Types

### Reply

Use `type="reply"` (the default) for a public message the customer reads, here a customer reply that came in by chat.

File: `examples/message-thread/reply.vue`

### Note

Use `type="note"` for an internal note only agents read: it sits on a warning band labelled Internal note, and shows no channel.

File: `examples/message-thread/note.vue`

### Event

Use `type="event"` for a system event line, such as an assignment or a status change: one muted line with no card, author or avatar.

File: `examples/message-thread/event.vue`

## States

### Loading

Use `loading` while the ticket loads: three placeholder messages show and the list is marked busy.

File: `examples/message-thread/loading.vue`

## Content

### Email

Use `channel="email"` for a reply sent by email: it is written beside its glyph, with the To recipients under the header.

File: `examples/message-thread/email.vue`

### Chat

Use `channel="chat"` for a reply sent from the chat on the site, written beside its glyph.

File: `examples/message-thread/chat.vue`

### Phone

Use `channel="phone"` for an agent's call summary, written beside its glyph.

File: `examples/message-thread/phone.vue`

### Web

Use `channel="web"` for a message sent from a web form, such as the contact form, written beside its glyph.

File: `examples/message-thread/web.vue`

### Via API

Use `channel="api"` for a message created through the API, such as by a monitoring integration, written beside its glyph.

File: `examples/message-thread/api.vue`

### Quoted text

Use the `quoted` slot for the history an email reply quotes: it starts closed, bound with `v-model:quoted-open`, and the ellipsis toggle shows and hides it.

File: `examples/message-thread/with-quoted-text.vue`

## Behavior

### Earlier messages

Use `MessageThread.Group` to fold the middle of a long thread: in a ten-message thread the middle six sit in a closed group, and Show 6 earlier messages reveals them and moves focus to the first.

File: `examples/message-thread/with-earlier-messages.vue`
