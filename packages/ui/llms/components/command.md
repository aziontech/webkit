---
title: Command
description: "Command Menu is a ⌘K command palette: a modal overlay with a search input and a filtered, keyboard-navigable list of actions."
import: "@aziontech/ui/command"
structure: composition
stability: ga
url: https://design.azion.run/components/command
md_url: https://design.azion.run/components/command.md
json_url: https://design.azion.run/components/command.json
---

# Command

> Command Menu is a ⌘K command palette: a modal overlay with a search input and a filtered, keyboard-navigable list of actions. It wraps the `Dialog` primitive for its panel, backdrop, focus trap, scroll-lock, and Escape handling, and adds the palette chrome on top: a search `Input`, a scrollable `List` of `Item`s organized into optional `Group`s, an `Empty` state, and `Separator`s.

- Import (dot notation): `import Command from '@aziontech/ui/command'`
- Root only (tree-shakeable): `import CommandRoot from '@aziontech/ui/command-root'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [command.json](command.json)

The root owns open/closed state (controlled or uncontrolled), a global open shortcut (⌘K / Ctrl+K), the ranked filter, nested pages, and roving active-item navigation. The filter is fuzzy and ranked: an item matches on its label (prefix, then word start, then anywhere, then an in-order abbreviation such as `dpl` for "Deploy"), its `value`, or its extra `keywords` (a keyword equal to the query, then one that starts with it, then one that contains it, all below any match in the label and above an abbreviation, since the reader cannot see why a keyword matched); better matches rise to the top of their group, groups rise by their best item, and while any label matches the query a group shows at most three matches that come only from its values or keywords (its best three), so a strong label match in a later group is not pushed under a run of hidden-keyword matches, and the matched characters of a plain-text label are emphasized. An item can open a `Page` (a nested list such as "Switch project") with a back control in the search bar. The list comes either from composed `Item` parts or from the root `items` data prop (each entry rendered through `Item`, grouped through `Group` by its `group` field), and the root renders the shared list state contract (loading, failed with Try again, no data, no match, load more) through `ListState` (`size="medium"`), below the list and outside its `listbox`. It differs from `dropdown` (a small trigger-anchored menu) and `select` (a form value picker): Command Menu is a full-screen search-first launcher for actions, not a positioned menu or an input control.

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

## When to use

- Use Command for the searchable ⌘K palette of actions and destinations; a short list of actions opened from a button is a DropdownMenu.
- Provide a global ⌘K launcher for navigating to pages or running actions across an app.
- Let users filter a large, grouped list of commands by typing, then activate with the keyboard.

## When not to use

- A small menu anchored to a trigger button: use `dropdown-menu`.
- Picking a value for a form field: use `select` / `multi-select`.
- A confirmation or content modal without search/list semantics: use `dialog` directly.

## Do

- Write items as Title Case verb phrases describing an action ("Deploy Project"), not navigation labels.
- Keep the palette controlled via `v-model:open` so the app can open it from a button and from the global ⌘K shortcut.
- Bind the open state with `v-model:open`, or `:open` plus an `@update:open` handler typed `(open: boolean) => void`. The payload is always a `boolean`, so the handler needs no cast and no `Boolean(...)`.
- Group related actions with `<Command.Group label="…">` and separate distinct sections with `<Command.Separator>`.
- Give an item `keywords` for the words people type that are not in its label (`['org', 'team']` on "Switch organization"). Keywords match, they are never shown.
- Use a `Page` for a choice that needs its own list ("Switch project", "Change theme"), not for a deep tree: pages are one stack, and every page is one Backspace away from the previous one.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `page` is now `pageKey`.
- On `Command.Group`: `heading` is now `label`.
- On `Command.Item`: Slot `#prefix` is now `#leading`.
- On `Command.Item`: Slot `#suffix` is now `#trailing`.
- On `Command.Page`: `heading` is now `title`.

## Related

- [dialog](dialog.md): the overlay primitive Command Menu wraps for panel, backdrop, focus trap, and Escape.
- [kbd](kbd.md): renders each item's keyboard-shortcut hint and the ⌘K affordance.
- [dropdown-menu](dropdown-menu.md): trigger-anchored menu; reach for it when the list is short and positioned by a trigger.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `defaultOpen` | `boolean` | `false` | Initial open state when uncontrolled. |
| `dismissible` | `boolean` | `true` | When true, backdrop click and Escape close the palette. |
| `shortcut` | `string` | `'meta+k'` | Global `'+'`-delimited keyboard shortcut that toggles the palette open (e.g. `'meta+k'`); matched against Ctrl on non-macOS platforms. |
| `items` | `CommandItemData[]` | `[]` | Items as data, rendered through `Command.Item` (and `Command.Group` by their `group` field) when `Command.List` has no slot content. |
| `loading` | `boolean` | `false` | The list is loading: a loading row shows below the list and the list carries `aria-busy`. |
| `error` | `string` | `''` | Message of a failed load. Non-empty shows it with a Try again button that emits `retry`. |
| `moreRows` | `boolean` | `false` | More items exist after the last one: a Load more button emits `load-more`. |
| `loadingMore` | `boolean` | `false` | The next items are loading: a loading-more row replaces the Load more button. |
| `moreCount` | `number` | `0` | Items the next load brings. Above zero Load more reads Load N more. |
| `emptyTitle` | `string` | `''` | Title shown when there are no items and no query narrows them. Empty uses the locale catalog. |
| `emptyDescription` | `string` | `''` | Supporting line under the empty title. |
| `noMatch` | `string` | `''` | Text shown when the query leaves no items. Empty uses `command.noMatch` from the locale catalog. |

