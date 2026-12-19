# Conversation History API

> The sections of [Conversation History](../conversation-history.md) this page holds in full: props, events and slots, Internationalization.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `ConversationHistoryItem[]` | `[]` | Conversations, any order; sorted newest first in their group or project. |
| `projects` | `ConversationHistoryProject[]` | `[]` | Projects shown in a Projects section above Recents; empty keeps the plain groups. |
| `now` | `string \| number \| Date` | `undefined` | Reference time for groups and ages. Empty uses the nearest ConfigProvider now, then the current time. |
| `removable` | `boolean` | `false` | Lets each row be deleted (emits `remove`): a Delete button, or Delete in the row menu when `itemActions` is set. |
| `creatable` | `boolean` | `false` | Shows New chat (a row, or a toolbar button with `showToolbar`) that emits `create`. |
| `projectCreatable` | `boolean` | `false` | Shows New project (in the Projects header, or the toolbar) that emits `project-create`. |
| `searchable` | `boolean` | `false` | Shows a search field that hides conversations whose title does not contain the typed text. |
| `showToolbar` | `boolean` | `false` | Shows a top toolbar: a Search button that emits `search-open`, then New project and New chat as icon buttons. |
| `itemActions` | `('pin' \| 'rename' \| 'share' \| 'lock' \| 'move' \| 'archive')[]` | `[]` | Row actions: a Pin button and a More menu on each row; `move` needs `projects`. |
| `projectActions` | `('pin' \| 'settings' \| 'remove' \| 'chat-create')[]` | `[]` | Project row actions: a More menu (pin, settings, remove) and a New chat button (`chat-create`). |
| `groupBy` | `'date' \| 'status'` | `'date'` | Groups chats outside projects by last activity, or into Working (`status: 'running'`) and Settled (the rest and archived chats). |
| `showTime` | `boolean` | `false` | Shows each chat's age (`10m`, `15h`, `3d`) at the end of its row. |
| `loading` | `boolean` | `false` | Shows placeholder rows while the history loads. |
| `error` | `string` | `''` | Message of a failed load, shown in a danger state in place of the conversations. Empty shows the conversations. |
| `ariaLabel` | `string` | `''` | Accessible name of the list. Empty uses the locale catalog (`Conversation history`). |

