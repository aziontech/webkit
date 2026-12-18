# Select

> Select control for choosing exactly one option from a list; several values are `multi-select`. The trigger field mirrors `Input`'s visual API (size, hover/focus/filled/disabled/invalid/required states) so a Select sits next to a TextInput without visual drift. The dropdown panel is teleported to `body` and anchored to the trigger by the shared `useAnchoredPopover`: in a browser with the Popover API and CSS anchor positioning the panel is shown in the top layer (`popover="manual"`, so no `z-index` is needed) and placed by CSS (`position-anchor`, `position-area`, `position-try-fallbacks`), with the script placement of `usePlacement` as the fallback (no `@floating-ui` runtime). A selected option shows a trailing check (`az az-check`) (the shadcn pattern), optionally a leading slot/icon and a trailing tag. The trigger shows the selected option's label (each option records its text, as Radix `SelectValue` does), not its raw value. Search and "Create new" footer are exposed as slots on `<SelectContent>`. The options come either as `Select.Item` children or as an `options` data list the content renders through its own `Select.Item` and `Select.Group` parts; the content also owns the list states (loading, failed, no data, no match, load more) through the shared `ListState` part. Aligned with Figma frames `3714:10801` (trigger states) and `3899:29361` (options panel).

- Import: `import SelectRoot from '@aziontech/ui/select-root'`
- Compound import (dot notation, not tree-shakeable): `import Select from '@aziontech/ui/select'`
- Category: input · Surface: app · Structure: composition
- API as JSON: [select.json](select.json)

## When to use

- Use Select to pick exactly one value from a list of more than about seven options. For several values use MultiSelect; when the person may type a value that is not in the list use Combobox; for two to seven options shown at once use RadioGroup.
- One value from a list too long to show inline (regions, runtimes, plans).
- Options grouped under headings, with icons or trailing tags.
- A list that needs a search box or a "Create new" action inside the panel.

## Do

- Render `Select.Trigger` and `Select.Content` inside the root; the parts read the root's context and throw outside it.
- Give each `Select.Item` a stable `value`; pass `displayValue` to control how the trigger renders the selection.
- Pass a plain list as `:options` (typed `SelectOptionItem<string>[]`, with `group` for headed sections) and leave `Select.Content` empty, but keep both parts: `<Select :options>` (or `SelectRoot`) with no `Select.Trigger` and `Select.Content` renders no control at all; write `Select.Item` children by hand only when a row needs the `#leading` or `#tag` slot. Bind a typed model so `displayValue` and `update:modelValue` take that type with no cast.
- Drive `loading`, `error`, `moreRows` and `loadingMore` on `Select.Content` from the request that fetches the options, and fetch again on `retry` and `load-more`; the component fetches nothing.
- Use `readonly` to show a fixed selection and `disabled` when the field is unavailable; neither opens the panel.
- A switcher inside a line of text, such as the environment that ends a resource's breadcrumb (`Workloads › workload_01 › Production ⌄`), is `variant="ghost"` with `size="small"` and an `aria-label` on `Select.Trigger`: no border or fill until hover, sized to its value. Never restyle the trigger with `!` overrides.
- An outline Select in a toolbar or a header (inside a `header` element or `role="toolbar"`, beside outline `Button`s and `IconButton`s) draws the toolbar's border, `--border-default`, instead of the field outline `--border-input`, so the row keeps one border colour (styling "One outline per toolbar"); it needs no prop. Inside a form it keeps the field outline.
- Keep `variant="ghost"` out of forms: it draws no border, so it cannot show the `invalid` border; a form field is the default `outline` inside a `Field`.

## Don’t

