---
title: Combobox
description: "A text field with a list of suggestions under it: typing filters the options, picking one fills the field, and a value that is not in the list is accepted as typed."
import: "@aziontech/ui/combobox"
structure: monolithic
stability: ga
url: https://design.azion.run/components/combobox
md_url: https://design.azion.run/components/combobox.md
json_url: https://design.azion.run/components/combobox.json
---

# Combobox

> A text field with a list of suggestions under it: typing filters the options, picking one fills the field, and a value that is not in the list is accepted as typed. It holds one string value, after the design sample's `ComboboxInput` and the ARIA 1.2 combobox pattern. It differs from `Select`, whose value must be one of its options and whose trigger is a button, and from `Command`, which runs commands from a palette instead of filling a form field.

- Import: `import Combobox from '@aziontech/ui/combobox'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [combobox.json](combobox.json)

Naming: this is the ARIA 1.2 combobox (an editable field with suggestions, free text by default). In shadcn, `Combobox` is a searchable select whose value must come from the list; get that here with `allow-custom="false"` (or `Select` with a search field). `allowCustom` and `filter` default to `true` and are recorded as exceptions to the default-false rule: inverting them would break every consumer. The list states follow the shared list state contract (`ListState`, `size="small"`): `loading`, `error`, `emptyTitle`, `emptyDescription` and `noMatch` on the root, with `retry`; paging (`moreRows`, `loadingMore`, `moreCount`, `load-more`) is the companion part `ComboboxLoadMore` in the `load-more` slot, because the root is at the 20-prop limit, as `DataTableLoadMore` is for `DataTable`; `emptyTitle` is the no-data title and `noMatch` the text when the typed text matches nothing, the names every list uses.

On this page: [Usage](#usage) · [When to use](#when-to-use) · [When not to use](#when-not-to-use) · [Do](#do) · [Common mistakes](#common-mistakes) · [Related](#related) · [API](#api) · [Assets](#assets) · [v-model](#v-model) · [States](#states) · [Accessibility](#accessibility) · [Right-to-left](#right-to-left) · [Responsive](#responsive) · [Internationalization](#internationalization) · [Examples](#examples)

## Usage

```vue
<script setup>
  import Combobox from '@aziontech/ui/combobox'
  import Field from '@aziontech/ui/field'
  import { ref } from 'vue'

  const name = ref('')
  const options = [
    { value: 'API_URL', description: 'Suggested' },
    { value: 'NODE_ENV', description: 'System' },
    { value: 'LOG_LEVEL' }
  ]
</script>

<template>
  <Field>
    <Field.Label>Variable name</Field.Label>
    <Combobox
      v-model="name"
      :options="options"
      placeholder="Search or type a name"
      clearable
    />
    <Field.Description>Pick a known variable or type a new one.</Field.Description>
  </Field>
