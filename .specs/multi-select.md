---
name: multi-select
category: input
structure: composition
status: implemented
spec_version: 24
template: 2
figma:
  url: https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=3899-29362
  node_id: 3899:29362
checksum: f2e969a745feb87fcb8d0d7cc1e17957f383a3dd3b13155a83cdee02a3827fc6
created: 2026-06-25
last_updated: 2026-12-24
---

# MultiSelect — Component Spec

## Purpose

Select control specialised for choosing many options from a list. The trigger field mirrors `Input`'s visual API (size, hover/focus/filled/disabled/invalid/required states) so a MultiSelect sits next to other form fields without visual drift. The dropdown panel is teleported to `body` and anchored to the trigger. Every option row carries a checkbox indicator (the `Checkbox` Azion UI component), optionally a leading slot/icon and a trailing tag. Search and "Create new" footer are exposed as slots on `<MultiSelectContent>`. Since spec v4 the trigger can also show the selection as removable chips (`variant="chips"`, capped by `chipLimit` with a `+N more` chip), take typed text to filter the options in place (`searchable`), offer an `Add "…"` row for a typed value that matches no option (`allowCustom`, emits `create`), and render its own loading, error and empty list states (`loading`, `error`, `emptyTitle`): the same vocabulary as `combobox`. MultiSelect is the one multi-pick field (`Select` picks exactly one): `modelValue` is always an array and the indicator is always a checkbox.

The trigger reuses the `Input`/`Select` trigger visuals.

**Positioning.** The panel is placed by the shared `useAnchoredPopover`: in a browser with the Popover API and CSS anchor positioning it is shown in the top layer (`popover="manual"`, so no `z-index` is needed) and placed by CSS (`position-anchor`, `position-area`, `position-try-fallbacks`), with the script placement of `usePlacement` as the fallback.

## When to use

- Use MultiSelect whenever the person picks several values from a list in a form field; the chosen ones show as a count or chips in the trigger. For two to five options that fit on screen use a Checkbox per option; to build a large subset with both sides visible use TransferList.
- Choosing several values from a long list (regions, tags, permissions) in a compact field.
- A filter whose selected values stay editable from the same dropdown.
- Grouped options with icons or trailing tags, optionally with search.
- Tagging a record with labels people pick or type (`variant="chips"` + `searchable` + `allowCustom`).
- Options fetched from a server as the person types (`searchable`, `:filter="false"`, `@search`, and `loading`, `error`, `moreRows` on `MultiSelect.Content`).

## When NOT to use

- Only one value may be chosen: use `select`.
- A labelled form field with helper/error text: put it inside a `field`.
- A handful of options that fit on screen: use a horizontal `field` with a `checkbox` for each.
- The user builds a subset and needs the chosen and remaining items side by side: use `transfer-list`.
- Free-form tags with no list of options to pick from: use `tag-editor`.

## Related

- `select`: single-choice counterpart.
- `field`: wraps this control with its label, description and error; it hands the trigger its id and state.
- `transfer-list`: dual-list transfer for building larger subsets.
- `checkbox`: the indicator every option row renders.
- `combobox`: single-value field with typed text; `searchable`, `allowCustom` and `filter` share its meaning, and its list states follow the same contract.
- `list-state`: the shared part that renders the panel's loading, failed, no-data, no-match and load-more states.
- `chip`: each selected value in `variant="chips"`.

## Best practices

- `modelValue` is always an array; start it as `[]`, never `null`.
- Pass `displayValue` to summarise long selections (e.g. "3 regions") instead of a list that overflows the trigger.
- Keep each option's `value` stable and unique; selection is matched by value.
- Put a search input in the `search` slot and a create action as `actionLabel` with `@action` on `MultiSelect.Content`, or set `searchable` (and `allowCustom`) to type in the trigger itself; do not combine the two.
- With `variant="chips"`, set `chipLimit` when the field sits in a dense row: the chips stay on one line and fold into `+N more`. Leave it `0` in a form so every chip wraps and stays removable; past three lines the chips scroll inside the field.
- For a Select all control, compose a `Checkbox` (with `indeterminate` while some options are selected) in the `#search` slot of `MultiSelect.Content`; to create a missing option from the panel, set `actionLabel` and open a drawer from `@action` (a nested drawer when the field already sits in one) and select the new value when it is saved.
- `create` only reports the typed value: add the new option to your list and its value to the model in the handler.
- For a server-side search, set `:filter="false"`, fetch on `search`, and drive `loading`, `error`, `moreRows` and `loadingMore` on `MultiSelect.Content` from the request; fetch again on `retry` and `load-more`.
- Pass a plain list as `:options` (with `group` for headed sections) and leave `MultiSelect.Content` empty; write `MultiSelect.Item` children by hand only when a row needs the `#leading` or `#tag` slot.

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

## Sub-components

