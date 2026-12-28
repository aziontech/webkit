# DetailCustomer API (`detail/detail-customer`)

> The sections of [DetailCustomer](../detail-customer.md) this page holds in full: Building blocks.

## Building blocks

### A. Page heading — `PageHeader`, `Avatar`, `Button`, `DropdownMenu`, `IconButton`, `Tooltip`

A medium `PageHeader` titled with the customer's name, the page's only h1, and their organization as the description. The icon slot holds a square medium `Avatar` with the initials (or the photo), decorative because the title names the person. The actions, in this order: Edit (outline), More actions (an outline `IconButton` with the ellipsis glyph inside `DropdownMenu.Trigger`, its `Tooltip` inside the trigger) opening one group with Merge customer, Export data and Delete customer, and New ticket (primary) on the outer edge. The three sit in one wrapping row, so on a phone they stay side by side instead of stretching to three full-width rows.

### B. Fixed clock — `ConfigProvider`

The page body renders inside a `ConfigProvider` that inherits the app's own (its locale and catalogs). When the page passes `now`, it fixes the clock to `now` and reads dates in UTC, so countdowns, relative times and the day headings read the same in every preview and on the server. With no `now` the clock and the time zone are the app's.

### C. States — `Skeleton`, `Alert`

While loading the title reads Customer, `Skeleton`s stand in for the avatar and the organization, and the actions are disabled. A failed load keeps the Customer title, drops the actions and puts a danger `Alert` titled "Could not load this customer" with Try again in place of the details and tabs.

### D. Details — `Card`, `KeyValueList`, `CopyButton`, `TableCellLink`, `Tag`

A `Card` titled Details holding a one-column `KeyValueList`: Email and Phone each with a small `CopyButton`, Local time (the time where the customer is, then the zone), Language, Organization (a `TableCellLink` to the organization's tickets with `destination` Tickets, so it reads as text and underlines on hover like every value that opens something; plain text without a link: the preview opens the inbox filtered to the organization, `/tickets?organization=Acme%20Inc.`, which `view/view-ticket-inbox` reads as a default Organization token), Tags and Customer since. A value the customer does not have (no phone, no tags) shows the list's own Not set marker. Tags are a row of small neutral `Tag`s: `TagEditor` has no read-only mode yet, so this row is a display only and not the pattern for editing tags.

### E. Satisfaction — `Card`, `Rating`

A second `Card` titled Satisfaction: a small read-only `Rating` of the average, rounded to the half star, and beside it the score and the count in words ("4.5 out of 5 from 12 surveys"). With no survey answered it says No ratings yet and draws no stars. On a wide container the two cards form the start column (348 px at most) beside the tabs; in a narrow one they stack above the tabs.

### F. Sections — `Tabs`

`Tabs` bound to `v-model:tab` with Tickets, Activity and Notes, plain words with no count in the label.

### G. Tickets — `DataTable`, `TableCellLink`, `TableCellStatus`, `PriorityTag`, `Countdown`, `TableCellTime`, `EmptyState`, `Button`

A bordered `DataTable` of the customer's tickets, open ones first, with an sr-only caption naming the customer. Subject is the ticket number, muted, then the subject as a `TableCellLink` to the ticket (`destination="Tickets"`) that emits `open-ticket`, so it reads as text and underlines on hover like every name in a table. Status is a `TableCellStatus` (Open info, Pending warning, Solved success, Closed neutral), Priority a small `PriorityTag`, Next reply a small `Countdown` to the due time (paused while the ticket is Pending, because the clock waits on the customer) and a muted dash with "No SLA running" for the screen reader once a ticket is Solved or Closed, Updated a `TableCellTime`. It sets `stackable`: a customer's tickets are a short list read one at a time, so on a phone each ticket becomes a card with its status, priority and next reply under the subject instead of hiding them behind a sideways scroll. While loading the table draws its own skeleton rows. With no ticket the `empty` slot holds a small `EmptyState` with New ticket.

### H. Activity — `Timeline`

A `Timeline` with one `Timeline.Group` per day, labelled with the long date, newest first. Each event is a `Timeline.Item` with its glyph and meaning: ticket opened, replied, merged (info), rated (warning, the star), solved (success), customer created (info). The actor and the relative time ("2 hours ago") sit on the meta line. While loading the timeline draws its own placeholder items; with no event it draws its own empty state, with the block's copy.

### I. Notes — `MessageThread`, `Field`, `Textarea`, `Button`

The internal notes, oldest first, as a `MessageThread` of `type="note"` items written by agents, each with the Internal note band and a relative time, like the Activity timeline beside it. Under it a `Field` labelled Add a note with an auto-resizing `Textarea`, the description "Only agents can read notes." and a secondary Add note `Button`. Add note stays enabled: with an empty field it shows the `Field.Error`; otherwise it emits `add-note` and shows its loading state while `saving`. `⌘ Enter` (`Ctrl Enter` off Apple) adds the note while focus is in the field and it holds text; the button then shows the key in a `Kbd` and carries `aria-keyshortcuts`, and both follow the keyboard-shortcuts switch.