</template>
```

## When to use

- Use Combobox when the person may type a value that is not in the list and the list only suggests. When the value must come from the list use Select; for several values use MultiSelect.
- A form field whose usual values are known but a new one is valid: an environment variable name, a header, a path, a region tag, a branch.
- A long option list the user would rather type than scroll, with the list as a reminder.
- Options that come from the server as the user types (`search` event, `loading`, `filter: false`).
- Suggestions grouped by origin (Recent, Suggested, System) in one field.

## When not to use

- The value must be one of a short fixed list: use `select` (or `radio-group` for two to seven visible choices).
- Several values at once: use `multi-select`.
- Searching and running commands or jumping to a page: use `command`.
- Filtering a collection by properties: use `property-filter`.
- Key/value pairs or tags: use `attribute-editor` or `tag-editor` (their key cells may hold a Combobox).

## Do

- Put the Combobox in a `Field` so it gets a visible label; use `aria-label` only where no label can be shown.
- Keep `allowCustom` on only when a new value is genuinely valid; with it off, the field restores the last valid value when the typed text matches nothing.
- Give options a `description` for what tells them apart (a scope, a count), not a second copy of the label.
- For server data set `filter` to `false`, listen to `search` (debounce on your side), and drive `loading` from the request; on a failed request set `error` and repeat it on `retry`; for paged results place `ComboboxLoadMore` in the `load-more` slot, set its `more-rows` (and `more-count` when the next page size is known) and append the next page on its `load-more`.
- Validate the committed value (`update:modelValue`) in the form, not each keystroke; `search` is for suggestions only.
- Use `group` when options come from distinct sources; keep group titles one or two words.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `emptyText` is now `noMatch`.
- `moreRows` was removed: paging is a companion part: import ComboboxLoadMore from '@aziontech/ui/combobox-load-more' and place it in the Combobox load-more slot: <template #load-more><ComboboxLoadMore :more-rows="…" :loading-more="…" @load-more="…" /></template>.
- `loadingMore` was removed: move :loading-more onto ComboboxLoadMore: import ComboboxLoadMore from '@aziontech/ui/combobox-load-more' and place it in the Combobox load-more slot: <template #load-more><ComboboxLoadMore :more-rows="…" :loading-more="…" @load-more="…" /></template>.
- Event `@load-more` was removed: listen to load-more on ComboboxLoadMore: import ComboboxLoadMore from '@aziontech/ui/combobox-load-more' and place it in the Combobox load-more slot: <template #load-more><ComboboxLoadMore :more-rows="…" :loading-more="…" @load-more="…" /></template>.

## Related

- [select](select.md): closed list, button trigger, no free entry.
- [input](input.md): the field Combobox is built on; use it alone when there are no suggestions.
- [field](field.md): label, description and error around the Combobox; it reads id, invalid, disabled and required from it.
- [command](command.md): palette of actions, not a form value.
- [property-filter](property-filter.md): token-based filtering with the same listbox look.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `options` | `ComboboxOption[]` | `[]` | Suggestions: `{ value, label?, description?, group?, disabled? }`. |
| `placeholder` | `string` | `''` | Placeholder of the field. |
| `icon` | `string` | `'az az-search'` | Leading icon of the field. Empty shows none (a time field passes `az az-clock`). |
| `ariaLabel` | `string` | `''` | Accessible name when no `Field` label names the field. |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | Size token, as `Input`: 28 / 32 / 40 px. |
| `allowCustom` | `boolean` | `true` | Accepts a typed value that matches no option, offered as `Use "…"`. |
| `filter` | `boolean` | `true` | Filters `options` by the typed text. Turn off when the server filters on `search`. |
| `clearable` | `boolean` | `false` | Shows a clear button while the field has a value. |
| `loading` | `boolean` | `false` | Shows a spinner in the field and the loading row of the list while options are fetched. |
| `error` | `string` | `''` | Message of a failed load. Non-empty shows it in the list with a Try again button that emits `retry`. |
| `emptyTitle` | `string` | `''` | Title shown when there are no options and no typed text narrows them. Empty uses the locale catalog. Set it (or `emptyDescription`) to open the list on a field with no options. |
| `emptyDescription` | `string` | `''` | Supporting line under the empty title. |
| `noMatch` | `string` | `''` | Text shown when the typed text matches no option. Empty uses the locale catalog. |
| `disabled` | `boolean` | `false` | Disables the field. |
| `readonly` | `boolean` | `false` | Shows the value without the list or editing. |
| `required` | `boolean` | `false` | Marks the field required (`aria-required`). |
| `invalid` | `boolean` | `false` | Marks the field invalid (`aria-invalid`, danger border). |
| `defaultOpen` | `boolean` | `false` | Initial open state when uncontrolled (`v-model:open` unbound). |

Two-way values (`v-model`, `v-model:open`) are in [v-model](#v-model).

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `search` | `string` | The typed text, on each keystroke while the list is open (server filters). |
| `create` | `(event: MouseEvent \| KeyboardEvent \| FocusEvent, value: string)` | A value that matches no option was committed (`allowCustom`). |
| `retry` | `(event: MouseEvent)` | Try again was pressed in the failed state (`error`); repeat the request. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `option` | { option: ComboboxOption, active: boolean, selected: boolean } | Replaces the content of one option row. |
| `load-more` | — | After the list and its list state, inside the panel: `ComboboxLoadMore`. |

The list is rendered by the component itself (teleported to `body`, positioned with the shared `useAnchoredPopover`: in a browser with the Popover API and CSS anchor positioning the panel is shown in the top layer (`popover="manual"`, so no `z-index` is needed) and placed by CSS (`position-anchor`, `position-area`, `position-try-fallbacks`), with the script placement of `usePlacement` as the fallback); options are data, rendered through the optional `option` slot. The option rows live in a private part (`parts/combobox-sections.vue`), and the list states are the shared `ListState` part, placed in the panel after the listbox. The root provides a context (`ComboboxInjectionKey`, read with `useComboboxContext`: the rows shown, whether the list is ready, and a setter for the loading-more flag) that its companion part reads.

### ComboboxLoadMore

Import: `import ComboboxLoadMore from '@aziontech/ui/combobox-load-more'`

**companion part** (`@aziontech/ui/combobox-load-more`, not attached: Combobox is monolithic), placed in the `load-more` slot. Props `moreRows?: boolean` (default `false`; more options exist after the last one), `loadingMore?: boolean` (default `false`; the next options are loading) and `moreCount?: number` (default `0`; options the next load brings: above zero the button reads Load N more, zero reads Load more). Emits `load-more: [event: MouseEvent]` when Load more is pressed. It renders the shared `ListState` load-more row (`size="small"`, the same full-bleed row the root drew before) only while the list is ready (not `loading`, no `error`, at least one row), passes the root's row count, and reports `loadingMore` to the root, which sets `aria-busy` on the listbox. Its `ListState` speaks only the new row count once `loadingMore` turns false; the root's list state speaks every other change, so nothing is announced twice. Test id `combobox-load-more`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `moreRows` | `boolean` | `false` | More options exist after the last one: a Load more button under the list emits `load-more`. |
| `loadingMore` | `boolean` | `false` | The next options are loading: the Load more button shows its loading state and the listbox reports itself busy. |
| `moreCount` | `number` | `0` | Options the next load brings. Above zero the button reads Load N more; zero reads Load more. |

## Assets

- Icons: every valid name is in [icons.md](../foundations/icons.md) (MCP `list_assets({ kind: "icons" })`). An unknown class renders nothing.

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model` | `string` | `''` | `update:modelValue` | The committed value via `defineModel`. Changes on pick, Enter, Tab, blur and clear, not on each keystroke. |
| `v-model:open` | `boolean` | `undefined` | `update:open` | Whether the list is open, via `defineModel('open')`: focus, typing, ArrowDown / ArrowUp, Alt+ArrowDown / ArrowUp, Escape, pick and blur update it. The list shows while it is open and has rows, is loading, has an error, has a no-match row, or has an `emptyTitle` / `emptyDescription` to show. Unbound, the field keeps it itself and starts at `defaultOpen`; bound, the parent can open or close it, and every open and close the combobox makes emits `update:open`. Opening is refused while `disabled` or `readonly`. |

