---
title: "Multi Select"
description: "Select control specialised for choosing many options from a list."
import: "@aziontech/ui/multi-select"
structure: composition
stability: ga
url: https://design.azion.run/components/multi-select
md_url: https://design.azion.run/components/multi-select.md
json_url: https://design.azion.run/components/multi-select.json
---

# Multi Select

> Select control specialised for choosing many options from a list. The trigger field mirrors `Input`'s visual API (size, hover/focus/filled/disabled/invalid/required states) so a MultiSelect sits next to other form fields without visual drift. The dropdown panel is teleported to `body` and anchored to the trigger.

- Import (dot notation): `import MultiSelect from '@aziontech/ui/multi-select'`
- Root only (tree-shakeable): `import MultiSelectRoot from '@aziontech/ui/multi-select-root'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [multi-select.json](multi-select.json)

How it works, in full: [multi-select/api.md](multi-select/api.md#overview).

## Usage

```vue
<script setup>
  import MultiSelect from '@aziontech/ui/multi-select'
  import MultiSelectTrigger from '@aziontech/ui/multi-select-trigger'
  import MultiSelectContent from '@aziontech/ui/multi-select-content'
  import MultiSelectGroup from '@aziontech/ui/multi-select-group'
  import MultiSelectItem from '@aziontech/ui/multi-select-item'

  const value = defineModel({ default: () => [] })
</script>

<template>
  <MultiSelect
    v-model="value"
    size="medium"
    placeholder="Select options"
  >
    <MultiSelectTrigger />
    <MultiSelectContent>
      <MultiSelectGroup label="Group A">
        <MultiSelectItem value="opt-1">Option 1</MultiSelectItem>
        <MultiSelectItem value="opt-2">Option 2</MultiSelectItem>
      </MultiSelectGroup>
      <MultiSelectGroup label="Group B">
        <MultiSelectItem
          value="opt-3"
          icon="az az-heart"
          >Option 3</MultiSelectItem
        >
      </MultiSelectGroup>
    </MultiSelectContent>
  </MultiSelect>
</template>
```

Chips, typed filter and a create row:

```vue
<script setup>
  import MultiSelect from '@aziontech/ui/multi-select'
  import { ref } from 'vue'

  const labels = ref(['production', 'staging', 'docs-site'])
  const value = ref(['production'])
  const add = (event, label) => {
    labels.value.push(label)
    value.value = [...value.value, label]
  }
</script>

<template>
  <MultiSelect
    v-model="value"
    variant="chips"
    :chip-limit="3"
    searchable
    allow-custom
    placeholder="Add labels"
    aria-label="Labels"
    @create="add"
  >
    <MultiSelect.Trigger />
    <MultiSelect.Content>
      <MultiSelect.Item
        v-for="label in labels"
        :key="label"
        :value="label"
        >{{ label }}</MultiSelect.Item
      >
    </MultiSelect.Content>
  </MultiSelect>
