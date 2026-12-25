---
name: command
category: overlay
structure: composition
status: implemented
checksum: d061249386ed83dde72887cd7eea1c5fba8f8850bdbef744bcc51a895fc656ed
spec_version: 19
template: 2
created: 2026-07-23
last_updated: 2026-12-22
---

# Command Menu — Component Spec

## Purpose

Command Menu is a ⌘K command palette: a modal overlay with a search input and a filtered, keyboard-navigable list of actions. It wraps the `Dialog` primitive for its panel, backdrop, focus trap, scroll-lock, and Escape handling, and adds the palette chrome on top: a search `Input`, a scrollable `List` of `Item`s organized into optional `Group`s, an `Empty` state, and `Separator`s. The root owns open/closed state (controlled or uncontrolled), a global open shortcut (⌘K / Ctrl+K), the ranked filter, nested pages, and roving active-item navigation. The filter is fuzzy and ranked: an item matches on its label (prefix, then word start, then anywhere, then an in-order abbreviation such as `dpl` for "Deploy"), its `value`, or its extra `keywords` (a keyword equal to the query, then one that starts with it, then one that contains it, all below any match in the label and above an abbreviation, since the reader cannot see why a keyword matched); better matches rise to the top of their group, groups rise by their best item, and while any label matches the query a group shows at most three matches that come only from its values or keywords (its best three), so a strong label match in a later group is not pushed under a run of hidden-keyword matches, and the matched characters of a plain-text label are emphasized. An item can open a `Page` (a nested list such as "Switch project") with a back control in the search bar. The list comes either from composed `Item` parts or from the root `items` data prop (each entry rendered through `Item`, grouped through `Group` by its `group` field), and the root renders the shared list state contract (`contributing/docs/CODE_QUALITY.md` § 3.7: loading, failed with Try again, no data, no match, load more) through `ListState` (`size="medium"`), below the list and outside its `listbox`. It differs from `dropdown` (a small trigger-anchored menu) and `select` (a form value picker): Command Menu is a full-screen search-first launcher for actions, not a positioned menu or an input control.

## When to use

- Use Command for the searchable ⌘K palette of actions and destinations; a short list of actions opened from a button is a DropdownMenu.
- Provide a global ⌘K launcher for navigating to pages or running actions across an app.
- Let users filter a large, grouped list of commands by typing, then activate with the keyboard.

## When NOT to use

- A small menu anchored to a trigger button: use `dropdown-menu`.
- Picking a value for a form field: use `select` / `multi-select`.
- A confirmation or content modal without search/list semantics: use `dialog` directly.

## Related

- `dialog`: the overlay primitive Command Menu wraps for panel, backdrop, focus trap, and Escape.
- `kbd`: renders each item's keyboard-shortcut hint and the ⌘K affordance.
- `dropdown-menu`: trigger-anchored menu; reach for it when the list is short and positioned by a trigger.

## Best practices

- Write items as Title Case verb phrases describing an action ("Deploy Project"), not navigation labels.
- Keep the palette controlled via `v-model:open` so the app can open it from a button and from the global ⌘K shortcut.
- Bind the open state with `v-model:open`, or `:open` plus an `@update:open` handler typed `(open: boolean) => void`. The payload is always a `boolean`, so the handler needs no cast and no `Boolean(...)`.
- Group related actions with `<Command.Group label="…">` and separate distinct sections with `<Command.Separator>`.
- Give an item `keywords` for the words people type that are not in its label (`['org', 'team']` on "Switch organization"). Keywords match, they are never shown.
- Use a `Page` for a choice that needs its own list ("Switch project", "Change theme"), not for a deep tree: pages are one stack, and every page is one Backspace away from the previous one.

## Usage

