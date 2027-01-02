# Command examples

> Every example of [Command](../command.md).

Each example ships in `@aziontech/ui`: open its file for the code.

## Default

Use it as the one place to search and run commands on a page: a large search field with a ⌘K hint opens the palette through `v-model:open`, and so does the global `meta+k` shortcut (⌘K, or Ctrl+K off macOS). Inside, a Suggestions group of plain-label items and a Commands group whose items carry ⌘ shortcut hints drawn with `Kbd`.

File: `examples/command/default.vue`

## States

### Loading

Use `loading` while the items load: a loading row shows below the list, and the list carries `aria-busy`. Opens from a button; `shortcut=""` opts out of the global binding.

File: `examples/command/loading.vue`

### Error

Use `error` when the items fail to load: the message shows below the list with a Try again button that emits `retry`. Opens from a button; `shortcut=""` opts out of the global binding.

File: `examples/command/error.vue`

### Empty

Use `empty-title` and `empty-description` when there is nothing to list yet and no query narrows the list. When a query leaves no visible item, a `CommandEmpty` part shows the search empty state: a search icon, the no-match title, a line on how to widen the search and a Clear search action that empties the field and returns focus to it. Opens from a button; `shortcut=""` opts out of the global binding.

File: `examples/command/empty.vue`

### No match

Use `no-match` to word the line shown when the query leaves no item; left empty, it reads `command.noMatch` from the locale catalog. Type a project that is not in the list to see it. Opens from a button; `shortcut=""` opts out of the global binding.

File: `examples/command/no-match.vue`

### Load more

Use `more-rows` when more items exist after the last one: a Load more button below the list emits `load-more`. While the next items arrive, `loading-more` puts the button in its loading state and ignores clicks on it. Opens from a button; `shortcut=""` opts out of the global binding.

File: `examples/command/load-more.vue`

### Disabled

Use `disabled` on an item that cannot run right now: it sits beside enabled ones, roving navigation skips it and it is never activated. Opens from a button; `shortcut=""` opts out of the global binding.

File: `examples/command/disabled.vue`

## Content

### Groups

Use labelled groups to split a long palette by kind. Three groups show both spacings: `--spacing-sm` above a `CommandSeparator` and `--spacing-xs` below it, and `--spacing-sm` between two groups with no separator. Half the items carry a `leading` icon; only the rows that supply a glyph render the leading box, so a row without an icon puts no empty element in the DOM and carries no indent. Opens from a button; `shortcut=""` opts out of the global binding so only Default owns ⌘K on this page.

File: `examples/command/groups.vue`

### With shortcuts

Use the item `shortcut` to show the keys that run a command: the hint renders at the end of the row through `Kbd`. It is display only and registers no binding. Opens from a button; `shortcut=""` on the root opts out of the global binding.

File: `examples/command/with-shortcuts.vue`

### With items

Use the root `items` prop when the commands come as data: inside a bare `CommandList` the entries are grouped by their `group` field, one carries a `shortcut` hint, two a `description` at the end of the row and one is disabled with a `disabledReason`, so it stays reachable by the arrow keys and says why. Opens from a button; `shortcut=""` opts out of the global binding.

File: `examples/command/with-items.vue`

## Behavior

### Ranking

Use it to see how the search ranks: type `set`, `dpl` or `team`. Prefix matches rise above word and in-order abbreviation matches, groups reorder by their best item, `keywords` match words that are not in the label, and the matched characters are emphasized. Opens from a button; `shortcut=""` opts out of the global binding.

File: `examples/command/ranking.vue`

### Pages

Use `page` on an item that opens a nested list, here Switch project: the search bar shows a back control with the page heading, and Backspace in an empty field or Esc returns. `v-model:page-key` lets the second button open straight on the page. Opens from a button; `shortcut=""` opts out of the global binding.

File: `examples/command/pages.vue`