- A select with a visible label and helper/error text in a form: put it inside a `field`; the trigger picks up the field's id, description and state.
- The field is always multi-pick: use `multi-select`.
- Two to seven options that fit on screen: use `radio-group` (`variant="card"` for cards).
- The list triggers actions or navigation instead of holding a value: use `dropdown-menu`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [field](field.md): label, this select, and description/error, with the wiring done.
- [multi-select](multi-select.md): multi-only variant with checkbox rows and an array model.
- [dropdown-menu](dropdown-menu.md): action menu that reports the chosen option as an event and holds no form value.
- [input-group](input-group.md): joins a select to an input, such as currency plus amount.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `defaultOpen` | `boolean` | `false` | false | Initial open state when uncontrolled. |
| `placeholder` | `string` | `''` | false | Trigger placeholder shown when no option is selected. |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | false | Size token; affects trigger height (small=28px, medium=32px, large=40px) matching `Input`. |
| `variant` | `'outline' \| 'ghost'` | `'outline'` | false | Trigger look: `outline` is the bordered field; `ghost` has no border or fill until hover, sized to its value, for a switcher inside a line of text such as the environment at the end of a breadcrumb. |
| `disabled` | `boolean` | `false` | false | Disables the trigger and prevents opening; applies disabled tokens. |
| `readonly` | `boolean` | `false` | false | Marks the field read-only; the current selection is visible but the dropdown cannot open. |
| `required` | `boolean` | `false` | false | Marks the field as required and sets `aria-required` on the trigger, matching `Input`; it draws no border of its own. The label's Required tag is owned by the wrapping form-field, not by this component. |
| `invalid` | `boolean` | `false` | false | Applies the invalid border + ring tokens and sets `aria-invalid` on the trigger. |
| `displayValue` | `(value: TValue) => string` | `undefined` | false | Custom formatter used by the trigger to render the selection; receives the current `modelValue`, typed as the bound model. Unset, the trigger shows the selected options' labels. |
| `options` | `SelectOptionItem<TValue>[]` | `[]` | false | Options as data, rendered by `Select.Content` through `Select.Item` (and `Select.Group` for entries with a `group`) when it has no default slot; their labels name the selection before the list first opens. |
| `name` | `string` | `''` | false | Form field name. Set, the root renders one hidden input per selected value (`String(value)`, objects as JSON) so a native `form` and `FormData` submit the selection; `required` then adds a hidden required proxy that blocks an empty submit, and `disabled` leaves the value out, as a native control does. |
| `modelValue` | `TValue` | `undefined` | false | Two-way value (`v-model`). |
| `open` | `boolean` | `undefined` | false | Two-way value (`v-model:open`). |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | Composition slot; receives `<SelectTrigger>` and `<SelectContent>` (and the option tree inside it). |

## Sub-component imports

- `@aziontech/ui/select-trigger`
- `@aziontech/ui/select-content`
- `@aziontech/ui/select-group`
- `@aziontech/ui/select-item`

## Sub-components

