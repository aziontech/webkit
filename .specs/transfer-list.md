---
name: transfer-list
category: data
structure: composition
status: implemented
spec_version: 9
checksum: 52165cfb2ddd7dee2022bc4fc9c206f17e8533db6726c92705bae293c42734b4
created: 2026-06-25
last_updated: 2026-12-22
---

# Transfer List — Component Spec

## Purpose

Dual-list transfer control: a labelled **source** listbox and a labelled **target** listbox with a control column to move items between them. Use it when the consumer needs to build a subset from a pool of options where both the chosen set and the remaining pool stay visible. Named after the MUI Transfer List (Ant Design calls it Transfer; it was PickList before 6.0). It has no Figma source: the visual surface is a first draft to validate.

Compound, composition API: the root (`<TransferList>`) owns the bound data (`v-model` = `[sourceItems, targetItems]`) and the shared selection/move state, and provides it through `provide`/`inject`. The consumer composes the anatomy (`<TransferList.Source>`, `<TransferList.Controls>`, `<TransferList.Target>`) and the context-aware `<TransferList.Controls>` wires the move buttons with no props. Each list is data-driven: items come from the root's bound pair and render through the list's `#item` slot (repeated data stays as props, not hand-authored rows). For the common case of picking values from a known set, the root also takes `options` (the full list of choices, `{ value, label }`) with `v-model:targetKeys` (the values on the target side): the source is every option whose value is not in `targetKeys`, in `options` order; the target is the options of `targetKeys`, in that order; each row shows the option's label when no `#item` slot is given. Each list renders the list state contract (`loading`, `error`, `moreRows`, `loadingMore`, `emptyTitle`, `emptyDescription`, `noMatch`, `retry`, `load-more`) through the shared `ListState` part, so a list loaded from the server shows its failed, empty and load-more states the same way as every other list in the library. Double-clicking an option moves it to the opposite list (emitting `item-double-click`); this auto-move can be turned off with `move-on-double-click`. The two lists sit side by side on wider viewports and stack vertically (with the controls as a horizontal row between them) on narrow ones; the move arrows point left/right side-by-side and up/down when stacked.

## When to use

- Use TransferList only when the person builds a large subset and must see the chosen and remaining items side by side. To pick several values in a compact form field use MultiSelect; for two to five options use a Checkbox per option.
- Building a subset from a pool where both the chosen and the remaining items stay visible (domains assigned to an application, members of a team).
- Moving many items at once with move-all and multi-selection.
- Lists that load separately, each with its own `loading` state.

## When NOT to use

- Picking a few values in a compact field: use `multi-select`.
- Selecting rows of tabular data with columns, sorting, or pagination: use `table` with row selection.
- A handful of fixed options: use a horizontal `field` with a `checkbox` for each.

## Related

- `multi-select`: compact dropdown for multi-pick when the remaining pool does not need to stay visible.
- `table`: row selection over tabular data.
- `checkbox`: independent boolean or small-set multi-pick.

## Best practices

- Set `item-key` to a unique item field so rows keep stable keys across moves and the selection follows the record when the lists change; without it rows and the selection are keyed by their index.
- Pass `options` with `v-model:targetKeys` when the choices are plain values with a label; use the bound pair (`v-model`) when the rows are records with their own `#item` rendering.
- Answer `retry` and `load-more` on the list that loads from the server; the component fetches nothing.
- Set `title` on both `TransferList.Source` and `TransferList.Target`; it is the listbox's accessible name.
- Listen to `move` for side effects such as saving the assignment instead of diffing `v-model`.
- Set `:move-on-double-click="false"` when double-click should do something else; `item-double-click` still fires.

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

## Sub-components