- `multi-select-trigger/multi-select-trigger.vue`: With the default `variant="summary"` and no `searchable`, a bordered trigger button; otherwise a bordered field (`min-h` of the size) whose start column holds the chips (`variant="chips"`: one removable `Chip` of size `small` per selected value). With `chipLimit` `0` the column wraps and is capped at three chip lines (`max-h-22`, its own `p-1` inset by `-m-1` so focus rings are not clipped); past that it scrolls inside the field (`overflow-y-auto`, `overscroll-contain`, thin scrollbar) and scrolls to its end when a value is added, so the control stays in view. With `chipLimit` > 0 the column carries `data-chip-limit`, stays on one line, and shows as many of the first `chipLimit` chips as fit beside the control's minimum width and a non-removable `+N more` chip that counts the rest; the fit is measured with a resize observer on the column, so a wider field shows more chips and a narrower one folds them into the count (at least one chip shows, truncating its label). Chips that do not fit stay mounted for measuring as `invisible absolute`, `inert` and `aria-hidden`, marked `data-overflow`. Each chip's content is the `#chip` slot (scope `{ value, label }`), typed with `defineSlots`, with the label as fallback, so an app can lead each chip with an `Avatar`, then the combobox control: an `input` when `searchable` (its placeholder is the selection summary when `variant="summary"`; it shrinks to `min-w-8` once the field holds a selection, so it shares the last chip line instead of wrapping), else a button: and the chevron sits in its own end column, outside the wrapping flow, in a box as tall as one chip line: centred on a one-line field, and on the first chip line once the field wraps (`group-data-[wrapped]:self-start`). When the chips wrap onto a second line the field carries `data-wrapped` and pads its block edges to `--spacing-2xs`, so no chip sits on the outline; a single-line field keeps the size's height. A click anywhere on the field but a chip's remove button opens the panel and focuses the control. The `id`, `aria-label`, `aria-labelledby` and `aria-describedby` passed to the trigger land on that control only; the field around it is a plain container that carries none of them. The default trigger: bordered trigger field with an optional `#leading` slot (typed with `defineSlots`), selected-value label (comma-joined option labels, or `displayValue`). Each option records its label text with the root when it mounts; on mount `MultiSelectContent` mounts only the selected options once inside a `hidden` container so their labels are known before the panel first opens, then drops it, and chevron-down. Mirrors `Input` size/state visuals.
- `multi-select-content/multi-select-content.vue`: Popover panel teleported to `body` and anchored with `useAnchoredPopover`; exposes `default` (the options), `#search` and `#footer` slots, typed with `defineSlots`, and scrolls its option list when content exceeds `max-h-[320px]`. With no `default` slot it renders the root's `options` as `MultiSelect.Item` rows, entries that share a `group` inside one `MultiSelect.Group` headed by that text, in the order each group first appears. With `allowCustom` and typed text that equals no option label, it appends an `Add "…"` option row after the options. It owns the list state contract, rendered by the shared `ListState` part (`size="small"`) placed in the panel after the list element, outside `role="listbox"`: `loading` (row text `Loading options`) and a non-empty `error` replace the options; no visible option rows show `emptyTitle` (and `emptyDescription`), or `noMatch` (default `No matches`) while typed text or the `#search` slot narrows the list; `moreRows` adds a Load more button that emits `load-more`, `loadingMore` its loading row; the failed state's Try again button emits `retry`. `ListState` announces each state and the result count after typing through the page's one announcer (`useAnnouncer`); the content writes no live region of its own. Content props (the list state contract lives on this part because the root is at its prop limit; the same props sit on `Select.Content`):

  | Prop                   | Type      | Default               | JSDoc                                                                                                  |
  | ---------------------- | --------- | --------------------- | ------------------------------------------------------------------------------------------------------ |
  | `loading`              | `boolean` | `false`               | The options are loading: a loading row stands in for them.                                             |
  | `error`                | `string`  | `''`                  | Message of a failed load; non-empty replaces the options with it and a Try again button.               |
  | `moreRows`             | `boolean` | `false`               | More options exist after the last one: a Load more button emits `load-more`.                           |
  | `loadingMore`          | `boolean` | `false`               | The next options are loading: a loading row replaces the Load more button.                             |
  | `moreCount`            | `number`  | `0`                   | Options the next load brings. Above zero Load more reads Load N more.                                  |
  | `emptyTitle`           | `string`  | `''`                  | Text shown when there are no options. Empty uses the locale catalog.                                   |
  | `emptyDescription`     | `string`  | `''`                  | Supporting line under the empty title.                                                                 |
  | `noMatch`              | `string`  | `''`                  | Text shown when typed text leaves no options. Empty uses the locale catalog.                           |
  | `actionLabel`          | `string`  | `''`                  | Text of the footer action row, such as Create domain; non-empty renders the row, which emits `action`. |
  | `actionIcon`           | `string`  | `'az az-circle-plus'` | Azion icon class drawn in the action row's leading column.                                             |
  | `actionDisabledReason` | `string`  | `''`                  | Why the footer action is unavailable; non-empty disables the row and shows the reason as its title.    |

  Content events: `retry` `(event: MouseEvent)`: the Try again button of the failed state; `load-more` `(event: MouseEvent)`: the Load more button. `action` `(event: MouseEvent | KeyboardEvent)`: the footer action row (`actionLabel`), on click, `Enter` or `Space`; the panel closes and focus returns to the field before it fires, so a handler can open a drawer.

  **Footer action.** One contract for both pickers (`Select.Content` and `MultiSelect.Content`): an Add or Create action is the `actionLabel` row and the `action` event, never a button or a sentinel option in `#footer`. The row has the option geometry: the same `h-8` row, `--spacing-xs` inset and `--spacing-xs` gap, its icon in a `size-4` box at the row's start edge with the label after it, as in a MultiSelect, where the box is the checkbox column (`size-[1.125rem]`) and so the label sits on the options' label edge. In a Select whose options have no glyph the options keep their label at the start edge and the row does not indent them (owner 2026-12-16: the Create domain row of the drawer example). It is a `button` after the list, outside `role="listbox"` (an option may only live inside its listbox), kept out of the Tab order (`tabindex="-1"`) like the options; `ArrowDown` from the last option moves focus to it, `ArrowDown` from it wraps to the first option, `ArrowUp` returns to the last one, and `Enter` or `Space` activates it. A screen reader reads it as a button, apart from the options. It is not counted as an option by the list state, typeahead skips it, and opening with `ArrowUp` lands on the last option, not on it. With `actionDisabledReason` it carries `aria-disabled` and `data-disabled`, the reason in `title`, `cursor-not-allowed`, and arrow keys skip it. The `#footer` slot stays for other content and renders above the action row. An item a consumer places in `#footer` (`Select.Item`, `MultiSelect.Item`) renders as a `button` with the same geometry, never as `role="option"`, since an option may only live inside its listbox: it carries `data-listbox-action`, so the arrow keys reach it like the action row, `Enter` or `Space` picks its value, a `MultiSelect.Item` exposes its checked state with `aria-pressed`, and it is not counted as a row by the list state.

  **Migration (spec 17).** `loading`, `error` and `emptyTitle` moved from the root to `MultiSelect.Content`, and `emptyTitle` changed meaning: it was the text shown when no option matched; that text is now `noMatch`, and `emptyTitle` is the no-data title.

