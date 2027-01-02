# Command API

> The sections of [Command](../command.md) this page holds in full: the API of each part.

The root ships a compound API via `index.ts` (`Object.assign` attaches every sub-component; vue-tsc emits `index.d.ts`). Root binding is PascalCase `Command`.

## Command.Input

Import: `import CommandInput from '@aziontech/ui/command-input'`

the search field. Context-aware: reads and writes the injected `query` (no consumer `v-model`). A ghost search bar, not a framed field: a 48px row (56px on touch) padded `var(--spacing-md)` on the inline sides (the list padding plus the item padding, so the search icon lines up with the item icons and group labels), with a leading search icon in a 16px box like an item's leading box (so the typed text lines up with the item labels), a borderless transparent native `<input>` that fills the row, and a decorative `Esc` `Kbd` hint (`key-name="escape"`, text from the locale catalog); the row's bottom rule separates it from the list, and a press anywhere on the row focuses the field. The `<input>` carries `role="combobox"`. Autofocuses when the palette opens. Delegates `ArrowDown`/`ArrowUp`/`Enter`/`Home`/`End` to the context's roving navigation. On a nested page it renders a back control before the field: a `chevron-left` glyph (mirrored under `dir="rtl"`) and the page's `heading`, as a native `<button>` named `Back from <heading>` from the locale catalog (`command.back`); activating it returns to the previous page. `Backspace` in an empty field and `Esc` also return to the previous page while one is open (`Esc` closes the palette only from the first page).
- Props: `placeholder: string` default `''`: input placeholder text; empty uses the locale catalog (`Search everything` in English). `ariaLabel: string` default `''`: accessible name for the search field; when empty it falls back to `placeholder`, so the field keeps its name after the placeholder disappears on the first keystroke.
- Events: _none_ (the query lives in the injected context).
- Slots: _none_.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `placeholder` | `string` | `''` | Input placeholder text. Empty uses the locale catalog (`Search everything`). |
| `ariaLabel` | `string` | `''` | Accessible name for the search field. Falls back to the placeholder text. |

## Command.List

Import: `import CommandList from '@aziontech/ui/command-list'`

the scrollable results region. `role="listbox"` while at least one item is visible, named `Command menu` from the locale catalog (`command.title`, `aria-label`); with no visible item it drops the role (an empty listbox fails `aria-required-children`) and shows the `Empty` part. While the query is not empty it carries `data-ranked` and becomes a flex column, so groups and ungrouped items take their rank as a CSS `order`, and the root also moves the visible groups and rows in the DOM into that ranked order (nothing is re-created), so a screen reader reads the results in the order they are seen (WCAG 1.3.2). When the query empties, every moved node goes back to its original place.
- Props: _none_.
- Events: _none_.
- Carries `aria-busy="true"` while the root's `loading` or `loadingMore` is on.
- Slots: `default`: one or more `<Command.Group>` / `<Command.Item>` / `<Command.Separator>`, plus an optional `<Command.Empty>`. Its fallback renders the root's `items`: each entry as a `<Command.Item>` (its `label`, or its `value` when there is no label, as the text), entries with a `group` inside one `<Command.Group label="…">` per distinct group in the order the groups first appear, entries without one at the top level in their own order. The fallback mounts its rows lazily, since every label is known from the data without mounting: it ranks all of the entries itself (the same matcher, the same group and hint-only rules), renders only the first 40 of the current order (the home order with an empty query, the ranked order otherwise) already in that order, and mounts 40 more each time a sentinel after the last row comes within 200 px of the list's visible area. So the root does not move these rows in the DOM; the rows it renders are the ones a reader sees, in reading order. A typed query starts again from the first 40. `ArrowDown` on the last mounted row mounts the next 40 and moves onto the first of them; `End`, and `ArrowUp` from the first row (which wraps to the last), mount every remaining row first, so the roving highlight and `aria-activedescendant` always name a mounted option and never skip one. Each row carries `aria-setsize` (the matching entries of its group, or of the top level) and `aria-posinset`, so a screen reader announces the full count. Composed slot content is never windowed: every composed `Item` mounts, as before.

## Command.Group

Import: `import CommandGroup from '@aziontech/ui/command-group'`

labeled section. Renders a `label` row (`text-label-sm` in `--text-muted`, sentence case) above its items; hides itself entirely when all of its items are filtered out. Carries `--spacing-sm` above itself when it follows another group, and deliberately **not** when it follows a `<Command.Separator>`: the separator owns the space around itself, so the two rules are mutually exclusive and never stack. While ranked (`data-ranked`) the group is ordered by its best item and its items by their own score, the heading staying first; every group but the leading one carries `--spacing-sm` above itself (`data-leading` marks the first).
- Props: `label: string` default `''`: section label; omit for an unlabeled group.
- Events: _none_.
- Slots: `default`: one or more `<Command.Item>`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `''` | Section label rendered above the items. Omit for an unlabeled group. |

## Command.Item

Import: `import CommandItem from '@aziontech/ui/command-item'`

