# Multi Select

> Select control specialised for choosing many options from a list. The trigger field mirrors `Input`'s visual API (size, hover/focus/filled/disabled/invalid/required states) so a MultiSelect sits next to other form fields without visual drift. The dropdown panel is teleported to `body` and anchored to the trigger by the shared `useAnchoredPopover`: in a browser with the Popover API and CSS anchor positioning the panel is shown in the top layer (`popover="manual"`, so no `z-index` is needed) and placed by CSS (`position-anchor`, `position-area`, `position-try-fallbacks`), with the script placement of `usePlacement` as the fallback: no `@floating-ui` runtime. Every option row carries a checkbox indicator (the `Checkbox` Azion UI component), optionally a leading slot/icon and a trailing tag. Search and "Create new" footer are exposed as slots on `<MultiSelectContent>`. Since spec v4 the trigger can also show the selection as removable chips (`variant="chips"`, capped by `chipLimit` with a `+N more` chip), take typed text to filter the options in place (`searchable`), offer an `Add "…"` row for a typed value that matches no option (`allowCustom`, emits `create`), and render its own loading, error and empty list states (`loading`, `error`, `emptyTitle`): the same vocabulary as `combobox`. MultiSelect is the one multi-pick field (`Select` picks exactly one): `modelValue` is always an array and the indicator is always a checkbox. Aligned with Figma frame `3899:29362` (options panel). The trigger reuses the `Input`/`Select` trigger visuals.

- Import: `import MultiSelectRoot from '@aziontech/ui/multi-select-root'`
- Compound import (dot notation, not tree-shakeable): `import MultiSelect from '@aziontech/ui/multi-select'`
- Category: input · Surface: app · Structure: composition
- API as JSON: [multi-select.json](multi-select.json)

## When to use

- Use MultiSelect whenever the person picks several values from a list in a form field; the chosen ones show as a count or chips in the trigger. For two to five options that fit on screen use a Checkbox per option; to build a large subset with both sides visible use TransferList.
- Choosing several values from a long list (regions, tags, permissions) in a compact field.
- A filter whose selected values stay editable from the same dropdown.
- Grouped options with icons or trailing tags, optionally with search.
- Tagging a record with labels people pick or type (`variant="chips"` + `searchable` + `allowCustom`).
- Options fetched from a server as the person types (`searchable`, `:filter="false"`, `@search`, and `loading`, `error`, `moreRows` on `MultiSelect.Content`).

## Do

- `modelValue` is always an array; start it as `[]`, never `null`.
- Pass `displayValue` to summarise long selections (e.g. "3 regions") instead of a list that overflows the trigger.
- Keep each option's `value` stable and unique; selection is matched by value.
- Put a search input in the `search` slot and a create action in the `footer` slot of `MultiSelect.Content`, or set `searchable` (and `allowCustom`) to type in the trigger itself; do not combine the two.
- With `variant="chips"`, set `chipLimit` when the field sits in a dense row; leave it `0` in a form so every chip wraps and stays removable.
- `create` only reports the typed value: add the new option to your list and its value to the model in the handler.
- For a server-side search, set `:filter="false"`, fetch on `search`, and drive `loading`, `error`, `moreRows` and `loadingMore` on `MultiSelect.Content` from the request; fetch again on `retry` and `load-more`.
- Pass a plain list as `:options` (with `group` for headed sections) and leave `MultiSelect.Content` empty; write `MultiSelect.Item` children by hand only when a row needs the `#leading` or `#tag` slot.

## Don’t

