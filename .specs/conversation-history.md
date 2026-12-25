---
name: conversation-history
category: ai
structure: monolithic
status: implemented
checksum: 13a90263d921db531366fe5701ee8fdf3fa173f375eb83e8142f089bc3577fb7
spec_version: 23
template: 2
created: 2026-11-11
last_updated: 2026-12-22
---

# ConversationHistory — Component Spec

## Purpose

The chat list of an assistant, in a side panel or a `Drawer` on phones: rows grouped by last activity (Today, Yesterday, Previous 7 days, Previous 30 days, Older) or by status (Working, Settled), the open one current, pinned chats on top, an optional Projects section of folders that expand in place, and on top a New chat row, a search field or a toolbar whose Search button opens the app's palette. A row is a title or a rich row (tag, a second line with the branch and a description, age, status, the chat's pull requests); per-row actions (pin, rename, share, lock, move, archive, delete) sit on hover and in a `DropdownMenu`, and every icon-only control names itself in a `Tooltip`. Choosing a row sets `v-model` to its id. It fills the width it is given, down to a 12rem floor, so it sits in a fixed side panel, a `Drawer` or a `Resizable` pane.

## When to use

- An assistant keeps past conversations and the person returns to one.
- The left rail or a drawer of a chat page.

## When NOT to use

- Messages of the open conversation: `Conversation`.
- Navigation between product areas: `Sidebar` or `NavigationMenu`.
- A searchable table of records: `TableRoot`.

## Related

- `conversation`: shows the conversation the history selects.
- `drawer`: holds the history on narrow screens.
- `list-state`: draws its loading, failed, empty and no-match states; pass `loading` and `error` here instead of placing a ListState or an EmptyState beside the list.

## Best practices