</template>
```

## When to use

- Use MultiSelect whenever the person picks several values from a list in a form field; the chosen ones show as a count or chips in the trigger. For two to five options that fit on screen use a Checkbox per option; to build a large subset with both sides visible use TransferList.
- Choosing several values from a long list (regions, tags, permissions) in a compact field.
- A filter whose selected values stay editable from the same dropdown.
- Grouped options with icons or trailing tags, optionally with search.
- Tagging a record with labels people pick or type (`variant="chips"` + `searchable` + `allowCustom`).
- Options fetched from a server as the person types (`searchable`, `:filter="false"`, `@search`, and `loading`, `error`, `moreRows` on `MultiSelect.Content`).

## When not to use

- Only one value may be chosen: use `select`.
- A labelled form field with helper/error text: put it inside a `field`.
- A handful of options that fit on screen: use a horizontal `field` with a `checkbox` for each.
- The user builds a subset and needs the chosen and remaining items side by side: use `transfer-list`.
- Free-form tags with no list of options to pick from: use `tag-editor`.

## Do

- `modelValue` is always an array; start it as `[]`, never `null`.
- Pass `displayValue` to summarise long selections (e.g. "3 regions") instead of a list that overflows the trigger.
- Keep each option's `value` stable and unique; selection is matched by value.
- Put a search input in the `search` slot and a create action as `actionLabel` with `@action` on `MultiSelect.Content`, or set `searchable` (and `allowCustom`) to type in the trigger itself; do not combine the two.
- With `variant="chips"`, set `chipLimit` when the field sits in a dense row: the chips stay on one line and fold into `+N more`. Leave it `0` in a form so every chip wraps and stays removable; past three lines the chips scroll inside the field.
- For a Select all control, compose a `Checkbox` (with `indeterminate` while some options are selected) in the `#search` slot of `MultiSelect.Content`; to create a missing option from the panel, set `actionLabel` and open a drawer from `@action` (a nested drawer when the field already sits in one) and select the new value when it is saved.
- `create` only reports the typed value: add the new option to your list and its value to the model in the handler.
- For a server-side search, set `:filter="false"`, fetch on `search`, and drive `loading`, `error`, `moreRows` and `loadingMore` on `MultiSelect.Content` from the request; fetch again on `retry` and `load-more`.
- Pass a plain list as `:options` (with `group` for headed sections) and leave `MultiSelect.Content` empty; write `MultiSelect.Item` children by hand only when a row needs the `#leading` or `#tag` slot.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `kind` is now `variant`.
- `emptyText` was removed: the no-match text is noMatch on the content part now: <MultiSelect.Content no-match="…">; the part also imports alone from '@aziontech/ui/multi-select-content'.
- `emptyTitle` was removed: move it to the content part, where it is the no-data title; text shown when a search matches nothing goes in no-match: <MultiSelect.Content empty-title="…" no-match="…">; the part also imports alone from '@aziontech/ui/multi-select-content'.
- `loading` was removed: move it to the content part: <MultiSelect.Content :loading="…">; the part also imports alone from '@aziontech/ui/multi-select-content'.
- `error` was removed: move it to the content part: <MultiSelect.Content :error="…" @retry="…">; the part also imports alone from '@aziontech/ui/multi-select-content'.
- On `MultiSelect.Trigger`: Slot `#prefix` is now `#leading`.
- On `MultiSelect.Item`: Slot `#left` is now `#leading`.

## Related

- [select](select.md): single-choice counterpart.
- [field](field.md): wraps this control with its label, description and error; it hands the trigger its id and state.
- [transfer-list](transfer-list.md): dual-list transfer for building larger subsets.
- [checkbox](checkbox.md): the indicator every option row renders.
- [combobox](combobox.md): single-value field with typed text; `searchable`, `allowCustom` and `filter` share its meaning, and its list states follow the same contract.
- [list-state](list-state.md): the shared part that renders the panel's loading, failed, no-data, no-match and load-more states.
- [chip](chip.md): each selected value in `variant="chips"`.

## API

Props, events and slots, with their types and defaults: [multi-select/api.md](multi-select/api.md).

- Props: `defaultOpen`, `placeholder`, `size`, `disabled`, `readonly`, `required`, `invalid`, `displayValue`, `name`, `variant`, `chipLimit`, `searchable`, `filter`, `allowCustom`, `options`, `modelValue`, `open`
- Events: `search`, `create`
- Slots: `default`

### Parts

