---
title: "Conversation History"
description: "The chat list of an assistant, in a side panel or a `Drawer` on phones: rows grouped by last activity (Today, Yesterday, Previous 7 days, Previous 30 days, Older) or by status (Working, Settled), the open one current,…"
import: "@aziontech/ui/conversation-history"
structure: monolithic
stability: ga
url: https://design.azion.run/components/conversation-history
md_url: https://design.azion.run/components/conversation-history.md
json_url: https://design.azion.run/components/conversation-history.json
---

# Conversation History

> The chat list of an assistant, in a side panel or a `Drawer` on phones: rows grouped by last activity (Today, Yesterday, Previous 7 days, Previous 30 days, Older) or by status (Working, Settled), the open one current, pinned chats on top, an optional Projects section of folders that expand in place, and on top a New chat row, a search field or a toolbar whose Search button opens the app's palette. A row is a title or a rich row (tag, a second line with the branch and a description, age, status, the chat's pull requests); per-row actions (pin, rename, share, lock, move, archive, delete) sit on hover and in a `DropdownMenu`, and every icon-only control names itself in a `Tooltip`. Choosing a row sets `v-model` to its id. It fills the width it is given, down to a 12rem floor, so it sits in a fixed side panel, a `Drawer` or a `Resizable` pane.

- Import: `import ConversationHistory from '@aziontech/ui/conversation-history'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [conversation-history.json](conversation-history.json)

## Usage

```vue
<script setup>
  import ConversationHistory from '@aziontech/ui/conversation-history'
  import { ref } from 'vue'

  const items = ref([
    { id: 'c1', title: 'Purge the cache', updatedAt: '2026-11-11T09:12:00Z', pinned: true },
    { id: 'c2', title: 'Fix the 502 errors', updatedAt: '2026-11-11T08:00:00Z', projectId: 'p1' }
  ])
  const active = ref('c1')
  const pin = (event, item) => {
    items.value = items.value.map((c) => (c.id === item.id ? { ...c, pinned: !c.pinned } : c))
  }
</script>

<template>
  <ConversationHistory
    v-model="active"
    aria-label="Chat history"
    :items="items"
    :projects="[{ id: 'p1', title: 'storefront' }]"
    :item-actions="['pin', 'rename', 'move', 'archive']"
    creatable
    removable
    show-toolbar
    @item-pin="pin"
  />
</template>
```

## When to use

- An assistant keeps past conversations and the person returns to one.
- The left rail or a drawer of a chat page.

## When not to use

- Messages of the open conversation: `Conversation`.
- Navigation between product areas: `Sidebar` or `NavigationMenu`.
- A searchable table of records: `TableRoot`.

## Do

- Title each conversation from its first prompt, short.
- Put it beside the conversation on wide screens and in a start-side `Drawer` on phones; close the drawer from `update:modelValue` and `create`.
- In a `Resizable` layout, put it in the start `Resizable.Pane` with a `min` of at least 240 px (the list's 12rem floor plus the pane padding) and a `max` near 400 px.
- Fix `now` on the app's `ConfigProvider` (or here) so groups and ages match on the server and the client.
- The component never changes `items`: apply each action event to the data (flip `pinned`, `archived`, `locked`, set `projectId`, the new `title`).
- Never delete on the first tap: open a `ConfirmDialog` from `remove` / `project-remove`, or remove at once and offer Undo.
- With `showToolbar`, open the app's `Command` palette from `search-open`; a mounted `Command` claims ⌘K, so the Search button does not bind it twice.
- Every example sits in the same frame: the history as a sidebar (`ScrollArea` with `fade`, the surface fill and an end border) beside the chat pane, which hides below 640 px; in RichRows the chat pane stays below the sidebar on a phone as a read-only strip (title, tag and the last note, without Undo).

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `label` is now `ariaLabel`.

## Related

- [conversation](conversation.md): shows the conversation the history selects.
- [drawer](drawer.md): holds the history on narrow screens.
- [list-state](list-state.md): draws its loading, failed, empty and no-match states; pass `loading` and `error` here instead of placing a ListState or an EmptyState beside the list.

## API

Props, events and slots, with their types and defaults: [conversation-history/api.md](conversation-history/api.md).

- Props: `items`, `projects`, `now`, `removable`, `creatable`, `projectCreatable`, `searchable`, `showToolbar`, `itemActions`, `projectActions`, `groupBy`, `showTime`, `loading`, `error`, `ariaLabel`, `modelValue`, `openKeys`, `projectsOpen`, `projectSort`, `openSectionKeys`
- Events: `remove`, `create`, `project-create`, `search-open`, `item-pin`, `item-rename`, `item-share`, `item-lock`, `item-move`, `item-archive`, `project-pin`, `project-settings-open`, `project-remove`, `project-chat-create`, `retry`
- Slots: `item`, `item-meta`, `item-actions`

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model` | `string \| null` | `null` | `update:modelValue` | Id of the open conversation; its row is `aria-current="page"`. |
| `v-model:openKeys` | `string[]` | `[]` | `update:openKeys` | Ids of the expanded projects. |
| `v-model:projectsOpen` | `boolean` | `true` | `update:projectsOpen` | Whether the Projects section is expanded. |
| `v-model:projectSort` | `'recent' \| 'name'` (`ConversationHistoryProjectSort`) | `'recent'` | `update:projectSort` | Project order from the Organize menu: by newest chat (empty projects last) or by name; pinned first. |
| `v-model:openSectionKeys` | `string[]` | `['recents', 'working']` | `update:openSectionKeys` | Expanded sections, of `recents`, `working`, `settled` (`ConversationHistorySection`). |