- `multi-select-group/multi-select-group.vue`: Section wrapper for a labelled group of options; hidden while the typed filter hides every one of its options; renders a `text-label-sm` heading in `--text-muted` when `label` is set. Groups never sit flush: `--spacing-sm` above every group but the first, the same rhythm DropdownMenu puts around its group divider and Command puts between two bare groups. No hairline: unlike DropdownMenu, this panel separates groups by space alone.
- `multi-select-item/multi-select-item.vue`: Selectable option row; hidden (`v-show`) while `searchable` + `filter` and its label text does not contain the typed text (case and accent insensitive, in the active locale); with a checkbox indicator (the `Checkbox` Azion UI component), an optional `icon` (an Azion icon class), an optional leading `#leading` slot, the option label, and an optional trailing `#tag` slot. **One leading column for the whole list**: as soon as any option in the panel has an `icon` or a `#leading` slot, _every_ option reserves the leading box (a fixed `size-4`), so a list mixing iconed and icon-less options keeps a single label edge instead of a ragged one. A panel where no option has either reserves nothing and pays no indent. The reservation is pure CSS (the list carries `group/options`, each option with a glyph carries `data-leading`, and `group-has-[[data-leading]]/options` turns the column on for all of them) so no option registry is needed for the column. Each mounted option registers `{ value, label }` with the root through the shared item registry (`useItemRegistry`); the root counts the visible options from it. Labels of `options` entries are known from the data at once; a selected value with no known label is collected while the panel is closed by mounting only the selected options once in a `hidden` container (`<testId>__labels`): the shared `findSlotItems` helper (`src/utils/slot-items.ts`) picks the selected `MultiSelect.Item` children out of the slot, through fragments, `v-for`, `v-if` and `MultiSelect.Group`, and the content reads no vnode itself. A part the helper cannot resolve (a consumer component wrapping an option, a plain element) renders in the container as it is, so the options inside it mount and record their text too.

The compound `./multi-select` also exports `useMultiSelectContext` and the `MultiSelectContext` type (`CODE_QUALITY.md` § 3.5), so an app can write its own context-aware part; the composable throws outside `<MultiSelect>`.

## Props