- `select-trigger/select-trigger.vue`: Bordered trigger field (its value text carries `data-slot="value"`, so a composing component can style it) with an optional `#leading` slot before the value and an optional `#trailing` slot after it (both typed with `defineSlots`; `#trailing` sits at the inline end, before the chevron, and never shrinks while the value truncates), selected-value label, and chevron-down. Mirrors `Input` size/state visuals. The selected value renders inside a `<bdi>`, so its own direction is isolated from the trigger's: an English value on a right-to-left page, or an Arabic value on a left-to-right one, keeps its character order and truncates at its own end while the label still aligns to the inline start. Prop `valueDir?: 'ltr' | 'rtl' | 'auto'` (default `undefined`, i.e. the `<bdi>` follows the value's first strong character) sets the `<bdi>`'s `dir`; pass `ltr` for values with no strong character whose order matters, such as a bare dial code (`+1` never reads `1+`).
- `select-content/select-content.vue`: Popover panel teleported to `body` and anchored with `useAnchoredPopover`; exposes `default` (the options), `#search` and `#footer` slots, typed with `defineSlots`, and scrolls its option list when content exceeds `max-h-[320px]`. With no `default` slot it renders the root's `options` as `Select.Item` rows (the `label` as the row text, `icon` and `disabled` passed on), entries that share a `group` inside one `Select.Group` headed by that text, in the order each group first appears. It owns the list state contract, rendered by the shared `ListState` part (`size="small"`) placed in the panel after the list element, outside `role="listbox"`: `loading` and a non-empty `error` replace the options; no option rows show `emptyTitle` (and `emptyDescription`), or `noMatch` when the `#search` slot is used (the footer action row is not counted); `moreRows` adds a Load more button that emits `load-more`, `loadingMore` its loading row; the failed state's Try again button emits `retry`. The list carries `aria-busy="true"` while `loading` or `loadingMore`. `ListState` speaks each state through the page's one announcer (`useAnnouncer`); the panel writes no live region of its own. Content props (the list state contract lives on the part that renders the list, the same for `MultiSelect.Content`):

  | Prop               | Type      | Default | JSDoc                                                                                    |
  | ------------------ | --------- | ------- | ---------------------------------------------------------------------------------------- |
  | `loading`          | `boolean` | `false` | The options are loading: a loading row stands in for them.                               |
  | `error`            | `string`  | `''`    | Message of a failed load; non-empty replaces the options with it and a Try again button. |
  | `moreRows`         | `boolean` | `false` | More options exist after the last one: a Load more button emits `load-more`.             |
  | `loadingMore`      | `boolean` | `false` | The next options are loading: a loading row replaces the Load more button.               |
  | `moreCount`        | `number`  | `0`     | Options the next load brings. Above zero Load more reads Load N more.                    |
  | `emptyTitle`       | `string`  | `''`    | Text shown when there are no options. Empty uses the locale catalog.                     |
  | `emptyDescription` | `string`  | `''`    | Supporting line under the empty title.                                                   |
  | `noMatch`          | `string`  | `''`    | Text shown when a search leaves no options. Empty uses the locale catalog.               |
  | `actionLabel`          | `string`  | `''`                  | Text of the footer action row, such as Create domain; non-empty renders the row, which emits `action`.                  |
  | `actionIcon`           | `string`  | `'az az-circle-plus'` | Azion icon class drawn in the action row's leading column.                                                               |
  | `actionDisabledReason` | `string`  | `''`                  | Why the footer action is unavailable; non-empty disables the row and shows the reason as its title.                      |

  Content events: `retry` `(event: MouseEvent)`: the Try again button of the failed state; `load-more` `(event: MouseEvent)`: the Load more button. `action` `(event: MouseEvent | KeyboardEvent)`: the footer action row (`actionLabel`), on click, `Enter` or `Space`; the panel closes and focus returns to the field before it fires, so a handler can open a drawer.

  **Footer action.** One contract for both pickers (`Select.Content` and `MultiSelect.Content`): an Add or Create action is the `actionLabel` row and the `action` event, never a button or a sentinel option in `#footer`. The row has the option geometry: the same `h-8` row, `--spacing-xs` inset and `--spacing-xs` gap, its icon in a `size-4` box at the row's start edge with the label after it, as in a MultiSelect, where the box is the checkbox column (`size-[1.125rem]`) and so the label sits on the options' label edge. In a Select whose options have no glyph the options keep their label at the start edge and the row does not indent them (owner 2026-12-16: the Create domain row of the drawer example). It is a `button` after the list, outside `role="listbox"` (an option may only live inside its listbox), kept out of the Tab order (`tabindex="-1"`) like the options; `ArrowDown` from the last option moves focus to it, `ArrowDown` from it wraps to the first option, `ArrowUp` returns to the last one, and `Enter` or `Space` activates it. A screen reader reads it as a button, apart from the options. It is not counted as an option by the list state, typeahead skips it, and opening with `ArrowUp` lands on the last option, not on it. With `actionDisabledReason` it carries `aria-disabled` and `data-disabled`, the reason in `title`, `cursor-not-allowed`, and arrow keys skip it. The `#footer` slot stays for other content and renders above the action row. An item a consumer places in `#footer` (`Select.Item`, `MultiSelect.Item`) renders as a `button` with the same geometry, never as `role="option"`, since an option may only live inside its listbox: it carries `data-listbox-action`, so the arrow keys reach it like the action row, `Enter` or `Space` picks its value, a `MultiSelect.Item` exposes its checked state with `aria-pressed`, and it is not counted as a row by the list state.

