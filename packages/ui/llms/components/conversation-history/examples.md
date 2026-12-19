# Conversation History examples

> Every example of [Conversation History](../conversation-history.md).

Each example ships in `@aziontech/ui`: open its file for the code.

On this page: [Default](#default) · [States](#states) · [Content](#content) · [Layout](#layout) · [Compositions](#compositions)

## Default

Use it for the list of past chats on a chat page. The history sits in a resizable sidebar beside the conversation (272px to start, 240px to 400px when dragged or moved with the arrow keys on its handle), scrolling in a `ScrollArea` that fades its cut-off edges, and in a start-side `Drawer` opened from a menu button on phones. New chat and a search field sit on top; conversations are grouped Today, Yesterday, Previous 7 days, Previous 30 days and Older against a fixed `now`; a cut-off title shows the whole title in a tooltip; Delete on every row asks in a `ConfirmDialog` before the conversation goes.

File: `examples/conversation-history/default.vue`

## States

### Loading

Use `loading` while the history loads: five placeholder rows under New chat and the search field, with `aria-busy` on the list, while the chat beside it is ready for a new conversation: the question What can I help with?, a `PromptInput` and suggested prompts in a `SuggestionGroup`.

File: `examples/conversation-history/loading.vue`

### Empty

Use an empty `items` list before the first chat: the sidebar shows the small `EmptyState`, `No conversations yet.` and its description, under New chat and the search field, and the chat beside it starts one right there, with What can I help with?, a `PromptInput` and suggested prompts that fill it.

File: `examples/conversation-history/empty.vue`

### Error

Use `error` with the message of a failed load, shown in the sidebar: the rows give way to the danger `EmptyState` (the same base as the empty list) with the message, spoken through the page announcer, and a Try again button that emits `retry`, which clears the error and shows the loading rows. The chat beside it still starts a new conversation.

File: `examples/conversation-history/error.vue`

## Content

### With slots

Use the row slots when a row needs its own content: on chats scoped to an Azion product, `item` draws the product glyph before the title, `item-meta` marks a chat with new replies with a dot (read once the chat is opened), and `item-actions` replaces Pin and More with an Archive button and its tooltip; `--conversation-history-item-actions-width` reserves the room the button takes.

File: `examples/conversation-history/with-slots.vue`

## Layout

### Projects

Use `projects` when chats are organized by project in a side panel: a collapsible Projects section (`v-model:projects-open`) with an Organize menu (sort by Recent activity or Name) and a New project button, each with a tooltip, three projects with storefront expanded to show its chats, then Recents with the chats outside any project in their date groups. Search filters across projects and Recents, in a sidebar frame beside the chat; the sidebar scrolls in a `ScrollArea` that fades its cut-off edges.

File: `examples/conversation-history/projects.vue`

### Status groups

Use `groupBy="status"` when the chats are agent tasks: Working holds the two running chats, Settled the finished, failed and archived ones, collapsed until opened; each row shows its age, in a sidebar frame beside the chat; the sidebar scrolls in a `ScrollArea` that fades its cut-off edges.

File: `examples/conversation-history/status-groups.vue`

## Compositions

### Rich rows

Use it as the model for a full chat side panel: a toolbar (Search, New project, New chat), a Pinned group and rows that carry a tag (Bug in danger with its bug glyph, also shown in the chat header), a branch and a project on their second line, their age, a running or failed status and their pull requests: one pull request shows its glyph, several show a count that opens a list with each title, its state, repository and number, and its lines added and removed. On a phone the chat header stays under the sidebar, read only. Every icon button has a tooltip, a cut-off title shows the full title on hover, and every row and project action is applied to the data: pin, rename inline, share, lock, move to a project, archive and delete with Undo.

File: `examples/conversation-history/rich-rows.vue`