| Prop           | Type                              | Default     | Required | JSDoc                                                                                                                                                                                                                                                                                                                                                |
| -------------- | --------------------------------- | ----------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `defaultOpen`  | `boolean`                         | `false`     | false    | Initial open state when uncontrolled.                                                                                                                                                                                                                                                                                                                |
| `placeholder`  | `string`                          | `''`        | false    | Trigger placeholder shown when no option is selected.                                                                                                                                                                                                                                                                                                |
| `size`         | `'small' \| 'medium' \| 'large'`  | `'medium'`  | false    | Size token; affects trigger height (small=28px, medium=32px, large=40px) matching `Input`.                                                                                                                                                                                                                                                           |
| `disabled`     | `boolean`                         | `false`     | false    | Disables the trigger and prevents opening; applies disabled tokens.                                                                                                                                                                                                                                                                                  |
| `readonly`     | `boolean`                         | `false`     | false    | Marks the field read-only; the current selection is visible but the dropdown cannot open.                                                                                                                                                                                                                                                            |
| `required`     | `boolean`                         | `false`     | false    | Marks the field as required; sets `aria-required` on the trigger. Visual indicator (asterisk) is owned by the wrapping form-field, not by this component.                                                                                                                                                                                            |
| `invalid`      | `boolean`                         | `false`     | false    | Applies the invalid border + ring tokens and sets `aria-invalid` on the trigger.                                                                                                                                                                                                                                                                     |
| `displayValue` | `(value: TValue[]) => string`     | `undefined` | false    | Custom formatter used by the trigger to render the selected labels; receives the current `modelValue` array.                                                                                                                                                                                                                                         |
| `name`         | `string`                          | `''`        | false    | Form field name. Set, the root renders one hidden input per selected value so a native `form` and `FormData` submit every selection under that name; `required` then adds a hidden required proxy that blocks an empty submit, and `disabled` leaves the values out.                                                                                 |
| `variant`      | `'summary' \| 'chips'`            | `'summary'` | false    | How the trigger shows the selection: `summary` joins the labels (or `displayValue`), `chips` renders one removable chip per value.                                                                                                                                                                                                                   |
| `chipLimit`    | `number`                          | `0`         | false    | With `variant="chips"`, the most chips shown on one line before a `+N more` chip; fewer show when the width does not fit them; `0` shows every chip and wraps. A ceiling with a width fit below it joins Ant Design's `maxTagCount` number and `'responsive'` modes (shadcn-style `maxCount`, MUI `limitTags`), so a dense row never wraps or clips. |
| `searchable`   | `boolean`                         | `false`     | false    | Types in the trigger: the text filters the options, `Backspace` in an empty field removes the last value.                                                                                                                                                                                                                                            |
| `filter`       | `boolean`                         | `true`      | false    | With `searchable`, hides the options whose label does not contain the typed text. Turn off when the server filters on `search`.                                                                                                                                                                                                                      |
| `allowCustom`  | `boolean`                         | `false`     | false    | With `searchable`, offers typed text that matches no option as an `Add "…"` row that emits `create`.                                                                                                                                                                                                                                                 |
| `options`      | `MultiSelectOptionItem<TValue>[]` | `[]`        | false    | Options as data, rendered by `MultiSelect.Content` through `MultiSelect.Item` (and `MultiSelect.Group` for entries with a `group`) when it has no default slot; their labels name the selection before the list first opens.                                                                                                                         |

**Generic.** The root is generic over `TValue` (default `unknown`), the item type of the bound `modelValue`: with a `string[]` model, `displayValue` takes `(value: string[]) => string` and `update:modelValue` sends a `string[]`, so a handler needs no cast. `@aziontech/ui/multi-select` exports the types `MultiSelectSize`, `MultiSelectVariant` and `MultiSelectOptionItem<TValue = string>` (`{ value: TValue; label: string; icon?: string; disabled?: boolean; group?: string }`, the element type of `options`); `@aziontech/ui/multi-select-content` exports `MultiSelectContentProps`.

## v-model

| Model          | Type       | Default     | Emits               | Notes                                                                                                                                                                                                   |
| -------------- | ---------- | ----------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `v-model`      | `TValue[]` | `[]`        | `update:modelValue` | The selection via `defineModel`. Always an array; each item is the `value` of a selected `<MultiSelectItem>`. Fires when an option is toggled with the next selection array. Uncontrolled when unbound. |
| `v-model:open` | `boolean`  | `undefined` | `update:open`       | Open state of the dropdown via `defineModel`. Fires when the dropdown opens or closes. Unbound, the dropdown keeps its own state, seeded by `defaultOpen`.                                              |

## Events

| Event    | Payload                                               | Notes                                                                                                                                                                                                         |
| -------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `search` | `string`                                              | The typed text, on each keystroke (`searchable`), and `''` when the panel closes and the text is cleared. Value event: no DOM event.                                                                          |
| `create` | `(event: MouseEvent \| KeyboardEvent, value: string)` | The `Add "…"` row was activated (`allowCustom`), by click or by `Enter` in the field or on the row; `value` is the trimmed typed text. The typed text is cleared; the consumer adds the option and the value. |