- `select-group/select-group.vue`: Section wrapper for a labelled group of options; renders a `text-label-sm` heading in `--text-muted` when `label` is set. Groups never sit flush: `--spacing-sm` above every group but the first, the same rhythm DropdownMenu puts around its group divider and Command puts between two bare groups. No hairline: unlike DropdownMenu, this panel separates groups by space alone.
- `select-item/select-item.vue`: Selectable option row with a trailing check when selected, an optional `icon` (an Azion icon class, default `''`), an optional leading `#leading` slot, the option label, and an optional trailing `#tag` slot. **One leading column for the whole list**: as soon as any option in the panel has an `icon` or a `#leading` slot, _every_ option reserves the leading box (a fixed `size-4`), so a list mixing iconed and icon-less options keeps a single label edge instead of a ragged one. A panel where no option has either reserves nothing and pays no indent. The reservation is pure CSS: the list carries `group/options`, each option with a glyph carries `data-leading`, and `group-has-[[data-leading]]/options` turns the column on for all of them, so no option registry is needed for the column. Each option records its visible text with the root on mount and update, so the trigger names the selection by label; each mounted option also registers `{ value, label }` with the root through the shared item registry (`useItemRegistry`), which is how the content counts its rows. Labels of `options` entries are known from the data at once. While a selected value has no recorded label (an empty value `''` counts, for an Auto option) and the panel is closed, the content mounts only the selected options once in a `hidden` container (`<testId>__labels`), so they record their text and the container drops: the shared `findSlotItems` helper (`src/utils/slot-items.ts`) picks the selected `Select.Item` children out of the slot, through fragments, `v-for`, `v-if` and `Select.Group`, and the content reads no vnode itself. A part the helper cannot resolve (a consumer component wrapping an option, a plain element) renders in the container as it is, so the options inside it mount and record their text too. A 1,000-option list with a value mounts within the `select-1k` and `select-1k-preselected` budgets.
- `select-group/select-group.vue` `label` defaults to `''` (no heading, no `aria-label`).

The compound `./select` also exports `useSelectContext` and the `SelectContext` type (`CODE_QUALITY.md` § 3.5), so an app can write its own context-aware part; the composable throws outside `<Select>`.

## v-model

| Model     | Type     | Default     | Emits               | Notes                                                                                                                                                                         |
| --------- | -------- | ----------- | ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `v-model` | `TValue` | `undefined` | `update:modelValue` | The selection via `defineModel`: the one picked value. Its type flows to `displayValue` and `update:modelValue`. Fires when an option is selected. Uncontrolled when unbound. |

**Empty value.** `undefined` and `null` mean no selection: the trigger shows the placeholder. `''` is a selection when an option has `value=""` (an `Auto` or `Any` choice): the trigger shows that option's label (or `displayValue('')`), `data-filled` is set and a named field submits `''`. With no such option, `''` means no selection, so a model seeded with `ref('')` still shows the placeholder.
| `v-model:open` | `boolean` | `undefined` | `update:open` | Open state of the dropdown via `defineModel`. Fires when the dropdown opens or closes. Unbound, the dropdown keeps its own state, seeded by `defaultOpen`. |

## States

