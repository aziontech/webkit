---
name: list-state
category: feedback
structure: monolithic
status: implemented
checksum: c7031a7b6ab6f747a1874200dcca0a04cc4898350e15ec3e999453017ebfb223
stability: preview
spec_version: 3
template: 2
created: 2026-11-27
last_updated: 2026-12-18
---

# ListState — Component Spec

## Purpose

The loading, empty, no-match and error rows every component showing a list shares: Select,
MultiSelect, Combobox, Command, DropdownMenu, Tree, TransferList, Table and DataTable. It is the one
rendering of the list state contract (`contributing/docs/CODE_QUALITY.md` § 3.7). It takes the contract's props (`loading`, `error`, `moreRows`,
`loadingMore`, `emptyTitle`, `emptyDescription`, `noMatch`, `noMatchDescription`) plus the number of rows the list shows
(`count`) and whether a search narrows it (`filtered`), decides which one state to show, renders it
and announces it through the page's one live region. It shows, in this order: the loading row, the failed row with Try again
(`retry`), the no-data or no-match message (the no-match one with the host's way out, such as Clear
search or Clear filters, in the `no-match-actions` slot), and after the rows the loading-more row or a Load more
button (`load-more`). It fetches nothing: the app owns the data and answers the two events.

Cloudscape gives every collection component the same `statusType` (`loading`, `error`, `finished`)
with `loadingText`, `errorText`, `recoveryText` and `onLoadItems`; shadcn leaves the states to the
app. ListState is the Cloudscape coverage with our prop names, in one part a component composes
instead of a copy per component.

What it replaces: the hand-made loading, error and empty rows of Combobox, MultiSelect, Select,
Tree and TransferList, and `CommandEmpty`'s text, are rebuilt on it in the pickers lane of run R1.
`DataTableStates` (failed and empty) is rebuilt on it in the table lane, and `DataTableEmpty`'s
no-match block with Clear filters renders through it (run R2, `no-match-actions`); `DataTableLoadMore` keeps
its scroll-triggered loading and its end line, which a click-only part does not cover, and is the
one load-more part a virtual table uses.

**Logic.** The decision lives in the shared `useListState` composable, delivered with this part: `useListState({ loading, error, count, filtered?, loadingMore?, messages })` returns a read-only `view` (`loading`, `error`, `empty`, `no-match` or `ready`) and speaks each change through `useAnnouncer`.

## When to use

- Inside a component that shows a list, below or in place of its rows, to render the list's
  loading, failed, empty, no-match and load-more states.
- In an app's own list (a custom picker, a feed of cards, a sidebar of chats) that wants the same
  states, words and announcements as the library's lists.
- Whenever the code around a list would otherwise branch on `loading`, `error`, `items.length === 0`
  or a search with no results: pass those values to ListState and let it pick the state.

## When NOT to use

- A page or region with nothing in it that is not a list (a chart box, a chat before its first
  message, a not-found page), or a first-run empty page whose call to action sits outside the list
  frame: use `empty-state` directly.
- An inline warning about content that is present: use `alert`.
- A list component of Azion UI (Select, Command, Tree, Table, DataTable, CardList,
  ConversationHistory…) already renders ListState: pass the list state props to it instead of
  placing a second one beside it.

### ListState or EmptyState

| You have                                                                   | Use                                                         |
| -------------------------------------------------------------------------- | ----------------------------------------------------------- |
| A list whose state depends on `loading`, `error`, a row count or a search  | `ListState` (it decides, renders and announces the state)   |
| A search or filter over a list that matched nothing                        | `ListState` with `filtered` and `no-match-actions`          |
| A list that failed to load                                                 | `ListState` with `error` and a `retry` listener (Try again) |
| Placeholder rows that keep the list's shape while it loads                 | `ListState`'s `loading` slot holding `Skeleton` rows        |
| A list's no-data state that needs a Create action                          | the `empty` slot holding an `EmptyState` with `role="none"` |
| A whole page with nothing yet (first run), or a not-found page             | `EmptyState`                                                |
| A region that is not a list (a chart box, a chat before its first message) | `EmptyState`                                                |
| A Table or DataTable whose first-run empty needs its own call to action    | `EmptyState` in the table's `#empty` slot                   |

EmptyState is the block (adornment, title, description, actions) and decides nothing. ListState is
the state of a list: it reads the list's values, picks one state, draws it (with an EmptyState at
`medium`) and speaks it through the page announcer.

## Related

- `empty-state`: the block the `medium` size renders for no data, no match and failed loads; used
  directly only outside a list (see ListState or EmptyState above).
- `spinner`: the loading and loading-more indicator.
- `button`: Try again and Load more.
- `skeleton`: placeholder rows a table passes in the `loading` slot.