## Slots

| Slot      | Scope | Notes                                                                                                         |
| --------- | ----- | ------------------------------------------------------------------------------------------------------------- |
| `default` | —     | Composition slot; receives `<MultiSelectTrigger>` and `<MultiSelectContent>` (and the option tree inside it). |

## States

- Visual states: `default`, `hover`, `focus-visible`, `filled`, `disabled`, `invalid`, `opened`
- `data-state` on the root and trigger: `open` | `closed`
- `data-size` on the trigger mirrors the `size` prop
- `data-disabled`, `data-invalid`, `data-required`, `data-readonly`, `data-filled` mirror the matching props (or the selection state for `data-filled`)
- `data-selected` on `<MultiSelectItem>` when the option's value is part of the current selection
- `data-variant` on the root and trigger mirrors `variant`; `data-searchable` on the trigger mirrors `searchable`
- `data-wrapped` on the field trigger marks chips that wrap onto more than one line (measured with a resize observer); it pads the block edges to `--spacing-2xs` and moves the chevron to the first line
- `data-chip-limit` on the trigger's chip column while `chipLimit` > 0 (one line, `+N more`); `data-overflow` on a chip (and on the `+N more` chip while nothing is hidden) that is kept only for measuring
- List states (on `MultiSelect.Content`, rendered by `ListState`, `data-slot="list-state"` and `data-type` = `loading` | `error` | `empty` | `no-match` | `load-more`): `loading` and `error` replace the options; zero visible rows show the empty state, or the no-match state while typed text or the `#search` slot narrows the list; `moreRows` / `loadingMore` add the load-more row. `aria-busy` on the listbox while `loading` or `loadingMore`. While no option row shows, the listbox carries `data-empty` (its block padding drops to 0) and `ListState` carries `data-alone` (top padding `--spacing-2xs`), so the state row sits centred in the panel instead of under an empty list band; the load-more row drops its inline and bottom padding (`data-[type=load-more]:px-0 pb-0`), so its divider runs from one panel edge to the other and the full-width Load more button (`Load N more` with `moreCount`) sits `--spacing-2xs` below the divider and `--spacing-2xs` above the panel edge (or the footer)
- `data-slot` on every part's root, named after its file: `multi-select`, `multi-select-trigger`, `multi-select-content`, `multi-select-group`, `multi-select-item`
- `data-variant="create"` on the `Add "…"` row
- Typed filter: while the typed text is not empty, every chunk is mounted so the filter sees every option.
- Scroll: the panel follows the Popover's scroll rule through the same `onDismiss` path of `useAnchoredPopover` (and its `usePlacement` fallback): a scroll of the page or of an ancestor of the trigger (a Drawer body) that moves the trigger closes the panel, and focus returns to the field when it was inside the panel; a scroll inside the panel's own list, or of an unrelated scroller, keeps it open. Resize repositions it.
- Long lists: without a `#search` slot, a list of more than 16 options mounts the first 16 (about two screens of the list) when it opens and the rest in chunks of 16 as they scroll near view; with a `#search` slot (whose field points at options with `aria-activedescendant`) the chunking starts above 300 options, in chunks of 100. Unmounted chunks keep their height (32 px per option), and the list state below the options stays mounted, so its announcements never depend on what is mounted. Revealing a chunk mounts only that chunk; the options already shown are not rendered again. An arrow key that would wrap past the mounted options, any arrow key while a chunk that is not mounted sits between mounted ones, and `End` mount every option first, so keyboard navigation always reaches every option. Opening on a selected option that is not mounted yet mounts only the chunk of the first selected option and the chunks on either side of it, so a long list opened on its last option does not mount every option.
- `data-side` (`bottom` | `top`) and `data-align` (`start`) on the listbox panel mirror where it landed after flipping; `start` follows the text direction, so under `rtl` the panel lines up with the field's right edge

## Motion & Animations

| Trigger                                       | Animation / Transition                                                              | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback                |
| --------------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------ | -------------------------------------- |
| dropdown open (on `MultiSelectContent` only)  | `animate-popup-scale-in` (origin from `--popup-origin`)                             | semantic (`moderate-01` · `productive-entrance`)       | `motion-reduce:animate-none` (instant) |
| dropdown close (on `MultiSelectContent` only) | `animate-popup-scale-out`                                                           | semantic (`fast-02` · `productive-exit`)               | `motion-reduce:animate-none` (instant) |
| trigger state change (border/ring/bg)         | `transition-colors duration-moderate-01 ease-productive-entrance`                   | inline (matches catalog)                               | `motion-reduce:transition-none`        |
| chevron turns on open                         | `transition-transform duration-moderate-01 ease-productive-entrance` (`rotate-180`) | inline (matches catalog)                               | `motion-reduce:transition-none`        |
| checkbox indicator check/uncheck              | inherits from `Checkbox` Azion UI component                                         | inherits from `Checkbox`                               | inherits from `Checkbox`               |
| loading row spinner                           | inherits from `ListState` (`Spinner`)                                               | inherits from `ListState`                              | inherits from `ListState`              |