```vue
<script setup>
  import { ref } from 'vue'
  import Command from '@aziontech/ui/command'

  const open = ref(false)
  function run(action) {
    // navigate / execute the selected action
  }
</script>

<template>
  <Command
    v-model:open="open"
    shortcut="meta+k"
    @select="(event, value) => run(value)"
  >
    <Command.Input placeholder="Search commands…" />
    <Command.List>
      <Command.Group label="Actions">
        <Command.Item
          value="deploy"
          shortcut="meta+d"
          >Deploy Project</Command.Item
        >
        <Command.Item
          value="new-app"
          shortcut="meta+n"
          >Create Application</Command.Item
        >
      </Command.Group>
      <Command.Separator />
      <Command.Group label="Navigation">
        <Command.Item
          value="settings"
          :keywords="['preferences', 'account']"
          >Go to Settings</Command.Item
        >
        <Command.Item
          value="switch-project"
          page="projects"
          >Switch Project</Command.Item
        >
      </Command.Group>
      <Command.Page
        name="projects"
        title="Switch project"
      >
        <Command.Item value="acme-store">acme-store</Command.Item>
        <Command.Item value="docs-site">docs-site</Command.Item>
      </Command.Page>
      <Command.Empty>No commands found.</Command.Empty>
    </Command.List>
  </Command>
</template>
```

Tree-shaking alternative: the standalone root + each sub-component from its own entry:

```vue
<script setup>
  import Command from '@aziontech/ui/command-root'
  import CommandInput from '@aziontech/ui/command-input'
  import CommandList from '@aziontech/ui/command-list'
  import CommandGroup from '@aziontech/ui/command-group'
  import CommandItem from '@aziontech/ui/command-item'
  import CommandEmpty from '@aziontech/ui/command-empty'
  import CommandSeparator from '@aziontech/ui/command-separator'
  import CommandPage from '@aziontech/ui/command-page'
</script>
```

## Sub-components

The root ships a compound API via `index.ts` (`Object.assign` attaches every sub-component; vue-tsc emits `index.d.ts`). Root binding is PascalCase `Command`. Folder layout, one folder per part:

```
packages/ui/src/components/overlay/command/
├── command.vue          (root — wraps Dialog, provides context)
├── index.ts                  (compound Object.assign)
├── injection-key.ts          (CommandInjectionKey + CommandContext)
├── composables/use-command-context.ts  (useCommandContext(), exported from index.ts with CommandContext)
├── command-match.ts          (pure ranked fuzzy matcher, no Vue)
├── command.test.ts
├── command-input/command-input.vue
├── command-list/command-list.vue
├── command-group/command-group.vue
├── command-item/command-item.vue
├── command-empty/command-empty.vue
├── command-separator/command-separator.vue
└── command-page/command-page.vue
```

- `command-input/command-input.vue`: the search field. Context-aware: reads and writes the injected `query` (no consumer `v-model`). A ghost search bar, not a framed field: a 48px row (56px on touch) padded `var(--spacing-md)` on the inline sides (the list padding plus the item padding, so the search icon lines up with the item icons and group labels), with a leading search icon in a 16px box like an item's leading box (so the typed text lines up with the item labels), a borderless transparent native `<input>` that fills the row, and a decorative `Esc` `Kbd` hint (`key-name="escape"`, text from the locale catalog); the row's bottom rule separates it from the list, and a press anywhere on the row focuses the field. The `<input>` carries `role="combobox"`. Autofocuses when the palette opens. Delegates `ArrowDown`/`ArrowUp`/`Enter`/`Home`/`End` to the context's roving navigation. On a nested page it renders a back control before the field: a `chevron-left` glyph (mirrored under `dir="rtl"`) and the page's `heading`, as a native `<button>` named `Back from <heading>` from the locale catalog (`command.back`); activating it returns to the previous page. `Backspace` in an empty field and `Esc` also return to the previous page while one is open (`Esc` closes the palette only from the first page).
  - Props: `placeholder: string` default `''`: input placeholder text; empty uses the locale catalog (`Search everything` in English). `ariaLabel: string` default `''`: accessible name for the search field; when empty it falls back to `placeholder`, so the field keeps its name after the placeholder disappears on the first keystroke.
  - Events: _none_ (the query lives in the injected context).
  - Slots: _none_.
