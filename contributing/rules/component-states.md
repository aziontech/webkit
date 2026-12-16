# Rule: component states — a declared, rendered state surface

A component is not just its happy path. Every interactive component has a **state surface** — the set of conditions it must visibly handle — and that surface is **declared in the spec** and **rendered through `data-*` + the package's own components**, never improvised per screen. This rule fixes which states are canonical and how they are expressed. It is the DS-side of "estados definidos": the component owns its states; the consuming application only supplies the trigger (a boolean, or async data).

## The canonical state surface

| State             | Prop / trigger                    | How it renders                                                           |
| ----------------- | --------------------------------- | ------------------------------------------------------------------------ |
| `disabled`        | `disabled` prop                   | `data-disabled` + disabled tokens + `cursor-not-allowed`; not focusable  |
| `loading`         | `loading` prop                    | `data-loading` + `Skeleton` / spinner affordance; interaction suppressed |
| `invalid`         | validation (form field)           | `data-invalid` + error tokens + `FieldError` message                     |
| `readonly`        | `readonly` prop                   | `data-readonly`; value visible, not editable                             |
| `empty`           | a list has no rows                | `ListState`, which draws the `EmptyState` block                          |
| `no-match`        | a search leaves a list empty      | `ListState` with `filtered` and the host's Clear action                  |
| `empty`           | a region that is not a list       | the `EmptyState` component, not an ad-hoc "no results" string            |
| `error`           | load/action failure (data-driven) | `ListState` for a list; an error slot / message otherwise                |
| `open` / `closed` | `open` (+ `v-model:open`)         | `data-state="open                                                        | closed"` (overlays) |

Not every component has every state — a `Button` has `disabled` + `loading`; a data `Table` adds `empty` + `error`. The spec's **state matrix** lists exactly the ones that component owns.

## The rule

> Every state a component owns is **declared in the spec's state matrix** and **rendered by the component itself** — via a `data-*` attribute (styled by a Tailwind `data-[...]:` variant, per [`styling.md`](./styling.md)) or by composing the package's own state components (`Skeleton`, `EmptyState`, `FieldDescription`). A consumer supplies only the trigger; it never re-implements the loading placeholder or the empty message.

```vue
<template>
  <div
    :data-loading="loading || null"
    :data-disabled="disabled || null"
  >
    <Skeleton
      v-if="loading"
      variant="shape"
    />
    <EmptyState
      v-else-if="isEmpty"
      :title="emptyTitle"
    />
    <slot v-else />
  </div>
</template>
```

- **States switch on `data-*`, styled inline** — no `loading ? 'opacity-80' : ''` ternary in `:class` (see [`styling.md`](./styling.md)).
- **Loading / empty reuse the package's components** — `ListState` for the states of a list (with `Skeleton` rows in its `loading` slot), `EmptyState` for a region that is not a list. A component never hand-rolls a spinner or a "Nothing here" string that a shipped component already provides.
- **The data that drives `loading`/`empty`/`error` comes from the consumer** (a prop, or async state the app owns). The DS ships **no** data fetching (see [`composables.md`](./composables.md) § "Out of scope"); it ships the _rendering_ of each state.

## The disabled cursor

Every disabled part a pointer can reach shows `cursor-not-allowed`: a button, a toggle, a tab, a chip's remove button, a checkbox, a radio, a menu or tree row, a resize handle, a disabled editor surface. The hover and press layers stay off while disabled. Do not add `pointer-events-none` to a disabled part: it hides the cursor and the browser's `title` (the `disabledReason`), and the native `disabled` attribute or the click guard already blocks the action (decision CR-DIS-1).

```html
<!-- ✅ the cursor says why nothing happens -->
<button :disabled="disabled" class="enabled:hover:bg-(--bg-hover) disabled:cursor-not-allowed disabled:text-(--text-disabled)">…</button>

<!-- ❌ no cursor, no hover title -->
<button :disabled="disabled" class="disabled:pointer-events-none disabled:cursor-not-allowed">…</button>
```

## One contract for lists

Select, MultiSelect, Combobox, Command, DropdownMenu, Tree, TransferList, Table and DataTable take the same state surface, on the root or one of its parts (`CODE_QUALITY.md` 3.7):

| State        | Prop                             | Event       |
| ------------ | -------------------------------- | ----------- |
| Loading      | `loading`                        |             |
| Failed       | `error` (the message)            | `retry`     |
| More to load | `moreRows`, `loadingMore`        | `load-more` |
| No data      | `emptyTitle`, `emptyDescription` |             |
| No match     | `noMatch`                        |             |

A picker also takes its list as data: an optional `options` or `items` prop (3.6).

The contract has one rendering: the shared part `ListState` (`@aziontech/ui/list-state`), on the
`useListState` composable. A list component passes the props above plus `count` (rows on screen) and
`filtered` (a search narrows them), at `size="small"` in a picker panel and `medium` in a table or
tree, outside its `listbox`, `menu` or `tree` element; it announces every change through
`useAnnouncer`. A component never draws its own loading, failed, empty, no-match or load-more row. That holds for
every component that shows a list, not only the nine above: CardList, ConversationHistory, Timeline,
LogViewer, Trace and DataGrid render ListState too, with their own copy through `errorTitle`,
`emptyTitle`, `emptyDescription` and `emptyIcon`, placeholder rows in its `loading` slot, and the
test id `<host>__state`. Try again is always shown.

### ListState or EmptyState

EmptyState is the block (adornment, title, description, actions) and decides nothing. ListState is
the state of a list: it reads `loading`, `error`, `count` and `filtered`, picks one state, draws it
(with an EmptyState at `medium`) and announces it. A component places EmptyState itself only for a
region that is not a list (a chart, a diagram, a media viewer, a not-found page), or inside a
ListState slot with `role="none"`. A `v-if` chain on `loading`, `error`, a row count or a search
around a list, ending in an EmptyState, is a defect: replace it with ListState.

## Hard prohibitions

- Do not ship an interactive component whose spec omits its state matrix.
- Do not render a state with a `:class` ternary — use `data-*` + a Tailwind variant.
- Do not hand-roll a loading placeholder or empty message when `Skeleton` / `EmptyState` exists, or a list state row when `ListState` exists.
- Do not fetch data or own async state inside a component to drive its states — the trigger comes from the consumer.
- Do not leave a disabled part without `cursor-not-allowed`, and do not put `pointer-events-none` on it.

## Enforcement

- **`check-contracts.mjs`** (`check:contracts`, the `contracts` gate and a `toolkit` CI step) fails a list component that loses a state of the contract above or its data prop. Today's gaps are in `scripts/code-quality-baseline.json`, which only shrinks.

- **[`validate-spec-compliance.mjs`](../hooks/validate-spec-compliance.mjs)** checks the props/events behind each state against the spec; the state-matrix section becomes a required part of the spec (see [`.specs/_template.md`](../../.specs/_template.md)).
- **[`validate-tokens.mjs`](../hooks/validate-tokens.mjs)** + `azion-ui/no-style-override` keep state styling on `data-*` + tokens.
- Examples: each mutually-exclusive state is shown in an example (`examples/<name>/`, Loading / Disabled / Empty / Invalid), so the docs page and the visual suite show it.

## Why this rule exists

State handling was implicit: the spec's state matrix existed but did not have to be complete, and "loading" or "empty" got re-invented at each call site (a spinner here, a `v-if="!items.length"` string there) instead of routed through `Skeleton` / `EmptyState`. Declaring the state surface per component and rendering it from the package's own components is what makes a screen's loading/empty/error look identical everywhere — and keeps the data that triggers them where it belongs, in the consuming app.