## Best practices

- Pass the contract props straight through from the component's own props; pass `count` as the
  number of rows on screen now, and `filtered` while a search or filter narrows them.
- Use `size="small"` inside a picker panel (Select, Command, DropdownMenu): one line per state.
  Use `medium` for a table, a tree or a transfer list.
- Give a no-match state its way out: a Clear search or Clear filters button in `no-match-actions`
  (`Button` `secondary` `small` at `medium`, `ghost` `small` at `small`); the host owns what it clears.
- Keep `error` short and say what failed ("Could not load the regions."); Try again is added for you.
- Place it outside an element with `role="listbox"` or `role="menu"`: its buttons are not options.
  A table places it after the `table` element, or in a `tr` with one `td` spanning every column.
- Set `aria-busy` on the list element while `loading` or `loadingMore` is on.
- A failed Load more is answered like a failed first load: `retry` repeats the request that failed
  (the next page when rows are already shown).

## Usage

```vue
<script setup>
  import { ref } from 'vue'
  import ListState from '@aziontech/ui/list-state'

  const items = ref([])
  const loading = ref(true)
  const error = ref('')
</script>

<template>
  <ul>
    <li
      v-for="item in items"
      :key="item.id"
    >
      {{ item.name }}
    </li>
  </ul>
  <ListState
    :loading="loading"
    :error="error"
    :count="items.length"
    empty-title="No regions yet"
    @retry="loading = true"
  />
</template>
```

## Props

| Prop                 | Type                         | Default    | Required | JSDoc                                                                                                                      |
| -------------------- | ---------------------------- | ---------- | -------- | -------------------------------------------------------------------------------------------------------------------------- |
| `loading`            | `boolean`                    | `false`    | false    | The list is loading: the loading row (or the `loading` slot) stands in for every other state.                              |
| `loadingLabel`       | `string`                     | `''`       | false    | Text of the loading row and of its announcement. Empty uses the locale catalog.                                            |
| `error`              | `string`                     | `''`       | false    | Message of a failed load. Non-empty shows the failed state with a Try again button that emits `retry`.                     |
| `errorTitle`         | `string`                     | `''`       | false    | Title of the failed state at `medium`, such as what failed to load. Empty uses the locale catalog.                         |
| `moreRows`           | `boolean`                    | `false`    | false    | More rows exist after the last one: a Load more button emits `load-more`.                                                  |
| `loadingMore`        | `boolean`                    | `false`    | false    | The next rows are loading: a loading-more row replaces the Load more button.                                               |
| `moreCount`          | `number`                     | `0`        | false    | Rows the next load brings. Above zero the button reads Load N more; zero reads Load more.                                  |
| `emptyTitle`         | `string`                     | `''`       | false    | Title shown when the list has no rows and no search narrows it. Empty uses the locale catalog.                             |
| `emptyDescription`   | `string`                     | `''`       | false    | Supporting line under the empty title.                                                                                     |
| `emptyIcon`          | `string`                     | `''`       | false    | Azion icon class of the empty state at `medium`, such as `az az-comments`. Empty shows no adornment.                       |
| `noMatch`            | `string`                     | `''`       | false    | Text shown when a search or filter leaves no rows. Empty uses the locale catalog.                                          |
| `noMatchDescription` | `string`                     | `''`       | false    | Supporting line under the no-match text, such as how to widen the search.                                                  |
| `count`              | `number`                     | `0`        | false    | Rows the list shows now. Zero shows the empty or no-match state; a change while filtered is announced as a result count.   |
| `filtered`           | `boolean`                    | `false`    | false    | A search or filter narrows the list, so zero rows reads as no match and a new count is announced.                          |
| `headingLevel`       | `1 \| 2 \| 3 \| 4 \| 5 \| 6` | `2`        | false    | Heading level of the state titles at `medium`: 2 under the page heading, 3 inside a section or card with its own h2.       |
| `size`               | `'small' \| 'medium'`        | `'medium'` | false    | Size token: `small` is one line per state for a picker panel, `medium` the centred `EmptyState` block for a table or tree. |

## Events

| Event       | Payload               | Notes                                                      |
| ----------- | --------------------- | ---------------------------------------------------------- |
| `retry`     | `(event: MouseEvent)` | Fired by Try again in the failed state.                    |
| `load-more` | `(event: MouseEvent)` | Fired by Load more while `moreRows` and not `loadingMore`. |

## Slots