- Title each conversation from its first prompt, short.
- Put it beside the conversation on wide screens and in a start-side `Drawer` on phones; close the drawer from `update:modelValue` and `create`.
- In a `Resizable` layout, put it in the start `Resizable.Pane` with a `min` of at least 240 px (the list's 12rem floor plus the pane padding) and a `max` near 400 px.
- Fix `now` on the app's `ConfigProvider` (or here) so groups and ages match on the server and the client.
- The component never changes `items`: apply each action event to the data (flip `pinned`, `archived`, `locked`, set `projectId`, the new `title`).
- Never delete on the first tap: open a `ConfirmDialog` from `remove` / `project-remove`, or remove at once and offer Undo.
- With `showToolbar`, open the app's `Command` palette from `search-open`; a mounted `Command` claims ⌘K, so the Search button does not bind it twice.
- Every example sits in the same frame: the history as a sidebar (`ScrollArea` with `fade`, the surface fill and an end border) beside the chat pane, which hides below 640 px; in RichRows the chat pane stays below the sidebar on a phone as a read-only strip (title, tag and the last note, without Undo).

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

## Props

| Prop               | Type                                                                | Default     | Required | JSDoc                                                                                                                            |
| ------------------ | ------------------------------------------------------------------- | ----------- | -------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `items`            | `ConversationHistoryItem[]`                                         | `[]`        | false    | Conversations, any order; sorted newest first in their group or project.                                                         |
| `projects`         | `ConversationHistoryProject[]`                                      | `[]`        | false    | Projects shown in a Projects section above Recents; empty keeps the plain groups.                                                |
| `now`              | `string \| number \| Date`                                          | `undefined` | false    | Reference time for groups and ages. Empty uses the nearest ConfigProvider now, then the current time.                            |
| `removable`        | `boolean`                                                           | `false`     | false    | Lets each row be deleted (emits `remove`): a Delete button, or Delete in the row menu when `itemActions` is set.                 |
| `creatable`        | `boolean`                                                           | `false`     | false    | Shows New chat (a row, or a toolbar button with `showToolbar`) that emits `create`.                                              |
| `projectCreatable` | `boolean`                                                           | `false`     | false    | Shows New project (in the Projects header, or the toolbar) that emits `project-create`.                                          |
| `searchable`       | `boolean`                                                           | `false`     | false    | Shows a search field that hides conversations whose title does not contain the typed text.                                       |
| `showToolbar`      | `boolean`                                                           | `false`     | false    | Shows a top toolbar: a Search button that emits `search-open`, then New project and New chat as icon buttons.                    |
| `itemActions`      | `('pin' \| 'rename' \| 'share' \| 'lock' \| 'move' \| 'archive')[]` | `[]`        | false    | Row actions: a Pin button and a More menu on each row; `move` needs `projects`.                                                  |
| `projectActions`   | `('pin' \| 'settings' \| 'remove' \| 'chat-create')[]`              | `[]`        | false    | Project row actions: a More menu (pin, settings, remove) and a New chat button (`chat-create`).                                  |
| `groupBy`          | `'date' \| 'status'`                                                | `'date'`    | false    | Groups chats outside projects by last activity, or into Working (`status: 'running'`) and Settled (the rest and archived chats). |
| `showTime`         | `boolean`                                                           | `false`     | false    | Shows each chat's age (`10m`, `15h`, `3d`) at the end of its row.                                                                |
| `loading`          | `boolean`                                                           | `false`     | false    | Shows placeholder rows while the history loads.                                                                                  |
| `error`            | `string`                                                            | `''`        | false    | Message of a failed load, shown in a danger state in place of the conversations. Empty shows the conversations.                  |
| `ariaLabel`        | `string`                                                            | `''`        | false    | Accessible name of the list. Empty uses the locale catalog (`Conversation history`).                                             |

Item fields (`ConversationHistoryItem`): `id`, `title`, `updatedAt` (sets the group, the order and the age), and optional `projectId` (files it under that project), `pinned` (Pinned group on top), `archived` (hidden by date; under Settled by status), `locked` (lock glyph, Unlock in the menu), `status` (`'running' | 'success' | 'error'`, `ConversationHistoryStatus`: running shows a `Spinner`, error a danger mark), `tag` (a short `Tag` before the title), `tagSeverity` and `tagIcon` (that tag's colour meaning and glyph, such as `danger` and `az az-bug` for a bug; neutral and no glyph when unset), `description` (a second line), `branch` (the branch the chat works on, first on the second line after an `az-git-branch` glyph) and `pullRequests` (`ConversationHistoryPullRequest[]`: `title`, `repository`, `number`, and optional `href`, `state` `'open' | 'merged' | 'closed'` (`ConversationHistoryPullRequestState`, default `open`), `additions`, `deletions`). These are optional fields of the item type; no prop, event, slot or model changes. A project (`ConversationHistoryProject`) has `id`, `title` and optional `pinned` (listed first).

## v-model

| Model                     | Type                                                    | Default                  | Emits                    | Notes                                                                                                |
| ------------------------- | ------------------------------------------------------- | ------------------------ | ------------------------ | ---------------------------------------------------------------------------------------------------- |
| `v-model`                 | `string \| null`                                        | `null`                   | `update:modelValue`      | Id of the open conversation; its row is `aria-current="page"`.                                       |
| `v-model:openKeys`        | `string[]`                                              | `[]`                     | `update:openKeys`        | Ids of the expanded projects.                                                                        |
| `v-model:projectsOpen`    | `boolean`                                               | `true`                   | `update:projectsOpen`    | Whether the Projects section is expanded.                                                            |
| `v-model:projectSort`     | `'recent' \| 'name'` (`ConversationHistoryProjectSort`) | `'recent'`               | `update:projectSort`     | Project order from the Organize menu: by newest chat (empty projects last) or by name; pinned first. |
| `v-model:openSectionKeys` | `string[]`                                              | `['recents', 'working']` | `update:openSectionKeys` | Expanded sections, of `recents`, `working`, `settled` (`ConversationHistorySection`).                |

## Events

| Event                   | Payload                                                                     | When                                                                                                 |
| ----------------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `remove`                | `(event: MouseEvent \| KeyboardEvent, id: string)`                          | Delete chosen on a row (with `removable`).                                                           |
| `create`                | `(event: MouseEvent)`                                                       | New chat pressed (with `creatable`).                                                                 |
| `project-create`        | `(event: MouseEvent)`                                                       | New project pressed (with `projectCreatable`).                                                       |
| `search-open`           | `(event: MouseEvent \| KeyboardEvent)`                                      | The toolbar Search button pressed, or ⌘K / Ctrl+K (with `showToolbar`).                              |
| `item-pin`              | `(event: MouseEvent \| KeyboardEvent, item: ConversationHistoryItem)`       | Pin or Unpin chosen; flip `item.pinned`.                                                             |
| `item-rename`           | `(event: KeyboardEvent \| FocusEvent, payload: { item; title: string })`    | A new title saved from the inline rename field (Enter or blur; Escape cancels).                      |
| `item-share`            | `(event: MouseEvent \| KeyboardEvent, item: ConversationHistoryItem)`       | Share chosen.                                                                                        |
| `item-lock`             | `(event: MouseEvent \| KeyboardEvent, item: ConversationHistoryItem)`       | Lock or Unlock chosen; flip `item.locked`.                                                           |
| `item-move`             | `(event: MouseEvent \| KeyboardEvent, payload: { item; project })`          | A project chosen in Move to project; set `item.projectId`.                                           |
| `item-archive`          | `(event: MouseEvent \| KeyboardEvent, item: ConversationHistoryItem)`       | Archive or Unarchive chosen; flip `item.archived`.                                                   |
| `project-pin`           | `(event: MouseEvent \| KeyboardEvent, project: ConversationHistoryProject)` | Pin or Unpin project chosen; flip `project.pinned`.                                                  |
| `project-settings-open` | `(event: MouseEvent \| KeyboardEvent, project: ConversationHistoryProject)` | Project settings chosen.                                                                             |
| `project-remove`        | `(event: MouseEvent \| KeyboardEvent, project: ConversationHistoryProject)` | Delete project chosen.                                                                               |
| `project-chat-create`   | `(event: MouseEvent, project: ConversationHistoryProject)`                  | New chat in project pressed.                                                                         |
| `retry`                 | `(event: MouseEvent)`                                                       | Try again pressed in the failed state (always shown, as in every list); the app reloads the history. |

## Slots

| Slot           | Scope                               | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| -------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `item`         | `{ item: ConversationHistoryItem }` | Replaces a chat row's tag, title, branch and description; the row keeps its button, its pull requests and actions.                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `item-meta`    | `{ item: ConversationHistoryItem }` | Replaces the end of a chat row (age, lock, status).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `item-actions` | `{ item: ConversationHistoryItem }` | Replaces the row actions (Pin, More, Delete) with the app's own controls, outside the row button; they show like the built-in actions. The row content keeps its place while they show; set `--conversation-history-item-actions-width` on the list to make the row end that wide while they show (default: the row's own end padding, so nothing moves). On a row of several lines, set `--conversation-history-item-actions-top` to the centre of its first line so the actions sit on that line (default: the middle of the row). |

## States

- Order from the top: toolbar, New chat row and search, Pinned, Projects, then Recents (by date) or Working and Settled (by status). A group renders only with items; inside a group, newest first. Pinned (`pinned`, not `archived`) leaves its project or group. By date, archived chats show nowhere.
- Sections: Projects, Recents (shown with Projects), Working and Settled are collapsible headers (`data-state="open|closed"`, chevron down when open, toward the inline end when closed); Working and Settled show their count. A collapsed section mounts no rows. Pinned and the date groups are labels.
- Projects: one folder row per project (`az-folder`, `az-folder-open` expanded) whose chats indent under it, or `No chats in this project yet.`; a `projectId` matching no project stays outside. Organize (two or more projects) opens a `DropdownMenu` with Sort by, Recent activity and Name.
- Search: matching projects and sections show expanded with only their matches; the models do not change, and pressing a section or project header then does nothing.
- Rows: the `SidebarMenuItem` menu row, 32 px (44 px on coarse pointers), fill inset 1 px top and bottom (`border-y border-transparent bg-clip-padding`, `forced-colors:border-y-0`) for a 2 px gap between filled rows, no list gap. A rich row (a `description`, `branch` or `pullRequests` and no `item` slot, `data-rich`) is 56 px, `var(--spacing-xs)` block padding, laid out as two lines: the title line (title, then the row end) and the second line (`text-body-xs`, muted, one line: `az-git-branch` and the branch, a `·`, the description, then the pull requests at the inline end). The row actions centre on the title line (`--spacing(5)` from the top, the centre of a 21 px title line under the padding), so on a fine pointer the title, the row end and the actions share one centre line. The second line keeps its width when the actions show (it reaches `var(--spacing-xs)` from the row end whatever the end padding), so the pull requests never move under the pointer. On a coarse pointer the row end moves onto the second line, so the title line spans the full width. Hover and focus fill the row; the active row is `data-active`, the selected surface.
- Row end: the age (`showTime`, narrow units in the active locale, `now` under a minute), a lock glyph (`locked`), a `Spinner` (running) or `az-circle-alert` in `var(--text-danger)` (error).
- Pull requests (`pullRequests`): a button at the inline end of the second line, outside the row button, drawn 24 px tall (28 px on a coarse pointer) with an invisible hit area at least 24 px wide, 44 × 44 px on a coarse pointer (the `touch-target` span, as `IconButton`), with the glyph of the pull requests' shared state (`az-git-pull-request` open, `az-git-merge` merged, `az-git-pull-request-closed` closed; open when they differ) and, for more than one, their count. It opens a `Popover` (`side="end"`) holding a `ScrollArea` with `fade`, at most 320 px tall, that scrolls inside and fades its top and bottom edges while there is more to scroll: one menu row per pull request (a link when `href` is set) with the title, then the state glyph (`var(--success-mark)` open, `var(--info-mark)` merged, `var(--danger-mark)` closed), the state, `·`, `repository #number`, and the diff stat at the end: a `var(--success-mark)` dot (a mark beside the number, not a text colour) and `+additions` in `var(--text-default)`, then `−deletions` in `var(--text-danger)`. The count, `+additions` and `−deletions` are formatted with `Intl.NumberFormat` in the active locale (`1,800`); `#number` is an identifier and stays ungrouped. Without `item` slot the row keeps room for it so the text truncates 4 px before it.
- Pull request state: the item field is `state` (`open | merged | closed`), not `status`, whose closed set (`pending · running · success · error · canceled · skipped`) has neither `merged` nor `closed`. The state glyph carries it as `data-pr-state`, not `data-state` (reserved for `open | closed`).
- Not applicable: `disabled`, `readonly` and `invalid` (the list takes no value input of its own; the search and rename fields are `Input`s).
- Row actions: Pin and More (`itemActions`), or Delete alone (`removable` only), `IconButton` `variant="ghost"` `size="small"` (28 px), 4 px (`var(--spacing-2xs)`) from the row end, centred on the 32 px row (2 px above and below) or on the title line of a rich row; the row end keeps 4 px from them. Each names itself in a `Tooltip` on hover and keyboard focus (`Pin` / `Unpin`, `More actions`, `Delete`); with a fine pointer they show on hover, focus inside the row, the active row and an open menu. On a coarse pointer (owner decision OD-1129-5) only the More button shows, always: Pin is hidden there because the More menu already holds Pin / Unpin (P), so the title keeps the row width minus one 40 px button. The `item-actions` slot replaces them with the app's own controls (Snooze, Settle), rendered as a sibling of the row button so the row never nests one control in another. More opens Pin (P), Rename (R), Share, Lock, Move to project (a sub-menu of the other projects), Archive (A), then Delete in `var(--text-danger)`; labels flip to Unpin, Unlock, Unarchive. Letter hints are `DropdownMenu.Item` `command`s, mounted only while the menu is open.
- Project actions: New chat (`az-square-pen`) and More (ghost): Pin project, Project settings, then Delete project in danger; with `Tooltip`s `New chat` and `More actions`. The Projects header controls, Organize (`az-filter`) and New project (`az-plus`), sit in the row actions' column (4 px from the end) with `Organize projects` and `New project` tooltips; the toolbar New project and New chat buttons have tooltips too. `az-square-pen` marks New chat only (row, project, toolbar); Rename keeps `az-pencil`. Every tooltip opens at the inline end of its control (`side="end"`), centred, beside the panel instead of over the rows above.
- Rename: the row becomes an `Input` holding the title; Enter or blur saves a changed, non-empty title, Escape cancels; Enter and Escape return focus to the row.
- Cut-off title: a chat or project title cut off by the row (its `scrollWidth` above its `clientWidth`, measured when the pointer enters the row or focus enters it) shows the full title in a `Tooltip` at the inline end of the row; a title that fits shows none. No native `title` attribute.
- Load states (decision R1-L7-3, roadmap 1.11): loading, failed, empty and no-match render through the shared `ListState` part at `size="medium"` (test id `__state`; parts `__state__loading`, `__state__error`, `__state__retry`, `__state__empty`, `__state__no-match`), never by hand. Precedence: loading, error, no match, then the rows or empty. `loading` sets `aria-busy` and puts five skeleton rows of the menu-row height in ListState's `loading` slot. Every other state is the small `EmptyState` ListState draws (centred, `role="none"`, since ListState announces it) in a region at least as tall as the five loading rows, filling the rest of the list's height. Empty (no data): `emptyIcon` `az-comments`, `No conversations yet` and its description, below the Projects section when there are projects but no chats. A failed load (`error` set) is never shown as empty: rows, projects and notes give way to the danger block, `az-circle-alert` over `errorTitle` (`conversationHistory.errorTitle`) and the `error` message, with ListState's secondary Try again button, always shown, that emits `retry`; the app answers by loading again. No match: a search matching no title shows ListState's no-match block, no adornment, `No conversations match “{query}”.`, apart from the empty and failed states. Not enough data: one conversation is still data, so no separate state.

## Motion & Animations

| Trigger                    | Animation / Transition              | Token                                           | Reduced-motion fallback         |
| -------------------------- | ----------------------------------- | ----------------------------------------------- | ------------------------------- |
| row hover / focus / active | background colour                   | `transition-colors` (the `SidebarMenuItem` row) | `motion-reduce:transition-none` |
| row hover / focus          | row actions fade in (fine pointers) | `duration-fast-02 ease-productive-entrance`     | `motion-reduce:transition-none` |
| pull requests hover / open | background and text colour          | `transition-colors`                             | `motion-reduce:transition-none` |
| pull request row hover     | background colour                   | `transition-colors`                             | `motion-reduce:transition-none` |
| section header hover       | background and text colour          | `transition-colors` (the `SidebarMenuItem` row) | `motion-reduce:transition-none` |

## Tokens

| Region                 | Token                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| group label            | `--height-row-md`, `var(--spacing-sm)` inline padding, `.text-label-sm`, `var(--text-muted)`                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| section header         | the row below with `.text-label-sm`, `var(--text-muted)`; `var(--bg-hover)` and `var(--text-default)` on hover                                                                                                                                                                                                                                                                                                                                                                                                           |
| project row, New chat  | a 32 px icon box (`var(--spacing-2xs)` start padding), a 16 px glyph in `var(--text-muted)`; project chats indent `var(--spacing-md)`                                                                                                                                                                                                                                                                                                                                                                                    |
| row                    | `--height-row-md`, `--height-touch`, padding `var(--spacing-xs)` end, `var(--spacing-2xs)` block, `var(--spacing-sm)` start, `.text-label-md`, `var(--text-default)`, `var(--bg-hover)`, `var(--bg-selected)`, `var(--shape-control)`, ring `var(--ring-color)` 2 px offset 2 px `var(--bg-canvas)`                                                                                                                                                                                                                         |
| rich row               | `--height-row-xl`, `var(--spacing-xs)` block padding; description `.text-body-xs` `var(--text-muted)`; age `.text-label-sm` `var(--text-muted)`; tag `Tag` `size="small"`, `severity` from `tagSeverity` (default `neutral`) and its glyph from `tagIcon`                                                                                                                                                                                                                                                                       |
| actions, toolbar       | `IconButton` `variant="ghost"`, `small` on rows, `medium` beside the `SearchTrigger`; menus `DropdownMenu`; danger items `var(--text-danger)`; tooltips `Tooltip` (`var(--bg-contrast)`, `var(--text-contrast)`)                                                                                                                                                                                                                                                                                                         |
| second line            | `.text-body-xs`, `var(--text-muted)`, `var(--spacing-2xs)` gap; branch glyph `az-git-branch`                                                                                                                                                                                                                                                                                                                                                                                                                             |
| pull requests          | trigger `.text-label-sm` `var(--text-muted)`, `var(--spacing-2xs)` padding and gap, `var(--shape-control)`, `var(--bg-mask)` and `var(--text-default)` on hover and open; list rows `.text-label-md` title over `.text-body-xs` `var(--text-muted)`, `var(--spacing-xs)` padding, `var(--bg-hover)` on hover; state `var(--success-mark)`, `var(--info-mark)`, `var(--danger-mark)`; diff `+additions` `var(--text-default)` beside a `var(--success-mark)` dot, `−deletions` `var(--text-danger)`; touch hit area 44 px |
| list                   | `w-full`, `min-w-48` (12rem), `min-h-full`                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| search, rename         | `Input`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| empty, error, no match | `ListState` `size="medium"` (its `EmptyState` `size="small"`, `severity="danger"` for the error)                                                                                                                                                                                                                                                                                                                                                                                                                         |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- The root is a `nav` named by `ariaLabel`; each group is a `ul` labelled by its heading (`aria-labelledby`).
- A chat is a `button` named by its content in reading order: tag, title, description and end (`Locked`, `Working`, `Failed`, age), so the name holds every word the row shows (WCAG 2.5.3); the open one is `aria-current="page"`.
- Section headers and project rows are `button`s with `aria-expanded` and `aria-controls`; the list they open is labelled by them. A header with a count is named `Working 2`.
- Row actions are `IconButton`s named `Pin <title>` / `Unpin <title>`, `More actions for <title>`, `Delete <title>`, `New chat in <project>`; always in the tab order. Every icon-only control (row and project actions, the Projects header, the toolbar, the pull requests) shows its short name in a `Tooltip` on hover and on keyboard focus, and `Esc` closes it.
- Pull requests: a `button` named `{count} pull request(s) in <title>` like the other row controls (`aria-haspopup="dialog"`, `aria-expanded`; its `Tooltip` shows the short `{count} pull request(s)`) opens a `dialog` named `Pull requests of <title>` holding a list; each pull request is a link (or text); a link (`href`) opens in the same tab, with no `target`, so nothing needs the `common.newTab` announcement; its lines added and removed are read as `{additions} lines added, {deletions} lines removed`. `Esc` closes it and returns focus to the button; its tooltip stays closed while the list is open. The row's description (`aria-describedby`) includes the branch, read after `Branch`. More and Organize open a `menu` (arrow keys, `Enter`/`Space`, `ArrowRight` opens Move to project, `Esc` closes and returns focus). After Pin, Lock, Archive or Move to project, focus follows the chat to its new place (the row button, marked `data-key`); a chat that no longer shows hands focus to the nearest row, as Delete does.
- Announcements go through `ListState` (on `useListState`) and the page's one polite region (`useAnnouncer`), never a live region of its own: `listState.loading` when loading starts; when it ends, the row count (`listState.count`), `conversationHistory.emptyTitle` with no data, or the `error` message after a failed load; and while a search narrows the list, the count of matching chats (`2 results`) or `conversationHistory.noMatch` on each change.
- The toolbar Search is a `SearchTrigger` (`aria-keyshortcuts`); the search field is a `searchbox` named `Search conversations`; the rename field is named `Rename <title>`.
- Extension points (`contributing/docs/CODE_QUALITY.md` § 3.5): the root carries `data-slot="conversation-history"` and the `data-testid` fallback `conversation-history` (a consumer `data-testid` wins), a consumer `class` reaches the root, and `ConversationHistoryProps` is exported with the unions it uses (`ConversationHistoryItem`, `ConversationHistoryProject`, `ConversationHistoryPullRequest`, `ConversationHistoryPullRequestState`, `ConversationHistoryStatus`, `ConversationHistoryGroupBy`, `ConversationHistorySection`, `ConversationHistoryProjectSort`); the chat row carries `data-slot="conversation-history-item"`.
- Visible focus: every row, action and the pull requests button show the theme `focus-ring-offset` / `focus-ring-inset` ring.
- Focus after a delete: when the removed row took focus with it, focus moves to the row in its place, else the last, else the list (`tabindex="-1"`). The same holds when a modal held focus as the row went (the app's delete confirmation): focus goes to the row in its place, not to the gone row.

## Internationalization

| Key                                      | English source                                                                             | Override prop |
| ---------------------------------------- | ------------------------------------------------------------------------------------------ | ------------- |
| `conversationHistory.label`              | `Conversation history`                                                                     | `ariaLabel`   |
| `conversationHistory.today`              | `Today`                                                                                    | —             |
| `conversationHistory.yesterday`          | `Yesterday`                                                                                | —             |
| `conversationHistory.previous7`          | `Previous 7 days`                                                                          | —             |
| `conversationHistory.previous30`         | `Previous 30 days`                                                                         | —             |
| `conversationHistory.older`              | `Older`                                                                                    | —             |
| `conversationHistory.emptyTitle`         | `No conversations yet`                                                                     | —             |
| `conversationHistory.emptyDescription`   | `Your chats with the assistant appear here after you ask it something.`                    | —             |
| `conversationHistory.errorTitle`         | `Could not load the conversations`                                                         | —             |
| `conversationHistory.delete`             | `Delete {title}`                                                                           | —             |
| `conversationHistory.newChat`            | `New chat`                                                                                 | —             |
| `conversationHistory.search`             | `Search conversations`                                                                     | —             |
| `conversationHistory.noMatch`            | `No conversations match “{query}”.`                                                        | —             |
| `conversationHistory.projects`           | `Projects`                                                                                 | —             |
| `conversationHistory.recents`            | `Recents`                                                                                  | —             |
| `conversationHistory.newProject`         | `New project`                                                                              | —             |
| `conversationHistory.organizeProjects`   | `Organize projects`                                                                        | —             |
| `conversationHistory.sortBy`             | `Sort by`                                                                                  | —             |
| `conversationHistory.sortRecent`         | `Recent activity`                                                                          | —             |
| `conversationHistory.sortName`           | `Name`                                                                                     | —             |
| `conversationHistory.projectEmptyTitle`  | `No chats in this project yet.`                                                            | —             |
| `conversationHistory.pinned`             | `Pinned`                                                                                   | —             |
| `conversationHistory.working`            | `Working`                                                                                  | —             |
| `conversationHistory.settled`            | `Settled`                                                                                  | —             |
| `conversationHistory.failed`             | `Failed`                                                                                   | —             |
| `conversationHistory.locked`             | `Locked`                                                                                   | —             |
| `conversationHistory.justNow`            | `now`                                                                                      | —             |
| `conversationHistory.searchChats`        | `Search chats`                                                                             | —             |
| `conversationHistory.pin`                | `Pin`                                                                                      | —             |
| `conversationHistory.unpin`              | `Unpin`                                                                                    | —             |
| `conversationHistory.pinTitle`           | `Pin {title}`                                                                              | —             |
| `conversationHistory.unpinTitle`         | `Unpin {title}`                                                                            | —             |
| `conversationHistory.moreActions`        | `More actions for {title}`                                                                 | —             |
| `conversationHistory.rename`             | `Rename`                                                                                   | —             |
| `conversationHistory.renameTitle`        | `Rename {title}`                                                                           | —             |
| `conversationHistory.share`              | `Share`                                                                                    | —             |
| `conversationHistory.lock`               | `Lock`                                                                                     | —             |
| `conversationHistory.unlock`             | `Unlock`                                                                                   | —             |
| `conversationHistory.moveToProject`      | `Move to project`                                                                          | —             |
| `conversationHistory.archive`            | `Archive`                                                                                  | —             |
| `conversationHistory.unarchive`          | `Unarchive`                                                                                | —             |
| `conversationHistory.remove`             | `Delete`                                                                                   | —             |
| `conversationHistory.pinProject`         | `Pin project`                                                                              | —             |
| `conversationHistory.unpinProject`       | `Unpin project`                                                                            | —             |
| `conversationHistory.projectSettings`    | `Project settings`                                                                         | —             |
| `conversationHistory.removeProject`      | `Delete project`                                                                           | —             |
| `conversationHistory.newChatIn`          | `New chat in {title}`                                                                      | —             |
| `conversationHistory.more`               | `More actions`                                                                             | —             |
| `conversationHistory.branch`             | `Branch` (spoken only)                                                                     | —             |
| `conversationHistory.pullRequestCount`   | `{count} pull request` / `{count} pull requests` (the tooltip)                             | —             |
| `conversationHistory.pullRequestCountOf` | `{count} pull request in {title}` / `{count} pull requests in {title}` (the button's name) | —             |
| `conversationHistory.pullRequestsOf`     | `Pull requests of {title}`                                                                 | —             |
| `conversationHistory.pullRequestOpen`    | `Open`                                                                                     | —             |
| `conversationHistory.pullRequestMerged`  | `Merged`                                                                                   | —             |
| `conversationHistory.pullRequestClosed`  | `Closed`                                                                                   | —             |
| `conversationHistory.diffStat`           | `{additions} lines added, {deletions} lines removed` (spoken only)                         | —             |
| `listState.loading`                      | `Loading` (spoken only)                                                                    | —             |
| `listState.count`                        | `{count} result` / `{count} results` (spoken only)                                         | —             |
| `listState.retry`                        | `Try again`                                                                                | —             |

- Groups use calendar days in the browser's time zone; ages use `Intl.NumberFormat` narrow units of the active locale (`10m`, `15h` in English, `10 min` in Portuguese), minutes to years.
- The pull request count, `+additions` and `−deletions` go through `Intl.NumberFormat` in the active locale; `#number` is an identifier and is not grouped.
- Search compares with `toLocaleLowerCase`, project names sort with `localeCompare`, both in the active locale.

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

## Performance

- Bundle budget: 22.3 KB gzip for `./conversation-history` in `.size-limit.json`, entry only (with `useLazyChunks`, `Input`, `Tag` and `Spinner`). `ListState` is in the entry; its `EmptyState` loads on demand, the first time the list is empty, matches nothing or a load fails. The Organize, row and project menus (`DropdownMenu`) and the toolbar (`SearchTrigger`) are lazy chunks that load when a list needs them; until then a disabled button (or an empty 32 px row) holds their place. A row's menu items mount only while it is open. Tooltips are a lazy chunk (`conversation-history-tip`, on `Tooltip`'s panel) that mounts per row the first time the pointer or focus enters it; the toolbar mounts its tooltips with the list, the Projects header the first time the pointer or focus reaches its controls. The pull requests button and its `Popover` and `ScrollArea` are a lazy chunk loaded only for a row that has `pullRequests`; until then a span of the same size holds its place.
- Runtime budget: one linear partition and grouping pass per `items` change, plus one sort of the projects. A group longer than 300 rows mounts in chunks of 100 (`useLazyChunks`, 32 px placeholder rows). `conversation-history-5k` in `perf-budgets.json` holds mounting 5k conversations and selecting one.
- Heavy parts: none.

## Examples

- Default: a chat page: the history in a start `Resizable.Pane` (`min` 240, `max` 400, `v-model:basis` 272) beside the conversation, scrolling in a `ScrollArea` with `fade`, and in a start-side `Drawer` on phones, with New chat, search, all five date groups and Delete that asks in a `ConfirmDialog`.
- Loading: the sidebar with `loading` (placeholder rows, `aria-busy`), beside a new chat ready to start: What can I help with?, a `PromptInput` and a `SuggestionGroup`.
- Empty: `items` empty in the sidebar (`No conversations yet`), beside the same new chat, whose suggestions fill the composer.
- Error: `error` set after a failed load, in the sidebar, with search and New chat on: ListState's danger block with the message and its Try again button bound to `@retry`, which clears the error and shows the loading rows, beside the new chat; justified because a failed load is never shown as empty and is distinct from no match (roadmap 1.11).
- Projects: three projects (one expanded), `v-model:projectsOpen`, New project, Organize and Recents; adds a project on `project-create`; justified because it is the only example of projects, their open state and sort.
- RichRows: justified because it is the only example of the rich row, the toolbar, row actions and pull requests: the toolbar (Search, New project, New chat), Pinned, rows with a tag (Bug with `tagSeverity: 'danger'` and `tagIcon: 'az az-bug'`, repeated in the chat header), a branch, a description, the age, a running or failed status and one, two or seven pull requests (merged, open, closed, the long list scrolling with its fade), and every row and project action applied to the data, Rename inline.
- StatusGroups: justified because it is the only example of `groupBy="status"`: Working with two running chats, Settled with finished and archived chats, collapsed.
- WithSlots: chats scoped to an Azion product: the `item` slot (the product glyph and the title on one line), `item-meta` (a dot for new replies, cleared when the chat opens) and `item-actions` (an Archive button with its `Tooltip`, `--conversation-history-item-actions-width` set to its width); justified because the three slots are the API no other example shows.

## Constraints — DO NOT

<!-- This block is injected VERBATIM into every sub-agent prompt.
     spec-validator rejects the spec if this block is missing or shorter than the template. -->

- Do not add props beyond the Props table above. If you need a prop that is not listed, emit `BLOCKED: missing prop <name>` and stop — do not invent.
- Do not add events beyond the Events table above. Same rule for slots and sub-components.
- Do not invent imports. Every `@aziontech/ui/*` path must exist in `packages/ui/package.json#exports`. Every relative import must resolve to a real file. Every npm package must be installed.
- Do not use HEX/RGB/HSL colors, Tailwind palette names (e.g. `bg-blue-500`), raw typography classes (e.g. `text-sm`), `any`, `@ts-ignore`, or `class` inside `defineProps`.
- Do not install or import positioning/animation libraries (`@floating-ui/*`, `popper.js`, `tippy.js`, `gsap`, `framer-motion`, `motion`, `@vueuse/motion`, `@formkit/auto-animate`, drag-drop runtimes, scroll virtualization libs). Use CSS + Vue primitives (`<Teleport>`, `<Transition>`). See `contributing/rules/dependencies.md`.
- Do not improvise animations. Every `animate-*` / `transition-*` class must come from `packages/theme/src/tokens/primitives/animations/animate.js`; every motion-bearing class pairs with `motion-reduce:*` on the same class string; no component-local `@keyframes`.
- Do not create class presets in JavaScript (`const kindClasses = {...}`, `const sharedClasses = [...]`, `const sizeClasses = {...}`, `const rootClasses = computed(...)`). Variants live on `data-*` attributes consumed by Tailwind `data-[attr=value]:`. All utilities live inline on the root element's `class` attribute. No `<style>` block, no component-local `.css`/`.scss`. See `contributing/rules/styling.md`.
- Do not inherit artifacts as-is from another design system, Figma file, library, or pre-existing `CONTRACT.md` / `README.md`. Rewrite to our conventions. See `contributing/rules/migration.md`.
- Do not add Figma references to examples. No Figma URLs or node IDs in `examples/<name>/` files or `examples.json`. The Figma link is owned by `<name>.figma.ts` (Code Connect). See `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not add examples beyond Default + Types + Sizes + state examples (`Loading`, `Disabled`) for the props the component actually declares, unless the spec's "Examples" section explicitly justifies the addition. Do not split Types/Sizes into one-example-per-variant — the composite examples are the canonical pattern.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
