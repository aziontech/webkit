# Conversation History

> The chat list of an assistant, in a side panel or a `Drawer` on phones: rows grouped by last activity (Today, Yesterday, Previous 7 days, Previous 30 days, Older) or by status (Working, Settled), the open one current, pinned chats on top, an optional Projects section of folders that expand in place, and on top a New chat row, a search field or a toolbar whose Search button opens the app's palette. A row is a title or a rich row (tag, a second line with the branch and a description, age, status, the chat's pull requests); per-row actions (pin, rename, share, lock, move, archive, delete) sit on hover and in a `DropdownMenu`, and every icon-only control names itself in a `Tooltip`. Choosing a row sets `v-model` to its id. It fills the width it is given, down to a 12rem floor, so it sits in a fixed side panel, a `Drawer` or a `Resizable` pane.

- Import: `import ConversationHistory from '@aziontech/ui/conversation-history'`
- Category: ai · Surface: app · Structure: monolithic
- API as JSON: [conversation-history.json](conversation-history.json)

## When to use

- An assistant keeps past conversations and the person returns to one.
- The left rail or a drawer of a chat page.

## Do

- Title each conversation from its first prompt, short.
- Put it beside the conversation on wide screens and in a start-side `Drawer` on phones; close the drawer from `update:modelValue` and `create`.
- In a `Resizable` layout, put it in the start `Resizable.Pane` with a `min` of at least 240 px (the list's 12rem floor plus the pane padding) and a `max` near 400 px.
- Fix `now` on the app's `ConfigProvider` (or here) so groups and ages match on the server and the client.
- The component never changes `items`: apply each action event to the data (flip `pinned`, `archived`, `locked`, set `projectId`, the new `title`).
- Never delete on the first tap: open a `ConfirmDialog` from `remove` / `project-remove`, or remove at once and offer Undo.
- With `showToolbar`, open the app's `Command` palette from `search-open`; a mounted `Command` claims ⌘K, so the Search button does not bind it twice.
- Every example sits in the same frame: the history as a sidebar (`ScrollArea` with `fade`, the surface fill and an end border) beside the chat pane, which hides below 640 px; in RichRows the chat pane stays below the sidebar on a phone as a read-only strip (title, tag and the last note, without Undo).

## Don’t

- Messages of the open conversation: `Conversation`.
- Navigation between product areas: `Sidebar` or `NavigationMenu`.
- A searchable table of records: `TableRoot`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [conversation](conversation.md): shows the conversation the history selects.
- [drawer](drawer.md): holds the history on narrow screens.
- [list-state](list-state.md): draws its loading, failed, empty and no-match states; pass `loading` and `error` here instead of placing a ListState or an EmptyState beside the list.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `items` | `ConversationHistoryItem[]` | `[]` | false | Conversations, any order; sorted newest first in their group or project. |
| `projects` | `ConversationHistoryProject[]` | `[]` | false | Projects shown in a Projects section above Recents; empty keeps the plain groups. |
| `now` | `string \| number \| Date` | `undefined` | false | Reference time for groups and ages. Empty uses the nearest ConfigProvider now, then the current time. |
| `removable` | `boolean` | `false` | false | Lets each row be deleted (emits `remove`): a Delete button, or Delete in the row menu when `itemActions` is set. |
| `creatable` | `boolean` | `false` | false | Shows New chat (a row, or a toolbar button with `showToolbar`) that emits `create`. |
| `projectCreatable` | `boolean` | `false` | false | Shows New project (in the Projects header, or the toolbar) that emits `project-create`. |
| `searchable` | `boolean` | `false` | false | Shows a search field that hides conversations whose title does not contain the typed text. |
| `showToolbar` | `boolean` | `false` | false | Shows a top toolbar: a Search button that emits `search-open`, then New project and New chat as icon buttons. |
| `itemActions` | `('pin' \| 'rename' \| 'share' \| 'lock' \| 'move' \| 'archive')[]` | `[]` | false | Row actions: a Pin button and a More menu on each row; `move` needs `projects`. |
| `projectActions` | `('pin' \| 'settings' \| 'remove' \| 'chat-create')[]` | `[]` | false | Project row actions: a More menu (pin, settings, remove) and a New chat button (`chat-create`). |
| `groupBy` | `'date' \| 'status'` | `'date'` | false | Groups chats outside projects by last activity, or into Working (`status: 'running'`) and Settled (the rest and archived chats). |
| `showTime` | `boolean` | `false` | false | Shows each chat's age (`10m`, `15h`, `3d`) at the end of its row. |
| `loading` | `boolean` | `false` | false | Shows placeholder rows while the history loads. |
| `error` | `string` | `''` | false | Message of a failed load, shown in a danger state in place of the conversations. Empty shows the conversations. |
| `ariaLabel` | `string` | `''` | false | Accessible name of the list. Empty uses the locale catalog (`Conversation history`). |
| `modelValue` | `string \| null` | `null` | false | Two-way value (`v-model`). |
| `openKeys` | `string[]` | `() => []` | false | Two-way value (`v-model:openKeys`). |
| `projectsOpen` | `boolean` | `true` | false | Two-way value (`v-model:projectsOpen`). |
| `projectSort` | `ConversationHistoryProjectSort` | `'recent'` | false | Two-way value (`v-model:projectSort`). |
| `openSectionKeys` | `string[]` | `—` | false | Two-way value (`v-model:openSectionKeys`). |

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

## v-model

| Model                     | Type                                                    | Default                  | Emits                    | Notes                                                                                                |
| ------------------------- | ------------------------------------------------------- | ------------------------ | ------------------------ | ---------------------------------------------------------------------------------------------------- |
| `v-model`                 | `string \| null`                                        | `null`                   | `update:modelValue`      | Id of the open conversation; its row is `aria-current="page"`.                                       |
| `v-model:openKeys`        | `string[]`                                              | `[]`                     | `update:openKeys`        | Ids of the expanded projects.                                                                        |
| `v-model:projectsOpen`    | `boolean`                                               | `true`                   | `update:projectsOpen`    | Whether the Projects section is expanded.                                                            |
| `v-model:projectSort`     | `'recent' \| 'name'` (`ConversationHistoryProjectSort`) | `'recent'`               | `update:projectSort`     | Project order from the Organize menu: by newest chat (empty projects last) or by name; pinned first. |
| `v-model:openSectionKeys` | `string[]`                                              | `['recents', 'working']` | `update:openSectionKeys` | Expanded sections, of `recents`, `working`, `settled` (`ConversationHistorySection`).                |

## States

- Order from the top: toolbar, New chat row and search, Pinned, Projects, then Recents (by date) or Working and Settled (by status). A group renders only with items; inside a group, newest first. Pinned (`pinned`, not `archived`) leaves its project or group. By date, archived chats show nowhere.
- Sections: Projects, Recents (shown with Projects), Working and Settled are collapsible headers (`data-state="open|closed"`, chevron down when open, toward the inline end when closed); Working and Settled show their count. A collapsed section mounts no rows. Pinned and the date groups are labels.
- Projects: one folder row per project (`az-folder`, `az-folder-open` expanded) whose chats indent under it, or `No chats in this project yet.`; a `projectId` matching no project stays outside. Organize (two or more projects) opens a `DropdownMenu` with Sort by, Recent activity and Name.
- Search: matching projects and sections show expanded with only their matches; the models do not change.
- Rows: the `SidebarMenuItem` menu row, 32 px (44 px on coarse pointers), fill inset 1 px top and bottom (`border-y border-transparent bg-clip-padding`, `forced-colors:border-y-0`) for a 2 px gap between filled rows, no list gap. A rich row (a `description`, `branch` or `pullRequests` and no `item` slot, `data-rich`) is 56 px, `var(--spacing-xs)` block padding, laid out as two lines: the title line (title, then the row end) and the second line (`text-body-xs`, muted, one line: `az-git-branch` and the branch, a `·`, the description, then the pull requests at the inline end). The row actions centre on the title line (`--spacing(5)` from the top, the centre of a 21 px title line under the padding), so on a fine pointer the title, the row end and the actions share one centre line. The second line keeps its width when the actions show (it reaches `var(--spacing-xs)` from the row end whatever the end padding), so the pull requests never move under the pointer. On a coarse pointer the row end moves onto the second line, so the title line spans the full width. Hover and focus fill the row; the active row is `data-active`, the selected surface.
- Row end: the age (`showTime`, narrow units in the active locale, `now` under a minute), a lock glyph (`locked`), a `Spinner` (running) or `az-circle-alert` in `var(--text-danger)` (error).
- Pull requests (`pullRequests`): a button at the inline end of the second line, outside the row button, drawn 24 px tall (28 px on a coarse pointer) with a 44 × 44 px invisible hit area on a coarse pointer (the `touch-target` span, as `IconButton`), with the glyph of the pull requests' shared state (`az-git-pull-request` open, `az-git-merge` merged, `az-git-pull-request-closed` closed; open when they differ) and, for more than one, their count. It opens a `Popover` (`side="end"`) holding a `ScrollArea` with `fade`, at most 320 px tall, that scrolls inside and fades its top and bottom edges while there is more to scroll: one menu row per pull request (a link when `href` is set) with the title, then the state glyph (`var(--success-mark)` open, `var(--info-mark)` merged, `var(--danger-mark)` closed), the state, `·`, `repository #number`, and the diff stat at the end: a `var(--success-mark)` dot (a mark beside the number, not a text colour) and `+additions` in `var(--text-default)`, then `−deletions` in `var(--text-danger)`. The count, `+additions` and `−deletions` are formatted with `Intl.NumberFormat` in the active locale (`1,800`); `#number` is an identifier and stays ungrouped. Without `item` slot the row keeps room for it so the text truncates 4 px before it.
- Pull request state: the item field is `state` (`open | merged | closed`), not `status`, because the closed `status` set (`pending · running · success · error · canceled · skipped`) holds neither `merged` nor `closed`. The state glyph carries it as `data-pr-state` (`open`, `merged`, `closed`), not `data-state`, which is reserved for `open | closed`.
- Not applicable: `disabled`, `readonly` and `invalid` (the list takes no value input of its own; the search and rename fields are `Input`s).
- Row actions: Pin and More (`itemActions`), or Delete alone (`removable` only), `IconButton` `variant="ghost"` `size="small"` (28 px), 4 px (`var(--spacing-2xs)`) from the row end, centred on the 32 px row (2 px above and below) or on the title line of a rich row; the row end keeps 4 px from them. Each names itself in a `Tooltip` on hover and keyboard focus (`Pin` / `Unpin`, `More actions`, `Delete`); with a fine pointer they show on hover, focus inside the row, the active row and an open menu. On a coarse pointer (owner decision OD-1129-5) only the More button shows, always: Pin is hidden there because the More menu already holds Pin / Unpin (P), so the title keeps the row width minus one 40 px button. The `item-actions` slot replaces them with the app's own controls (Snooze, Settle), rendered as a sibling of the row button so the row never nests one control in another. More opens Pin (P), Rename (R), Share, Lock, Move to project (a sub-menu of the other projects), Archive (A), then Delete in `var(--text-danger)`; labels flip to Unpin, Unlock, Unarchive. Letter hints are `DropdownMenu.Item` `command`s, mounted only while the menu is open.
- Project actions: New chat (`az-square-pen`) and More (ghost): Pin project, Project settings, then Delete project in danger; each names itself in a `Tooltip` (`New chat`, `More actions`). The Projects header controls, Organize (`az-filter`) and New project (`az-plus`), sit in the same column as the row actions (4 px from the end) with `Organize projects` and `New project` tooltips; the toolbar New project and New chat (`az-square-pen`) buttons carry their tooltips too. The New chat row uses `az-square-pen`: the pen over a square marks New chat only; Rename keeps the plain `az-pencil`. Every tooltip opens at the inline end of its control (`side="end"`), centred on it, so it falls beside the panel instead of over the rows above.
- Rename: the row becomes an `Input` holding the title; Enter or blur saves a changed, non-empty title, Escape cancels; Enter and Escape return focus to the row.
- Cut-off title: a chat or project title cut off by the row (its `scrollWidth` above its `clientWidth`, measured when the pointer enters the row or focus enters it) shows the full title in a `Tooltip` at the inline end of the row; a title that fits shows none. No native `title` attribute.
- Empty: `No conversations yet.`; no match: `No conversations match “{query}”.` (`__state__no-match`). Loading: `aria-busy` and five skeleton rows (`__state__loading`).
- Load states (decision R1-L7-3, roadmap 1.11): the list renders its loading, failed, empty and no-match states through the shared `ListState` part at `size="medium"` (test id `__state`, so its parts are `__state__loading`, `__state__error`, `__state__retry`, `__state__empty` and `__state__no-match`), the list state contract every Azion UI list follows; it never draws them by hand. Precedence is loading, then error, then no match, then the rows or empty. `loading` puts five skeleton rows of the menu-row height in ListState's `loading` slot. Every other state is the small `EmptyState` ListState draws (centred, `role="none"`, because ListState announces the state), in a region at least as tall as the five loading rows that fills the rest of the list's height. Empty (no data): `emptyIcon` `az-comments`, `No conversations yet.` and its description, below the Projects section when the list has projects but no chats. A failed load (`error` set) is never shown as empty: the rows, projects and notes give way to the danger block, `az-circle-alert` over `errorTitle` (`conversationHistory.errorTitle`) and the `error` message, with ListState's secondary Try again button that emits `retry`; it is always shown, and the app answers it by loading again. No match: a search that matches no title gives way to ListState's no-match block, with no adornment, `No conversations match “{query}”.`, kept apart from the empty and the failed state. Not enough data: one conversation is still data, so there is no separate not-enough-data state.

## Accessibility

- The root is a `nav` named by `ariaLabel`; each group is a `ul` labelled by its heading (`aria-labelledby`).
- A chat is a `button` named by its content in reading order: tag, title, description and end (`Locked`, `Working`, `Failed`, age), so the name holds every word the row shows (WCAG 2.5.3); the open one is `aria-current="page"`.
- Section headers and project rows are `button`s with `aria-expanded` and `aria-controls`; the list they open is labelled by them. A header with a count is named `Working 2`.
- Row actions are `IconButton`s named `Pin <title>` / `Unpin <title>`, `More actions for <title>`, `Delete <title>`, `New chat in <project>`; always in the tab order. Every icon-only control (row and project actions, the Projects header, the toolbar, the pull requests) shows its short name in a `Tooltip` on hover and on keyboard focus, and `Esc` closes it.
- Pull requests: a `button` named `{count} pull request(s) in <title>` like the other row controls (`aria-haspopup="dialog"`, `aria-expanded`; its `Tooltip` shows the short `{count} pull request(s)`) opens a `dialog` named `Pull requests of <title>` holding a list; each pull request is a link (or text); a link (`href`) opens in the same tab, with no `target`, so nothing needs the `common.newTab` announcement; its lines added and removed are read as `{additions} lines added, {deletions} lines removed`. `Esc` closes it and returns focus to the button; its tooltip stays closed while the list is open. The row's description (`aria-describedby`) includes the branch, read after `Branch`. More and Organize open a `menu` (arrow keys, `Enter`/`Space`, `ArrowRight` opens Move to project, `Esc` closes and returns focus). After Pin, Lock, Archive or Move to project, focus follows the chat to its new place (the row button, marked `data-key`); a chat that no longer shows hands focus to the nearest row, as Delete does.
- Announcements go through `ListState` (on `useListState`) and the page's one polite region (`useAnnouncer`), never a live region of its own: `listState.loading` when loading starts; when it ends, the row count (`listState.count`), `conversationHistory.emptyTitle` with no data, or the `error` message after a failed load; and while a search narrows the list, the count of matching chats (`2 results`) or `conversationHistory.noMatch` on each change.
- The toolbar Search is a `SearchTrigger` (`aria-keyshortcuts`); the search field is a `searchbox` named `Search conversations`; the rename field is named `Rename <title>`.
- Extension points (`contributing/docs/CODE_QUALITY.md` § 3.5): the root carries `data-slot="conversation-history"` and the `data-testid` fallback `conversation-history` (a consumer `data-testid` wins), a consumer `class` reaches the root, and `ConversationHistoryProps` is exported with the unions it uses (`ConversationHistoryItem`, `ConversationHistoryProject`, `ConversationHistoryPullRequest`, `ConversationHistoryPullRequestState`, `ConversationHistoryStatus`, `ConversationHistoryGroupBy`, `ConversationHistorySection`, `ConversationHistoryProjectSort`); the chat row carries `data-slot="conversation-history-item"`.
- Visible focus: every row, action and the pull requests button show the theme `focus-ring-offset` / `focus-ring-inset` ring.
- Focus after a delete: when the removed row took focus with it, focus moves to the row in its place, else the last, else the list (`tabindex="-1"`). A modal that held focus as the row went (the app's delete confirmation) counts the same: the stop it falls back to, since the row it would return to is gone, gives way to the row in its place.

## Right-to-left

- Layout: logical spacing; actions and the age sit at the inline end; project chats indent from the inline start.
- Icons: only the collapsed chevron (`az-chevron-right`) mirrors, with the stylesheet; the Move to project sub-menu opens toward the inline end.
- Keyboard: `ArrowLeft` opens the sub-menu under `rtl` (the `DropdownMenu` rule).
- User data: titles, branches, descriptions, tags and pull request titles and repositories render in `<bdi>` with `dir="auto"`; the diff stat (`+additions −deletions`) renders in a span with `dir="ltr"`, because the `+` and `−` are bidi separators that would reorder the numbers.
- The pull requests sit at the inline end of the second line and their list opens toward the inline end; the git glyphs do not mirror. Tooltips open at the inline end of their control, which is the left in right-to-left.

## Internationalization

| Key                                     | English source                                                          | Override prop |
| --------------------------------------- | ----------------------------------------------------------------------- | ------------- |
| `conversationHistory.label`             | `Conversation history`                                                  | `ariaLabel`   |
| `conversationHistory.today`             | `Today`                                                                 | —             |
| `conversationHistory.yesterday`         | `Yesterday`                                                             | —             |
| `conversationHistory.previous7`         | `Previous 7 days`                                                       | —             |
| `conversationHistory.previous30`        | `Previous 30 days`                                                      | —             |
| `conversationHistory.older`             | `Older`                                                                 | —             |
| `conversationHistory.emptyTitle`        | `No conversations yet.`                                                 | —             |
| `conversationHistory.emptyDescription`  | `Your chats with the assistant appear here after you ask it something.` | —             |
| `conversationHistory.errorTitle`        | `Could not load the conversations`                                      | —             |
| `conversationHistory.delete`            | `Delete {title}`                                                        | —             |
| `conversationHistory.newChat`           | `New chat`                                                              | —             |
| `conversationHistory.search`            | `Search conversations`                                                  | —             |
| `conversationHistory.noMatch`           | `No conversations match “{query}”.`                                     | —             |
| `conversationHistory.projects`          | `Projects`                                                              | —             |
| `conversationHistory.recents`           | `Recents`                                                               | —             |
| `conversationHistory.newProject`        | `New project`                                                           | —             |
| `conversationHistory.organizeProjects`  | `Organize projects`                                                     | —             |
| `conversationHistory.sortBy`            | `Sort by`                                                               | —             |
| `conversationHistory.sortRecent`        | `Recent activity`                                                       | —             |
| `conversationHistory.sortName`          | `Name`                                                                  | —             |
| `conversationHistory.projectEmptyTitle` | `No chats in this project yet.`                                         | —             |
| `conversationHistory.pinned`            | `Pinned`                                                                | —             |
| `conversationHistory.working`           | `Working`                                                               | —             |
| `conversationHistory.settled`           | `Settled`                                                               | —             |
| `conversationHistory.failed`            | `Failed`                                                                | —             |
| `conversationHistory.locked`            | `Locked`                                                                | —             |
| `conversationHistory.justNow`           | `now`                                                                   | —             |
| `conversationHistory.searchChats`       | `Search chats`                                                          | —             |
| `conversationHistory.pin`               | `Pin`                                                                   | —             |
| `conversationHistory.unpin`             | `Unpin`                                                                 | —             |
| `conversationHistory.pinTitle`          | `Pin {title}`                                                           | —             |
| `conversationHistory.unpinTitle`        | `Unpin {title}`                                                         | —             |
| `conversationHistory.moreActions`       | `More actions for {title}`                                              | —             |
| `conversationHistory.rename`            | `Rename`                                                                | —             |
| `conversationHistory.renameTitle`       | `Rename {title}`                                                        | —             |
| `conversationHistory.share`             | `Share`                                                                 | —             |
| `conversationHistory.lock`              | `Lock`                                                                  | —             |
| `conversationHistory.unlock`            | `Unlock`                                                                | —             |
| `conversationHistory.moveToProject`     | `Move to project`                                                       | —             |
| `conversationHistory.archive`           | `Archive`                                                               | —             |
| `conversationHistory.unarchive`         | `Unarchive`                                                             | —             |
| `conversationHistory.remove`            | `Delete`                                                                | —             |
| `conversationHistory.pinProject`        | `Pin project`                                                           | —             |
| `conversationHistory.unpinProject`      | `Unpin project`                                                         | —             |
| `conversationHistory.projectSettings`   | `Project settings`                                                      | —             |
| `conversationHistory.removeProject`     | `Delete project`                                                        | —             |
| `conversationHistory.newChatIn`         | `New chat in {title}`                                                   | —             |
| `conversationHistory.more`              | `More actions`                                                          | —             |
| `conversationHistory.branch`            | `Branch` (spoken only)                                                  | —             |
| `conversationHistory.pullRequestCount`  | `{count} pull request` / `{count} pull requests` (the tooltip)          | —             |
| `conversationHistory.pullRequestCountOf` | `{count} pull request in {title}` / `{count} pull requests in {title}` (the button's name) | —             |
| `conversationHistory.pullRequestsOf`    | `Pull requests of {title}`                                              | —             |
| `conversationHistory.pullRequestOpen`   | `Open`                                                                  | —             |
| `conversationHistory.pullRequestMerged` | `Merged`                                                                | —             |
| `conversationHistory.pullRequestClosed` | `Closed`                                                                | —             |
| `conversationHistory.diffStat`          | `{additions} lines added, {deletions} lines removed` (spoken only)      | —             |
| `listState.loading`                     | `Loading` (spoken only)                                                 | —             |
| `listState.count`                       | `{count} result` / `{count} results` (spoken only)                      | —             |
| `listState.retry`                       | `Try again`                                                             | —             |

- Groups use calendar days in the browser's time zone; ages use `Intl.NumberFormat` narrow units of the active locale (`10m`, `15h` in English, `10 min` in Portuguese), minutes to years.
- The pull request count, `+additions` and `−deletions` go through `Intl.NumberFormat` in the active locale; `#number` is an identifier and is not grouped.
- Search compares with `toLocaleLowerCase`, project names sort with `localeCompare`, both in the active locale.

## Responsive

- Container queries: none; it fills the width it is given (`w-full`) and the height of its panel (`min-h-full`), never narrower than 12rem (192 px): in a `Resizable.Pane` it follows the pane as it is dragged or moved with the arrow keys.
- Narrow: titles, branches and descriptions truncate on one line, with the full title in a `Tooltip` while it is cut off.
- Touch: rows are 44 px tall on coarse pointers (rich rows stay 56 px); row and project actions are always shown and keep their 40 px touch targets; the pull requests button is drawn 28 px and has a 44 × 44 px hit area. A tooltip opens on a long press.
- Reflow: no horizontal scroll at 320 px.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it for the list of past chats on a chat page. The history sits in a resizable sidebar beside the conversation (272px to start, 240px to 400px when dragged or moved with the arrow keys on its handle), scrolling in a `ScrollArea` that fades its cut-off edges, and in a start-side `Drawer` opened from a menu button on phones. New chat and a search field sit on top; conversations are grouped Today, Yesterday, Previous 7 days, Previous 30 days and Older against a fixed `now`; a cut-off title shows the whole title in a tooltip; Delete on every row asks in a `ConfirmDialog` before the conversation goes.

File: `examples/conversation-history/default.vue`

### States

#### Loading

Use `loading` while the history loads: five placeholder rows under New chat and the search field, with `aria-busy` on the list, while the chat beside it is ready for a new conversation: the question What can I help with?, a `PromptInput` and suggested prompts in a `SuggestionGroup`.

File: `examples/conversation-history/loading.vue`

#### Empty

Use an empty `items` list before the first chat: the sidebar shows the small `EmptyState`, `No conversations yet.` and its description, under New chat and the search field, and the chat beside it starts one right there, with What can I help with?, a `PromptInput` and suggested prompts that fill it.

File: `examples/conversation-history/empty.vue`

#### Error

Use `error` with the message of a failed load, shown in the sidebar: the rows give way to the danger `EmptyState` (the same base as the empty list) with the message, spoken through the page announcer, and a Try again button that emits `retry`, which clears the error and shows the loading rows. The chat beside it still starts a new conversation.

File: `examples/conversation-history/error.vue`

### Content

#### With slots

Use the row slots when a row needs its own content: on chats scoped to an Azion product, `item` draws the product glyph before the title, `item-meta` marks a chat with new replies with a dot (read once the chat is opened), and `item-actions` replaces Pin and More with an Archive button and its tooltip; `--conversation-history-item-actions-width` reserves the room the button takes.

File: `examples/conversation-history/with-slots.vue`

### Layout

#### Projects

Use `projects` when chats are organized by project in a side panel: a collapsible Projects section (`v-model:projects-open`) with an Organize menu (sort by Recent activity or Name) and a New project button, each with a tooltip, three projects with storefront expanded to show its chats, then Recents with the chats outside any project in their date groups. Search filters across projects and Recents, in a sidebar frame beside the chat; the sidebar scrolls in a `ScrollArea` that fades its cut-off edges.

File: `examples/conversation-history/projects.vue`

#### Status groups

Use `groupBy="status"` when the chats are agent tasks: Working holds the two running chats, Settled the finished, failed and archived ones, collapsed until opened; each row shows its age, in a sidebar frame beside the chat; the sidebar scrolls in a `ScrollArea` that fades its cut-off edges.

File: `examples/conversation-history/status-groups.vue`

### Compositions

#### Rich rows

Use it as the model for a full chat side panel: a toolbar (Search, New project, New chat), a Pinned group and rows that carry a tag (Bug in danger with its bug glyph, also shown in the chat header), a branch and a project on their second line, their age, a running or failed status and their pull requests: one pull request shows its glyph, several show a count that opens a list with each title, its state, repository and number, and its lines added and removed. On a phone the chat header stays under the sidebar, read only. Every icon button has a tooltip, a cut-off title shows the full title on hover, and every row and project action is applied to the data: pin, rename inline, share, lock, move to a project, archive and delete with Undo.

File: `examples/conversation-history/rich-rows.vue`