| Slot               | Scope                                                     | Notes                                                                                                                                                                   |
| ------------------ | --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `loading`          | —                                                         | Replaces the loading row, for placeholder rows (`Skeleton`) that keep the list's shape.                                                                                 |
| `error`            | `{ message: string; retry: (event: MouseEvent) => void }` | Replaces the failed state; `retry` emits the `retry` event, as the default Try again does.                                                                              |
| `empty`            | —                                                         | Replaces the no-data state (not the no-match state); the default is `emptyTitle` and `emptyDescription`.                                                                |
| `no-match-actions` | —                                                         | The no-match state's action, such as Clear search or Clear filters, after the text (`small`) or in the block's actions row (`medium`). Not rendered in any other state. |

## States

- Root: `data-testid` fallback `list-state`, `data-slot="list-state"`, `data-size` mirrors `size`,
  `data-type` names the state shown (the sort of part rendered, exported as `ListStateType`):
  `loading`, `error`, `empty`, `no-match`, `load-more`. Nothing renders while the list is ready and
  has no more rows. `data-state` is not used: it stays reserved for open and closed.
- Order: `loading` wins; then a non-empty `error`; then `count` zero (`no-match` when `filtered`,
  else `empty`); then `moreRows` or `loadingMore`.
- Load more: the row opens with a divider over the rows and holds one full-width button, `Load N
  more` when `moreCount` gives the size of the next page, else `Load more`. A host lays the row
  edge to edge in its panel, so the divider spans the panel and the button's inset matches above and
  below. While `loadingMore` the same button stays in place in its loading state
  (`Button` `loading`, `aria-busy`), so focus stays on it; it ignores clicks until the rows arrive.
- Inner test ids and slots: `__loading`, `__error`, `__retry`, `__empty`, `__no-match`,
  `__load-more`; the four state wrappers and the load-more row carry `data-slot`
  (`list-state-loading`, `list-state-error`, `list-state-empty`, `list-state-no-match`,
  `list-state-load-more`).
- Exported types: `ListStateProps`, `ListStateSize`, `ListStateType`, `ListStateHeadingLevel`.
- Announcements (through `useAnnouncer`, never a live region of its own): the loading label when
  loading starts; the error message when a load fails; the empty title or the no-match text when
  the list turns empty; the result count when loading ends with rows, when the count changes while
  `filtered`, and when loading more ends.
- `disabled`, `readonly` and `invalid` do not apply: the part shows the state of a list, it holds no value.

## Motion & Animations

| Trigger         | Animation / Transition                           | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback                                                |
| --------------- | ------------------------------------------------ | ------------------------------------------------------ | ---------------------------------------------------------------------- |
| loading spinner | component (`Spinner`), which owns its spin class | semantic (inside `Spinner`)                            | `aria-hidden="true"` + `motion-reduce:animate-none` (inside `Spinner`) |

## Tokens