- `transfer-list-source/transfer-list-source.vue`: The source listbox (the left/top list). Reads its items and selection from the injected context. Props: `title` (heading text / accessible name, default `''`), `loading` (`boolean`, default `false`: the loading state in place of options, and locks the move controls), `error` (`string`, default `''`: message of a failed load, shows the failed state with Try again), `moreRows` (`boolean`, default `false`: a Load more button after the rows), `loadingMore` (`boolean`, default `false`: the next rows are loading), `emptyTitle` (`string`, default `''`: title when the list has no rows; empty uses `listState.emptyTitle`, `No items`), `emptyDescription` (`string`, default `''`), `noMatch` (`string`, default `''`: text when a search or filter leaves no rows; the lists have no search of their own, so it shows only once one narrows them). Events: `retry` (`(event: MouseEvent)`, Try again), `load-more` (`(event: MouseEvent)`, Load more). Slots: `item` (`{ item, index, list }`) renders one option row, its fallback the option's `label`; `title` overrides the heading content. Double-clicking an option moves it to the target (driven by the root via the injected context). Root carries `data-slot="transfer-list-source"`.
- `transfer-list-target/transfer-list-target.vue`: The target listbox (the right/bottom list). Same anatomy, props, events and slots as `transfer-list-source`, bound to the target side of the pair; double-clicking an option moves it back to the source. Root carries `data-slot="transfer-list-target"`.
- `transfer-list-controls/transfer-list-controls.vue`: The context-aware control column between the lists. Renders the four move buttons (move selected / move all, in each direction) as `IconButton`s (`ghost`, `large`) with the `az-arrow-right`, `az-chevrons-right`, `az-arrow-left` and `az-chevrons-left` glyphs (a single arrow moves the selection, a double chevron moves every item; never the arrow-to-line glyph, which reads as download); reads selection, item counts, loading, and disabled from the injected context and drives the moves. Takes no props. Root carries `data-slot="transfer-list-controls"`. The arrows point toward the target list when the lists are side by side (mirrored in right-to-left, where the target list is on the left, like every directional glyph) and rotate to up/down when they stack on narrow viewports, in both reading directions.

<!-- Resulting layout (composition):

  packages/ui/src/components/data/transfer-list/
  ├── transfer-list.vue
  ├── index.ts                    (entry: attaches TransferList.Source / TransferList.Target / TransferList.Controls)
  ├── injection-key.ts            (shared context: items, selection, move, double-click, loading)
  ├── composables/
  │   ├── use-transfer-list-context.ts (useTransferListContext: injects the context, throws outside the root)
  │   └── use-transfer-list-side.ts    (roving focus and keys of one list)
  ├── parts/
  │   └── transfer-list-panel.vue (private: the list both Source and Target render)
  ├── presets/
  │   └── transitions.ts          (item fade motion: duration/curve from @aziontech/theme/animations)
  ├── transfer-list-source/
  │   └── transfer-list-source.vue
  ├── transfer-list-target/
  │   └── transfer-list-target.vue
  └── transfer-list-controls/
      └── transfer-list-controls.vue

  The compound `./transfer-list` entry (index.ts) attaches the sub-components for
  dot-notation (`TransferList.Source`, `TransferList.Target`, `TransferList.Controls`) and
  re-exports them as named bindings from `@aziontech/ui/transfer-list`, together with
  `useTransferListContext`, the `TransferListContext` type and the `TransferListOption` entry type. The root
  is also published standalone (tree-shakeable) as `./transfer-list-root`, and each
  sub-component as a flat export (`./transfer-list-source`, `./transfer-list-target`,
  `./transfer-list-controls`). There is no per-component `package.json`: the root
  `packages/ui/package.json#exports` points every public path at source. -->

## Props

| Prop                | Type                   | Default    | Required | JSDoc                                                                                                                                                                                                                                       |
| ------------------- | ---------------------- | ---------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `itemKey`           | `string`               | `''`       | false    | Item field that identifies a record, the same name as `card-list`: each row's render key and the key of the selection, so an external change to the v-model pair keeps the selection on its records. Empty falls back to the index.         |
| `disabled`          | `boolean`              | `false`    | false    | Disables all selection and move controls and applies disabled tokens.                                                                                                                                                                       |
| `moveOnDoubleClick` | `boolean`              | `true`     | false    | When true, double-clicking an item moves it to the opposite list. Set false to keep `item-double-click` firing without the move.                                                                                                            |
| `options`           | `TransferListOption[]` | `() => []` | false    | The full list of choices, `{ value: string; label: string }`. When non-empty the lists are derived from it and `v-model:targetKeys` (the bound pair is not used), rows are keyed by `value` and show `label` when no `#item` slot is given. |

## v-model

| Model                | Type                     | Default          | Emits               | Notes                                                                                                                                                                                                                                    |
| -------------------- | ------------------------ | ---------------- | ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `v-model`            | `[unknown[], unknown[]]` | `() => [[], []]` | `update:modelValue` | Bound pair of lists as `[sourceItems, targetItems]`, two-way through `defineModel`. Each move writes the new pair back; without a bound `v-model` the component keeps the pair as local state. Not used when `options` is set.           |
| `v-model:targetKeys` | `string[]`               | `() => []`       | `update:targetKeys` | With `options`: the values on the target side, in their order. A move writes the new list back (moved values appended); a value with no option (not loaded yet) is not shown and stays in the list; without a binding it is local state. |