a selectable command row. `role="option"`. Registers itself with the context (value + searchable text + score) so the root can filter, rank and track the active item. Activated by click, `Enter` while active, or a full-row pointer; activation calls the context, which emits the root `select` and closes the palette: or, when the item names a `page`, opens that page instead (no `select`, the palette stays open). Shows an optional keyboard-shortcut hint rendered with `Kbd`, or a trailing `chevron-right` (mirrored under `dir="rtl"`) when it opens a page. When the label is plain text and the query matches it, the matched characters render in `<mark>` with `underline underline-offset-2` on a transparent fill (an underline, not a color, so the emphasis survives the active row's `--bg-selected` and forced colors); a rich label (elements in the slot) still filters and ranks but is not highlighted. Only rows on or near the screen (within 200 px of the viewport, tracked by one `IntersectionObserver` for the palette) render the highlight, reusing the ranges of their own match; a row scrolled into view gets it within a frame, so typing over a long list re-renders only the rows a reader can see. The item learns its label from the rendered label element once mounted (its `textContent`, and whether it holds any element), never by reading the slot's vnodes.
- Props:
  - `value: string | number` (required): identifier emitted on the root `select` event when the item is activated; also part of the searchable text.
  - `disabled: boolean` default `false`: disables interaction and applies disabled tokens; the item is skipped by roving navigation and never activates.
  - `disabledReason: string` default `''`: why the item is disabled. On a disabled item it keeps the row reachable by roving navigation (still `aria-disabled="true"`, activation still blocked) and gives it the reason as its description: `title` on the row and `aria-describedby` to a visually hidden span (`useId`). No effect on an enabled item.
  - `description: string` default `''`: supporting text at the end of the row, before the `shortcut` or `trailing` content (`text-body-xs`, `--text-muted`, one line cut with an ellipsis, `max-w-56`, `md:max-w-80`). Hidden below `sm`, where the label needs the row. The query does not search it; put what it should match in `keywords`.
  - `keywords: string[]` default `[]`: extra search terms matched as substrings of the query (never shown), e.g. `['preferences', 'account']`.
  - `page: string` default `''`: the `name` of a `<Command.Page>` this item opens instead of selecting.
  - `shortcut: string` default `''`: a `'+'`-delimited shortcut hint (e.g. `'meta+d'`, `'meta+shift+p'`, `'esc'`) rendered on the right via `Kbd`. Modifier tokens (`meta`/`ctrl`/`shift`/`alt`) map to `Kbd` modifier props; the final token is the key. A named final token (`esc`/`escape`, `enter`/`return`, `space`, `tab`, `backspace`, `delete`/`del`) is printed from the locale catalog through `Kbd` `key-name` (`Esc`, `Enter`, `Espaço`…); any other key is upper-cased. Display only: it does not register a global keybinding.
- Events: _none_ (root emits `select`).
- Slots: `default`: the item label (rich content allowed); `leading`: leading icon/avatar; `trailing`: trailing content (mutually exclusive with `shortcut`).
- **The icon box belongs to the item that has an icon.** An item renders the leading box only when it actually supplies a `leading`; an icon-less item puts no empty element in the DOM and pays no indent, so a list that mixes iconed and icon-less rows lets each label start at the row inset it earns rather than every label inheriting the widest row's indent. The box is a fixed `size-4` (the same glyph size a `SidebarMenu` row uses) so an oversized icon cannot widen the row and pull its own label out of line with the iconed rows around it.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `CommandItemValue` |  | **Required.** Identifier emitted on the root `select` event when this item is activated. |
| `disabled` | `boolean` | `false` | Disables interaction; the item is skipped by roving navigation and never activates. |
| `disabledReason` | `string` | `''` | Why the item is disabled: it stays reachable by arrow keys, still never activates, and carries the reason as its description. |
| `description` | `string` | `''` | Supporting text at the end of the row, cut to one line and hidden on a phone. Not searched. |
| `keywords` | `string[]` | `[]` | Extra search terms matched as substrings of the query; never shown. |
| `page` | `string` | `''` | Name of a Command.Page this item opens instead of selecting. |
| `shortcut` | `string` | `''` | A `'+'`-delimited shortcut hint (e.g. `'meta+d'`) rendered on the right via `Kbd`. Display only. |

## Command.Empty

Import: `import CommandEmpty from '@aziontech/ui/command-empty'`

the app's own no-match content. It is shown only in the no-match state (a typed query leaves zero visible items, nothing loading and no error), and while it is placed the root's `ListState` keeps its no-match line hidden (it still announces the state), so the two never show together. Without a `Command.Empty` the `ListState` no-match line shows the root's `noMatch` text. It does not cover the no-data state (no query, no items): that is `ListState`'s `emptyTitle`.
- Props: _none_.
- Events: _none_.
- Slots: `default`: the no-match content. Its fallback is the search empty state: an `EmptyState` (`size="small"`, heading level 3, the `az az-search` icon) titled with the root's `noMatch` (then "No results found" from the locale catalog), described by `command.noMatchDescription`, with a Clear search action that empties the query and returns focus to the search field.

## Command.Separator

Import: `import CommandSeparator from '@aziontech/ui/command-separator'`

a thin divider between sections. `role="separator"`, `aria-hidden`. Hidden while the query is not empty (ranking reorders the sections it sits between) and on any page other than its own.
- Props: _none_.
- Events: _none_.
- Slots: _none_.

## Command.Page

Import: `import CommandPage from '@aziontech/ui/command-page'`

a nested list the palette swaps in when an item with a matching `page` is activated (or when `v-model:pageKey` is set to its `name`). Renders its content only while it is the current page, inside a `display: contents` wrapper so its groups and items rank like top-level ones; every item, group and separator outside any page belongs to the first page and hides while a nested page is open. Pages are siblings inside the list; opening one pushes onto a single stack, and going back pops it. Registers its `heading` with the root so the input's back control can name it.
- Props: `name: string` (required): the identifier items open with `page="…"`. `title: string` default `''`: the page title shown in the back control; empty falls back to `name`.
- Events: _none_.
- Slots: `default`: the page's `<Command.Group>` / `<Command.Item>` / `<Command.Separator>`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` |  | **Required.** Identifier an item opens with its `page` prop. |
| `title` | `string` | `''` | Page title shown in the back control. Empty falls back to `name`. |