- Only one value may be chosen: use `select`.
- A labelled form field with helper/error text: put it inside a `field`.
- A handful of options that fit on screen: use a horizontal `field` with a `checkbox` for each.
- The user builds a subset and needs the chosen and remaining items side by side: use `transfer-list`.
- Free-form tags with no list of options to pick from: use `tag-editor`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [select](select.md): single-choice counterpart.
- [field](field.md): wraps this control with its label, description and error; it hands the trigger its id and state.
- [transfer-list](transfer-list.md): dual-list transfer for building larger subsets.
- [checkbox](checkbox.md): the indicator every option row renders.
- [combobox](combobox.md): single-value field with typed text; `searchable`, `allowCustom` and `filter` share its meaning, and its list states follow the same contract.
- [list-state](list-state.md): the shared part that renders the panel's loading, failed, no-data, no-match and load-more states.
- [chip](chip.md): each selected value in `variant="chips"`.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `defaultOpen` | `boolean` | `false` | false | Initial open state when uncontrolled. |
| `placeholder` | `string` | `''` | false | Trigger placeholder shown when no option is selected. |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | false | Size token; affects trigger height (small=28px, medium=32px, large=40px) matching `Input`. |
| `disabled` | `boolean` | `false` | false | Disables the trigger and prevents opening; applies disabled tokens. |
| `readonly` | `boolean` | `false` | false | Marks the field read-only; the current selection is visible but the dropdown cannot open. |
| `required` | `boolean` | `false` | false | Marks the field as required; sets `aria-required` on the trigger. Visual indicator (asterisk) is owned by the wrapping form-field, not by this component. |
| `invalid` | `boolean` | `false` | false | Applies the invalid border + ring tokens and sets `aria-invalid` on the trigger. |
| `displayValue` | `(value: TValue[]) => string` | `undefined` | false | Custom formatter used by the trigger to render the selected labels; receives the current `modelValue` array. |
| `name` | `string` | `''` | false | Form field name. Set, the root renders one hidden input per selected value so a native `form` and `FormData` submit every selection under that name; `required` then adds a hidden required proxy that blocks an empty submit, and `disabled` leaves the values out. |
| `variant` | `'summary' \| 'chips'` | `'summary'` | false | How the trigger shows the selection: `summary` joins the labels (or `displayValue`), `chips` renders one removable chip per value. |
| `chipLimit` | `number` | `0` | false | With `variant="chips"`, the most chips shown before a `+N more` chip; `0` shows every chip and wraps. |
| `searchable` | `boolean` | `false` | false | Types in the trigger: the text filters the options, `Backspace` in an empty field removes the last value. |
| `filter` | `boolean` | `true` | false | With `searchable`, hides the options whose label does not contain the typed text. Turn off when the server filters on `search`. |
| `allowCustom` | `boolean` | `false` | false | With `searchable`, offers typed text that matches no option as an `Add "…"` row that emits `create`. |
| `options` | `MultiSelectOptionItem<TValue>[]` | `[]` | false | Options as data, rendered by `MultiSelect.Content` through `MultiSelect.Item` (and `MultiSelect.Group` for entries with a `group`) when it has no default slot; their labels name the selection before the list first opens. |
| `modelValue` | `TValue[]` | `() => []` | false | Two-way value (`v-model`). |
| `open` | `boolean` | `undefined` | false | Two-way value (`v-model:open`). |

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `search` | `string` | The typed text, on each keystroke (`searchable`), and `''` when the panel closes and the text is cleared. Value event: no DOM event. |
| `create` | `(event: MouseEvent \| KeyboardEvent, value: string)` | The `Add "…"` row was activated (`allowCustom`), by click or by `Enter` in the field or on the row; `value` is the trimmed typed text. The typed text is cleared; the consumer adds the option and the value. |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | Composition slot; receives `<MultiSelectTrigger>` and `<MultiSelectContent>` (and the option tree inside it). |

## Sub-component imports

- `@aziontech/ui/multi-select-trigger`
- `@aziontech/ui/multi-select-content`
- `@aziontech/ui/multi-select-group`
- `@aziontech/ui/multi-select-item`

## Sub-components