## Events

| Event               | Payload                                                                                      | Notes                                                                                                                                                                                                                                    |
| ------------------- | -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `move`              | `(event: Event, payload: { direction: 'to-target' \| 'to-source'; items: unknown[] })`       | Fired after items move between lists; the DOM event of the control (or the double-click) first, then the direction and the moved items.                                                                                                  |
| `item-double-click` | `(event: MouseEvent, payload: { list: 'source' \| 'target'; item: unknown; index: number })` | Fired when an option is double-clicked. `event` is the dblclick; `payload` carries the item, its index, and which list it was in. Fires regardless of `moveOnDoubleClick`, but not while the component is disabled or a list is loading. |

## Slots

| Slot      | Scope                                                       | Notes                                                                                                                                                                                                                                                                                      |
| --------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `default` | `{ move, moveAll, hasSelection, count, disabled, loading }` | Composition slot; receives `<TransferList.Source>`, `<TransferList.Controls>`, and `<TransferList.Target>` in flow order. The scope exposes the move actions plus selection/loading state, so a consumer can render custom controls inside the root in place of `<TransferList.Controls>`. |

The root also **exposes** `move`, `moveAll`, `hasSelection`, and `count` on its instance (via `defineExpose`), so controls rendered **outside** the root can drive it through a template ref. The signatures match the slot scope above: `move(event, direction)` and `moveAll(event, direction)` take the DOM event of the activating control first, so the `move` event can forward it.

## States

- Visual states: `default`, `hover` (option), `focus-visible` (option / control), `selected` (option), `disabled`, `loading`
- `data-disabled` on the root mirrors the `disabled` prop
- `data-loading` on a list (`transfer-list-source` / `transfer-list-target`) mirrors that list's `loading` prop
- A loading list renders the `ListState` loading row instead of its options and sets `aria-busy="true"`; while any list is loading, both the move controls and double-click-to-move are disabled until loading clears
- Each option carries `data-selected` mirroring its selection and `aria-selected`
- List state contract (`contributing/docs/CODE_QUALITY.md` § 3.7), per list: the shared `ListState` part, `size="medium"`, test id `<list testid>__state`, rendered after the `role="listbox"` element and never inside it (its buttons are not options), with `count` = the options on screen and `filtered` = false (no search narrows a list). Loading, a failed first load, no data and no match are laid over the list box; a failed load with rows on screen and the load-more row sit below the list. `ListState` speaks each change through the page's one announcer; the component has no `aria-live` of its own.
  - `loading`: the rows are hidden, the loading row shows, `aria-busy="true"` on the listbox.
  - `error` non-empty: the failed state with Try again, which emits `retry` on that list.
  - no rows: `emptyTitle` (default `listState.emptyTitle`, `No items`) and `emptyDescription`.
  - `moreRows`: a Load more button after the rows emits `load-more`; `loadingMore` swaps it for its loading row and sets `aria-busy="true"` on the listbox.
- `data-slot` on every part root: `transfer-list` (root), `transfer-list-source`, `transfer-list-target`, `transfer-list-controls`.
- Server render and hydration: the options are the direct `v-for` children of the `TransitionGroup` list and the state part a sibling after it, so the server renders no fragment markers inside the list and the HTML hydrates as is.

## Motion & Animations

| Trigger                  | Animation / Transition                                                                                                                                                                                                                                                                                                                                                                                                              | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback                                         |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | --------------------------------------------------------------- |
| control hover/focus      | `transition-colors duration-moderate-01 ease-productive-entrance` on move buttons                                                                                                                                                                                                                                                                                                                                                   | inline (matches catalog)                               | `motion-reduce:transition-none`                                 |
| item moved between lists | each list (`transfer-list-source` / `transfer-list-target`) is a `TransitionGroup`; an arriving item fades in (`opacity-0` → `opacity-100`) and a departing item fades out, via an inline `transition: opacity` built from the `duration` / `curve` primitives in `@aziontech/theme/animations` (centralized in `presets/transitions.ts`, mirroring `message` / `toast`). The same swap covers the loading spinner toggling in/out. | semantic (`duration` / `curve` from animate.js)        | `motion-reduce:transition-none` on the enter/leave active class |
| loading                  | the composed `ListState` loading row (its `Spinner`) shows over a loading list                                                                                                                                                                                                                                                                                                                                                      | semantic (owned by `Spinner`)                          | the `Spinner` carries its own reduced-motion fallback           |