- Visual states: `default`, `hover`, `focus-visible`, `filled`, `disabled`, `invalid`, `required`, `opened`
- `data-state` on the root and trigger: `open` | `closed`
- `data-size` on the trigger mirrors the `size` prop
- `data-variant` on the root, the trigger and the panel mirrors `variant` (`outline` | `ghost`)
- `variant="ghost"`: the trigger and root size to the value (`w-auto`, capped at the container), no border, no fill, `--spacing-xs` inline padding, `.text-label-md` like a breadcrumb crumb, `--bg-mask` on hover and while open; the panel stops matching the trigger's width and takes at least `--container-3xs`
- `data-disabled`, `data-invalid`, `data-required`, `data-readonly`, `data-filled` mirror the matching props (or the selection state for `data-filled`)
- `data-selected` on `<SelectItem>` when the option's value is part of the current selection
- `data-slot` on every part's root, named after its file: `select`, `select-trigger`, `select-content`, `select-group`, `select-item`, so an app can style a part from outside
- List states (on `Select.Content`, rendered by `ListState`, `data-slot="list-state"` and `data-type` = `loading` | `error` | `empty` | `no-match` | `load-more`): `loading` and `error` replace the options; zero option rows show the empty state, or the no-match state when the `#search` slot is used; `moreRows` / `loadingMore` add the load-more row after the options. `aria-busy` on the listbox while `loading` or `loadingMore`. While no option row shows, the listbox carries `data-empty` (its block padding drops to 0) and `ListState` carries `data-alone` (top padding `--spacing-2xs`), so the state row sits centred in the panel with no empty list band above it; while the load-more row follows the options, the listbox keeps its block padding and the load-more row drops its inline and bottom padding (`data-[type=load-more]:px-0 pb-0`), so its divider runs from one panel edge to the other and the full-width Load more button (`Load N more` with `moreCount`) sits `--spacing-2xs` below the divider and `--spacing-2xs` above the panel edge (or the footer)
- Search and footer seams: the `#search` region pads `--spacing-2xs` on its top and sides and the `#footer` region on its bottom and sides, so the list's `--spacing-xs` block padding is the only gap between them and the options (the same gap as between the panel border and the first option of a panel without search). The footer stretches its content to the full width; an action such as Add region is the `actionLabel` row, which emits `action` (see Footer action)
- Scroll: the panel follows the Popover's scroll rule through the same `onDismiss` path of `useAnchoredPopover` (and its `usePlacement` fallback): a scroll of the page or of an ancestor of the trigger (a Drawer body) that moves the trigger closes the panel, and focus returns to the field when it was inside the panel; a scroll inside the panel's own list, or of an unrelated scroller, keeps it open. Resize repositions it.
- Long lists: without a `#search` slot, a list of more than 16 options mounts the first 16 (about two screens of the list) when it opens and the rest in chunks of 16 as they scroll near view; with a `#search` slot (whose field points at options with `aria-activedescendant`) the chunking starts above 300 options, in chunks of 100. Unmounted chunks keep their height (32 px per option), and the list state below the options stays mounted, so its announcements never depend on what is mounted. Revealing a chunk mounts only that chunk; the options already shown are not rendered again. An arrow key that would wrap past the mounted options, any arrow key while a chunk that is not mounted sits between mounted ones, and `End` mount every option first, so keyboard navigation always reaches every option. Opening on a selected option that is not mounted yet mounts only the chunk of the first selected option and the chunks on either side of it, so a long list opened on its last option does not mount every option.
- `variant="outline"` inside a `header` or `role="toolbar"`: the trigger border is `--border-default` (the toolbar outline of the `Button`s and `IconButton`s beside it) instead of `--border-input`; `invalid` keeps `--danger-border` and hover `--border-strong`, as on any field
- `variant="outline"`: the panel takes the trigger's width and at least `--container-3xs`, so a select in a narrow cell (a table column type, a grid filter) still opens a list that reads; a panel wider than its trigger stays inside the viewport, lined up with the trigger's start edge when it fits
- `data-side` (`bottom` | `top`) and `data-align` (`start`) on the listbox panel mirror where it landed after flipping; `start` follows the text direction, so under `rtl` the panel lines up with the field's right edge

## Accessibility