- `multi-select-trigger/multi-select-trigger.vue`: With the default `variant="summary"` and no `searchable`, a bordered trigger button; otherwise a bordered field (`min-h` of the size) whose start column wraps and holds the chips (`variant="chips"`: one removable `Chip` of size `small` per selected value, the first `chipLimit` of them followed by a non-removable `+N more` chip when `chipLimit` > 0), then the combobox control: an `input` when `searchable` (its placeholder is the selection summary when `variant="summary"`; it shrinks to `min-w-8` once the field holds a selection, so it shares the last chip line instead of wrapping), else a button, and the chevron sits in its own end column, outside the wrapping flow, centred on the field. When the chips wrap onto a second line the field carries `data-wrapped` and pads its block edges to `--spacing-2xs`, so no chip sits on the outline; a single-line field keeps the size's height. A click anywhere on the field but a chip's remove button opens the panel and focuses the control. The `id`, `aria-label`, `aria-labelledby` and `aria-describedby` passed to the trigger land on that control only; the field around it is a plain container that carries none of them. The default trigger: bordered trigger field with an optional `#leading` slot (typed with `defineSlots`), selected-value label (comma-joined option labels, or `displayValue`). Each option records its label text with the root when it mounts; on mount `MultiSelectContent` mounts only the selected options once inside a `hidden` container so their labels are known before the panel first opens, then drops it, and chevron-down. Mirrors `Input` size/state visuals.
- `multi-select-content/multi-select-content.vue`: Popover panel teleported to `body` and anchored with `useAnchoredPopover`; exposes `default` (the options), `#search` and `#footer` slots, typed with `defineSlots`, and scrolls its option list when content exceeds `max-h-[320px]`. With no `default` slot it renders the root's `options` as `MultiSelect.Item` rows, entries that share a `group` inside one `MultiSelect.Group` headed by that text, in the order each group first appears. With `allowCustom` and typed text that equals no option label, it appends an `Add "…"` option row after the options. It owns the list state contract, rendered by the shared `ListState` part (`size="small"`) placed in the panel after the list element, outside `role="listbox"`: `loading` (row text `Loading options`) and a non-empty `error` replace the options; no visible option rows show `emptyTitle` (and `emptyDescription`), or `noMatch` (default `No matches`) while typed text or the `#search` slot narrows the list; `moreRows` adds a Load more button that emits `load-more`, `loadingMore` its loading row; the failed state's Try again button emits `retry`. `ListState` announces each state and the result count after typing through the page's one announcer (`useAnnouncer`); the content writes no live region of its own. Content props (the list state contract lives on this part because the root is at its prop limit; the same props sit on `Select.Content`):

  | Prop               | Type      | Default | JSDoc                                                                                    |
  | ------------------ | --------- | ------- | ---------------------------------------------------------------------------------------- |
  | `loading`          | `boolean` | `false` | The options are loading: a loading row stands in for them.                               |
  | `error`            | `string`  | `''`    | Message of a failed load; non-empty replaces the options with it and a Try again button. |
  | `moreRows`         | `boolean` | `false` | More options exist after the last one: a Load more button emits `load-more`.             |
  | `loadingMore`      | `boolean` | `false` | The next options are loading: a loading row replaces the Load more button.               |
  | `emptyTitle`       | `string`  | `''`    | Text shown when there are no options. Empty uses the locale catalog.                     |
  | `emptyDescription` | `string`  | `''`    | Supporting line under the empty title.                                                   |
  | `noMatch`          | `string`  | `''`    | Text shown when typed text leaves no options. Empty uses the locale catalog.             |

  Content events: `retry` `(event: MouseEvent)`, the Try again button of the failed state; `load-more` `(event: MouseEvent)`: the Load more button.

  **Migration (spec 17).** `loading`, `error` and `emptyTitle` moved from the root to `MultiSelect.Content`, and `emptyTitle` changed meaning: it was the text shown when no option matched; that text is now `noMatch`, and `emptyTitle` is the no-data title.

- `multi-select-group/multi-select-group.vue`: Section wrapper for a labelled group of options; hidden while the typed filter hides every one of its options; renders a `text-label-sm` heading in `--text-muted` when `label` is set. Groups never sit flush: `--spacing-sm` above every group but the first, the same rhythm DropdownMenu puts around its group divider and Command puts between two bare groups. No hairline: unlike DropdownMenu, this panel separates groups by space alone.
- `multi-select-item/multi-select-item.vue`: Selectable option row; hidden (`v-show`) while `searchable` + `filter` and its label text does not contain the typed text (case and accent insensitive, in the active locale); with a checkbox indicator (the `Checkbox` Azion UI component), an optional `icon` (an Azion icon class), an optional leading `#leading` slot, the option label, and an optional trailing `#tag` slot. **One leading column for the whole list**: as soon as any option in the panel has an `icon` or a `#leading` slot, _every_ option reserves the leading box (a fixed `size-4`), so a list mixing iconed and icon-less options keeps a single label edge instead of a ragged one. A panel where no option has either reserves nothing and pays no indent. The reservation is pure CSS (the list carries `group/options`, each option with a glyph carries `data-leading`, and `group-has-[[data-leading]]/options` turns the column on for all of them) so no option registry is needed for the column. Each mounted option registers `{ value, label }` with the root through the shared item registry (`useItemRegistry`); the root counts the visible options from it. Labels of `options` entries are known from the data at once; a selected value with no known label is collected while the panel is closed by mounting only the selected options once in a `hidden` container (`<testId>__labels`): the shared `findSlotItems` helper (`src/utils/slot-items.ts`) picks the selected `MultiSelect.Item` children out of the slot, through fragments, `v-for`, `v-if` and `MultiSelect.Group`, and the content reads no vnode itself. A part the helper cannot resolve (a consumer component wrapping an option, a plain element) renders in the container as it is, so the options inside it mount and record their text too.

