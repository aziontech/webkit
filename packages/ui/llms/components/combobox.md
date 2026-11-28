# Combobox

> A text field with a list of suggestions under it: typing filters the options, picking one fills the field, and a value that is not in the list is accepted as typed. It holds one string value, after the design sample's `ComboboxInput` and the ARIA 1.2 combobox pattern. It differs from `Select`, whose value must be one of its options and whose trigger is a button, and from `Command`, which runs commands from a palette instead of filling a form field. Naming: this is the ARIA 1.2 combobox (an editable field with suggestions, free text by default). In shadcn, `Combobox` is a searchable select whose value must come from the list; get that here with `allow-custom="false"` (or `Select` with a search field). `allowCustom` and `filter` default to `true` and are recorded as exceptions to the default-false rule: inverting them would break every consumer. The list states follow the shared list state contract (`ListState`, `size="small"`): `loading`, `error`, `moreRows`, `loadingMore`, `emptyTitle`, `emptyDescription` and `noMatch`, with `retry` and `load-more`; `emptyTitle` is the no-data title and `noMatch` the text when the typed text matches nothing, the names every list uses.

- Import: `import Combobox from '@aziontech/ui/combobox'`
- Category: input · Surface: app · Structure: monolithic
- API as JSON: [combobox.json](combobox.json)

## When to use

- Use Combobox when the person may type a value that is not in the list and the list only suggests. When the value must come from the list use Select; for several values use MultiSelect.
- A form field whose usual values are known but a new one is valid: an environment variable name, a header, a path, a region tag, a branch.
- A long option list the user would rather type than scroll, with the list as a reminder.
- Options that come from the server as the user types (`search` event, `loading`, `filter: false`).
- Suggestions grouped by origin (Recent, Suggested, System) in one field.

## Do

- Put the Combobox in a `Field` so it gets a visible label; use `ariaLabel` only where no label can be shown.
- Keep `allowCustom` on only when a new value is genuinely valid; with it off, the field restores the last valid value when the typed text matches nothing.
- Give options a `description` for what tells them apart (a scope, a count), not a second copy of the label.
- For server data set `filter` to `false`, listen to `search` (debounce on your side), and drive `loading` from the request; on a failed request set `error` and repeat it on `retry`; for paged results set `moreRows` and append the next page on `load-more`.
- Validate the committed value (`update:modelValue`) in the form, not each keystroke; `search` is for suggestions only.
- Use `group` when options come from distinct sources; keep group titles one or two words.

## Don’t

- The value must be one of a short fixed list → use `select` (or `radio-group` for two to seven visible choices).
- Several values at once → use `multi-select`.
- Searching and running commands or jumping to a page → use `command`.
- Filtering a collection by properties → use `property-filter`.
- Key/value pairs or tags → use `attribute-editor` or `tag-editor` (their key cells may hold a Combobox).
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [select](select.md) — closed list, button trigger, no free entry.
- [input](input.md) — the field Combobox is built on; use it alone when there are no suggestions.
- [field](field.md) — label, description and error around the Combobox; it reads id, invalid, disabled and required from it.
- [command](command.md) — palette of actions, not a form value.
- [property-filter](property-filter.md) — token-based filtering with the same listbox look.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `options` | `ComboboxOption[]` | `[]` | false | Suggestions: `{ value, label?, description?, group?, disabled? }`. |
| `placeholder` | `string` | `''` | false | Placeholder of the field. |
| `icon` | `string` | `'az az-search'` | false | Leading icon of the field. Empty shows none (a time field passes `az az-clock`). |
| `ariaLabel` | `string` | `''` | false | Accessible name when no `Field` label names the field. |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | false | Size token, as `Input`: 28 / 32 / 40 px. |
| `allowCustom` | `boolean` | `true` | false | Accepts a typed value that matches no option, offered as `Use "…"`. |
| `filter` | `boolean` | `true` | false | Filters `options` by the typed text. Turn off when the server filters on `search`. |
| `clearable` | `boolean` | `false` | false | Shows a clear button while the field has a value. |
| `loading` | `boolean` | `false` | false | Shows a spinner in the field and the loading row of the list while options are fetched. |
| `error` | `string` | `''` | false | Message of a failed load. Non-empty shows it in the list with a Try again button that emits `retry`. |
| `moreRows` | `boolean` | `false` | false | More options exist after the last one: a Load more button under the list emits `load-more`. |
| `loadingMore` | `boolean` | `false` | false | The next options are loading: the Load more button shows its loading state. |
| `emptyTitle` | `string` | `''` | false | Title shown when there are no options and no typed text narrows them. Empty uses the locale catalog. Set it (or `emptyDescription`) to open the list on a field with no options. |
| `emptyDescription` | `string` | `''` | false | Supporting line under the empty title. |
| `noMatch` | `string` | `''` | false | Text shown when the typed text matches no option. Empty uses the locale catalog. |
| `disabled` | `boolean` | `false` | false | Disables the field. |
| `readonly` | `boolean` | `false` | false | Shows the value without the list or editing. |
| `required` | `boolean` | `false` | false | Marks the field required (`aria-required`). |
| `invalid` | `boolean` | `false` | false | Marks the field invalid (`aria-invalid`, danger border). |
| `defaultOpen` | `boolean` | `false` | false | Initial open state when uncontrolled (`v-model:open` unbound). |
| `modelValue` | `string` | `''` | false | Two-way value (`v-model`). |
| `open` | `boolean` | `undefined` | false | Two-way value (`v-model:open`). |

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `search` | `string` | The typed text, on each keystroke while the list is open (server filters). |
| `create` | `(event: MouseEvent \| KeyboardEvent \| FocusEvent, value: string)` | A value that matches no option was committed (`allowCustom`). |
| `retry` | `(event: MouseEvent)` | Try again was pressed in the failed state (`error`); repeat the request. |
| `load-more` | `(event: MouseEvent)` | Load more was pressed (`moreRows`); append the next page to `options`. |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `option` | { option: ComboboxOption, active: boolean, selected: boolean } | Replaces the content of one option row. |

