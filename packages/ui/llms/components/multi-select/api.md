# Multi Select API

> The sections of [Multi Select](../multi-select.md) this page holds in full: how it works, props, events and slots, the API of each part.

## Overview

Every option row carries a checkbox indicator (the `Checkbox` Azion UI component), optionally a leading slot/icon and a trailing tag. Search and "Create new" footer are exposed as slots on `<MultiSelectContent>`. The trigger can also show the selection as removable chips (`variant="chips"`, capped by `chipLimit` with a `+N more` chip), take typed text to filter the options in place (`searchable`), offer an `Add "…"` row for a typed value that matches no option (`allowCustom`, emits `create`), and render its own loading, error and empty list states (`loading`, `error`, `emptyTitle`): the same vocabulary as `combobox`. MultiSelect is the one multi-pick field (`Select` picks exactly one): `modelValue` is always an array and the indicator is always a checkbox. The trigger reuses the `Input`/`Select` trigger visuals. **Positioning.** The panel is placed by the shared `useAnchoredPopover`: in a browser with the Popover API and CSS anchor positioning it is shown in the top layer (`popover="manual"`, so no `z-index` is needed) and placed by CSS (`position-anchor`, `position-area`, `position-try-fallbacks`), with the script placement of `usePlacement` as the fallback.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `defaultOpen` | `boolean` | `false` | Initial open state when uncontrolled. |
| `placeholder` | `string` | `''` | Trigger placeholder shown when no option is selected. |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | Size token; affects trigger height (small=28px, medium=32px, large=40px) matching `Input`. |
| `disabled` | `boolean` | `false` | Disables the trigger and prevents opening; applies disabled tokens. |
| `readonly` | `boolean` | `false` | Marks the field read-only; the current selection is visible but the dropdown cannot open. |
| `required` | `boolean` | `false` | Marks the field as required; sets `aria-required` on the trigger. Visual indicator (asterisk) is owned by the wrapping form-field, not by this component. |
| `invalid` | `boolean` | `false` | Applies the invalid border + ring tokens and sets `aria-invalid` on the trigger. |
| `displayValue` | `(value: TValue[]) => string` | `undefined` | Custom formatter used by the trigger to render the selected labels; receives the current `modelValue` array. |
| `name` | `string` | `''` | Form field name. Set, the root renders one hidden input per selected value so a native `form` and `FormData` submit every selection under that name; `required` then adds a hidden required proxy that blocks an empty submit, and `disabled` leaves the values out. |
| `variant` | `'summary' \| 'chips'` | `'summary'` | How the trigger shows the selection: `summary` joins the labels (or `displayValue`), `chips` renders one removable chip per value. |
| `chipLimit` | `number` | `0` | With `variant="chips"`, the most chips shown on one line before a `+N more` chip; fewer show when the width does not fit them; `0` shows every chip and wraps. A ceiling with a width fit below it joins Ant Design's `maxTagCount` number and `'responsive'` modes (shadcn-style `maxCount`, MUI `limitTags`), so a dense row never wraps or clips. |
| `searchable` | `boolean` | `false` | Types in the trigger: the text filters the options, `Backspace` in an empty field removes the last value. |
| `filter` | `boolean` | `true` | With `searchable`, hides the options whose label does not contain the typed text. Turn off when the server filters on `search`. |
| `allowCustom` | `boolean` | `false` | With `searchable`, offers typed text that matches no option as an `Add "…"` row that emits `create`. |
| `options` | `MultiSelectOptionItem<TValue>[]` | `[]` | Options as data, rendered by `MultiSelect.Content` through `MultiSelect.Item` (and `MultiSelect.Group` for entries with a `group`) when it has no default slot; their labels name the selection before the list first opens. |