The compound `./multi-select` also exports `useMultiSelectContext` and the `MultiSelectContext` type (`CODE_QUALITY.md` § 3.5), so an app can write its own context-aware part; the composable throws outside `<MultiSelect>`.

## v-model

| Model          | Type       | Default     | Emits               | Notes                                                                                                                                                                                                   |
| -------------- | ---------- | ----------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `v-model`      | `TValue[]` | `[]`        | `update:modelValue` | The selection via `defineModel`. Always an array; each item is the `value` of a selected `<MultiSelectItem>`. Fires when an option is toggled with the next selection array. Uncontrolled when unbound. |
| `v-model:open` | `boolean`  | `undefined` | `update:open`       | Open state of the dropdown via `defineModel`. Fires when the dropdown opens or closes. Unbound, the dropdown keeps its own state, seeded by `defaultOpen`.                                              |

## States

- Visual states: `default`, `hover`, `focus-visible`, `filled`, `disabled`, `invalid`, `opened`
- `data-state` on the root and trigger: `open` | `closed`
- `data-size` on the trigger mirrors the `size` prop
- `data-disabled`, `data-invalid`, `data-required`, `data-readonly`, `data-filled` mirror the matching props (or the selection state for `data-filled`)
- `data-selected` on `<MultiSelectItem>` when the option's value is part of the current selection
- `data-variant` on the root and trigger mirrors `variant`; `data-searchable` on the trigger mirrors `searchable`
- `data-wrapped` on the field trigger marks chips that wrap onto more than one line (measured with a resize observer); it pads the block edges to `--spacing-2xs`
- List states (on `MultiSelect.Content`, rendered by `ListState`, `data-slot="list-state"` and `data-type` = `loading` | `error` | `empty` | `no-match` | `load-more`): `loading` and `error` replace the options; zero visible rows show the empty state, or the no-match state while typed text or the `#search` slot narrows the list; `moreRows` / `loadingMore` add the load-more row. `aria-busy` on the listbox while `loading` or `loadingMore`
- `data-slot` on every part's root, named after its file: `multi-select`, `multi-select-trigger`, `multi-select-content`, `multi-select-group`, `multi-select-item`
- `data-variant="create"` on the `Add "…"` row
- Typed filter: while the typed text is not empty, every chunk is mounted so the filter sees every option.
- Long lists: without a `#search` slot, a list of more than 16 options mounts the first 16 (about two screens of the list) when it opens and the rest in chunks of 16 as they scroll near view; with a `#search` slot (whose field points at options with `aria-activedescendant`) the chunking starts above 300 options, in chunks of 100. Unmounted chunks keep their height (32 px per option), and the list state below the options stays mounted, so its announcements never depend on what is mounted. Revealing a chunk mounts only that chunk; the options already shown are not rendered again. An arrow key that would wrap past the mounted options, any arrow key while a chunk that is not mounted sits between mounted ones, and `End` mount every option first, so keyboard navigation always reaches every option. Opening on a selected option that is not mounted yet mounts only the chunk of the first selected option and the chunks on either side of it, so a long list opened on its last option does not mount every option.
- `data-side` (`bottom` | `top`) and `data-align` (`start`) on the listbox panel mirror where it landed after flipping; `start` follows the text direction, so under `rtl` the panel lines up with the field's right edge

## Accessibility