## Assets

- Icons: every valid name is in [icons.md](../foundations/icons.md) (MCP `list_assets({ kind: "icons" })`). An unknown class renders nothing.

## Sub-components

_none_ — one public `.vue` file. The list is rendered by the component itself (teleported to `body`, positioned with `usePlacement`); options are data, rendered through the optional `option` slot. The option rows live in a private part (`parts/combobox-sections.vue`), and the list states are the shared `ListState` part, placed in the panel after the listbox.

## v-model

| Model          | Type      | Default     | Emits               | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| -------------- | --------- | ----------- | ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `v-model`      | `string`  | `''`        | `update:modelValue` | The committed value via `defineModel`. Changes on pick, Enter, Tab, blur and clear, not on each keystroke.                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `v-model:open` | `boolean` | `undefined` | `update:open`       | Whether the list is open, via `defineModel('open')`: focus, typing, ArrowDown / ArrowUp, Alt+ArrowDown / ArrowUp, Escape, pick and blur update it. The list shows while it is open and has rows, is loading, has an error or more rows, has a no-match row, or has an `emptyTitle` / `emptyDescription` to show. Unbound, the field keeps it itself and starts at `defaultOpen`; bound, the parent can open or close it, and every open and close the combobox makes emits `update:open`. Opening is refused while `disabled` or `readonly`. |

## States

- Visual states: `default`, `hover`, `focus-visible`, `open`, `disabled`, `readonly`, `invalid`, `loading`, failed, no data, no match, more rows, loading more
- List states (§ 3.7): rendered by `ListState` `size="small"` inside the panel, after the `role="listbox"` element and outside it, with `count` = the rows shown and `filtered` = typed text narrows them; it mounts while the list is open. `loadingLabel` defaults to `combobox.loading` and `noMatch` to `combobox.noMatch`. The listbox carries `aria-busy` while `loading` or `loadingMore`.
- `data-slot="combobox"` on the root; the panel carries `__panel`, the listbox keeps `__listbox`
- `data-state` on the root: `open` | `closed`
- `data-disabled`, `data-invalid` on the root mirror the resolved props (prop or `Field`)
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
- Contrast: option text and muted descriptions ≥4.5:1 on `--bg-surface-raised` in both themes; the active row is marked by its fill and `aria-activedescendant`, never colour alone for selection (a check icon marks the selected row).
- Touch targets: rows are 32 px tall, 44 px on `pointer: coarse`.
- WAI-ARIA patterns: `combobox`. Each is checked by its shared pattern check (`src/test/patterns`) from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Right-to-left