Two-way values (`v-model`, `v-model:openKeys`, `v-model:projectsOpen`, `v-model:projectSort`, `v-model:openSectionKeys`) are in [v-model](#v-model).

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `remove` | `(event: MouseEvent \| KeyboardEvent, id: string)` |  |
| `create` | `(event: MouseEvent)` |  |
| `project-create` | `(event: MouseEvent)` |  |
| `search-open` | `(event: MouseEvent \| KeyboardEvent)` |  |
| `item-pin` | `(event: MouseEvent \| KeyboardEvent, item: ConversationHistoryItem)` |  |
| `item-rename` | `(event: KeyboardEvent \| FocusEvent, payload: { item; title: string })` |  |
| `item-share` | `(event: MouseEvent \| KeyboardEvent, item: ConversationHistoryItem)` |  |
| `item-lock` | `(event: MouseEvent \| KeyboardEvent, item: ConversationHistoryItem)` |  |
| `item-move` | `(event: MouseEvent \| KeyboardEvent, payload: { item; project })` |  |
| `item-archive` | `(event: MouseEvent \| KeyboardEvent, item: ConversationHistoryItem)` |  |
| `project-pin` | `(event: MouseEvent \| KeyboardEvent, project: ConversationHistoryProject)` |  |
| `project-settings-open` | `(event: MouseEvent \| KeyboardEvent, project: ConversationHistoryProject)` |  |
| `project-remove` | `(event: MouseEvent \| KeyboardEvent, project: ConversationHistoryProject)` |  |
| `project-chat-create` | `(event: MouseEvent, project: ConversationHistoryProject)` |  |
| `retry` | `(event: MouseEvent)` |  |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `item` | { item: ConversationHistoryItem } | Replaces a chat row's tag, title, branch and description; the row keeps its button, its pull requests and actions. |
| `item-meta` | { item: ConversationHistoryItem } | Replaces the end of a chat row (age, lock, status). |
| `item-actions` | { item: ConversationHistoryItem } | Replaces the row actions (Pin, More, Delete) with the app's own controls, outside the row button; they show like the built-in actions. The row content keeps its place while they show; set `--conversation-history-item-actions-width` on the list to make the row end that wide while they show (default: the row's own end padding, so nothing moves). On a row of several lines, set `--conversation-history-item-actions-top` to the centre of its first line so the actions sit on that line (default: the middle of the row). |

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `conversationHistory.label` | `Conversation history` | `ariaLabel` |
| `conversationHistory.today` | `Today` | — |
| `conversationHistory.yesterday` | `Yesterday` | — |
| `conversationHistory.previous7` | `Previous 7 days` | — |
| `conversationHistory.previous30` | `Previous 30 days` | — |
| `conversationHistory.older` | `Older` | — |
| `conversationHistory.emptyTitle` | `No conversations yet.` | — |
| `conversationHistory.emptyDescription` | `Your chats with the assistant appear here after you ask it something.` | — |
| `conversationHistory.errorTitle` | `Could not load the conversations` | — |
| `conversationHistory.delete` | `Delete {title}` | — |
| `conversationHistory.newChat` | `New chat` | — |
| `conversationHistory.search` | `Search conversations` | — |
| `conversationHistory.noMatch` | `No conversations match “{query}”.` | — |
| `conversationHistory.projects` | `Projects` | — |
| `conversationHistory.recents` | `Recents` | — |
| `conversationHistory.newProject` | `New project` | — |
| `conversationHistory.organizeProjects` | `Organize projects` | — |
| `conversationHistory.sortBy` | `Sort by` | — |
| `conversationHistory.sortRecent` | `Recent activity` | — |
| `conversationHistory.sortName` | `Name` | — |
| `conversationHistory.projectEmptyTitle` | `No chats in this project yet.` | — |
| `conversationHistory.pinned` | `Pinned` | — |
| `conversationHistory.working` | `Working` | — |
| `conversationHistory.settled` | `Settled` | — |
| `conversationHistory.failed` | `Failed` | — |
| `conversationHistory.locked` | `Locked` | — |
| `conversationHistory.justNow` | `now` | — |
| `conversationHistory.searchChats` | `Search chats` | — |
| `conversationHistory.pin` | `Pin` | — |
| `conversationHistory.unpin` | `Unpin` | — |
| `conversationHistory.pinTitle` | `Pin {title}` | — |
| `conversationHistory.unpinTitle` | `Unpin {title}` | — |
| `conversationHistory.moreActions` | `More actions for {title}` | — |
| `conversationHistory.rename` | `Rename` | — |
| `conversationHistory.renameTitle` | `Rename {title}` | — |
| `conversationHistory.share` | `Share` | — |
| `conversationHistory.lock` | `Lock` | — |
| `conversationHistory.unlock` | `Unlock` | — |
| `conversationHistory.moveToProject` | `Move to project` | — |
| `conversationHistory.archive` | `Archive` | — |
| `conversationHistory.unarchive` | `Unarchive` | — |
| `conversationHistory.remove` | `Delete` | — |
| `conversationHistory.pinProject` | `Pin project` | — |
| `conversationHistory.unpinProject` | `Unpin project` | — |
| `conversationHistory.projectSettings` | `Project settings` | — |
| `conversationHistory.removeProject` | `Delete project` | — |
| `conversationHistory.newChatIn` | `New chat in {title}` | — |
| `conversationHistory.more` | `More actions` | — |
| `conversationHistory.branch` | `Branch` (spoken only) | — |
| `conversationHistory.pullRequestCount` | `{count} pull request` / `{count} pull requests` (the tooltip) | — |
| `conversationHistory.pullRequestCountOf` | `{count} pull request in {title}` / `{count} pull requests in {title}` (the button's name) | — |
| `conversationHistory.pullRequestsOf` | `Pull requests of {title}` | — |
| `conversationHistory.pullRequestOpen` | `Open` | — |
| `conversationHistory.pullRequestMerged` | `Merged` | — |
| `conversationHistory.pullRequestClosed` | `Closed` | — |
| `conversationHistory.diffStat` | `{additions} lines added, {deletions} lines removed` (spoken only) | — |
| `listState.loading` | `Loading` (spoken only) | — |
| `listState.count` | `{count} result` / `{count} results` (spoken only) | — |
| `listState.retry` | `Try again` | — |

- Groups use calendar days in the browser's time zone; ages use `Intl.NumberFormat` narrow units of the active locale (`10m`, `15h` in English, `10 min` in Portuguese), minutes to years.
- The pull request count, `+additions` and `−deletions` go through `Intl.NumberFormat` in the active locale; `#number` is an identifier and is not grouped.
- Search compares with `toLocaleLowerCase`, project names sort with `localeCompare`, both in the active locale.