| Region            | Token (TOKENS.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| small row         | `--height-row-md`, padding `var(--spacing-xs)`, gap `var(--spacing-xs)`                                                                                                                                                                                                                                                                                                                                                                                                                |
| small text        | `.text-body-sm`, `var(--text-muted)`; the error message `var(--text-default)`                                                                                                                                                                                                                                                                                                                                                                                                  |
| small error glyph | `az az-circle-alert`, `var(--danger-mark)`                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| medium block      | `EmptyState` `size="small"` (ListState's `medium` is EmptyState's `small`, on purpose: it sits inside a list's frame); failed `severity="danger"` with `az az-circle-alert`, `errorTitle` over the message and a `secondary` small Try again (`az az-refresh`), the same anatomy as DataTable's failed load; no data `emptyIcon` as its adornment (none when empty); no match with no adornment, `noMatchDescription` as its description and `no-match-actions` as its actions |
| load more row     | top divider `border-t` `var(--border-default)` across the row, padding `var(--spacing-2xs)` on every side, a full-width `Button` `ghost` `small` (`w-full`)                                                                                                                                                                                                                                                                                                                    |
| focus ring (root) | `focus-ring-inset`                                                                                                                                                                                                                                                                                                                                                                                                                                                             |

## Theme gaps

_None._

## Accessibility (WCAG 2.1 AA)

- Role: none. The root is a plain container, not a `status` region: announcements go through the
  shared `useAnnouncer` region (one polite region per page) and the part writes no `aria-live` of
  its own (§ 3.8). The `EmptyState` it draws at size `medium` takes `role="none"`, so its own
  `status` / `alert` role does not speak the state a second time.
- Focus: Try again is replaced by the loading row when the host starts loading again, so focus
  moves to the root (`tabindex="-1"`, ring on `focus-visible`) instead of dropping to the page.
  Load more keeps focus (see States). When the part leaves after the last rows arrive, the host
  moves focus to the first new row, as `useLoadMore` does.
- Try again and Load more are native `Button`s: `Tab` reaches them, `Enter` / `Space` activate them,
  and they draw the ring token on focus. Keyboard map: no keys of its own.
- The spinner and the error glyph are `aria-hidden`; the words carry the state.
- Contrast: `--text-muted` and `--text-default` on the surfaces the lists sit on, `--danger-mark` for the
  glyph: documented pairs in both themes.
- Touch target: the buttons are `Button size="small"` with their 44 px hit area on a coarse pointer.
- The component that hosts it keeps it outside its `listbox` or `menu` element, so the buttons are
  never children of an options list.

## Internationalization

| Key                       | English source                                                                                           | Override prop  |
| ------------------------- | -------------------------------------------------------------------------------------------------------- | -------------- |
| `listState.loading`       | `Loading`                                                                                                | `loadingLabel` |
| `listState.loadingMore`   | `Loading more` (spoken by the Load more button when `loadingMore` turns on)                              | —              |
| `listState.errorTitle`    | `Could not load the list` (the `medium` title over the `error` message; `small` shows the message alone) | `errorTitle`   |
| `listState.retry`         | `Try again`                                                                                              | `error` slot   |
| `listState.loadMore`      | `Load more`                                                                                              | —              |
| `listState.loadMoreCount` | `Load {count} more` (when `moreCount` is above zero)                                                     | `moreCount`    |
| `listState.emptyTitle`    | `No items`                                                                                               | `emptyTitle`   |
| `listState.noMatch`       | `No matches`                                                                                             | `noMatch`      |
| `listState.count`         | `{ one: '{count} result', other: '{count} results' }`                                                    | —              |

- Formatting: `listState.count` is a plural forms object; `useTranslate` picks the form with
  `Intl.PluralRules` and writes `{count}` with `Intl.NumberFormat`, both in the provider locale.
- Catalogs: the keys are in `packages/ui/src/locales/en.ts`, `pt-BR.ts` and `es.ts`. `Try again`
  and `Load more` live in the `listState` namespace rather than `common`: every list says them
  through this part, so the part's namespace is the one place they are shared.

## Right-to-left

- Layout: logical utilities only (`ps-`, `pe-`, `gap-`, `text-start`); the glyph sits at the inline start.
- Icons: the alert glyph is not directional.
- Keyboard: no arrow keys.
- User data: the error message renders in `bdi`.

## Responsive

- Container queries: none. The small rows are one line that wraps its text; the medium block is
  `EmptyState` centred in the width it is given. Stretched by its host (`class="flex-1"` in a
  column that fills the page or a card), the medium failed, empty and no-match states grow with it
  and stay centred, so a no-match state fills the space the rows would.
- Touch: the buttons keep the 44 px hit area on `pointer: coarse`; nothing appears only on hover.
- Reflow: no horizontal scroll at 320 px and 200 % zoom; long error messages wrap.

## Performance

- Hosts that show a list state only now and then load the part on demand (`defineAsyncComponent`):
  DropdownMenu (3f934aedc, `dropdown-menu-root` 18 KB to 14.1 KB) and Table; Select.Content mounts
  it only when the options need a state.
- The `medium` block loads `EmptyState` on demand (`defineAsyncComponent`, R2-E4-1), so a picker
  that only draws the `small` rows no longer bundles it (about 0.8 KB less on Select, MultiSelect,
  Combobox and Command). A `medium` ListState starts loading it when it mounts, so the block is
  ready by the time a table or tree turns empty; the server render resolves it, and hydration
  waits for it. A host that already bundles `EmptyState` pays about 0.2 KB for the async wrapper.
- Bundle budget: `list-state` 6 KB gzip for the entry (with `Button`, `Spinner`, the announcer
  and the locale runtime), plus the `EmptyState` chunk (1.44 KB) when a `medium` state shows.
- Runtime budget: none of its own, one computed state and one watcher.
- Heavy parts: none.

## Examples

- Default: the first example, file `default.vue`: a medium no-data state with a description.
- Sizes: `sizes.vue`: the no-match state at `small` and `medium` side by side; the medium one has
  `noMatchDescription` and Clear search in `no-match-actions`.
- Loading: `loading.vue`: `loading` on.
- Error: `error.vue`: a failed load with Try again; justified because the failed state is the part's own state with its own event.
- WithLoadMore: `with-load-more.vue`: rows above with Load 2 more (`moreCount`) under its divider, and the loading-more row after a click; justified because `load-more` and `loadingMore` are shown nowhere else.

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
- Do not add examples beyond those `contributing/rules/naming.md` § 4 lists (`default.vue` first, one file per value of a meaning axis, one comparison file per ordered scale, one file per state the component declares), unless the spec's "Examples" section explicitly justifies the addition.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