## States

- Visual states: `default`, `hover`, `focus-visible`, `open`, `disabled`, `readonly`, `invalid`, `loading`, failed, no data, no match, more rows, loading more
- `data-slot="combobox"` on the root; the panel carries `__panel`, the listbox keeps `__listbox`
- `data-state` on the root: `open` | `closed`
- `data-disabled`, `data-invalid` on the root mirror the resolved props (prop or `Field`)
- `data-clearable` on the field's anchor while the clear button shows; the field then keeps room at its inline end for the button
- Option rows: `data-active` (the keyboard/pointer highlight), `data-selected` (equals the committed value), `data-disabled`
- The field shows the selected option's `label` when the value equals an option's `value`, otherwise the value itself
- `data-side` (`bottom` | `top`) and `data-align` (`start`) on the panel mirror where it landed after flipping; `start` follows the text direction, so under `rtl` the panel lines up with the field's right edge

## Accessibility

- ARIA 1.2 combobox: the `<input>` has `role="combobox"`, `aria-autocomplete="list"`, `aria-expanded`, `aria-controls` (the listbox id) and `aria-activedescendant` (the highlighted option); the list is `role="listbox"`, rows are `role="option"` with `aria-selected` and `aria-disabled`; grouped rows sit in `role="group"` named by their title (`aria-labelledby`).
- Keyboard map: focus or `ArrowDown` opens the list, scrolled so the committed option (when the value is one of the options) sits in the middle of the list; `ArrowDown`/`ArrowUp` move the highlight (wrapping, skipping disabled rows); `Home`/`End` move it to the first/last option while the list is open (otherwise the caret moves); `Enter` commits the highlighted option, or the typed text when nothing is highlighted (`allowCustom`); `Escape` closes the list, and a second `Escape` restores the last committed text; `Tab` commits the highlighted option or the typed text and moves on; `Alt+ArrowUp` closes.
- Nested overlays: the open list joins the shared overlay layer stack (`useOverlayLayer`) as a transient layer (focus stays in the input), so inside a `Popover`, `Dialog` or `Drawer` picking a suggestion or pressing `Escape` closes only the list; the host overlay stays open.
- Focus stays in the input the whole time; pointer clicks on rows and on the Try again and Load more buttons do not move focus (`mousedown.prevent` on the panel), and the input's blur does not close the list when focus moves into the panel.
- Announcements go through the page's one live region (`useAnnouncer`, through `ListState`): the result count after each change of the typed text, the no-match text, "Loading options", the error message. The component writes no `aria-live` of its own.
- Try again and Load more sit outside the `listbox` element, so they are never read as options.
- The clear button is a real button with an accessible name ("Clear"), reachable by Tab only while there is a value, and returns focus to the input.
- `Field` integration through `Input`: label `for`/`id`, `aria-describedby`, `aria-invalid`, `aria-required`, disabled.
- WAI-ARIA patterns: `combobox`. Each is checked by its shared pattern check from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Right-to-left

