# Rule: render every component state through data-\* and Azion UI's state components

Every interactive component has a **state surface**: the set of conditions it must visibly
handle. Azion UI components own the rendering of their states; your screen supplies only the
**trigger** (a boolean prop, or the async data your app owns). The same applies to components
you author in this project: decide which states each one handles and render them through
`data-*` attributes and Azion UI's own state components (`Skeleton`, `ListState`,
`EmptyState`, `FieldDescription`): never an ad-hoc spinner or "no results" string improvised per screen.
This pattern is convention + code review in this project; the tokens used inside state
styling are still checked mechanically by the stylelint config and the
`azion-ui/no-hardcoded-color` ESLint rule.

The canonical states and how each renders:

| State             | Trigger                   | How it renders                                                        |
| ----------------- | ------------------------- | --------------------------------------------------------------------- |
| `disabled`        | `disabled` prop           | `data-disabled` + disabled tokens + `cursor-not-allowed`; not focusable |
| `loading`         | `loading` prop            | `data-loading` + `Skeleton` / spinner affordance; interaction blocked |
| `invalid`         | validation (form field)   | `data-invalid` + error tokens + a `FieldError` message                |
| `readonly`        | `readonly` prop           | `data-readonly`; value visible, not editable                          |
| `empty`           | a list has no rows        | `ListState` (`empty-title`), never a hand-written "no results" string |
| `no-match`        | a search matches no rows  | `ListState` (`filtered`, `no-match`, a Clear action)                  |
| `empty`           | a page or region is empty | the `EmptyState` component, with the first action                     |
| `error`           | load/action failure       | `ListState` `error` for a list; an error slot / message otherwise     |
| `open` / `closed` | `open` (+ `v-model:open`) | `data-state="open"` / `data-state="closed"` (overlays)                |

Not every component has every state: a button has `disabled` + `loading`; a data table adds
`empty` + `error`. Handle exactly the states the component owns, and handle all of them.

A list of your own (a custom picker, a feed of cards, a sidebar of items) renders its loading,
failed, empty, no-match and load-more states with `ListState` (`@aziontech/ui/list-state`), the part
every Azion UI list uses: pass `loading`, `error`, `empty-title`, `no-match`, `more-rows`,
`loading-more`, the row `count` and `filtered`, and answer `@retry` and `@load-more`. It decides
which state shows, draws it and announces each change for you; its Try again button shows while
you listen to `@retry`. An Azion UI list component (Select, Command, Tree, Table, DataTable,
CardList, ConversationHistory, Timeline, LogViewer, Trace, DataGrid) already renders it: pass those
props to the component, never a second ListState or an EmptyState beside it.

### ListState or EmptyState

| You have                                                                   | Use                                                       |
| -------------------------------------------------------------------------- | --------------------------------------------------------- |
| A list whose state depends on `loading`, `error`, a row count or a search  | `ListState`                                               |
| A search or filter over a list that matched nothing                        | `ListState` with `filtered` and a Clear action            |
| A list that failed to load                                                 | `ListState` with `error` and `@retry`                     |
| A list's no-data state that needs a Create action                          | `ListState`'s `#empty` slot with `EmptyState role="none"` |
| A whole page with nothing yet (first run), a not-found page                | `EmptyState`                                              |
| A region that is not a list (a chart box, a chat before its first message) | `EmptyState`                                              |

EmptyState is a block and decides nothing. ListState is the state of a list: if your template
branches on `loading`, `error`, `items.length === 0` or a search with no results around a list,
replace the branches with one ListState.

## Do

- Switch state styling with a `data-*` attribute on the element, styled by a Tailwind
  `data-[...]:` variant inline in its `class`: the state decision lives in the markup.
- Reuse the shipped state components: `Skeleton` for loading placeholders, `ListState` for the
  states of a list, `EmptyState` for an empty page or region, `FieldError` for validation messages.
- Keep the trigger in the app: fetch data in your page/store/composable and pass `loading`,
  `items`, or `error` down as props. Components render states; they do not fetch.
- When authoring a local component, list its state surface up front and render every state:
  a silent empty list or an invisible error is a missing state, not a smaller component.
- Show an arrow that scrolls a strip only while there is more on its side. `Tabs.List` and `Carousel`
  do it for you: use them instead of building your own arrows.
- Give every disabled part a pointer can reach `cursor-not-allowed`, with its hover and press
  fills off.

## Don't

- Never put `pointer-events-none` on a disabled control: it hides the not-allowed cursor and the
  `disabledReason` title, and the native `disabled` attribute already blocks the click.
- Never draw a disabled arrow beside a strip it cannot scroll. A pager with a position (pages, months)
  is different: its arrows stay and are disabled at the limit.
- Never render a state with a `:class` ternary (`loading ? 'opacity-80' : ''`): use
  `data-loading` + a `data-[loading]:` variant.
- Never hand-roll a spinner, shimmer, or "Nothing here" message that `Skeleton` /
  `ListState` / `EmptyState` already provides.
- Never wrap a list in `v-if` branches that place an `EmptyState` for its loading, failed, empty
  or no-match state; that is one `ListState`.
- Never fetch data or own async state inside a shared component just to drive its states:
  the trigger always comes from the consumer.
- Never ship a data-driven view that only handles the happy path: `loading`, `empty`, and
  `error` are part of the component, not per-screen afterthoughts.

## Example

### Do

```html result-list.vue
<!-- the component renders its states; the page only supplies the trigger -->
<div
  :data-loading="loading || null"
  :data-disabled="disabled || null"
  class="flex flex-col gap-(--spacing-sm)
         data-[loading]:pointer-events-none
         data-[disabled]:cursor-not-allowed"
>
  <slot />
</div>

<!-- a list: ListState picks loading, failed, empty or no match and announces it -->
<ul v-if="!loading && !error"><li v-for="item in items" :key="item.id">{{ item.name }}</li></ul>
<ListState
  :loading="loading"
  :error="error"
  :count="items.length"
  :filtered="query !== ''"
  empty-title="No regions yet"
  no-match="No regions match your search"
  @retry="load"
/>
```

### Don't

```html result-list.vue
<!-- :class ternary, hand-rolled placeholder and empty string, fetching inside -->
<div :class="loading ? 'opacity-50' : ''">
  <span v-if="loading" class="spinner" />
  <p v-else-if="items.length === 0">Nothing here</p>
  <slot v-else />
</div>

<!-- an EmptyState placed by hand around a list: no announcement, no Try again, a second copy -->
<EmptyState v-if="!loading && items.length === 0" title="No results" />
```