## Tokens

| Region                    | Token (TOKENS.md)       |
| ------------------------- | ----------------------- |
| typography (title)        | `.text-label-lg`        |
| typography (option)       | `.text-body-md`         |
| surface (list)            | `var(--bg-surface)`     |
| surface (option hover)    | `var(--bg-hover)`       |
| surface (option selected) | `var(--bg-selected)`    |
| text                      | `var(--text-default)`   |
| text (title)              | `var(--text-muted)`     |
| text (disabled)           | `var(--text-disabled)`  |
| surface (disabled)        | `var(--bg-disabled)`    |
| border                    | `var(--border-default)` |
| ring                      | `var(--ring-color)`     |
| spacing (list padding)    | `var(--spacing-xs)`     |
| spacing (option padding)  | `var(--spacing-sm)`     |
| gap (lists + controls)    | `var(--spacing-sm)`     |
| shape (list)              | `var(--shape-card)`     |
| shape (option)            | `var(--shape-control)`  |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Visible focus: `focus-ring-offset` on each option and on every move control.
- Keyboard map: `Tab` moves between the two listboxes and the control column, one tab stop per listbox (roving `tabindex`: the last focused option, the first by default); within a listbox `ArrowDown`/`ArrowUp` move focus, `Home`/`End` go to the first and last option, `Space`/`Enter` toggle the focused option's selection, `Shift`+`ArrowDown`/`ArrowUp` extend the selection to the next option, and typing a printable character moves focus to the next option whose label starts with what was typed in the last half second (a repeated letter cycles through the options with that letter; the shared listbox typeahead, R2-A-10); the move controls are activated with `Enter`/`Space`. Double-click on an option is a pointer affordance for moving it to the opposite list; the same move is reachable via select + the move controls (no keyboard-only feature is double-click-only).
- ARIA: each list is `role="listbox"` with `aria-label` from its title text; options are `role="option"` with `aria-selected`; the source/target listboxes set `aria-multiselectable="true"`; every move control is an icon-only button with an explicit `aria-label`; `aria-disabled` mirrors `disabled` on both listboxes and on every option (not-allowed cursor, no hover fill), and a disabled root becomes `role="group"` with `aria-disabled="true"`, so the titles dimmed by the root's `opacity-60` belong to a disabled control (WCAG 1.4.3 inactive-component exemption) instead of reading as low-contrast live text.
- Contrast ≥4.5:1 (text) / ≥3:1 (borders + icons), including the disabled state.
- A loading list (`loading` or `loadingMore`) sets `aria-busy="true"`; the state part sits outside the listbox, its Try again and Load more are buttons reached by `Tab` after the list, and each state change is spoken once through the shared announcer (no `aria-live` in the component). Control hover transitions pair with `motion-reduce:transition-none`.
- Touch target: every move control is a `large` `IconButton`, at least 24 × 24 px with a fine pointer and 44 × 44 px on a coarse pointer. Each option pads its block sides with `--spacing-sm` on a coarse pointer, so the row is at least 44 px tall.
- WAI-ARIA patterns: `listbox`. Each is checked by its shared pattern check (`src/test/patterns`) from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Examples

- Default: also documents double-click-to-move (on by default); `moveOnDoubleClick` set to `false` cancels the auto-move while `item-double-click` keeps firing.
- Disabled
- Loading: justified: the list `loading` prop swaps a list's items for a spinner and locks the move controls; the story shows single-side loading, which no other story exercises.
- Error: justified: the failed state of the list state contract, with Try again (`retry`), is surface no other example shows.
- Empty: justified: a custom empty title and description on the target list.
- Load more: justified: `moreRows` with Load more (`load-more`) appending the next page.
- With options: justified: `options` with `v-model:targetKeys` is the data path, rows rendered from the option labels with no slot; the other examples use the bound pair.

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
- Do not add examples beyond Default + Types + Sizes + state examples (`Loading`, `Disabled`) for the props the component actually declares, unless the spec's "Examples" section explicitly justifies the addition. Do not split Types/Sizes into one-example-per-variant — the composite examples are the canonical pattern.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