Two-way values (`v-model:open`, `v-model:pageKey`) are in [v-model](#v-model).

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `select` | `(event: MouseEvent \| KeyboardEvent, value: string \| number)` | Fires when an enabled item is activated (click or `Enter`). `event` is the activation event; `value` is the item's identifier. The palette closes automatically and focus returns to the element that was focused before opening. |
| `retry` | `(event: MouseEvent)` | Fires when Try again is pressed in the failed state. The app loads the items again (or the next ones, when the failed load was a Load more). |
| `load-more` | `(event: MouseEvent)` | Fires when Load more is pressed. The app appends the next items and sets `loadingMore` while it loads. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The palette content: a `<Command.Input>` followed by a `<Command.List>`. Rendered inside the teleported dialog panel. |

### Parts

Props, events and slots of each part: [command/api.md](command/api.md).

- `Command.Input`: `@aziontech/ui/command-input`
- `Command.List`: `@aziontech/ui/command-list`
- `Command.Group`: `@aziontech/ui/command-group`
- `Command.Item`: `@aziontech/ui/command-item`
- `Command.Empty`: `@aziontech/ui/command-empty`
- `Command.Separator`: `@aziontech/ui/command-separator`
- `Command.Page`: `@aziontech/ui/command-page`

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model:open` | `boolean` | `undefined` | `update:open` | Open state via `defineModel('open')`, the only declaration of `open`, so `@update:open` is typed `(value: boolean) => void` and fires once per open/closed transition (trigger, the `shortcut`, item activation, `Esc`, backdrop click). While unbound the palette is uncontrolled and starts at `defaultOpen`. |
| `v-model:pageKey` | `string` | `''` | `update:pageKey` | The current page via `defineModel('pageKey')`; `''` is the first page. Item activation with `page`, the back control, `Backspace` in an empty field and `Esc` on a nested page update it. Set it before opening to open straight on a page; otherwise each opening starts on the first page. Opening a page clears the query; going back restores the query the previous page had when it was left. |

## States

- Visual states: `default`, `hover`, `focus-visible`, `active` (roving highlight), `disabled`, `empty`
- `data-state` values (root): `open` | `closed` (inherited from the wrapped `Dialog`)
- `data-active` on an item mirrors the roving active item (keyboard/hover highlight)
- The first item of the list is the active one until the person moves the highlight (an arrow key, `Home`, `End` or the pointer). Items that arrive after the query, as when an index loads late, move it to the new first item, and the first items to arrive in an empty list make their first item active; a highlight the person moved stays where it is while its item is listed.
- `data-disabled` on an item mirrors its `disabled` prop
- `data-ranked` on the list and on each group while the query is not empty; `data-leading` on the group ranked first
- `data-page` on the input bar names the open nested page (absent on the first page)
- `aria-busy` on the list while `loading` or `loadingMore`
- `data-slot="command"` on the root (passed to its `Dialog`), and `data-slot` on every part's root, its own file name: `command-input`, `command-list`, `command-group`, `command-item`, `command-empty`, `command-separator`, `command-page`
- Position: from `md` up the panel is anchored near the top of the viewport (`md:items-start md:pt-[15dvh]` on the Dialog content, horizontally centred), not centred vertically, so its top edge and the search field stay put while the list grows and shrinks as you type. Below `md` the panel is a top sheet: the Dialog's sheet anchored to the top of the screen (`max-md:items-start`), its bottom corners rounded and sliding in from the top, so the search field and the first results stay above the on-screen keyboard.
- Shortcuts off: under a `ConfigProvider` with `keyboardShortcuts` set to `false`, the root's `shortcut` does not open the palette (and does not claim it from `SearchTrigger`), and every item's `shortcut` hint and the input's `Esc` keycap render nothing (`Kbd`).

## Accessibility

- Keyboard map:
  - Global: the `shortcut` combo (⌘K / Ctrl+K) toggles the palette open from anywhere. It matches the exact combination (an extra modifier is another shortcut), toggles once per press however long the keys are held, and ignores a press another handler already took (`defaultPrevented`).
  - A key pressed while an input method is composing text belongs to the input method: `Enter` accepts the candidate and `Esc` cancels it, and the palette neither selects, goes back nor closes.
  - Inside the palette: `ArrowDown` / `ArrowUp` move the active item in the order the list shows (ranked order while searching; skipping disabled, wrap-around); `Home` / `End` jump to first/last enabled item; `Enter` activates the active item (opening its page when it names one); `Backspace` in an empty field returns to the previous page; `Esc` first clears a typed query, then returns to the previous page on a nested page; going back (either key or the back control) restores the query that page had when it was left, so a reader who searched, opened a page and came back finds the same results, and closes (via `Dialog`) on the first page with an empty field; `Tab` is trapped within the panel (via `Dialog`) and reaches the back control.
- ARIA: the panel is `role="dialog"` (from `Dialog`) with an accessible name via a visually-hidden title; the input is `role="combobox"` with `aria-expanded` and `aria-controls` pointing at the list, and carries its own accessible name via `aria-label` (`ariaLabel`, falling back to `placeholder`) so the name survives the first keystroke; the list is `role="listbox"` (no role while nothing matches); each group is `role="group"` with `aria-labelledby` referencing its heading id; each item is `role="option"` with a stable `id` (`useId`), `aria-selected` mirroring the active state and `aria-disabled` mirroring `disabled`; a disabled item with a `disabledReason` stays in the roving order and points `aria-describedby` at a visually hidden span holding the reason (also its `title`). The list carries `aria-busy` while loading, and the list states (loading, failed, no data, no match, result count) are announced through the shared announcer by `ListState`, whose Try again and Load more buttons sit outside the `listbox`. With DOM focus on the input, the input's `aria-activedescendant` points at the active item's `id` (absent while no item is active), so a screen reader announces each row as `ArrowUp` / `ArrowDown` / `Home` / `End` move; and the active row is scrolled into view (`scrollIntoView({ block: 'nearest' })`) whenever it changes, so it never drops below the fold of the scrolling list (WCAG 4.1.2, 2.4.11).
- While searching, the visible groups and rows move in the DOM into the ranked order, and go back to the consumer's order when the query empties, so the roving active item, `aria-selected`, `Enter` and a screen reader all follow the order that is seen. Highlighted characters are a `<mark>` inside the option, so the option's accessible name stays its full label.
- Focus management: opening moves focus to the input; changing pages keeps focus in the input; closing returns focus to the element focused before the palette opened. Focus trap and scroll-lock are inherited from `Dialog`.
- WAI-ARIA patterns: `dialog`, `combobox`.

## Right-to-left

- Icons: the back `chevron-left` and the item page `chevron-right` mirror (`rtl:-scale-x-100`); the search glyph and `Kbd` keycaps do not.
- Keyboard: navigation is vertical only (`ArrowUp` / `ArrowDown`), so no arrow logic flips.

## Responsive

- The panel width and max height come from `Dialog`; the list scrolls inside `max-h-[24rem]`. From `md` up the panel sits 15% of the viewport height from the top (`15dvh`, a viewport-relative offset no spacing token expresses), so typing never moves its top edge; below `md` it is a top sheet, so the on-screen keyboard never covers the search field and the first results. Below `sm` the sheet shows a header row with the visible title (`Command menu` from the locale catalog) beside the close button, so the row is never an empty band; from `sm` up that row is hidden and the title stays the dialog's name.
- The back control truncates a long page heading (`truncate`, `max-w-[40%]`) so the field keeps room to type.
- Touch: rows are full-width, 44 px tall on a coarse pointer; the back control is 32px tall. No hover-only affordance: the highlight follows the active row and taps activate. The keycaps (the input's `Esc` hint and every item `shortcut` hint) hide on a coarse pointer (`pointer-coarse:hidden`), since a phone has no key to press.
- Text size: the rows use `text-field`, 12 px on a mouse and 16 px on a coarse pointer, like the options of every other list.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `command.title` | `Command menu` | — |
| `command.placeholder` | `Search everything` | `placeholder` (Input) |
| `command.noMatch` | `No results found` | `noMatch` (root), search empty state title |
| `command.noMatchDescription` | `Try another word or check the spelling.` | search empty state description |
| `command.clearSearch` | `Clear search` | Clear search action of the search empty state |
| `listState.*` (loading, loadingMore, errorTitle, retry, loadMore, emptyTitle, count) | `Loading`, `Loading more`, `Could not load the list`, `Try again`, `Load more`, `No items`, `{count} results` | `emptyTitle` (root); the rest from the catalog |
| `command.back` | `Back from {page}` | — |

- Item labels, keywords, group and page headings are consumer copy.
- Matching is case-insensitive with `toLowerCase()`; it does not fold accents, so a consumer adds unaccented spellings as `keywords` when people type them.

## Examples

12 examples: Default, Loading, Error, Empty, No match, Load more, Disabled, Groups, With shortcuts, With items, Ranking, Pages. Each one with its summary and code: [command/examples.md](command/examples.md).