- `MultiSelect.Trigger`: `@aziontech/ui/multi-select-trigger`
- `MultiSelect.Content`: `@aziontech/ui/multi-select-content`
- `MultiSelect.Group`: `@aziontech/ui/multi-select-group`
- `MultiSelect.Item`: `@aziontech/ui/multi-select-item`

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model` | `TValue[]` | `[]` | `update:modelValue` | The selection via `defineModel`. Always an array; each item is the `value` of a selected `<MultiSelectItem>`. Fires when an option is toggled with the next selection array. Uncontrolled when unbound. |
| `v-model:open` | `boolean` | `undefined` | `update:open` | Open state of the dropdown via `defineModel`. Fires when the dropdown opens or closes. Unbound, the dropdown keeps its own state, seeded by `defaultOpen`. |

## States

- Visual states: `default`, `hover`, `focus-visible`, `filled`, `disabled`, `invalid`, `opened`
- `data-state` on the root and trigger: `open` | `closed`
- `data-size` on the trigger mirrors the `size` prop
- `data-disabled`, `data-invalid`, `data-required`, `data-readonly`, `data-filled` mirror the matching props (or the selection state for `data-filled`)
- `data-selected` on `<MultiSelectItem>` when the option's value is part of the current selection
- `data-variant` on the root and trigger mirrors `variant`; `data-searchable` on the trigger mirrors `searchable`
- `data-chip-limit` on the trigger's chip column while `chipLimit` > 0 (one line, `+N more`); `data-overflow` on a chip (and on the `+N more` chip while nothing is hidden) that is kept only for measuring
- `data-slot` on every part's root, named after its file: `multi-select`, `multi-select-trigger`, `multi-select-content`, `multi-select-group`, `multi-select-item`
- `data-variant="create"` on the `Add "…"` row
- Typed filter: while the typed text is not empty, every chunk is mounted so the filter sees every option.
- Scroll: the panel follows the Popover's scroll rule through the same `onDismiss` path of `useAnchoredPopover` (and its `usePlacement` fallback): a scroll of the page or of an ancestor of the trigger (a Drawer body) that moves the trigger closes the panel, and focus returns to the field when it was inside the panel; a scroll inside the panel's own list, or of an unrelated scroller, keeps it open. Resize repositions it.
- Long lists: without a `#search` slot, a list of more than 16 options mounts the first 16 (about two screens of the list) when it opens and the rest in chunks of 16 as they scroll near view; with a `#search` slot (whose field points at options with `aria-activedescendant`) the chunking starts above 300 options, in chunks of 100. Unmounted chunks keep their height (32 px per option), and the list state below the options stays mounted, so its announcements never depend on what is mounted. Revealing a chunk mounts only that chunk; the options already shown are not rendered again. An arrow key that would wrap past the mounted options, any arrow key while a chunk that is not mounted sits between mounted ones, and `End` mount every option first, so keyboard navigation always reaches every option. Opening on a selected option that is not mounted yet mounts only the chunk of the first selected option and the chunks on either side of it, so a long list opened on its last option does not mount every option.
- `data-side` (`bottom` | `top`) and `data-align` (`start`) on the listbox panel mirror where it landed after flipping; `start` follows the text direction, so under `rtl` the panel lines up with the field's right edge

## Accessibility