- Visible focus: `focus-visible:ring-2 focus-visible:ring-(--ring-color) focus-visible:ring-offset-2 focus-visible:ring-offset-(--bg-canvas)` on trigger and on every option row.
- Keyboard map (trigger): `Tab` focuses; `Space`/`Enter`/`ArrowDown` opens the panel; `Escape` closes it.
- Keyboard map (closed trigger): `Enter`, `Space`, `ArrowDown` and `ArrowUp` open the list (focus lands as described below); `Home` opens it on the first enabled option and `End` on the last; typing a printable character opens it on the first enabled option whose label starts with that character (with a search field, focus goes to the search field instead). Clicking the trigger while the list is open closes it. `⌘ Enter` (`Ctrl Enter` off Apple) on the trigger never opens the list, with or without a page shortcut: the trigger prevents the press (so the button's own activation never fires) and dispatches a copy of it from the trigger's parent, which bubbles to the page, so a form that binds `meta+enter` (rule `azion-ui-keyboard`) submits from the trigger as it does from any other field (F12-PV-2, shared with Select through `useListboxTrigger`). Tests: `multi-select.test.ts` › Select keyboard and naming (APG select-only combobox); `multi-select.test.ts` › passes Ctrl Enter and passes Meta Enter on the closed trigger to the page (F12-AR-2).
- Keyboard map (`searchable` field): typing filters and opens the panel; `ArrowDown` opens and focuses the first visible option, `ArrowUp` the last; `Enter` activates the `Add "…"` row when it is offered, else opens the panel; `Backspace` in an empty field removes the last selected value; `Escape` closes the panel, then clears the text; `Tab` closes and moves on. From the list, `Escape`, `Tab` and `Shift+Tab` return focus to the field instead of a trigger button.
- Chips: each chip's remove button is in the tab order and named `Remove <label>` (from `Chip`); removing one never opens the panel. The `+N more` chip is plain text.
- Keyboard map (open panel): opening focuses the search field when there is one, else the first selected option, else the first enabled option; `ArrowDown`/`ArrowUp` move between enabled options and wrap; `Home`/`End` jump to first/last enabled; `Enter`/`Space` toggles the focused option and keeps the panel open; typing a printable character moves focus to the next enabled option whose label starts with the typed text (characters typed within 500 ms add up, and a repeated character cycles through the options that start with it; ignored while the search field has focus); `Escape` closes and returns focus to the trigger; `Tab` closes and moves focus to the control after the trigger; `Shift+Tab` closes and returns focus to the trigger. Tests: `multi-select.test.ts` › keyboard map (spec).
- ARIA: trigger uses `role="combobox"` with `aria-haspopup="listbox"`, `aria-expanded` bound to open state, `aria-controls` pointing to the list. The teleported content is a plain panel holding the optional search field, the list and the optional footer; the list (not the panel) carries `role="listbox"`, so the search field sits outside it, and is named by the root's `aria-label`, else by the root's `aria-labelledby`, else by the enclosing `Field` label, else by the trigger (which always has an `id`). The list uses `role="listbox"` with `aria-multiselectable="true"`. Each option uses `role="option"` with `aria-selected` mirroring its selection. Decorative icons (`az az-chevron-down`, `az-heart`, etc.) are `aria-hidden="true"`. The checkbox indicator is decorative for screen readers (the `role="option"` + `aria-selected` carries the semantic); the inner `Checkbox` sits in an `inert`, `aria-hidden="true"` wrapper, so the option has no focusable descendant.
- Nested overlays: the open list joins the shared overlay layer stack (`useOverlayLayer`), so inside a `Popover`, `Dialog` or `Drawer` an option click or `Escape` in the list closes only the list; the host overlay stays open.
- `aria-invalid` and `aria-required` on the trigger mirror the matching props; `readonly` sets `aria-readonly="true"` on the focusable combobox, so a screen reader says why it does not open.
- With `variant="chips"` or `searchable`, the `combobox` role, `id`, name and `aria-*` move from the field to its control (the `input` gets `aria-autocomplete="list"`); the field itself is a plain container.
- List states: the `ListState` part sits in the panel after the listbox, never inside it (its Try again and Load more buttons are not options). It announces `Loading options`, the error message, the empty or no-match text, and the result count after typing, through the page's one polite announcer (`useAnnouncer`); the content has no `aria-live` node of its own.
- Contrast ≥4.5:1 (text) / ≥3:1 (icons + borders), including disabled state.
- `motion-reduce:transition-none motion-reduce:animate-none` on every transition/animation-bearing class.
- Touch target: the trigger is drawn 28 / 32 / 40 px tall by `size`; on a coarse pointer an invisible `aria-hidden` child (`data-slot="touch-target"`) shown only under `pointer-coarse:` extends its hit area to at least 44 px tall. Option rows are 32 px on a fine pointer and 44 px on a coarse pointer, fills inset 1 px.
- Teleported content: the teleported `role="listbox"` content binds `dir` and `lang` from the nearest `ConfigProvider` (`usePortalLocale`), so it keeps the provider's direction and language although it renders under `body`. With no provider nothing is set and the document's own `dir` and `lang` apply.
- WAI-ARIA patterns: `listbox`. Each is checked by its shared pattern check (`src/test/patterns`) from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Right-to-left

- Layout: logical utilities only (`ps-`/`pe-`, `ms-auto`, `text-start`); chips flow from the start edge and wrap.
- Icons: the chevron is not mirrored.
- Keyboard: `ArrowDown`/`ArrowUp` are not direction-dependent; `Backspace` removes the last value in reading order.
- User data: chip labels and typed text use `dir="auto"` through `Chip` and the input (the search input sets `dir="auto"` only once it holds text, so an empty field keeps the page direction and its placeholder sits at the inline start); the summary value renders in a `<bdi>` that truncates on its own direction, so an English list on a right-to-left page keeps its first values and cuts at its end.
- Teleported content: see Accessibility: the panel binds `dir` and `lang` from the nearest `ConfigProvider`.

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

## Responsive

- The trigger fills its container; with `variant="chips"` and `chipLimit` `0` the chips wrap onto several lines and the field grows (`min-h` of the size, never a fixed height).
- Touch: chip remove buttons follow `Chip`'s target; options are 32 px rows, 44 px on a coarse pointer; the trigger's hit area is 44 px tall on a coarse pointer.
- Reflow: no horizontal scroll at 320 px and 200 % zoom; a long chip label truncates inside the chip.
- Touch: on coarse pointers (`pointer-coarse:`) the search field's text steps up to 16 px (`text-body-md`), so iOS Safari does not zoom the page when the searchable trigger takes focus.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Variants

#### Default

Use it when people pick several values from a short, flat list, such as the regions of a deployment. The default `summary` trigger joins the picked labels; here one option is pre-selected through `v-model`.

File: `examples/multi-select/default.vue`

#### Chips

Use `variant="chips"` when people need to see and remove each picked value from the trigger. Each value shows as a removable chip, and `chip-limit` caps them with a `+N more` chip.

File: `examples/multi-select/chips.vue`

### Sizes

#### Sizes

Match the height of the fields around it: the three trigger sizes, `small` (28px), `medium` (32px, the default) and `large` (40px), stacked, matching `Input`.

File: `examples/multi-select/sizes.vue`

### States

#### Filled

Use it for a form that edits a saved selection. A pre-populated `v-model` array shows the filled trigger label and the checked indicators of the picked rows.

File: `examples/multi-select/filled.vue`

#### Invalid

Use it inside a `Field` when the form needs at least one value. It shows the danger border and a `Field.Error`, which clear once a region is picked.

File: `examples/multi-select/invalid.vue`

#### Disabled

Use `disabled` when the selection cannot change right now. The trigger is disabled and the list cannot open.

File: `examples/multi-select/disabled.vue`

#### Loading

Use `loading` on `MultiSelect.Content` while the options load. The loading row replaces the options.

File: `examples/multi-select/loading.vue`

#### Error

Use `error` on `MultiSelect.Content` when the options fail to load. The message replaces the options, and Try again emits `retry`; this example then shows the loading row.

File: `examples/multi-select/error.vue`

#### Empty

Use `empty-title` and `empty-description` on `MultiSelect.Content` to say what to do when there is nothing to pick yet.

File: `examples/multi-select/empty.vue`

#### Load more

Use `more-rows` on `MultiSelect.Content` when the list loads page by page. Load more emits `load-more`, and the example appends the next domains.

File: `examples/multi-select/load-more.vue`

### Icons

#### With icon

Use `icon` on `MultiSelect.Item` when a leading icon helps people tell the options apart, such as alert channels.

File: `examples/multi-select/with-icon.vue`

#### With leading

Use the `leading` slot of `MultiSelect.Item` when the mark before the label is not an icon, such as the avatar of each reviewer.

File: `examples/multi-select/with-leading.vue`

### Content

#### With tag

Use the `tag` slot of `MultiSelect.Item` for a short trailing note on some options, such as a recommended or new region.

File: `examples/multi-select/with-tag.vue`

#### Groups

Use `MultiSelect.Group` when the options fall into labelled sections, such as regions by continent.

File: `examples/multi-select/groups.vue`

#### With options

Use `options` when the list comes as data. Entries that share a `group` render under one heading, an entry can be `disabled`, and `MultiSelect.Content` needs no item children.

File: `examples/multi-select/with-options.vue`

### Behavior

#### Searchable

Use `searchable` for a list of labels people type rather than scroll. Typing in the trigger filters the options, Backspace removes the last chip, and `allow-custom` offers an Add row that emits `create`.

File: `examples/multi-select/searchable.vue`

#### Long list

Use it as is for a long option list: the panel scrolls internally once it exceeds its max height.

File: `examples/multi-select/long-list.vue`

### Compositions

#### With search and footer

Use the `search` and `footer` slots on `MultiSelect.Content` for a filterable list with an action below it. The footer button appends the typed text as a new option and picks it.

File: `examples/multi-select/with-search-and-footer.vue`