Two-way values (`v-model`, `v-model:open`) are in [v-model](../multi-select.md#v-model).

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `search` | `string` | The typed text, on each keystroke (`searchable`), and `''` when the panel closes and the text is cleared. Value event: no DOM event. |
| `create` | `(event: MouseEvent \| KeyboardEvent, value: string)` | The `Add "…"` row was activated (`allowCustom`), by click or by `Enter` in the field or on the row; `value` is the trimmed typed text. The typed text is cleared; the consumer adds the option and the value. |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | Composition slot; receives `<MultiSelectTrigger>` and `<MultiSelectContent>` (and the option tree inside it). |

| Prop | Type | Default | JSDoc |
| --- | --- | --- | --- |
| `loading` | `boolean` | `false` | The options are loading: a loading row stands in for them. |
| `error` | `string` | `''` | Message of a failed load; non-empty replaces the options with it and a Try again button. |
| `moreRows` | `boolean` | `false` | More options exist after the last one: a Load more button emits `load-more`. |
| `loadingMore` | `boolean` | `false` | The next options are loading: a loading row replaces the Load more button. |
| `moreCount` | `number` | `0` | Options the next load brings. Above zero Load more reads Load N more. |
| `emptyTitle` | `string` | `''` | Text shown when there are no options. Empty uses the locale catalog. |
| `emptyDescription` | `string` | `''` | Supporting line under the empty title. |
| `noMatch` | `string` | `''` | Text shown when typed text leaves no options. Empty uses the locale catalog. |
| `actionLabel` | `string` | `''` | Text of the footer action row, such as Create domain; non-empty renders the row, which emits `action`. |
| `actionIcon` | `string` | `'az az-circle-plus'` | Azion icon class drawn in the action row's leading column. |
| `actionDisabledReason` | `string` | `''` | Why the footer action is unavailable; non-empty disables the row and shows the reason as its title. |

Content events: `retry` `(event: MouseEvent)`: the Try again button of the failed state; `load-more` `(event: MouseEvent)`: the Load more button. `action` `(event: MouseEvent | KeyboardEvent)`: the footer action row (`actionLabel`), on click, `Enter` or `Space`; the panel closes and focus returns to the field before it fires, so a handler can open a drawer.

**Footer action.** One contract for both pickers (`Select.Content` and `MultiSelect.Content`): an Add or Create action is the `actionLabel` row and the `action` event, never a button or a sentinel option in `#footer`. The row has the option geometry: the same `h-8` row, `--spacing-xs` inset and `--spacing-xs` gap, its icon in a `size-4` box at the row's start edge with the label after it, as in a MultiSelect, where the box is the checkbox column (`size-[1.125rem]`) and so the label sits on the options' label edge. In a Select whose options have no glyph the options keep their label at the start edge and the row does not indent them. It is a `button` after the list, outside `role="listbox"` (an option may only live inside its listbox), kept out of the Tab order (`tabindex="-1"`) like the options; `ArrowDown` from the last option moves focus to it, `ArrowDown` from it wraps to the first option, `ArrowUp` returns to the last one, and `Enter` or `Space` activates it. A screen reader reads it as a button, apart from the options. It is not counted as an option by the list state, typeahead skips it, and opening with `ArrowUp` lands on the last option, not on it. With `actionDisabledReason` it carries `aria-disabled` and `data-disabled`, the reason in `title`, `cursor-not-allowed`, and arrow keys skip it. The `#footer` slot stays for other content and renders above the action row. An item a consumer places in `#footer` (`Select.Item`, `MultiSelect.Item`) renders as a `button` with the same geometry, never as `role="option"`, since an option may only live inside its listbox: it carries `data-listbox-action`, so the arrow keys reach it like the action row, `Enter` or `Space` picks its value, a `MultiSelect.Item` exposes its checked state with `aria-pressed`, and it is not counted as a row by the list state.

`loading`, `error` and `emptyTitle` are props of `MultiSelect.Content`, not of the root. `emptyTitle` is the no-data title; the text shown when no option matches is `noMatch`.

The compound `./multi-select` also exports `useMultiSelectContext` and the `MultiSelectContext` type, so an app can write its own context-aware part; the composable throws outside `<MultiSelect>`.

## MultiSelect.Trigger

Import: `import MultiSelectTrigger from '@aziontech/ui/multi-select-trigger'`

With the default `variant="summary"` and no `searchable`, a bordered trigger button; otherwise a bordered field (`min-h` of the size) whose start column holds the chips (`variant="chips"`: one removable `Chip` of size `small` per selected value). With `chipLimit` `0` the column wraps and is capped at three chip lines (`max-h-22`, its own `p-1` inset by `-m-1` so focus rings are not clipped); past that it scrolls inside the field (`overflow-y-auto`, `overscroll-contain`, thin scrollbar) and scrolls to its end when a value is added, so the control stays in view. With `chipLimit` > 0 the column carries `data-chip-limit`, stays on one line, and shows as many of the first `chipLimit` chips as fit beside the control's minimum width and a non-removable `+N more` chip that counts the rest; the fit is measured with a resize observer on the column, so a wider field shows more chips and a narrower one folds them into the count (at least one chip shows, truncating its label). Chips that do not fit stay mounted for measuring as `invisible absolute`, `inert` and `aria-hidden`, marked `data-overflow`. Each chip's content is the `#chip` slot (scope `{ value, label }`), typed with `defineSlots`, with the label as fallback, so an app can lead each chip with an `Avatar`, then the combobox control: an `input` when `searchable` (its placeholder is the selection summary when `variant="summary"`; it shrinks to `min-w-8` once the field holds a selection, so it shares the last chip line instead of wrapping), else a button: and the chevron sits in its own end column, outside the wrapping flow, in a box as tall as one chip line: centred on a one-line field, and on the first chip line once the field wraps (`group-data-[wrapped]:self-start`). When the chips wrap onto a second line the field carries `data-wrapped` and pads its block edges to `--spacing-2xs`, so no chip sits on the outline; a single-line field keeps the size's height. A click anywhere on the field but a chip's remove button opens the panel and focuses the control. The `id`, `aria-label`, `aria-labelledby` and `aria-describedby` passed to the trigger land on that control only; the field around it is a plain container that carries none of them. The default trigger: bordered trigger field with an optional `#leading` slot (typed with `defineSlots`), selected-value label (comma-joined option labels, or `displayValue`). Each option records its label text with the root when it mounts; on mount `MultiSelectContent` mounts only the selected options once inside a `hidden` container so their labels are known before the panel first opens, then drops it, and chevron-down. Mirrors `Input` size/state visuals.

## MultiSelect.Content

Import: `import MultiSelectContent from '@aziontech/ui/multi-select-content'`

Popover panel teleported to `body` and anchored with `useAnchoredPopover`; exposes `default` (the options), `#search` and `#footer` slots, typed with `defineSlots`, and scrolls its option list when content exceeds `max-h-[320px]`. With no `default` slot it renders the root's `options` as `MultiSelect.Item` rows, entries that share a `group` inside one `MultiSelect.Group` headed by that text, in the order each group first appears. With `allowCustom` and typed text that equals no option label, it appends an `Add "…"` option row after the options. It owns the list state contract, rendered by the shared `ListState` part (`size="small"`) placed in the panel after the list element, outside `role="listbox"`: `loading` (row text `Loading options`) and a non-empty `error` replace the options; no visible option rows show `emptyTitle` (and `emptyDescription`), or `noMatch` (default `No matches`) while typed text or the `#search` slot narrows the list; `moreRows` adds a Load more button that emits `load-more`, `loadingMore` its loading row; the failed state's Try again button emits `retry`. `ListState` announces each state and the result count after typing through the page's one announcer (`useAnnouncer`); the content writes no live region of its own. Content props (the list state contract lives on this part because the root is at its prop limit; the same props sit on `Select.Content`):

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `loading` | `boolean` | `false` | The options are loading: a loading row stands in for them. |
| `error` | `string` | `''` | Message of a failed load; non-empty replaces the options with it and a Try again button. |
| `moreRows` | `boolean` | `false` | More options exist after the last one: a Load more button emits load-more. |
| `loadingMore` | `boolean` | `false` | The next options are loading: a loading row replaces the Load more button. |
| `moreCount` | `number` | `0` | Options the next load brings. Above zero Load more reads Load N more. |
| `emptyTitle` | `string` | `''` | Text shown when there are no options. Empty uses the locale catalog. |
| `emptyDescription` | `string` | `''` | Supporting line under the empty title. |
| `noMatch` | `string` | `''` | Text shown when typed text leaves no options. Empty uses the locale catalog. |
| `actionLabel` | `string` | `''` | Text of the footer action row, such as Create domain; non-empty renders the row, which emits action. |
| `actionIcon` | `string` | `'az az-circle-plus'` | Azion icon class drawn in the action row's leading column. |
| `actionDisabledReason` | `string` | `''` | Why the footer action is unavailable; non-empty disables the row and shows the reason as its title. |

## MultiSelect.Group

Import: `import MultiSelectGroup from '@aziontech/ui/multi-select-group'`

Section wrapper for a labelled group of options; hidden while the typed filter hides every one of its options; renders a `text-label-sm` heading in `--text-muted` when `label` is set. Groups never sit flush: `--spacing-sm` above every group but the first, the same rhythm DropdownMenu puts around its group divider and Command puts between two bare groups. No hairline: unlike DropdownMenu, this panel separates groups by space alone.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `''` | Heading text rendered above the grouped options. |

## MultiSelect.Item

Import: `import MultiSelectItem from '@aziontech/ui/multi-select-item'`

Selectable option row; hidden (`v-show`) while `searchable` + `filter` and its label text does not contain the typed text (case and accent insensitive, in the active locale); with a checkbox indicator (the `Checkbox` Azion UI component), an optional `icon` (an Azion icon class), an optional leading `#leading` slot, the option label, and an optional trailing `#tag` slot. **One leading column for the whole list**: as soon as any option in the panel has an `icon` or a `#leading` slot, _every_ option reserves the leading box (a fixed `size-4`), so a list mixing iconed and icon-less options keeps a single label edge instead of a ragged one. A panel where no option has either reserves nothing and pays no indent. The reservation is pure CSS (the list carries `group/options`, each option with a glyph carries `data-leading`, and `group-has-[[data-leading]]/options` turns the column on for all of them) so no option registry is needed for the column. Each mounted option registers `{ value, label }` with the root through the shared item registry (`useItemRegistry`); the root counts the visible options from it. Labels of `options` entries are known from the data at once; a selected value with no known label is collected while the panel is closed by mounting only the selected options once in a `hidden` container (`<testId>__labels`): the shared `findSlotItems` helper picks the selected `MultiSelect.Item` children out of the slot, through fragments, `v-for`, `v-if` and `MultiSelect.Group`, and the content reads no vnode itself. A part the helper cannot resolve (a consumer component wrapping an option, a plain element) renders in the container as it is, so the options inside it mount and record their text too.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `unknown` |  | **Required.** Stable value that identifies this option in the selection. |
| `icon` | `string` | `''` | Azion icon class for the leading decorative icon. |
| `disabled` | `boolean` | `false` | Disables this single option; does not affect the parent multi-select. |