## States

- Order from the top: toolbar, New chat row and search, Pinned, Projects, then Recents (by date) or Working and Settled (by status). A group renders only with items; inside a group, newest first. Pinned (`pinned`, not `archived`) leaves its project or group. By date, archived chats show nowhere.
- Sections: Projects, Recents (shown with Projects), Working and Settled are collapsible headers (`data-state="open|closed"`, chevron down when open, toward the inline end when closed); Working and Settled show their count. A collapsed section mounts no rows. Pinned and the date groups are labels.
- Projects: one folder row per project (`az-folder`, `az-folder-open` expanded) whose chats indent under it, or `No chats in this project yet.`; a `projectId` matching no project stays outside. Organize (two or more projects) opens a `DropdownMenu` with Sort by, Recent activity and Name.
- Search: matching projects and sections show expanded with only their matches; the models do not change, and pressing a section or project header then does nothing.
- Row end: the age (`showTime`, narrow units in the active locale, `now` under a minute), a lock glyph (`locked`), a `Spinner` (running) or `az-circle-alert` in `var(--text-danger)` (error).
- Pull request state: the item field is `state` (`open | merged | closed`), not `status`, whose closed set (`pending · running · success · error · canceled · skipped`) has neither `merged` nor `closed`. The state glyph carries it as `data-pr-state`, not `data-state` (reserved for `open | closed`).
- Not applicable: `disabled`, `readonly` and `invalid` (the list takes no value input of its own; the search and rename fields are `Input`s).
- Project actions: New chat (`az-square-pen`) and More (ghost): Pin project, Project settings, then Delete project in danger; with `Tooltip`s `New chat` and `More actions`. The Projects header controls, Organize (`az-filter`) and New project (`az-plus`), sit in the row actions' column (4 px from the end) with `Organize projects` and `New project` tooltips; the toolbar New project and New chat buttons have tooltips too. `az-square-pen` marks New chat only (row, project, toolbar); Rename keeps `az-pencil`. Every tooltip opens at the inline end of its control (`side="end"`), centred, beside the panel instead of over the rows above.
- Rename: the row becomes an `Input` holding the title; Enter or blur saves a changed, non-empty title, Escape cancels; Enter and Escape return focus to the row.
- Cut-off title: a chat or project title cut off by the row (its `scrollWidth` above its `clientWidth`, measured when the pointer enters the row or focus enters it) shows the full title in a `Tooltip` at the inline end of the row; a title that fits shows none. No native `title` attribute.
- Load states: loading, failed, empty and no-match render through the shared `ListState` part at `size="medium"` (test id `__state`; parts `__state__loading`, `__state__error`, `__state__retry`, `__state__empty`, `__state__no-match`), never by hand. Precedence: loading, error, no match, then the rows or empty. `loading` sets `aria-busy` and puts five skeleton rows of the menu-row height in ListState's `loading` slot. Every other state is the small `EmptyState` ListState draws (centred, `role="none"`, since ListState announces it) in a region at least as tall as the five loading rows, filling the rest of the list's height. Empty (no data): `emptyIcon` `az-comments`, `No conversations yet` and its description, below the Projects section when there are projects but no chats. A failed load (`error` set) is never shown as empty: rows, projects and notes give way to the danger block, `az-circle-alert` over `errorTitle` (`conversationHistory.errorTitle`) and the `error` message, with ListState's secondary Try again button, always shown, that emits `retry`; the app answers by loading again. No match: a search matching no title shows ListState's no-match block, no adornment, `No conversations match “{query}”.`, apart from the empty and failed states. Not enough data: one conversation is still data, so no separate state.

## Accessibility

