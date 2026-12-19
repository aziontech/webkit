---
title: "Transfer List"
description: "Dual-list transfer control: a labelled **source** listbox and a labelled **target** listbox with a control column to move items between them."
import: "@aziontech/ui/transfer-list"
structure: composition
stability: ga
url: https://design.azion.run/components/transfer-list
md_url: https://design.azion.run/components/transfer-list.md
json_url: https://design.azion.run/components/transfer-list.json
---

# Transfer List

> Dual-list transfer control: a labelled **source** listbox and a labelled **target** listbox with a control column to move items between them. Use it when the consumer needs to build a subset from a pool of options where both the chosen set and the remaining pool stay visible. Named after the MUI Transfer List (Ant Design calls it Transfer; it was PickList before 6.0).

- Import (dot notation): `import TransferList from '@aziontech/ui/transfer-list'`
- Root only (tree-shakeable): `import TransferListRoot from '@aziontech/ui/transfer-list-root'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [transfer-list.json](transfer-list.json)

It has no Figma source: the visual surface is a first draft to validate. Compound, composition API: the root (`<TransferList>`) owns the bound data (`v-model` = `[sourceItems, targetItems]`) and the shared selection/move state, and provides it through `provide`/`inject`. The consumer composes the anatomy (`<TransferList.Source>`, `<TransferList.Controls>`, `<TransferList.Target>`) and the context-aware `<TransferList.Controls>` wires the move buttons with no props. Each list is data-driven: items come from the root's bound pair and render through the list's `#item` slot (repeated data stays as props, not hand-authored rows). For the common case of picking values from a known set, the root also takes `options` (the full list of choices, `{ value, label }`) with `v-model:targetKeys` (the values on the target side): the source is every option whose value is not in `targetKeys`, in `options` order; the target is the options of `targetKeys`, in that order; each row shows the option's label when no `#item` slot is given. Each list renders the list state contract (`loading`, `error`, `moreRows`, `loadingMore`, `emptyTitle`, `emptyDescription`, `noMatch`, `retry`, `load-more`) through the shared `ListState` part, so a list loaded from the server shows its failed, empty and load-more states the same way as every other list in the library. Double-clicking an option moves it to the opposite list (emitting `item-double-click`); this auto-move can be turned off with `move-on-double-click`. The two lists sit side by side on wider viewports and stack vertically (with the controls as a horizontal row between them) on narrow ones; the move arrows point left/right side-by-side and up/down when stacked.