- Layout: logical utilities only (`ps-`/`pe-`, `text-start`, `ms-auto`); the list anchors at `side="bottom"` + `align="start"`, which lines it up with the field's right edge under `rtl`.
- Icons: the search glyph and the check mark are not mirrored.
- Keyboard: arrows are vertical, no change under rtl; `Home`/`End` keep their meaning.
- User data: option labels and the field value render with `dir="auto"` / `<bdi>`, so Latin identifiers inside rtl text keep their order.

## Internationalization

| Key                    | English source                                                                           | Override prop |
| ---------------------- | ---------------------------------------------------------------------------------------- | ------------- |
| `combobox.noMatch`     | `No matches`                                                                             | `noMatch`     |
| `combobox.loading`     | `Loading options`                                                                        | —             |
| `combobox.useValue`    | `Use "{value}"`                                                                          | —             |
| `combobox.clear`       | `Clear`                                                                                  | —             |
| `combobox.suggestions` | `Suggestions`                                                                            | —             |
| `listState.*`          | `No items`, `Try again`, `Load more`, `{count} results`… (shared catalog of `ListState`) | `emptyTitle`  |

- Formatting: plural rules through the locale catalog (`Intl.PluralRules`); matching is case- and accent-insensitive with `String.prototype.normalize('NFD')` and `toLocaleLowerCase(locale)`.

## Responsive

- Container queries: none; the field fills its container and the list is at least as wide as the field (`matchTriggerWidth` floor, may grow to the longest row within the viewport).
- Narrow (≤ 640 px): the list flips above the field when there is no room below, and rows truncate with an ellipsis.
- Touch: rows grow to 44 px on `pointer: coarse`; no hover-only affordance (the highlight follows the pointer and the keyboard).
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Examples

### Default

```vue
<script setup>
  import Combobox from '@aziontech/ui/combobox'
  import Field from '@aziontech/ui/field'
  import { ref } from 'vue'

  const name = ref('API_URL')

  const options = [
    { value: 'API_URL', description: 'Suggested' },
    { value: 'API_TOKEN', description: 'Suggested' },
    { value: 'NODE_ENV', description: 'System' },
    { value: 'LOG_LEVEL' },
    { value: 'CACHE_TTL' }
  ]
</script>

<template>
  <Field class="max-w-(--container-xs)">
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

### Groups

```vue
<script setup>
  import Combobox from '@aziontech/ui/combobox'
  import Field from '@aziontech/ui/field'
  import { ref } from 'vue'

  const header = ref('')

  const options = [
    { value: 'X-Request-Id', group: 'Recent' },
    { value: 'X-Tenant', group: 'Recent' },
    { value: 'Cache-Control', group: 'Standard' },
    { value: 'Content-Type', group: 'Standard' },
    { value: 'Authorization', group: 'Standard', disabled: true, description: 'Managed' }
  ]
</script>

<template>
  <Field class="max-w-(--container-xs)">
    <Field.Label>Request header</Field.Label>
    <Combobox
      v-model="header"
      :options="options"
      placeholder="Header name"
    />
  </Field>
</template>
```

### Server

```vue
<script setup>
  import Combobox from '@aziontech/ui/combobox'
  import Field from '@aziontech/ui/field'
  import { onBeforeUnmount, ref } from 'vue'

  const regions = [
    { value: 'sa-east', label: 'South America (São Paulo)' },
    { value: 'us-east', label: 'US East (Virginia)' },
    { value: 'us-west', label: 'US West (Oregon)' },
    { value: 'eu-west', label: 'Europe (Frankfurt)' },
    { value: 'ap-south', label: 'Asia Pacific (Singapore)' }
  ]

  const region = ref('')
  const options = ref(regions)
  const loading = ref(false)
  let timer

  const search = (text) => {
    clearTimeout(timer)
    loading.value = true
    timer = setTimeout(() => {
      const needle = text.trim().toLowerCase()
      options.value = regions.filter((item) => item.label.toLowerCase().includes(needle))
      loading.value = false
    }, 400)
  }

  onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <Field class="max-w-(--container-xs)">
    <Field.Label>Region</Field.Label>
    <Combobox
      v-model="region"
      :options="options"
      :filter="false"
      :allow-custom="false"
      :loading="loading"
      placeholder="Search regions"
      @search="search"
    />
    <Field.Description>Only listed regions are accepted.</Field.Description>
  </Field>
</template>
```