- The root is a `nav` named by `ariaLabel`; each group is a `ul` labelled by its heading (`aria-labelledby`).
- A chat is a `button` named by its content in reading order: tag, title, description and end (`Locked`, `Working`, `Failed`, age), so the name holds every word the row shows (WCAG 2.5.3); the open one is `aria-current="page"`.
- Section headers and project rows are `button`s with `aria-expanded` and `aria-controls`; the list they open is labelled by them. A header with a count is named `Working 2`.
- Row actions are `IconButton`s named `Pin <title>` / `Unpin <title>`, `More actions for <title>`, `Delete <title>`, `New chat in <project>`; always in the tab order. Every icon-only control (row and project actions, the Projects header, the toolbar, the pull requests) shows its short name in a `Tooltip` on hover and on keyboard focus, and `Esc` closes it.
- Pull requests: a `button` named `{count} pull request(s) in <title>` like the other row controls (`aria-haspopup="dialog"`, `aria-expanded`; its `Tooltip` shows the short `{count} pull request(s)`) opens a `dialog` named `Pull requests of <title>` holding a list; each pull request is a link (or text); a link (`href`) opens in the same tab, with no `target`, so nothing needs the `common.newTab` announcement; its lines added and removed are read as `{additions} lines added, {deletions} lines removed`. `Esc` closes it and returns focus to the button; its tooltip stays closed while the list is open. The row's description (`aria-describedby`) includes the branch, read after `Branch`. More and Organize open a `menu` (arrow keys, `Enter`/`Space`, `ArrowRight` opens Move to project, `Esc` closes and returns focus). After Pin, Lock, Archive or Move to project, focus follows the chat to its new place (the row button, marked `data-key`); a chat that no longer shows hands focus to the nearest row, as Delete does.
- Announcements go through `ListState` (on `useListState`) and the page's one polite region (`useAnnouncer`), never a live region of its own: `listState.loading` when loading starts; when it ends, the row count (`listState.count`), `conversationHistory.emptyTitle` with no data, or the `error` message after a failed load; and while a search narrows the list, the count of matching chats (`2 results`) or `conversationHistory.noMatch` on each change.
- The toolbar Search is a `SearchTrigger` (`aria-keyshortcuts`); the search field is a `searchbox` named `Search conversations`; the rename field is named `Rename <title>`.
- Extension points: the root carries `data-slot="conversation-history"` and the `data-testid` fallback `conversation-history` (a consumer `data-testid` wins), a consumer `class` reaches the root, and `ConversationHistoryProps` is exported with the unions it uses (`ConversationHistoryItem`, `ConversationHistoryProject`, `ConversationHistoryPullRequest`, `ConversationHistoryPullRequestState`, `ConversationHistoryStatus`, `ConversationHistoryGroupBy`, `ConversationHistorySection`, `ConversationHistoryProjectSort`); the chat row carries `data-slot="conversation-history-item"`.
- Focus after a delete: when the removed row took focus with it, focus moves to the row in its place, else the last, else the list (`tabindex="-1"`). The same holds when a modal held focus as the row went (the app's delete confirmation): focus goes to the row in its place, not to the gone row.

## Right-to-left

- Layout: logical spacing; actions and the age sit at the inline end; project chats indent from the inline start.
- Icons: only the collapsed chevron (`az-chevron-right`) mirrors, with the stylesheet; the Move to project sub-menu opens toward the inline end.
- Keyboard: `ArrowLeft` opens the sub-menu under `rtl` (the `DropdownMenu` rule).
- User data: titles, branches, descriptions, tags and pull request titles and repositories render in `<bdi>` with `dir="auto"` and align to the inline start of the row; the diff stat (`+additions −deletions`) renders in a span with `dir="ltr"`, because the `+` and `−` are bidi separators that would reorder the numbers.
- The pull requests sit at the inline end of the second line and their list opens toward the inline end; the git glyphs do not mirror. Tooltips open at the inline end of their control, which is the left in right-to-left.

## Responsive

- Container queries: none; it fills the width it is given (`w-full`) and the height of its panel (`min-h-full`), never narrower than 12rem (192 px): in a `Resizable.Pane` it follows the pane as it is dragged or moved with the arrow keys.
- Narrow: titles, branches and descriptions truncate on one line, with the full title in a `Tooltip` while it is cut off.
- Touch: rows are 44 px tall on coarse pointers (rich rows stay 56 px); row and project actions are always shown and keep their 40 px touch targets; the pull requests button is drawn 28 px and has a 44 × 44 px hit area. A tooltip opens on a long press.
- Reflow: no horizontal scroll at 320 px.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `conversationHistory.label` | `Conversation history` | `ariaLabel` |
| `conversationHistory.today` | `Today` | — |
| `conversationHistory.yesterday` | `Yesterday` | — |
| `conversationHistory.previous7` | `Previous 7 days` | — |
| `conversationHistory.previous30` | `Previous 30 days` | — |
| `conversationHistory.older` | `Older` | — |
| `conversationHistory.emptyTitle` | `No conversations yet` | — |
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

## Examples

8 examples: Default, Loading, Empty, Error, With slots, Projects, Status groups, Rich rows. Each one with its summary and code: [conversation-history/examples.md](conversation-history/examples.md).