- `command-list/command-list.vue`: the scrollable results region. `role="listbox"` while at least one item is visible, named `Command menu` from the locale catalog (`command.title`, `aria-label`); with no visible item it drops the role (an empty listbox fails `aria-required-children`) and shows the `Empty` part. While the query is not empty it carries `data-ranked` and becomes a flex column, so groups and ungrouped items take their rank as a CSS `order`, and the root also moves the visible groups and rows in the DOM into that ranked order (nothing is re-created), so a screen reader reads the results in the order they are seen (WCAG 1.3.2). When the query empties, every moved node goes back to its original place.
  - Props: _none_.
  - Events: _none_.
  - Carries `aria-busy="true"` while the root's `loading` or `loadingMore` is on.
  - Slots: `default`: one or more `<Command.Group>` / `<Command.Item>` / `<Command.Separator>`, plus an optional `<Command.Empty>`. Its fallback renders the root's `items`: each entry as a `<Command.Item>` (its `label`, or its `value` when there is no label, as the text), entries with a `group` inside one `<Command.Group label="…">` per distinct group in the order the groups first appear, entries without one at the top level in their own order. The fallback mounts its rows lazily, since every label is known from the data without mounting: it ranks all of the entries itself (the same matcher, the same group and hint-only rules), renders only the first 40 of the current order (the home order with an empty query, the ranked order otherwise) already in that order, and mounts 40 more each time a sentinel after the last row comes within 200 px of the list's visible area. So the root does not move these rows in the DOM; the rows it renders are the ones a reader sees, in reading order. A typed query starts again from the first 40. `ArrowDown` on the last mounted row mounts the next 40 and moves onto the first of them; `End`, and `ArrowUp` from the first row (which wraps to the last), mount every remaining row first, so the roving highlight and `aria-activedescendant` always name a mounted option and never skip one. Each row carries `aria-setsize` (the matching entries of its group, or of the top level) and `aria-posinset`, so a screen reader announces the full count. Composed slot content is never windowed: every composed `Item` mounts, as before.
- `command-group/command-group.vue`: labeled section. Renders a `label` row (`text-label-sm` in `--text-muted`, sentence case) above its items; hides itself entirely when all of its items are filtered out. Carries `--spacing-sm` above itself when it follows another group, and deliberately **not** when it follows a `<Command.Separator>`: the separator owns the space around itself, so the two rules are mutually exclusive and never stack. While ranked (`data-ranked`) the group is ordered by its best item and its items by their own score, the heading staying first; every group but the leading one carries `--spacing-sm` above itself (`data-leading` marks the first).
  - Props: `label: string` default `''`: section label; omit for an unlabeled group.
  - Events: _none_.
  - Slots: `default`: one or more `<Command.Item>`.