- Visible focus: `focus-visible:ring-2 focus-visible:ring-(--ring-color) focus-visible:ring-offset-2 focus-visible:ring-offset-(--bg-canvas)` on trigger and on every option row.
- Keyboard map (trigger): `Tab` focuses; `Space`/`Enter`/`ArrowDown` opens the panel; `Escape` closes it.
- Keyboard map (closed trigger): `Enter`, `Space`, `ArrowDown` and `ArrowUp` open the list (focus lands as described below); `Home` opens it on the first enabled option and `End` on the last; typing a printable character opens it on the first enabled option whose label starts with that character (with a search field, focus goes to the search field instead). Clicking the trigger while the list is open closes it. `⌘ Enter` (`Ctrl Enter` off Apple) on the trigger never opens the list, with or without a page shortcut: the trigger prevents the press (so the button's own activation never fires) and dispatches a copy of it from the trigger's parent, which bubbles to the page, so a form dialog, drawer or create page that binds `meta+enter` (rule `azion-ui-keyboard`) submits from the trigger as it does from any other field. Tests: `select.test.ts` › Select keyboard and naming (APG select-only combobox).
- Keyboard map (open panel): opening focuses the search field when there is one, else the selected option, else the first enabled option; `ArrowDown`/`ArrowUp` move the active option and wrap; `Home`/`End` jump to first/last; `Enter`/`Space` select, close and return focus to the trigger; typing a printable character moves focus to the next enabled option whose label starts with the typed text (characters typed within 500 ms add up, and a repeated character cycles through the options that start with it; ignored while the search field has focus); `Escape` closes and returns focus to the trigger; `Tab` closes and moves focus to the control after the trigger; `Shift+Tab` closes and returns focus to the trigger. Tests: `select.test.ts` › keyboard map (spec).
- ARIA: trigger uses `role="combobox"` with `aria-haspopup="listbox"`, `aria-expanded` bound to open state, `aria-controls` pointing to the list. The teleported content is a plain panel holding the optional search field, the list and the optional footer; the list (not the panel) carries `role="listbox"`, so the search field sits outside it, and is named by the root's `aria-label`, else by the root's `aria-labelledby`, else by the enclosing `Field` label, else by the trigger (which always has an `id`). The list uses `role="listbox"` (single-select, no `aria-multiselectable`). Each option uses `role="option"` with `aria-selected` mirroring its selection. Decorative icons (`az az-chevron-down`, `az-heart`, etc.) are `aria-hidden="true"`.
- Nested overlays: the open list joins the shared overlay layer stack (`useOverlayLayer`), so inside a `Popover`, `Dialog` or `Drawer` an option click or `Escape` in the list closes only the list; the host overlay stays open.
- `aria-invalid` and `aria-required` on the trigger mirror the matching props; `readonly` sets `aria-readonly="true"` on the focusable combobox, so a screen reader says why it does not open.
- Contrast ≥4.5:1 (text) / ≥3:1 (icons + borders), including disabled state.
- `motion-reduce:transition-none motion-reduce:animate-none` on every transition/animation-bearing class.
- Touch target: the trigger is drawn 28 / 32 / 40 px tall by `size`; on a coarse pointer an invisible `aria-hidden` child (`data-slot="touch-target"`) shown only under `pointer-coarse:` extends its hit area to at least 44 px tall. Option rows are 32 px on a fine pointer and 44 px (`pointer-coarse:min-h-11`) on a coarse pointer, their fills still inset 1 px so two filled rows never touch.
- List states: the `ListState` part sits in the panel after the listbox, never inside it (its Try again and Load more buttons are not options). It announces loading, a failure, the empty and no-match states and the result count after a search changes it, through the page's one polite announcer (`useAnnouncer`); the panel has no `aria-live` node of its own. After Try again, focus moves to the state part so it is not lost.
- Teleported content: the teleported `role="listbox"` content binds `dir` and `lang` from the nearest `ConfigProvider` (`usePortalLocale`), so it keeps the provider's direction and language although it renders under `body`. With no provider nothing is set and the document's own `dir` and `lang` apply.
- WAI-ARIA patterns: `listbox`. Each is checked by its shared pattern check (`src/test/patterns`) from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Internationalization

- Select has no strings of its own: the list state texts (loading, failed, Try again, Load more, no data, no match, result count) come from the `listState` catalog through `ListState`; `emptyTitle` and `noMatch` override the no-data and no-match texts.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Variants

#### Default

Use to pick exactly one value from a list, such as a region: `variant="outline"` (the default) with four flat options, here at `size="large"`. Each option shows a check when selected, choosing one closes the panel, and `modelValue` is one value. To pick several values use MultiSelect.

File: `examples/select/default.vue`

#### Ghost

Use for a switcher inside a line of text, such as the environment that ends a resource's breadcrumb: `variant="ghost"` has no border or fill until hover, is sized to its value and set like a breadcrumb crumb. The panel keeps a readable minimum width instead of the trigger's.

File: `examples/select/ghost.vue`

### Sizes

#### Sizes

The whole scale side by side, sharing one bound value: `size` small (28px), medium (32px, the default) and large (40px), matching `Input`. Match it to the fields around it.

File: `examples/select/sizes.vue`

### States

#### Filled

Use when the form opens with a saved value: a pre-selected value shows the filled trigger treatment.

File: `examples/select/filled.vue`

#### Readonly

Use when the person may see the value but cannot change it: `readonly` shows the selection, sets `aria-readonly`, and the list cannot open. The description says why.

File: `examples/select/readonly.vue`

#### Disabled

Use when the choice is unavailable right now: the trigger is disabled and the list cannot open.

File: `examples/select/disabled.vue`

#### Invalid

Use when the value fails a check inside a `Field`: the danger border and a `Field.Error` saying what to choose; both clear once a region is selected.

File: `examples/select/invalid.vue`

#### Required

Use for a choice a form cannot submit without: inside a `Field`, the label carries the Required marker from the start and the border stays neutral. Press Submit with nothing selected: the field turns invalid with a `Field.Error`, which clears once a region is chosen.

File: `examples/select/required.vue`

#### Loading

Use while the options load: `loading` on `Select.Content` shows the loading state in place of the options.

File: `examples/select/loading.vue`

#### Error

Use when the options failed to load: `error` on `Select.Content` shows the message, and Try again emits `retry` so the app loads again.

File: `examples/select/error.vue`

#### Empty

Use when there is nothing to pick yet: `empty-title` and `empty-description` on `Select.Content` say what is missing and how to add it.

File: `examples/select/empty.vue`

#### Load more

Use when the options come in pages: `more-rows` on `Select.Content` adds Load more after the options, which emits `load-more`; `more-count` makes it read Load 3 more.

File: `examples/select/load-more.vue`

### Icons

#### With icon

Use when a glyph helps tell the options apart, such as origin types: the `icon` prop on `Select.Item` takes an Azion icon class. Every option of the list then shares one leading column.

File: `examples/select/with-icon.vue`

#### With leading

Use when an option needs a picture rather than a glyph, such as a person: the `#leading` slot on `Select.Item` holds an `Avatar` in the leading column.

File: `examples/select/with-leading.vue`

### Content

#### With tag

Use to flag a few options, such as a recommended or new region: the trailing `#tag` slot on `Select.Item` holds a `Tag` after the label.

File: `examples/select/with-tag.vue`

#### Groups

Use when the options fall into named sets: `<Select.Group label="…">` renders an uppercase heading above each set of options.

File: `examples/select/groups.vue`

#### With options

Use when the options come as data: pass them through `options`; entries that share a `group` render under one heading, and `Select.Content` needs no item children.

File: `examples/select/with-options.vue`

### Layout

#### Long list

Use for a long option list: the panel caps its height and scrolls internally.

File: `examples/select/long-list.vue`

### Compositions

#### With search and footer

Use when the person may need to find or add an option: the `#search` slot and the footer action of `Select.Content` host a filter input and an Add region row (`action-label`, `@action`, start aligned with the options) that adds the searched name and selects it, unavailable through `action-disabled-reason`, with its reason, while the search is empty; the option list scrolls between them.

File: `examples/select/with-search-and-footer.vue`
