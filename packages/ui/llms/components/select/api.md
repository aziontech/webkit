# Select API

> The sections of [Select](../select.md) this page holds in full: the API of each part.

| Prop | Type | Default | JSDoc |
| --- | --- | --- | --- |
| `loading` | `boolean` | `false` | The options are loading: a loading row stands in for them. |
| `error` | `string` | `''` | Message of a failed load; non-empty replaces the options with it and a Try again button. |
| `moreRows` | `boolean` | `false` | More options exist after the last one: a Load more button emits `load-more`. |
| `loadingMore` | `boolean` | `false` | The next options are loading: a loading row replaces the Load more button. |
| `moreCount` | `number` | `0` | Options the next load brings. Above zero Load more reads Load N more. |
| `emptyTitle` | `string` | `''` | Text shown when there are no options. Empty uses the locale catalog. |
| `emptyDescription` | `string` | `''` | Supporting line under the empty title. |
| `noMatch` | `string` | `''` | Text shown when a search leaves no options. Empty uses the locale catalog. |
| `actionLabel` | `string` | `''` | Text of the footer action row, such as Create domain; non-empty renders the row, which emits `action`. |
| `actionIcon` | `string` | `'az az-circle-plus'` | Azion icon class drawn in the action row's leading column. |
| `actionDisabledReason` | `string` | `''` | Why the footer action is unavailable; non-empty disables the row and shows the reason as its title. |

Content events: `retry` `(event: MouseEvent)`: the Try again button of the failed state; `load-more` `(event: MouseEvent)`: the Load more button. `action` `(event: MouseEvent | KeyboardEvent)`: the footer action row (`actionLabel`), on click, `Enter` or `Space`; the panel closes and focus returns to the field before it fires, so a handler can open a drawer.

**Footer action.** One contract for both pickers (`Select.Content` and `MultiSelect.Content`): an Add or Create action is the `actionLabel` row and the `action` event, never a button or a sentinel option in `#footer`. The row has the option geometry: the same `h-8` row, `--spacing-xs` inset and `--spacing-xs` gap, its icon in a `size-4` box at the row's start edge with the label after it, as in a MultiSelect, where the box is the checkbox column (`size-[1.125rem]`) and so the label sits on the options' label edge. In a Select whose options have no glyph the options keep their label at the start edge and the row does not indent them. It is a `button` after the list, outside `role="listbox"` (an option may only live inside its listbox), kept out of the Tab order (`tabindex="-1"`) like the options; `ArrowDown` from the last option moves focus to it, `ArrowDown` from it wraps to the first option, `ArrowUp` returns to the last one, and `Enter` or `Space` activates it. A screen reader reads it as a button, apart from the options. It is not counted as an option by the list state, typeahead skips it, and opening with `ArrowUp` lands on the last option, not on it. With `actionDisabledReason` it carries `aria-disabled` and `data-disabled`, the reason in `title`, `cursor-not-allowed`, and arrow keys skip it. The `#footer` slot stays for other content and renders above the action row. An item a consumer places in `#footer` (`Select.Item`, `MultiSelect.Item`) renders as a `button` with the same geometry, never as `role="option"`, since an option may only live inside its listbox: it carries `data-listbox-action`, so the arrow keys reach it like the action row, `Enter` or `Space` picks its value, a `MultiSelect.Item` exposes its checked state with `aria-pressed`, and it is not counted as a row by the list state.

The compound `./select` also exports `useSelectContext` and the `SelectContext` type, so an app can write its own context-aware part; the composable throws outside `<Select>`.

## Select.Trigger

Import: `import SelectTrigger from '@aziontech/ui/select-trigger'`

Bordered trigger field (its value text carries `data-slot="value"`, so a composing component can style it) with an optional `#leading` slot before the value and an optional `#trailing` slot after it (both typed with `defineSlots`; `#trailing` sits at the inline end, before the chevron, and never shrinks while the value truncates), selected-value label, and chevron-down. Mirrors `Input` size/state visuals. The selected value renders inside a `<bdi>`, so its own direction is isolated from the trigger's: an English value on a right-to-left page, or an Arabic value on a left-to-right one, keeps its character order and truncates at its own end while the label still aligns to the inline start. Prop `valueDir?: 'ltr' | 'rtl' | 'auto'` (default `undefined`, i.e. the `<bdi>` follows the value's first strong character) sets the `<bdi>`'s `dir`; pass `ltr` for values with no strong character whose order matters, such as a bare dial code (`+1` never reads `1+`).

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `valueDir` | `'ltr' \| 'rtl' \| 'auto'` | `undefined` | Base direction of the shown value, isolated from the trigger's own direction. Omitted, it follows the value's first strong character (`<bdi>`); pass `ltr` for values such as dial codes (`+1`) that have none. |