- Keyboard map (trigger): `Tab` focuses; `Space`/`Enter`/`ArrowDown` opens the panel; `Escape` closes it.
- Keyboard map (closed trigger): `Enter`, `Space`, `ArrowDown` and `ArrowUp` open the list (focus lands as described below); `Home` opens it on the first enabled option and `End` on the last; typing a printable character opens it on the first enabled option whose label starts with that character (with a search field, focus goes to the search field instead). Clicking the trigger while the list is open closes it. `⌘ Enter` (`Ctrl Enter` off Apple) on the trigger never opens the list, with or without a page shortcut: the trigger prevents the press (so the button's own activation never fires) and dispatches a copy of it from the trigger's parent, which bubbles to the page, so a form that binds `meta+enter` (rule `azion-ui-keyboard`) submits from the trigger as it does from any other field.
- Keyboard map (`searchable` field): typing filters and opens the panel; `ArrowDown` opens and focuses the first visible option, `ArrowUp` the last; `Enter` activates the `Add "…"` row when it is offered, else opens the panel; `Backspace` in an empty field removes the last selected value; `Escape` closes the panel, then clears the text; `Tab` closes and moves on. From the list, `Escape`, `Tab` and `Shift+Tab` return focus to the field instead of a trigger button. While the panel holds a control outside the list (Try again, Load more, a footer link), `Tab` from the field or from an option moves to it with the panel open, and `Tab` past the last one closes and returns to the field; pressing Try again or Load more returns focus to the field. Keys of an IME composition are left to the input method.
- Chips: each chip's remove button is in the tab order and named `Remove <label>` (from `Chip`); removing one never opens the panel. The `+N more` chip is plain text.
- Keyboard map (open panel): opening focuses the search field when there is one, else the first selected option, else the first enabled option (on a touch screen the search field is skipped, since it would open the on-screen keyboard over the list); `ArrowDown`/`ArrowUp` move between enabled options and wrap; `Home`/`End` jump to first/last enabled; `Enter`/`Space` toggles the focused option and keeps the panel open; typing a printable character moves focus to the next enabled option whose label starts with the typed text (characters typed within 500 ms add up, and a repeated character cycles through the options that start with it; ignored while the search field has focus); `Escape` closes and returns focus to the trigger; `Tab` closes and moves focus to the control after the trigger; `Shift+Tab` closes and returns focus to the trigger.
- ARIA: trigger uses `role="combobox"` with `aria-haspopup="listbox"`, `aria-expanded` bound to open state, `aria-controls` pointing to the list. The teleported content is a plain panel holding the optional search field, the list and the optional footer; the list (not the panel) carries `role="listbox"`, so the search field sits outside it, and is named by the root's `aria-label`, else by the root's `aria-labelledby`, else by the enclosing `Field` label, else by the trigger (which always has an `id`). The list uses `role="listbox"` with `aria-multiselectable="true"`. Each option uses `role="option"` with `aria-selected` mirroring its selection. Decorative icons (`az az-chevron-down`, `az-heart`, etc.) are `aria-hidden="true"`. The checkbox indicator is decorative for screen readers (the `role="option"` + `aria-selected` carries the semantic); the inner `Checkbox` sits in an `inert`, `aria-hidden="true"` wrapper, so the option has no focusable descendant.
- Nested overlays: the open list joins the shared overlay layer stack (`useOverlayLayer`), so inside a `Popover`, `Dialog` or `Drawer` an option click or `Escape` in the list closes only the list; the host overlay stays open.
- `aria-invalid` and `aria-required` on the trigger mirror the matching props; `readonly` sets `aria-readonly="true"` on the focusable combobox, so a screen reader says why it does not open. A list that is open when `disabled` or `readonly` turns on closes and clears the typed text.
- With `variant="chips"` or `searchable`, the `combobox` role, `id`, name and `aria-*` move from the field to its control (the `input` gets `aria-autocomplete="list"`); the field itself is a plain container.
- List states: the `ListState` part sits in the panel after the listbox, never inside it (its Try again and Load more buttons are not options). It announces `Loading options`, the error message, the empty or no-match text, and the result count after typing, through the page's one polite announcer (`useAnnouncer`); the content has no `aria-live` node of its own.
- Teleported content: the teleported `role="listbox"` content binds `dir` and `lang` from the nearest `ConfigProvider` (`usePortalLocale`), so it keeps the provider's direction and language although it renders under `body`. With no provider nothing is set and the document's own `dir` and `lang` apply.
- WAI-ARIA patterns: `listbox`. Each is checked by its shared pattern check from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Right-to-left

- Icons: the chevron is not mirrored.
- Keyboard: `ArrowDown`/`ArrowUp` are not direction-dependent; `Backspace` removes the last value in reading order.
- User data: chip labels and typed text use `dir="auto"` through `Chip` and the input (the search input sets `dir="auto"` only once it holds text, so an empty field keeps the page direction and its placeholder sits at the inline start); the summary value renders in a `<bdi>` that truncates on its own direction, so an English list on a right-to-left page keeps its first values and cuts at its end.
- Teleported content: see Accessibility: the panel binds `dir` and `lang` from the nearest `ConfigProvider`.

## Responsive

- The trigger fills its container; with `variant="chips"` and `chipLimit` `0` the chips wrap onto several lines and the field grows (`min-h` of the size, never a fixed height) up to three chip lines, then scrolls inside. With `chipLimit` > 0 the field keeps one line at every width and the number of chips follows the width.
- Touch: with `variant="chips"` the chip lines grow to 44 px (see Accessibility) and the field still shows three of them before it scrolls; the chips are drawn at 24 px; options are 32 px rows, 44 px on a coarse pointer; the trigger's hit area is 44 px tall on a coarse pointer.
- Reflow: no horizontal scroll at 320 px and 200 % zoom; a long chip label truncates inside the chip.
- Touch: on coarse pointers (`pointer-coarse:`) the search field's text steps up to 16 px (`text-body-md`), so iOS Safari does not zoom the page when the searchable trigger takes focus.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `multiSelect.noMatch` | `No matches` | `noMatch` |
| `multiSelect.loading` | `Loading options` | — |
| `multiSelect.add` | `Add "{value}"` | — |
| `multiSelect.more` | `+{count} more` | — |

- The no-data title, Try again, Load more and the spoken result count (`{count} result` / `{count} results`) come from the `listState` catalog through `ListState`; `emptyTitle` overrides the no-data title.

- The chip remove names come from `chip.removeNamed`.
- Typed-text matching folds case and accents with the active locale (`toLocaleLowerCase`, NFD).
- `+{count} more` and the result count go through the plural rules and number format of the active locale.

## Examples

22 examples: Default, Chips, With avatars, Sizes, Filled, Invalid, Disabled, Loading, Error, Empty, Load more, With icon, With leading, With tag, Groups, With options, Wrapped chips, Searchable, Long list, With search and footer, Select all, Footer item. Each one with its summary and code: [multi-select/examples.md](multi-select/examples.md).