- `command-item/command-item.vue`: a selectable command row. `role="option"`. Registers itself with the context (value + searchable text + score) so the root can filter, rank and track the active item. Activated by click, `Enter` while active, or a full-row pointer; activation calls the context, which emits the root `select` and closes the palette: or, when the item names a `page`, opens that page instead (no `select`, the palette stays open). Shows an optional keyboard-shortcut hint rendered with `Kbd`, or a trailing `chevron-right` (mirrored under `dir="rtl"`) when it opens a page. When the label is plain text and the query matches it, the matched characters render in `<mark>` with `underline underline-offset-2` on a transparent fill (an underline, not a color, so the emphasis survives the active row's `--bg-selected` and forced colors); a rich label (elements in the slot) still filters and ranks but is not highlighted. Only rows on or near the screen (within 200 px of the viewport, tracked by one `IntersectionObserver` for the palette) render the highlight, reusing the ranges of their own match; a row scrolled into view gets it within a frame, so typing over a long list re-renders only the rows a reader can see. The item learns its label from the rendered label element once mounted (its `textContent`, and whether it holds any element), never by reading the slot's vnodes.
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
- `command-empty/command-empty.vue`: the app's own no-match content. It is shown only in the no-match state (a typed query leaves zero visible items, nothing loading and no error), and while it is placed the root's `ListState` keeps its no-match line hidden (it still announces the state), so the two never show together. Without a `Command.Empty` the `ListState` no-match line shows the root's `noMatch` text. It does not cover the no-data state (no query, no items): that is `ListState`'s `emptyTitle`.
  - Props: _none_.
  - Events: _none_.
  - Slots: `default`: the no-match content. Its fallback is the search empty state: an `EmptyState` (`size="small"`, heading level 3, the `az az-search` icon) titled with the root's `noMatch` (then "No results found" from the locale catalog), described by `command.noMatchDescription`, with a Clear search action that empties the query and returns focus to the search field.
- `command-separator/command-separator.vue`: a thin divider between sections. `role="separator"`, `aria-hidden`. Hidden while the query is not empty (ranking reorders the sections it sits between) and on any page other than its own.
  - Props: _none_.
  - Events: _none_.
  - Slots: _none_.
- `command-page/command-page.vue`: a nested list the palette swaps in when an item with a matching `page` is activated (or when `v-model:pageKey` is set to its `name`). Renders its content only while it is the current page, inside a `display: contents` wrapper so its groups and items rank like top-level ones; every item, group and separator outside any page belongs to the first page and hides while a nested page is open. Pages are siblings inside the list; opening one pushes onto a single stack, and going back pops it. Registers its `heading` with the root so the input's back control can name it.
  - Props: `name: string` (required): the identifier items open with `page="…"`. `title: string` default `''`: the page title shown in the back control; empty falls back to `name`.
  - Events: _none_.
  - Slots: `default`: the page's `<Command.Group>` / `<Command.Item>` / `<Command.Separator>`.

## Props

| Prop               | Type                | Default    | Required | JSDoc                                                                                                                                  |
| ------------------ | ------------------- | ---------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `defaultOpen`      | `boolean`           | `false`    | false    | Initial open state when uncontrolled.                                                                                                  |
| `dismissible`      | `boolean`           | `true`     | false    | When true, backdrop click and Escape close the palette.                                                                                |
| `shortcut`         | `string`            | `'meta+k'` | false    | Global `'+'`-delimited keyboard shortcut that toggles the palette open (e.g. `'meta+k'`); matched against Ctrl on non-macOS platforms. |
| `items`            | `CommandItemData[]` | `[]`       | false    | Items as data, rendered through `Command.Item` (and `Command.Group` by their `group` field) when `Command.List` has no slot content.   |
| `loading`          | `boolean`           | `false`    | false    | The list is loading: a loading row shows below the list and the list carries `aria-busy`.                                              |
| `error`            | `string`            | `''`       | false    | Message of a failed load. Non-empty shows it with a Try again button that emits `retry`.                                               |
| `moreRows`         | `boolean`           | `false`    | false    | More items exist after the last one: a Load more button emits `load-more`.                                                             |
| `loadingMore`      | `boolean`           | `false`    | false    | The next items are loading: a loading-more row replaces the Load more button.                                                          |
| `moreCount`        | `number`            | `0`        | false    | Items the next load brings. Above zero Load more reads Load N more.                                                                    |
| `emptyTitle`       | `string`            | `''`       | false    | Title shown when there are no items and no query narrows them. Empty uses the locale catalog.                                          |
| `emptyDescription` | `string`            | `''`       | false    | Supporting line under the empty title.                                                                                                 |
| `noMatch`          | `string`            | `''`       | false    | Text shown when the query leaves no items. Empty uses `command.noMatch` from the locale catalog.                                       |

`CommandItemData` (exported from `index.ts`): `{ value: string \| number; label?: string; group?: string; description?: string; keywords?: string[]; disabled?: boolean; disabledReason?: string; shortcut?: string }`, each field is the `Command.Item` prop of the same name, `label` is the row text (the `value` when absent), and `group` is the label of the `Command.Group` the entry sits in.

## v-model

| Model             | Type      | Default     | Emits            | Notes                                                                                                                                                                                                                                                                                                                                                                                               |
| ----------------- | --------- | ----------- | ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `v-model:open`    | `boolean` | `undefined` | `update:open`    | Open state via `defineModel('open')`, the only declaration of `open`, so `@update:open` is typed `(value: boolean) => void` and fires once per open/closed transition (trigger, the `shortcut`, item activation, `Esc`, backdrop click). While unbound the palette is uncontrolled and starts at `defaultOpen`.                                                                                     |
| `v-model:pageKey` | `string`  | `''`        | `update:pageKey` | The current page via `defineModel('pageKey')`; `''` is the first page. Item activation with `page`, the back control, `Backspace` in an empty field and `Esc` on a nested page update it. Set it before opening to open straight on a page; otherwise each opening starts on the first page. Opening a page clears the query; going back restores the query the previous page had when it was left. |

## Events

| Event       | Payload                                                         | Notes                                                                                                                                                                                                                             |
| ----------- | --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `select`    | `(event: MouseEvent \| KeyboardEvent, value: string \| number)` | Fires when an enabled item is activated (click or `Enter`). `event` is the activation event; `value` is the item's identifier. The palette closes automatically and focus returns to the element that was focused before opening. |
| `retry`     | `(event: MouseEvent)`                                           | Fires when Try again is pressed in the failed state. The app loads the items again (or the next ones, when the failed load was a Load more).                                                                                      |
| `load-more` | `(event: MouseEvent)`                                           | Fires when Load more is pressed. The app appends the next items and sets `loadingMore` while it loads.                                                                                                                            |

## Slots

| Slot      | Scope | Notes                                                                                                                 |
| --------- | ----- | --------------------------------------------------------------------------------------------------------------------- |
| `default` | —     | The palette content: a `<Command.Input>` followed by a `<Command.List>`. Rendered inside the teleported dialog panel. |

## States

- Visual states: `default`, `hover`, `focus-visible`, `active` (roving highlight), `disabled`, `empty`
- `data-state` values (root): `open` | `closed` (inherited from the wrapped `Dialog`)
- `data-active` on an item mirrors the roving active item (keyboard/hover highlight)
- The first item of the list is the active one until the person moves the highlight (an arrow key, `Home`, `End` or the pointer). Items that arrive after the query, as when an index loads late, move it to the new first item, and the first items to arrive in an empty list make their first item active; a highlight the person moved stays where it is while its item is listed.
- `data-disabled` on an item mirrors its `disabled` prop
- `data-ranked` on the list and on each group while the query is not empty; `data-leading` on the group ranked first
- `data-page` on the input bar names the open nested page (absent on the first page)
- List states (`ListState`, `size="medium"`, heading level 3, rendered below `Command.List`, outside its `listbox`, with `count` = the visible items on the current page, mounted or not (with the `items` fallback, every matching entry), and `filtered` = the query is not empty): `loading` (loading row), `error` (message + Try again > `retry`), no data (the `az az-inbox` icon with `emptyTitle` / `emptyDescription`, or the catalog's "No items"), no match (the search empty state: `noMatch`, or "No results found", with `command.noMatchDescription` and a Clear search action that empties the query and refocuses the field; replaced by `Command.Empty` when one is placed), and load more (Load more > `load-more`, `Load N more` with `moreCount`, or the loading-more row while `loadingMore`). The load-more row drops its inline and bottom padding, so its divider runs from one panel edge to the other and the full-width button sits `--spacing-2xs` below the divider and `--spacing-2xs` above the panel edge. `ListState` announces each change through the page's one live region; nothing in Command carries `aria-live`.
- `aria-busy` on the list while `loading` or `loadingMore`
- `data-slot="command"` on the root (passed to its `Dialog`), and `data-slot` on every part's root, its own file name: `command-input`, `command-list`, `command-group`, `command-item`, `command-empty`, `command-separator`, `command-page`
- Position: from `md` up the panel is anchored near the top of the viewport (`md:items-start md:pt-[15dvh]` on the Dialog content, horizontally centred), not centred vertically, so its top edge and the search field stay put while the list grows and shrinks as you type. Below `md` the panel is a top sheet: the Dialog's sheet anchored to the top of the screen (`max-md:items-start`), its bottom corners rounded and sliding in from the top, so the search field and the first results stay above the on-screen keyboard.
- Shortcuts off: under a `ConfigProvider` with `keyboardShortcuts` set to `false`, the root's `shortcut` does not open the palette (and does not claim it from `SearchTrigger`), and every item's `shortcut` hint and the input's `Esc` keycap render nothing (`Kbd`).

## Motion & Animations

The palette panel's open/close scale animation is owned by the wrapped `Dialog` (its `DialogContent`), including its reduced-motion escape: Command Menu renders no panel animation of its own. The only motion this component's own markup introduces is the item hover/active color transition:

| Trigger                    | Animation / Transition                                            | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback         |
| -------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------- |
| item hover / active change | `transition-colors duration-moderate-01 ease-productive-entrance` | inline (matches catalog)                               | `motion-reduce:transition-none` |

## Tokens

| Region                                  | Token (TOKENS.md)                                                                                                                                                                                                |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| panel surface / border / shape / shadow | inherited from `Dialog` (`var(--bg-surface)`, `var(--border-default)`, `var(--shape-card)`, `var(--shadow-sm)`)                                                                                                  |
| input header divider                    | `border-b border-(--border-default)`                                                                                                                                                                             |
| search bar                              | row `border-b var(--border-default)`, `px-(--spacing-md)`, icon box `size-4` + `var(--spacing-xs)` gap; field `bg-transparent`, `.text-body-md`, `var(--text-default)`, placeholder and icon `var(--text-muted)` |
| input placeholder / search icon         | `var(--text-muted)`                                                                                                                                                                                              |
| group heading typography                | `.text-label-sm` + `text-(--text-muted)`                                                                                                                                                                         |
| item label typography                   | `.text-label-sm` + `text-(--text-default)`                                                                                                                                                                       |
| item shape                              | `var(--shape-button)`                                                                                                                                                                                            |
| item min-height                         | `--height-row-md` (32px)                                                                                                                                                                                                 |
| item spacing.x                          | `var(--spacing-sm)`                                                                                                                                                                                              |
| item spacing.y                          | `var(--spacing-2xs)`                                                                                                                                                                                             |
| item gap                                | `var(--spacing-xs)`                                                                                                                                                                                              |
| item icon box                           | `size-4` (16px), rendered only on an item that carries a `leading`                                                                                                                                               |
| list spacing.x / spacing.y              | `var(--spacing-2xs)` / `var(--spacing-xs)` — the vertical seam is one step up from the row inset, matching the DropdownMenu panel                                                                                |
| item active surface                     | `var(--bg-selected)`                                                                                                                                                                                             |
| item hover surface                      | `var(--bg-hover)`                                                                                                                                                                                                |
| row fill inset (2px gap)                | `border-y border-transparent bg-clip-padding`                                                                                                                                                                    |
| item disabled text                      | `var(--text-disabled)`                                                                                                                                                                                           |
| item match highlight                    | `underline underline-offset-2` on a transparent `<mark>`, `var(--text-default)`                                                                                                                                  |
| item page chevron                       | `az az-chevron-right` in `text-(--text-muted)`, `rtl:-scale-x-100`                                                                                                                                               |
| back control                            | `.text-label-sm` + `text-(--text-default)`, `var(--shape-control)`, `--height-row-md`, `px-(--spacing-xs)`, hover `var(--bg-hover)`, focus ring `var(--ring-color)`                                                          |
| back control glyph                      | `az az-chevron-left` in `text-(--text-muted)`, `rtl:-scale-x-100`                                                                                                                                                |
| separator                               | `border-t border-(--border-default)`                                                                                                                                                                             |
| separator spacing.above                 | `var(--spacing-sm)`                                                                                                                                                                                              |
| separator spacing.below                 | `var(--spacing-xs)`                                                                                                                                                                                              |
| group spacing (after another group)     | `var(--spacing-sm)`                                                                                                                                                                                              |
| empty-state text                        | `.text-label-sm` + `text-(--text-muted)`                                                                                                                                                                         |
| focus ring                              | `var(--ring-color)`                                                                                                                                                                                              |

## Theme gaps

_none_

## Accessibility (WCAG 2.1 AA)

- Visible focus: the input keeps DOM focus and draws no ring; items use the roving `data-active` highlight (the input keeps DOM focus).
- Keyboard map:
  - Global: the `shortcut` combo (⌘K / Ctrl+K) toggles the palette open from anywhere. It matches the exact combination (an extra modifier is another shortcut), toggles once per press however long the keys are held, and ignores a press another handler already took (`defaultPrevented`).
  - A key pressed while an input method is composing text belongs to the input method: `Enter` accepts the candidate and `Esc` cancels it, and the palette neither selects, goes back nor closes.
  - Inside the palette: `ArrowDown` / `ArrowUp` move the active item in the order the list shows (ranked order while searching; skipping disabled, wrap-around); `Home` / `End` jump to first/last enabled item; `Enter` activates the active item (opening its page when it names one); `Backspace` in an empty field returns to the previous page; `Esc` first clears a typed query, then returns to the previous page on a nested page; going back (either key or the back control) restores the query that page had when it was left, so a reader who searched, opened a page and came back finds the same results, and closes (via `Dialog`) on the first page with an empty field; `Tab` is trapped within the panel (via `Dialog`) and reaches the back control.
- ARIA: the panel is `role="dialog"` (from `Dialog`) with an accessible name via a visually-hidden title; the input is `role="combobox"` with `aria-expanded` and `aria-controls` pointing at the list, and carries its own accessible name via `aria-label` (`ariaLabel`, falling back to `placeholder`) so the name survives the first keystroke; the list is `role="listbox"` (no role while nothing matches); each group is `role="group"` with `aria-labelledby` referencing its heading id; each item is `role="option"` with a stable `id` (`useId`), `aria-selected` mirroring the active state and `aria-disabled` mirroring `disabled`; a disabled item with a `disabledReason` stays in the roving order and points `aria-describedby` at a visually hidden span holding the reason (also its `title`). The list carries `aria-busy` while loading, and the list states (loading, failed, no data, no match, result count) are announced through the shared announcer by `ListState`, whose Try again and Load more buttons sit outside the `listbox`. With DOM focus on the input, the input's `aria-activedescendant` points at the active item's `id` (absent while no item is active), so a screen reader announces each row as `ArrowUp` / `ArrowDown` / `Home` / `End` move; and the active row is scrolled into view (`scrollIntoView({ block: 'nearest' })`) whenever it changes, so it never drops below the fold of the scrolling list (WCAG 4.1.2, 2.4.11). Tests: `command.test.ts` › active option is announced and kept in view.
- Contrast ≥4.5:1 (text) / ≥3:1 (icons), including the disabled state (validated via `--text-disabled`).
- `motion-reduce:animate-none` on the inherited `animate-popup-scale-*`; `motion-reduce:transition-none` on item `transition-colors`.
- While searching, the visible groups and rows move in the DOM into the ranked order, and go back to the consumer's order when the query empties, so the roving active item, `aria-selected`, `Enter` and a screen reader all follow the order that is seen. Highlighted characters are a `<mark>` inside the option, so the option's accessible name stays its full label.
- Focus management: opening moves focus to the input; changing pages keeps focus in the input; closing returns focus to the element focused before the palette opened. Focus trap and scroll-lock are inherited from `Dialog`.
- Touch target: item rows are full-width click targets, at least 32 px tall on a fine pointer and 44 px (`--height-touch`) on a coarse pointer.
- WAI-ARIA patterns: `dialog`, `combobox`. Each is checked by its shared pattern check (`src/test/patterns`) from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Internationalization

| Key                                                                                  | English source                                                                                                | Override prop                                  |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| `command.title`                                                                      | `Command menu`                                                                                                | —                                              |
| `command.placeholder`                                                                | `Search everything`                                                                                           | `placeholder` (Input)                          |
| `command.noMatch`                                                                    | `No results found`                                                                                            | `noMatch` (root), search empty state title     |
| `command.noMatchDescription`                                                         | `Try another word or check the spelling.`                                                                     | search empty state description                 |
| `command.clearSearch`                                                                | `Clear search`                                                                                                | Clear search action of the search empty state  |
| `listState.*` (loading, loadingMore, errorTitle, retry, loadMore, emptyTitle, count) | `Loading`, `Loading more`, `Could not load the list`, `Try again`, `Load more`, `No items`, `{count} results` | `emptyTitle` (root); the rest from the catalog |
| `command.back`                                                                       | `Back from {page}`                                                                                            | —                                              |

- Item labels, keywords, group and page headings are consumer copy.
- Matching is case-insensitive with `toLowerCase()`; it does not fold accents, so a consumer adds unaccented spellings as `keywords` when people type them.

## Right-to-left

- Layout: logical utilities only (`text-start`, `gap-*`, `px-*`), so the bar, the back control and each row mirror under `dir="rtl"`.
- Icons: the back `chevron-left` and the item page `chevron-right` mirror (`rtl:-scale-x-100`); the search glyph and `Kbd` keycaps do not.
- Keyboard: navigation is vertical only (`ArrowUp` / `ArrowDown`), so no arrow logic flips.

## Responsive

- The panel width and max height come from `Dialog`; the list scrolls inside `max-h-[24rem]`. From `md` up the panel sits 15% of the viewport height from the top (`15dvh`, a viewport-relative offset no spacing token expresses), so typing never moves its top edge; below `md` it is a top sheet, so the on-screen keyboard never covers the search field and the first results. Below `sm` the sheet shows a header row with the visible title (`Command menu` from the locale catalog) beside the close button, so the row is never an empty band; from `sm` up that row is hidden and the title stays the dialog's name.
- The back control truncates a long page heading (`truncate`, `max-w-[40%]`) so the field keeps room to type.
- Touch: rows are full-width, 44 px tall on a coarse pointer; the back control is 32px tall. No hover-only affordance: the highlight follows the active row and taps activate. The keycaps (the input's `Esc` hint and every item `shortcut` hint) hide on a coarse pointer (`pointer-coarse:hidden`), since a phone has no key to press.

## Performance

- Bundle budget: `.size-limit.json` entries `command`, `command-root`, `command-item`, `command-input`, `command-page` (the matcher is part of `command-item`).
- Runtime: each item scores itself once per query change (linear in its label length); the root derives group visibility and rank in one pass over the items and sorts only the visible ones for keyboard order. Composed items: ranking changes CSS `order` and moves the visible nodes, so no node is re-rendered. The `items` fallback ranks the entries in one pass over the data (no component per entry) and mounts only the first 40 rows of the current order, so opening the palette and each keystroke mount at most 40 rows however long the list is. Covered by the `command-1k` scenario in `perf-budgets.json` (1k `items` in 20 groups: open, then type four queries) and `command-1k-composed` (the same list as composed `Group` and `Item` parts).

## Examples

Composition component with no `variant`/`size` axis. Every story starts **closed** and ships its own opening affordance, matching the `dialog` story pattern: the panel teleports to `document.body`, so a story that forced `open` would stack its panel on top of every other story's panel on the Docs page (leaving each story canvas empty). Only `Default` keeps the global `shortcut`; the remaining stories pass `shortcut=""` so the Docs page has a single ⌘K owner.

- Default: the intended entry point: a large read-only search `Input` carrying a ⌘K `Kbd` hint that opens the palette via `v-model:open` (the global `meta+k` shortcut opens it too), containing one input, two groups, a separator, and items with and without `shortcut` hints. Covers the "Best practices" controlled `v-model:open` pattern alongside the default composition.
- Loading: use `loading` while the items load: a loading row shows below the list, and the list carries `aria-busy`.
- Error: use `error` when the items fail to load: the message shows below the list with a Try again button that emits `retry`.
- Empty: the palette with no matching items, showing the `<Command.Empty>` search empty state (title, description, Clear search). Required because the empty state is a distinct visual state (the `empty` state in the States table) with no other coverage.
- NoMatch: use `no-match` to word the line shown when the query leaves no item; left empty, it reads `command.noMatch` from the locale catalog.
- LoadMore: use `more-rows` when more items exist after the last one: a Load more button below the list emits `load-more`.
- Disabled: a group containing a disabled item alongside enabled ones. Required because `disabled` is public Item API and the disabled row is a distinct state.
- Groups: composite story with three `<Command.Group>`, only the first pair separated by a `<Command.Separator>`, and half the items carrying a `leading` icon. Required because grouping + separators are central anatomy not covered by `Default`; the three-group shape shows both spacings (around a separator and between two bare groups) in one frame, and the mixed icons are the only coverage of the `leading` slot and of the fact that an icon-less row renders no box.
- WithShortcuts: items carrying `shortcut` hints rendered via `Kbd`. Required because the `shortcut` prop and its `Kbd` rendering are public Item API with no other coverage.
- WithItems: the palette built from the root `items` data prop (grouped by `group`, one entry with `shortcut`, two with a `description`, one disabled with a `disabledReason`) inside a bare `Command.List`. Required because `items`, `CommandItemData` and `disabledReason` are public API with no other coverage.
- Ranking: items with `keywords` and labels that match the same query at different strengths, so typing (`set`, `dpl`, `team`) shows the ranked order, the regrouped sections and the highlighted characters. Required because ranking, `keywords` and the highlight are public behavior with no other coverage.
- Pages: an item with `page` opening a "Switch project" `<Command.Page>`, with the back control in the search bar. Required because `Page`, the item `page` prop and `v-model:pageKey` have no other coverage.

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