## Select.Content

Import: `import SelectContent from '@aziontech/ui/select-content'`

Popover panel teleported to `body` and anchored with `useAnchoredPopover`; exposes `default` (the options), `#search` and `#footer` slots, typed with `defineSlots`, and scrolls its option list when content exceeds `max-h-[320px]`. With no `default` slot it renders the root's `options` as `Select.Item` rows (the `label` as the row text, `icon` and `disabled` passed on), entries that share a `group` inside one `Select.Group` headed by that text, in the order each group first appears. It owns the list state contract, rendered by the shared `ListState` part (`size="small"`) placed in the panel after the list element, outside `role="listbox"`: `loading` and a non-empty `error` replace the options; no option rows show `emptyTitle` (and `emptyDescription`), or `noMatch` when the `#search` slot is used (the footer action row is not counted); `moreRows` adds a Load more button that emits `load-more`, `loadingMore` its loading row; the failed state's Try again button emits `retry`. The list carries `aria-busy="true"` while `loading` or `loadingMore`. `ListState` speaks each state through the page's one announcer (`useAnnouncer`); the panel writes no live region of its own. Content props (the list state contract lives on the part that renders the list, the same for `MultiSelect.Content`):

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `loading` | `boolean` | `false` | The options are loading: a loading row stands in for them. |
| `error` | `string` | `''` | Message of a failed load; non-empty replaces the options with it and a Try again button. |
| `moreRows` | `boolean` | `false` | More options exist after the last one: a Load more button emits load-more. |
| `loadingMore` | `boolean` | `false` | The next options are loading: a loading row replaces the Load more button. |
| `moreCount` | `number` | `0` | Options the next load brings. Above zero Load more reads Load N more. |
| `emptyTitle` | `string` | `''` | Text shown when there are no options. Empty uses the locale catalog. |
| `emptyDescription` | `string` | `''` | Supporting line under the empty title. |
| `noMatch` | `string` | `''` | Text shown when a search leaves no options. Empty uses the locale catalog. |
| `actionLabel` | `string` | `''` | Text of the footer action row, such as Create domain; non-empty renders the row, which emits action. |
| `actionIcon` | `string` | `'az az-circle-plus'` | Azion icon class drawn in the action row's leading column. |
| `actionDisabledReason` | `string` | `''` | Why the footer action is unavailable; non-empty disables the row and shows the reason as its title. |

## Select.Group

Import: `import SelectGroup from '@aziontech/ui/select-group'`

Section wrapper for a labelled group of options; renders a `text-label-sm` heading in `--text-muted` when `label` is set. Groups never sit flush: `--spacing-sm` above every group but the first, the same rhythm DropdownMenu puts around its group divider and Command puts between two bare groups. No hairline: unlike DropdownMenu, this panel separates groups by space alone.

`label` defaults to `''` (no heading, no `aria-label`).

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `''` | Heading text rendered above the grouped options. |

## Select.Item

Import: `import SelectItem from '@aziontech/ui/select-item'`

Selectable option row with a trailing check when selected, an optional `icon` (an Azion icon class, default `''`), an optional leading `#leading` slot, the option label, and an optional trailing `#tag` slot. **One leading column for the whole list**: as soon as any option in the panel has an `icon` or a `#leading` slot, _every_ option reserves the leading box (a fixed `size-4`), so a list mixing iconed and icon-less options keeps a single label edge instead of a ragged one. A panel where no option has either reserves nothing and pays no indent. The reservation is pure CSS: the list carries `group/options`, each option with a glyph carries `data-leading`, and `group-has-[[data-leading]]/options` turns the column on for all of them, so no option registry is needed for the column. Each option records its visible text with the root on mount and update, so the trigger names the selection by label; each mounted option also registers `{ value, label }` with the root through the shared item registry (`useItemRegistry`), which is how the content counts its rows. Labels of `options` entries are known from the data at once. While a selected value has no recorded label (an empty value `''` counts, for an Auto option) and the panel is closed, the content mounts only the selected options once in a `hidden` container (`<testId>__labels`), so they record their text and the container drops: the shared `findSlotItems` helper picks the selected `Select.Item` children out of the slot, through fragments, `v-for`, `v-if` and `Select.Group`, and the content reads no vnode itself. A part the helper cannot resolve (a consumer component wrapping an option, a plain element) renders in the container as it is, so the options inside it mount and record their text too. A 1,000-option list with a value mounts within the `select-1k` and `select-1k-preselected` budgets.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `unknown` |  | **Required.** Stable value that identifies this option in the selection. |
| `icon` | `string` | `''` | Azion icon class for the leading decorative icon. |
| `disabled` | `boolean` | `false` | Disables this single option; does not affect the parent select. |
