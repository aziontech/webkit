# DetailTicket API (`detail/detail-ticket`)

> The sections of [DetailTicket](../detail-ticket.md) this page holds in full: Building blocks.

## Building blocks

### A. Page heading — `ConfigProvider`, `PageHeader`, `StatusIndicator`, `PriorityTag`, `Countdown`, `Skeleton` (required)

`PageHeader` at the small size: the subject is the page's only h1. Its `meta` slot holds the ticket number (`#4812`), the status as a `StatusIndicator` (New warning, since it waits for triage; Open info; Pending and On hold neutral; Solved success, the colours of the inbox), a small `PriorityTag` and the next SLA target as a small `Countdown` labelled `Next reply`, paused while the ticket is Pending or On hold and gone once it is Solved. While the ticket loads the title reads `Ticket` and a `Skeleton` line stands in for the meta. `ConfigProvider` only fixes the clock (`now`) for a preview, a test or a server render; with no `now` the countdown reads the real clock.

### B. Header actions — `Avatar`, `Button`, `DropdownMenuRoot`, `DropdownMenuTrigger`, `DropdownMenuGroup`, `DropdownMenuItem`, `IconButton` (required)

`parts/ticket-header-actions.vue` in the header's `actions` slot. First the collision indicator: one small `Avatar` with presence for each teammate who has the ticket open (up to three) and the words `Sam Lee is viewing` (`Sam Lee and 1 other are viewing`), a polite status; on a phone the words are read but not drawn. Then Merge, an outline `Button`, and More, an outline `IconButton` that opens a menu in two groups: Copy link and Print, then Mark as spam and Delete ticket. Every menu action emits `ticket-action`; the app asks before it deletes or marks as spam.

### C. Conversation — `Subheader`, `MessageThread`, `MessageThreadItem`, `FileTokenGroup` (required)

`parts/ticket-conversation.vue` under a `Subheader` titled Conversation: one `MessageThread` named `Ticket 4812 conversation`, oldest first. Each item (`parts/ticket-message.vue`) is a `MessageThreadItem` with its author's photo when the requester or an agent of that name has one: customer and agent replies with their channel and recipients, internal notes on their warning band, and system events as one muted line (assigned, status changed). A reply's files are a read-only horizontal `FileTokenGroup` in its `attachments` slot, and the earlier email it quotes goes in its `quoted` slot behind the toggle. A thread of more than eight items keeps the first two and the last three in view and collapses the rest into one `MessageThread.Group` (`Show 5 earlier messages`).

### D. Composer — `ToggleGroup`, `Field`, `MultiSelect`, `Alert`, `MarkdownEditor`, `FileDropzone`, `Button` (required)

`parts/ticket-composer.vue` under the thread, in one bordered card with a hidden h2 that names the mode. A small `ToggleGroup` named Message type switches between Reply and Internal note. A reply shows `To: Alex Morgan <alex.morgan@example.com>` (the requester, fixed) and a Cc `Field` with a chips `MultiSelect` of teammates' addresses that also takes a typed address (`Add "…"`). An internal note hides the recipients, turns the card's edge to `--warning-border` and says `Only your team can see internal notes.` beside a lock glyph, in words, tied to the editor with `aria-describedby`. The `MarkdownEditor` holds the draft (the text over its formatting toolbar, @mentions of teammates), and the composer's attach, Insert response and send controls sit in its `footer` slot, on the toolbar row inside the box. Files dragged onto the card attach through an overlay `FileDropzone`. A failed send shows a small danger `Alert` with Try again above the editor and keeps the draft. A solved ticket shows `This ticket is solved. Reopen it to reply to the customer or add a note.` with an outline Reopen `Button` in place of the editor.

### E. Composer footer — `FileTokenGroup`, `Tooltip`, `IconButton`, `DropdownMenuRoot`, `DropdownMenuTrigger`, `DropdownMenuItem`, `Button`, `SplitButton` (required)

`parts/composer-footer.vue` in the editor's `footer` slot. The attached files first, as a removable horizontal `FileTokenGroup` on their own line. Then Attach files (a ghost `IconButton` with its `Tooltip`, opening the system picker through `useFilePicker`), Insert response (a ghost `Button` opening a menu of saved replies; picking one appends its text to the draft) and, at the inline end, `SplitButton` Send with Send and set Pending and Send and set Solved, or Add note (a secondary `Button` with a lock glyph) for a note. Send and Add note are disabled while the draft holds no text and no file. `⌘ Enter` (`Ctrl Enter` off Apple) sends the reply or adds the note while focus is in the composer and the draft can go; the key shows in a `Kbd` beside Send and inside Add note (which also carries `aria-keyshortcuts`), and all of it follows the keyboard-shortcuts switch.

### F. Properties — `Card`, `Field`, `Select`, `Avatar`, `MultiSelect`, `Skeleton` (required)

`parts/ticket-properties.vue`, the first card of the side column, titled Properties: one `Field` with a `Select` each for Status, Priority, Type and Group, then Assignee (the assignee's small `Avatar` with presence beside a `Select` of the agents, each with their presence in muted text, and Unassigned first) and Tags (a chips `MultiSelect` that also takes a new tag). Every change emits `property-change` with the field and its new value right away, as help desks do; there is no Save button. While the ticket loads the card shows six `Skeleton` rows.

### G. Requester — `Card`, `Avatar`, `Button`, `Skeleton` (required)

`parts/ticket-requester.vue`, titled Requester: the customer's `Avatar`, name and email, their organization and how many other tickets they opened (`4 other tickets`), then View customer profile: a `Link` to the requester's `profileHref` (the route comes from the app, so it shows its address and opens in a new tab with Cmd or Ctrl), which also emits `open-customer` so a router can take the click; with no `profileHref` it is a link `Button` that only emits it.

### H. Activity — `Card`, `Timeline` (required)

`parts/ticket-activity.vue`, titled Activity: a small `Timeline` of what happened to the ticket, newest first, grouped by the day label the app formats (`Today`, `Yesterday`), with relative times; an SLA warning or an urgent priority carries its severity on the marker.

### I. Load failure — `Alert` (conditional)

A danger `Alert` with Try again takes the place of the page body; the header stays with the title `Ticket`.

### J. Not found — `EmptyState` (conditional)

With no `ticket`, no `loading` and no `error`, the header keeps the title `Ticket` and an `EmptyState` reads Ticket not found.