On this page: [Usage](#usage) · [When to use](#when-to-use) · [When not to use](#when-not-to-use) · [Do](#do) · [Common mistakes](#common-mistakes) · [Related](#related) · [API](#api) · [v-model](#v-model) · [States](#states) · [Accessibility](#accessibility) · [Examples](#examples)

## Usage

Composition: one import of the root; every part is reached via dot-notation (`<TransferList.Source>`, `<TransferList.Controls>`, `<TransferList.Target>`). The root binding must be PascalCase (`TransferList`).

```vue
<script setup>
  import TransferList from '@aziontech/ui/transfer-list'
  import { ref } from 'vue'

  const model = ref([
    [
      { id: 1, label: 'Functions' },
      { id: 2, label: 'WAF' }
    ],
    [{ id: 3, label: 'Cache' }]
  ])
</script>

<template>
  <TransferList
    v-model="model"
    item-key="id"
  >
    <TransferList.Source title="Available">
      <template #item="{ item }">{{ item.label }}</template>
    </TransferList.Source>

    <TransferList.Controls />

    <TransferList.Target title="Selected">
      <template #item="{ item }">{{ item.label }}</template>
    </TransferList.Target>
  </TransferList>
</template>
```

Options with picked keys: the rows render the option labels, no slot needed:

```vue
<script setup>
  import TransferList from '@aziontech/ui/transfer-list'
  import { ref } from 'vue'

  const options = [
    { value: 'functions', label: 'Functions' },
    { value: 'waf', label: 'WAF' },
    { value: 'cache', label: 'Cache' }
  ]
  const picked = ref(['cache'])
</script>

<template>
  <TransferList
    v-model:target-keys="picked"
    :options="options"
  >
    <TransferList.Source title="Available" />
    <TransferList.Controls />
    <TransferList.Target title="Selected" />
  </TransferList>
</template>
```

Each part is also a standalone import (`import TransferListSource from '@aziontech/ui/transfer-list-source'`, …), and the root is published standalone (tree-shakeable) as `@aziontech/ui/transfer-list-root`: the path to use when only a few parts are needed.

## When to use

- Use TransferList only when the person builds a large subset and must see the chosen and remaining items side by side. To pick several values in a compact form field use MultiSelect; for two to five options use a Checkbox per option.
- Building a subset from a pool where both the chosen and the remaining items stay visible (domains assigned to an application, members of a team).
- Moving many items at once with move-all and multi-selection.
- Lists that load separately, each with its own `loading` state.

## When not to use

- Picking a few values in a compact field: use `multi-select`.
- Selecting rows of tabular data with columns, sorting, or pagination: use `table` with row selection.
- A handful of fixed options: use a horizontal `field` with a `checkbox` for each.

## Do

- Set `item-key` to a unique item field so rows keep stable keys across moves and the selection follows the record when the lists change; without it rows and the selection are keyed by their index.
- Pass `options` with `v-model:targetKeys` when the choices are plain values with a label; use the bound pair (`v-model`) when the rows are records with their own `#item` rendering.
- Answer `retry` and `load-more` on the list that loads from the server; the component fetches nothing.
- Set `title` on both `TransferList.Source` and `TransferList.Target`; it is the listbox's accessible name.
- Listen to `move` for side effects such as saving the assignment instead of diffing `v-model`.
- Set `:move-on-double-click="false"` when double-click should do something else; `item-double-click` still fires.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `dataKey` is now `itemKey`.
- `trackBy` is now `itemKey`.

## Related

- [multi-select](multi-select.md): compact dropdown for multi-pick when the remaining pool does not need to stay visible.
- [table](table.md): row selection over tabular data.
- [checkbox](checkbox.md): independent boolean or small-set multi-pick.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `itemKey` | `string` | `''` | Item field that identifies a record, the same name as `card-list`: each row's render key and the key of the selection, so an external change to the v-model pair keeps the selection on its records. Empty falls back to the index. |
| `disabled` | `boolean` | `false` | Disables all selection and move controls and applies disabled tokens. |
| `moveOnDoubleClick` | `boolean` | `true` | When true, double-clicking an item moves it to the opposite list. Set false to keep `item-double-click` firing without the move. |
| `options` | `TransferListOption[]` | `() => []` | The full list of choices, `{ value: string; label: string }`. When non-empty the lists are derived from it and `v-model:targetKeys` (the bound pair is not used), rows are keyed by `value` and show `label` when no `#item` slot is given. |

Two-way values (`v-model`, `v-model:targetKeys`) are in [v-model](#v-model).

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `move` | `(event: Event, payload: { direction: 'to-target' \| 'to-source'; items: unknown[] })` | Fired after items move between lists; the DOM event of the control (or the double-click) first, then the direction and the moved items. |
| `item-double-click` | `(event: MouseEvent, payload: { list: 'source' \| 'target'; item: unknown; index: number })` | Fired when an option is double-clicked. `event` is the dblclick; `payload` carries the item, its index, and which list it was in. Fires regardless of `moveOnDoubleClick`, but not while the component is disabled or a list is loading. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | { move, moveAll, hasSelection, count, disabled, loading } | Composition slot; receives `<TransferList.Source>`, `<TransferList.Controls>`, and `<TransferList.Target>` in flow order. The scope exposes the move actions plus selection/loading state, so a consumer can render custom controls inside the root in place of `<TransferList.Controls>`. |

### TransferList.Source

Import: `import TransferListSource from '@aziontech/ui/transfer-list-source'`

The source listbox (the left/top list). Reads its items and selection from the injected context. Props: `title` (heading text / accessible name, default `''`), `loading` (`boolean`, default `false`: the loading state in place of options, and locks the move controls), `error` (`string`, default `''`: message of a failed load, shows the failed state with Try again), `moreRows` (`boolean`, default `false`: a Load more button after the rows), `loadingMore` (`boolean`, default `false`: the next rows are loading), `emptyTitle` (`string`, default `''`: title when the list has no rows; empty uses `listState.emptyTitle`, `No items`), `emptyDescription` (`string`, default `''`), `noMatch` (`string`, default `''`: text when a search or filter leaves no rows; the lists have no search of their own, so it shows only once one narrows them). Events: `retry` (`(event: MouseEvent)`, Try again), `load-more` (`(event: MouseEvent)`, Load more). Slots: `item` (`{ item, index, list }`) renders one option row, its fallback the option's `label`; `title` overrides the heading content. Double-clicking an option moves it to the target (driven by the root via the injected context). Root carries `data-slot="transfer-list-source"`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `''` | Heading text for the list; also its accessible name. |
| `loading` | `boolean` | `false` | Shows the loading state in place of options and locks the move controls while data loads. |
| `error` | `string` | `''` | Message of a failed load. Non-empty shows the failed state with a Try again button that emits `retry`. |
| `moreRows` | `boolean` | `false` | More rows exist after the last one: a Load more button emits `load-more`. |
| `loadingMore` | `boolean` | `false` | The next rows are loading: a loading-more row replaces the Load more button. |
| `emptyTitle` | `string` | `''` | Title shown when the list has no rows. Empty uses the locale catalog. |
| `emptyDescription` | `string` | `''` | Supporting line under the empty title. |
| `noMatch` | `string` | `''` | Text shown when a search or filter leaves no rows. Empty uses the locale catalog. |

### TransferList.Target

Import: `import TransferListTarget from '@aziontech/ui/transfer-list-target'`

The target listbox (the right/bottom list). Same anatomy, props, events and slots as `transfer-list-source`, bound to the target side of the pair; double-clicking an option moves it back to the source. Root carries `data-slot="transfer-list-target"`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `''` | Heading text for the list; also its accessible name. |
| `loading` | `boolean` | `false` | Shows the loading state in place of options and locks the move controls while data loads. |
| `error` | `string` | `''` | Message of a failed load. Non-empty shows the failed state with a Try again button that emits `retry`. |
| `moreRows` | `boolean` | `false` | More rows exist after the last one: a Load more button emits `load-more`. |
| `loadingMore` | `boolean` | `false` | The next rows are loading: a loading-more row replaces the Load more button. |
| `emptyTitle` | `string` | `''` | Title shown when the list has no rows. Empty uses the locale catalog. |
| `emptyDescription` | `string` | `''` | Supporting line under the empty title. |
| `noMatch` | `string` | `''` | Text shown when a search or filter leaves no rows. Empty uses the locale catalog. |

### TransferList.Controls

Import: `import TransferListControls from '@aziontech/ui/transfer-list-controls'`

The context-aware control column between the lists. Renders the four move buttons (move selected / move all, in each direction) as `IconButton`s (`ghost`, `large`) with the `az-arrow-right`, `az-chevrons-right`, `az-arrow-left` and `az-chevrons-left` glyphs (a single arrow moves the selection, a double chevron moves every item; never the arrow-to-line glyph, which reads as download); reads selection, item counts, loading, and disabled from the injected context and drives the moves. Takes no props. Root carries `data-slot="transfer-list-controls"`. The arrows point toward the target list when the lists are side by side (mirrored in right-to-left, where the target list is on the left, like every directional glyph) and rotate to up/down when they stack on narrow viewports, in both reading directions.

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model` | `[unknown[], unknown[]]` | `() => [[], []]` | `update:modelValue` | Bound pair of lists as `[sourceItems, targetItems]`, two-way through `defineModel`. Each move writes the new pair back; without a bound `v-model` the component keeps the pair as local state. Not used when `options` is set. |
| `v-model:targetKeys` | `string[]` | `() => []` | `update:targetKeys` | With `options`: the values on the target side, in their order. A move writes the new list back (moved values appended); without a binding it is local state. |

## States

- Visual states: `default`, `hover` (option), `focus-visible` (option / control), `selected` (option), `disabled`, `loading`
- `data-disabled` on the root mirrors the `disabled` prop
- `data-loading` on a list (`transfer-list-source` / `transfer-list-target`) mirrors that list's `loading` prop
- A loading list renders the `ListState` loading row instead of its options and sets `aria-busy="true"`; while any list is loading, both the move controls and double-click-to-move are disabled until loading clears
- Each option carries `data-selected` mirroring its selection and `aria-selected`
- List state contract, per list: the shared `ListState` part, `size="medium"`, test id `<list testid>__state`, rendered after the `role="listbox"` element and never inside it (its buttons are not options), with `count` = the options on screen and `filtered` = false (no search narrows a list). Loading, a failed first load, no data and no match are laid over the list box; a failed load with rows on screen and the load-more row sit below the list. `ListState` speaks each change through the page's one announcer; the component has no `aria-live` of its own.
  - `loading`: the rows are hidden, the loading row shows, `aria-busy="true"` on the listbox.
  - `error` non-empty: the failed state with Try again, which emits `retry` on that list.
  - no rows: `emptyTitle` (default `listState.emptyTitle`, `No items`) and `emptyDescription`.
  - `moreRows`: a Load more button after the rows emits `load-more`; `loadingMore` swaps it for its loading row and sets `aria-busy="true"` on the listbox.
- `data-slot` on every part root: `transfer-list` (root), `transfer-list-source`, `transfer-list-target`, `transfer-list-controls`.
- Server render and hydration: the options are the direct `v-for` children of the `TransitionGroup` list and the state part a sibling after it, so the server renders no fragment markers inside the list and the HTML hydrates as is.

## Accessibility

- Keyboard map: `Tab` moves between the two listboxes and the control column, one tab stop per listbox (roving `tabindex`: the last focused option, the first by default); within a listbox `ArrowDown`/`ArrowUp` move focus, `Home`/`End` go to the first and last option, `Space`/`Enter` toggle the focused option's selection, `Shift`+`ArrowDown`/`ArrowUp` extend the selection to the next option, and typing a printable character moves focus to the next option whose label starts with what was typed in the last half second (a repeated letter cycles through the options with that letter; the shared listbox typeahead); the move controls are activated with `Enter`/`Space`. Double-click on an option is a pointer affordance for moving it to the opposite list; the same move is reachable via select + the move controls (no keyboard-only feature is double-click-only).
- ARIA: each list is `role="listbox"` with `aria-label` from its title text; options are `role="option"` with `aria-selected`; the source/target listboxes set `aria-multiselectable="true"`; every move control is an icon-only button with an explicit `aria-label`; `aria-disabled` mirrors `disabled` on both listboxes, and a disabled root becomes `role="group"` with `aria-disabled="true"`, so the titles dimmed by the root's `opacity-60` belong to a disabled control (WCAG 1.4.3 inactive-component exemption) instead of reading as low-contrast live text.
- A loading list (`loading` or `loadingMore`) sets `aria-busy="true"`; the state part sits outside the listbox, its Try again and Load more are buttons reached by `Tab` after the list, and each state change is spoken once through the shared announcer (no `aria-live` in the component). Control hover transitions pair with `motion-reduce:transition-none`.
- WAI-ARIA patterns: `listbox`. Each is checked by its shared pattern check from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use a transfer list to pick a subset from a list: two lists with select-and-move and move-all controls. Double-clicking an item moves it to the opposite list and fires `item-double-click`; set `moveOnDoubleClick` to `false` to keep the event and cancel the auto-move.

File: `examples/transfer-list/default.vue`

### States

#### Loading

Set `loading` on a list while its items load: that list shows a spinner and is marked busy, every move is locked, and the other list stays interactive. Set it on both lists when both sides load.

File: `examples/transfer-list/loading.vue`

#### Disabled

Use `disabled` when the picks cannot change: selection and all move controls are inert.

File: `examples/transfer-list/disabled.vue`

#### Error

Pass `error` when a list failed to load: the failed state shows the message with Try again, which emits `retry`, and is announced once. Each list takes this list state contract on its own.

File: `examples/transfer-list/error.vue`

#### Empty

Use `empty-title` and `empty-description` to tell the person what an empty list is for, here the target before anything is picked.

File: `examples/transfer-list/empty.vue`

#### Load more

Set `more-rows` when a list has another page: a Load more button follows the rows and emits `load-more`. While the page loads, `loading-more` swaps the button for a loading row and marks the list busy; the app appends the page and clears `more-rows` when none is left.

File: `examples/transfer-list/load-more.vue`

### Content

#### With options

Use `options` with `v-model:target-keys` when the app holds a list of values: the two lists are derived from the picked values and each row shows its option label, no `#item` slot needed.

File: `examples/transfer-list/with-options.vue`