- Icons: the search glyph and the check mark are not mirrored.
- Keyboard: arrows are vertical, no change under rtl; `Home`/`End` keep their meaning.
- User data: option labels and the field value render with `dir="auto"` / `<bdi>`, so Latin identifiers inside rtl text keep their order.

## Responsive

- Container queries: none; the field fills its container and the list is at least as wide as the field (`matchTriggerWidth` floor, may grow to the longest row within the viewport).
- Narrow (≤ 640 px): the list flips above the field when there is no room below, and rows truncate with an ellipsis.
- Touch: rows grow to 44 px on `pointer: coarse`; no hover-only affordance (the highlight follows the pointer and the keyboard).
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `combobox.noMatch` | `No matches` | `noMatch` |
| `combobox.loading` | `Loading options` | — |
| `combobox.useValue` | `Use "{value}"` | — |
| `combobox.clear` | `Clear` | — |
| `combobox.suggestions` | `Suggestions` | — |
| `listState.*` | `No items`, `Try again`, `Load more`, `{count} results`… (shared catalog of `ListState`) | `emptyTitle` |

- Formatting: plural rules through the locale catalog (`Intl.PluralRules`); matching is case- and accent-insensitive with `String.prototype.normalize('NFD')` and `toLocaleLowerCase(locale)`.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use when the person may pick a suggestion or type a value of their own, such as a variable name inside `Field`: typing filters the suggestions, a pick fills the field, and a name that is not listed is offered as `Use "…"` and accepted as typed. The clear button empties it.

File: `examples/combobox/default.vue`

### Sizes

#### Sizes

The whole scale side by side, as `Input`: `small` (28px), `medium` (32px, the default) and `large` (40px). Match the size of the fields around it.

File: `examples/combobox/sizes.vue`

### States

#### Disabled

Use when the value cannot change right now: the `Field`'s `disabled` turns the field off and keeps the value visible.

File: `examples/combobox/disabled.vue`

#### Readonly

Use when the person may read the value but not change it: `readonly` shows the value without the list or editing.

File: `examples/combobox/readonly.vue`

#### Invalid

Use when the value fails validation: `invalid` on the enclosing `Field` marks the field, and a `Field.Error` says how to fix it.

File: `examples/combobox/invalid.vue`

#### Loading

Use while the first options load: `loading` shows the spinner in the field and the loading row in the list.

File: `examples/combobox/loading.vue`

#### Error

Use when the options failed to load: a non-empty `error` shows the message with Try again in the list (the list state contract), and the page answers `retry` by loading again.

File: `examples/combobox/error.vue`

#### Load more

Use for a paged list of options: place `ComboboxLoadMore` in the `load-more` slot; `more-rows` shows Load more under the options, `more-count` makes it read Load N more, the page answers `load-more` by appending the next page, and `loading-more` shows the button's loading state meanwhile.

File: `examples/combobox/load-more.vue`

### Content

#### Groups

Use when the options fall into sets: options with `group` sit under their titles (Recent, Standard); a `disabled` option stays visible with its reason but cannot be picked.

File: `examples/combobox/groups.vue`

### Behavior

#### Server

Use when the server filters the options: `filter` off, `search` starts a request and `loading` shows the spinner and the loading row. With `allowCustom` off, text that matches no region restores the last valid value.

File: `examples/combobox/server.vue`