## Tokens

| Region                               | Token (TOKENS.md)                                                                                                               |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| typography (trigger, option label)   | `.text-label-sm`                                                                                                                |
| typography (group heading)           | `.text-label-sm` + `text-(--text-muted)`                                                                                        |
| surface (trigger)                    | `var(--bg-surface)`                                                                                                             |
| surface (trigger disabled)           | `var(--bg-disabled)`                                                                                                            |
| surface (panel)                      | `var(--bg-surface)`                                                                                                             |
| surface (option hover)               | `var(--bg-hover)`                                                                                                               |
| surface (option selected)            | `var(--bg-selected)`                                                                                                            |
| text                                 | `var(--text-default)`                                                                                                           |
| text (placeholder, group heading)    | `var(--text-muted)`                                                                                                             |
| text (disabled)                      | `var(--text-disabled)`                                                                                                          |
| border (default)                     | `var(--border-input)`                                                                                                           |
| border (hover)                       | `var(--border-strong)`                                                                                                          |
| border (invalid)                     | `var(--danger-border)`                                                                                                          |
| ring (focus)                         | `var(--ring-color)`                                                                                                             |
| ring (invalid focus)                 | `var(--danger)`                                                                                                                 |
| spacing (trigger horizontal padding) | `var(--spacing-sm)`; `var(--spacing-2xs)` at the start when the field opens with chips                                          |
| spacing (panel list padding.x)       | `var(--spacing-2xs)`                                                                                                            |
| spacing (panel list padding.y)       | `var(--spacing-xs)` — the vertical seam is one step up from the row inset so the first/last row does not crowd the panel border |
| spacing (between groups)             | `var(--spacing-sm)`                                                                                                             |
| option leading column                | `size-4` (16px), reserved for every option when any option has a glyph                                                          |
| spacing (option padding)             | `var(--spacing-xs)`                                                                                                             |
| spacing (option gap)                 | `var(--spacing-xs)`                                                                                                             |
| shape                                | `var(--shape-control)`                                                                                                          |
| shadow (panel)                       | `var(--shadow-xs)`                                                                                                              |
| chips (`variant="chips"`)            | `Chip` `variant="filled"` `size="small"` (24px); the `+N more` chip `variant="outline"`                                         |
| spacing (between chips, wrap rows)   | `var(--spacing-2xs)`; on a coarse pointer `var(--spacing-sm)` between chips, on 44px lines                                      |
| typed text / placeholder             | `.text-label-sm`, `var(--text-default)` / `var(--text-muted)`                                                                   |
| list state rows                      | inherited from `ListState` `size="small"`                                                                                       |
| row fill inset (2px gap)             | `border-y border-transparent bg-clip-padding`                                                                                   |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Visible focus: the trigger shows a 2px ring in `--ring-color` while its control has keyboard focus (`has-[[data-control]:focus-visible]`); every option row draws `focus-ring-inset`.
- Keyboard map (trigger): `Tab` focuses; `Space`/`Enter`/`ArrowDown` opens the panel; `Escape` closes it.
- Keyboard map (closed trigger): `Enter`, `Space`, `ArrowDown` and `ArrowUp` open the list (focus lands as described below); `Home` opens it on the first enabled option and `End` on the last; typing a printable character opens it on the first enabled option whose label starts with that character (with a search field, focus goes to the search field instead). Clicking the trigger while the list is open closes it. `⌘ Enter` (`Ctrl Enter` off Apple) on the trigger never opens the list, with or without a page shortcut: the trigger prevents the press (so the button's own activation never fires) and dispatches a copy of it from the trigger's parent, which bubbles to the page, so a form that binds `meta+enter` (rule `azion-ui-keyboard`) submits from the trigger as it does from any other field (F12-PV-2, shared with Select through `useListboxTrigger`). Tests: `multi-select.test.ts` › Select keyboard and naming (APG select-only combobox); `multi-select.test.ts` › passes Ctrl Enter and passes Meta Enter on the closed trigger to the page (F12-AR-2).
- Keyboard map (`searchable` field): typing filters and opens the panel; `ArrowDown` opens and focuses the first visible option, `ArrowUp` the last; `Enter` activates the `Add "…"` row when it is offered, else opens the panel; `Backspace` in an empty field removes the last selected value; `Escape` closes the panel, then clears the text; `Tab` closes and moves on. From the list, `Escape`, `Tab` and `Shift+Tab` return focus to the field instead of a trigger button. While the panel holds a control outside the list (Try again, Load more, a footer link), `Tab` from the field or from an option moves to it with the panel open, and `Tab` past the last one closes and returns to the field; pressing Try again or Load more returns focus to the field. Keys of an IME composition are left to the input method.
- Chips: each chip's remove button is in the tab order and named `Remove <label>` (from `Chip`); removing one never opens the panel. The `+N more` chip is plain text.
- Keyboard map (open panel): opening focuses the search field when there is one, else the first selected option, else the first enabled option (on a touch screen the search field is skipped, since it would open the on-screen keyboard over the list, A9-TCH-1); `ArrowDown`/`ArrowUp` move between enabled options and wrap; `Home`/`End` jump to first/last enabled; `Enter`/`Space` toggles the focused option and keeps the panel open; typing a printable character moves focus to the next enabled option whose label starts with the typed text (characters typed within 500 ms add up, and a repeated character cycles through the options that start with it; ignored while the search field has focus); `Escape` closes and returns focus to the trigger; `Tab` closes and moves focus to the control after the trigger; `Shift+Tab` closes and returns focus to the trigger. Tests: `multi-select.test.ts` › keyboard map (spec).
- ARIA: trigger uses `role="combobox"` with `aria-haspopup="listbox"`, `aria-expanded` bound to open state, `aria-controls` pointing to the list. The teleported content is a plain panel holding the optional search field, the list and the optional footer; the list (not the panel) carries `role="listbox"`, so the search field sits outside it, and is named by the root's `aria-label`, else by the root's `aria-labelledby`, else by the enclosing `Field` label, else by the trigger (which always has an `id`). The list uses `role="listbox"` with `aria-multiselectable="true"`. Each option uses `role="option"` with `aria-selected` mirroring its selection. Decorative icons (`az az-chevron-down`, `az-heart`, etc.) are `aria-hidden="true"`. The checkbox indicator is decorative for screen readers (the `role="option"` + `aria-selected` carries the semantic); the inner `Checkbox` sits in an `inert`, `aria-hidden="true"` wrapper, so the option has no focusable descendant.
- Nested overlays: the open list joins the shared overlay layer stack (`useOverlayLayer`), so inside a `Popover`, `Dialog` or `Drawer` an option click or `Escape` in the list closes only the list; the host overlay stays open.
- `aria-invalid` and `aria-required` on the trigger mirror the matching props; `readonly` sets `aria-readonly="true"` on the focusable combobox, so a screen reader says why it does not open. A list that is open when `disabled` or `readonly` turns on closes and clears the typed text.
- With `variant="chips"` or `searchable`, the `combobox` role, `id`, name and `aria-*` move from the field to its control (the `input` gets `aria-autocomplete="list"`); the field itself is a plain container.
- List states: the `ListState` part sits in the panel after the listbox, never inside it (its Try again and Load more buttons are not options). It announces `Loading options`, the error message, the empty or no-match text, and the result count after typing, through the page's one polite announcer (`useAnnouncer`); the content has no `aria-live` node of its own.
- Contrast ≥4.5:1 (text) / ≥3:1 (icons + borders), including disabled state.
- `motion-reduce:transition-none motion-reduce:animate-none` on every transition/animation-bearing class.
- Touch target: the trigger is drawn 28 / 32 / 40 px tall by `size`; on a coarse pointer an invisible `aria-hidden` child (`data-slot="touch-target"`) shown only under `pointer-coarse:` extends its hit area to at least 44 px tall. With `variant="chips"` the row grows on a coarse pointer instead, because the field scrolls and would clip that area: each chip line is 44 px tall, so the typed input (or the control button) and every remove button answer across 44 × 44 px, and chips sit 12 px apart so one remove area never covers the next control. Option rows are 32 px on a fine pointer and 44 px on a coarse pointer, fills inset 1 px.
- Teleported content: the teleported `role="listbox"` content binds `dir` and `lang` from the nearest `ConfigProvider` (`usePortalLocale`), so it keeps the provider's direction and language although it renders under `body`. With no provider nothing is set and the document's own `dir` and `lang` apply.
- WAI-ARIA patterns: `listbox`. Each is checked by its shared pattern check (`src/test/patterns`) from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Internationalization

| Key                   | English source    | Override prop |
| --------------------- | ----------------- | ------------- |
| `multiSelect.noMatch` | `No matches`      | `noMatch`     |
| `multiSelect.loading` | `Loading options` | —             |
| `multiSelect.add`     | `Add "{value}"`   | —             |
| `multiSelect.more`    | `+{count} more`   | —             |

- The no-data title, Try again, Load more and the spoken result count (`{count} result` / `{count} results`) come from the `listState` catalog through `ListState`; `emptyTitle` overrides the no-data title.

- The chip remove names come from `chip.removeNamed`.
- Typed-text matching folds case and accents with the active locale (`toLocaleLowerCase`, NFD).
- `+{count} more` and the result count go through the plural rules and number format of the active locale.

## Right-to-left

- Layout: logical utilities only (`ps-`/`pe-`, `ms-auto`, `text-start`); chips flow from the start edge and wrap.
- Icons: the chevron is not mirrored.
- Keyboard: `ArrowDown`/`ArrowUp` are not direction-dependent; `Backspace` removes the last value in reading order.
- User data: chip labels and typed text use `dir="auto"` through `Chip` and the input (the search input sets `dir="auto"` only once it holds text, so an empty field keeps the page direction and its placeholder sits at the inline start); the summary value renders in a `<bdi>` that truncates on its own direction, so an English list on a right-to-left page keeps its first values and cuts at its end.
- Teleported content: see Accessibility: the panel binds `dir` and `lang` from the nearest `ConfigProvider`.

## Responsive

- The trigger fills its container; with `variant="chips"` and `chipLimit` `0` the chips wrap onto several lines and the field grows (`min-h` of the size, never a fixed height) up to three chip lines, then scrolls inside. With `chipLimit` > 0 the field keeps one line at every width and the number of chips follows the width.
- Touch: with `variant="chips"` the chip lines grow to 44 px (see Accessibility) and the field still shows three of them before it scrolls; the chips are drawn at 24 px; options are 32 px rows, 44 px on a coarse pointer; the trigger's hit area is 44 px tall on a coarse pointer.
- Reflow: no horizontal scroll at 320 px and 200 % zoom; a long chip label truncates inside the chip.
- Touch: on coarse pointers (`pointer-coarse:`) the search field's text steps up to 16 px (`text-body-md`), so iOS Safari does not zoom the page when the searchable trigger takes focus.

## Performance

- Bundle budget: `./multi-select` in `.size-limit.json` (adds `Chip` and `Spinner` to the compound).
- Runtime budget: `multi-select-1k` (open and filter 1,000 options from the consumer) and `multi-select-1k-typed` (open a `searchable` chips field over 1,000 options and type a filter) in `perf-budgets.json`, measured by `src/test/performance.test.ts`.
- Each option compares its own label with the typed text; the panel counts the visible options from the shared item registry (`useItemRegistry`) of mounted labels, linear in the option count per keystroke.
- A pending selected label mounts only the selected option instances in the hidden label container, found by the shared `findSlotItems` helper; the other options are never created (`multi-select-1k-preselected`, `multi-select-1k-typed`). A part the helper cannot resolve (a wrapper component) renders there as it is, with the options inside it (R1-F20-1).

## Examples

- Default
- Chips: justification: documents `variant="chips"` with `chipLimit` (one line that folds into the `+N more` chip by width), a trigger anatomy no other example shows.
- WrappedChips: justification: documents `variant="chips"` without `chipLimit` (chips that wrap and scroll inside the field past three lines), the form layout of the chips trigger.
- WithAvatars: justification: documents the trigger's `#chip` slot (an `Avatar` photo before each chip label) with the same photo before each option label.
- Sizes: composite story rendering all three sizes side by side (canonical composite example).
- Filled: justification: pre-populated `modelValue` array shows the filled visual state (checkbox indicators in their checked state for the selected rows), which is implicit (no prop).
- Invalid: justification: documents the `invalid` visual treatment, which is a top-level prop with distinct token bindings.
- Disabled
- Loading, Error, Empty, LoadMore: justification: one example per list state of the contract on `MultiSelect.Content` (`loading`, `error` with `retry`, `emptyTitle` with `emptyDescription`, `moreRows` with `load-more`), which no other example reaches.
- WithIcon: justification: documents the `icon` prop on `<MultiSelectItem>`.
- WithLeading: justification: documents the `#leading` slot on `<MultiSelectItem>`, for a mark that is not an icon (an avatar).
- WithTag: justification: documents the `#tag` slot on `<MultiSelectItem>`.
- Groups: justification: documents the `<MultiSelectGroup label="…">` heading anatomy from Figma `3899:29362` (Group region), which is not reachable from Default.
- WithOptions: justification: documents the `options` data prop with `group`, the path that needs no `MultiSelect.Item` children.
- Searchable: justification: documents `searchable` + `allowCustom` (typing in the trigger, `Backspace`, the `Add "…"` row and `create`).
- LongList: justification: documents the panel's internal scroll behaviour (options list wrapped in `ScrollArea`) when the option count exceeds the `max-h-80` viewport; not reachable from any other story.
- WithSearchAndFooter: justification: documents the `#search` and `#footer` slots on `<MultiSelectContent>` (Top/Bottom regions in Figma `3899:29362`), which are slot-only and invisible from Default; the footer action (`actionLabel`, `@action`) opens a nested drawer that creates the missing option and selects it.
- SelectAll: justification: documents a Select all checkbox composed in the `#search` slot, with the indeterminate state.
- FooterItem: justification: documents a `MultiSelect.Item` in the `#footer` slot, read as a button with `aria-pressed` and reached with the arrow keys after the last option.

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
- Do not add examples beyond Default + per `variant` + per `size` + Disabled, unless the spec's "Examples" section explicitly justifies the addition.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
