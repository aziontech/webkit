---
paths:
  - '.specs/**/*.md'
  - 'packages/ui/src/components/**/*.vue'
  - 'packages/ui/blocks/**/*.vue'
---

# Rule: component states — a declared, rendered state surface

A component is not just its happy path. Every interactive component has a **state surface** (the set of conditions it must visibly handle), and that surface is **declared in the spec** and **rendered through `data-*` + the package's own components**, never improvised per screen. This rule fixes which states are canonical and how they are expressed. It is the DS-side of "estados definidos": the component owns its states; the consuming application only supplies the trigger (a boolean, or async data).

## The canonical state surface

| State | Prop / trigger | How it renders |
| --- | --- | --- |
| `disabled` | `disabled` prop | `data-disabled` + disabled tokens + `cursor-not-allowed`; not focusable |
| `loading` | `loading` prop | `data-loading` + `Skeleton` / spinner affordance; interaction suppressed |
| `invalid` | validation (form field) | `data-invalid` + error tokens + `FieldError` message |
| `readonly` | `readonly` prop | `data-readonly`; value visible, not editable |
| `empty` | a list has no rows | `ListState`, which draws the `EmptyState` block |
| `no-match` | a search leaves a list empty | `ListState` with `filtered` and the host's Clear action |
| `empty` | a region that is not a list | the `EmptyState` component, not an ad-hoc "no results" string |
| `error` | load/action failure (data-driven) | `ListState` for a list; an error slot / message otherwise |
| `open` / `closed` | `open` (+ `v-model:open`) | `data-state="open | closed"` (overlays) |

Not every component has every state: a `Button` has `disabled` + `loading`; a data `Table` adds `empty` + `error`. The spec's **state matrix** lists exactly the ones that component owns.

## The rule

> Every state a component owns is **declared in the spec's state matrix** and **rendered by the component itself**, via a `data-*` attribute (styled by a Tailwind `data-[...]:` variant, per [`styling.md`](./styling.md)) or by composing the package's own state components (`Skeleton`, `EmptyState`, `FieldDescription`). A consumer supplies only the trigger; it never re-implements the loading placeholder or the empty message.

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

- **States switch on `data-*`, styled inline**: no `loading ? 'opacity-80' : ''` ternary in `:class` (see [`styling.md`](./styling.md)).
- **Loading / empty reuse the package's components**: `ListState` for the states of a list (with `Skeleton` rows in its `loading` slot), `EmptyState` for a region that is not a list. A component never hand-rolls a spinner or a "Nothing here" string that a shipped component already provides.
- **The data that drives `loading`/`empty`/`error` comes from the consumer** (a prop, or async state the app owns). The DS ships **no** data fetching (see [`composables.md`](./composables.md) § "Out of scope"); it ships the _rendering_ of each state.

## The disabled cursor

Every disabled part a pointer can reach shows `cursor-not-allowed`: a button, a toggle, a tab, a chip's remove button, a checkbox, a radio, a menu or tree row, a resize handle, a disabled editor surface. The hover and press fills stay off while disabled. A disabled part never takes `pointer-events-none`: it hides the cursor and the browser's `title` (the `disabledReason`), and the native `disabled` attribute or the click guard already blocks the action (decision F16-3).

### Do

```html
<!-- the cursor says why nothing happens; the hover fill is off while disabled -->
<button :disabled="disabled" class="enabled:hover:bg-(--bg-hover) disabled:cursor-not-allowed disabled:text-(--text-disabled)">…</button>
```

### Don't

```html
<!-- no cursor, no hover title -->
<button :disabled="disabled" class="disabled:pointer-events-none disabled:cursor-not-allowed">…</button>
```

## An arrow that scrolls shows only when it can

An arrow that scrolls a strip (a tab row, a carousel, a row of cards) is a sign that there is more
on its side. It shows only while the strip can still scroll that way: no previous arrow at the
start, no next arrow at the end, neither when everything fits. It is never drawn disabled at rest
(owner decision BB-21, 2026-12-21).

- **Its coming and going moves nothing.** The arrow floats over the masked edge of the strip
  (`Tabs.List`) or keeps its place while `invisible` (`Carousel`), so no tab and no other button
  shifts under the pointer.
- **It never takes the focus with it.** An arrow in the tab order hands focus to the strip when it
  leaves; one outside it never takes focus.
- **A stepper is not a scroll arrow.** Previous and next that change a page, a month or an item
  beside its position (`Pagination`, `DatePicker`, `ImageGallery`, `ResponseBranches`) stay in
  place and are disabled at the limit, because the pair and its position are one control.
- **Use the component.** A block or a demo that needs a scrolling strip uses `Tabs.List` or
  `Carousel`, never its own arrows.

## Sideways scrollers stay in their frame

iOS pulls the content of a scroller out of its frame at each edge, and passes the rest of the swipe to the page. A strip or a table holds still instead:

- **Hold only an axis that scrolls.** `overscroll-x-none` (never `overscroll-x-contain`, which still bounces) on a scroller while it overflows. A scroller that may fit, or that scrolls on two axes, takes [`useOverscroll`](../../packages/ui/src/composables/use-overscroll/use-overscroll.ts) and writes `:data-overscroll`: some engines trap the page's own scroll on an axis that is held but has nothing to scroll.
- **The vertical axis belongs to the page.** A vertical swipe that starts on a table scrolls the page, unless the table hides rows and nothing around it scrolls.
- **Read the distance with [`inlineScrollOf`](../../packages/ui/src/utils/inline-scroll.ts)**, never `Math.abs(el.scrollLeft)`: while iOS stretches the start edge `scrollLeft` is negative, and an absolute value reads the pull as scrolled content, so a start arrow and a fade appear on a strip at rest.
- **Mask a layer around the scroller, not the scroller.** Safari can repaint a scroller blank when its mask changes under a finger.
- **Nothing scrolls a strip back on its own.** Bring the active item into view when it changes or takes focus, never on scroll or resize.

A row of applied filters is one of these strips: one line, small chips, the Clear action outside it (`FilterMenuStrip` in `components/data/filter-menu/parts/`).

## One contract for lists

Select, MultiSelect, Combobox, Command, DropdownMenu, Tree, TransferList, Table and DataTable take the same state surface, on the root or one of its parts (`CODE_QUALITY.md` 3.7):

| State | Prop | Event |
| --- | --- | --- |
| Loading | `loading` | |
| Failed | `error` (the message) | `retry` |
| More to load | `moreRows`, `loadingMore` | `load-more` |
| No data | `emptyTitle`, `emptyDescription` | |
| No match | `noMatch` | |

A picker also takes its list as data: an optional `options` or `items` prop (3.6).

The contract has one rendering: the shared part `ListState` (`@aziontech/ui/list-state`), on the
`useListState` composable. A list component passes the props above plus `count` (rows on screen) and
`filtered` (a search narrows them), at `size="small"` in a picker panel and `medium` in a table or
tree, outside its `listbox`, `menu` or `tree` element; it announces every change through
`useAnnouncer`. A component never draws its own loading, failed, empty, no-match or load-more row.
That holds for every component that shows a list, not only the nine above: CardList,
ConversationHistory, Timeline, LogViewer, Trace and DataGrid render ListState too, with their own
copy through `errorTitle`, `emptyTitle`, `emptyDescription` and `emptyIcon`, placeholder rows in
its `loading` slot, and the test id `<host>__state`.

### ListState or EmptyState

EmptyState is the block (adornment, title, description, actions) and decides nothing. ListState is
the state of a list: it reads `loading`, `error`, `count` and `filtered`, picks one state, draws it
(with an EmptyState at `medium`) and announces it. A component places EmptyState itself only for a
region that is not a list (a chart, a diagram, a media viewer, a not-found page), or inside a
ListState slot with `role="none"`. A `v-if` chain on `loading`, `error`, a row count or a search
around a list, ending in an EmptyState, is a defect: replace it with ListState.

One documented exception (decisions F16-15 and A9-IDX-1): `ListingIndexSection`, `StoryIndexSection`
and `ArticleIndexSection`, the marketing page sections whose rows come from page JSON, so they have no
loading or failed state, draw their no-match state with EmptyState at the site's own scale (the
`medium` EmptyState and a `large` Clear filters button).
ListState's largest size draws the console's `small` EmptyState, which reads undersized in a site band
of display headings. Any other page section with a list uses ListState.

## A closed row shows its name, never a cut sentence

A row that opens (a log step, an accordion item) shows its status glyph, its title and its time on one
line. The sentence about it, and any mark beside that sentence, sit inside the open part and wrap in
full; a closed row never shows a sentence cut with an ellipsis (owner decision A10-TAP-1, 2026-12-25).
`LogViewer.Steps` works this way.

## A fact shows its whole value

A fact is a label and its value: `KeyValueList`, a summary card's facts, any `<dl>`. Facts sit two to a
row on a phone, in a drawer and in a card, and one value never shows as "acme-store-custo…" (owner
decision A10-FACT-1, 2026-12-26). The same rule for every value, on every screen:

| The value | What it does |
| --- | --- |
| fits half a row | shares the row with the next fact |
| does not fit half a row | takes the whole row |
| a name longer than the row (service, resource, domain, storage…) | breaks onto the next line, in full |
| a name with a glyph or an external mark | the glyph stays on the first line, the mark follows the last letter |
| a name with a tag (a bucket and its version) | the tag moves under the name when both do not fit |
| several names | the first and `+N` (`TableCellLink` `more`) |
| a sentence or longer | three lines and Show more (`expandable` on the Item) |
| anything with a copy button (a key, an ID, a URL, an email) | one line that scrolls sideways, never broken: see [A value to copy keeps one line](#a-value-to-copy-keeps-one-line) |

`KeyValueList` and `TableCellLink` do the first five by themselves, so a block only leaves `columns` at
its default (2; ask for 3 or 4 when the list spans a page) and never puts `truncate` on a value. In 3 or 4
columns the columns stay aligned and a long name wraps inside its own. A table cell is not a fact: its
row keeps one line. `examples/key-value-list/long-values.vue` shows every case.

### Do

```html
<KeyValueList.Item label="Domain"><TableCellLink :label="domain" :href="url" icon="az az-globe" copyable /></KeyValueList.Item>
<KeyValueList.Item label="Notes" expandable>{{ notes }}</KeyValueList.Item>
```

### Don't

```html
<!-- the end of the name is lost, and touch has no hover to read it -->
<KeyValueList.Item label="Domain"><span class="truncate">{{ domain }}</span></KeyValueList.Item>
```

## A value to copy keeps one line

A value beside a copy button (a URL, an ID, a token, a key, a hostname, a DNS record, a command) shows on
**one line, always**, with the copy button centred on it at the inline end (owner decision, 2026-12-29).
Broken onto a second line it reads as two values, and the button drifts to the first line. What does not fit
stays in the box and scrolls sideways, by finger, trackpad and arrow keys, under a fade that shows there is
more; one long press or click selects all of it. The part that does it depends on the kind of element, never
on the page:

| The kind of element | What to use |
| --- | --- |
| a value to paste elsewhere, in a form, a drawer, setup steps or a reference | `CopyText`, the box; `class="w-full"` when several stack, so the boxes and the buttons line up (`KeyValueList` does it by itself) |
| a fact beside other facts, or a value inside a line of text | `CopyText :bordered="false"`: it takes the type around it |
| a fact that also opens something | `TableCellLink copyable` |
| a value that sits among fields | a `readonly` `Input` in an `InputGroup` that ends with a `CopyButton`: the field scrolls by itself |
| a secret | a `readonly` `PasswordInput` with a `CopyButton` of the same size |
| a table cell | `TableCellId` or `TableCellLink copyable`: the row keeps one line, the cell may cut the value, the table's tooltip shows it whole and the button copies all of it |
| a command on a marketing page | `CopyCommandSection` |
| several lines (code, a prompt, a PEM key) | `CodeBlock`, `CopyPromptButton` or a prompt block: they are text, not a value |

### Do

```html
<CopyText :value="acsUrl" aria-label="Copy the assertion consumer service URL" class="w-full" />
<KeyValueList.Item label="Request ID"><CopyText :value="id" size="small" :bordered="false" /></KeyValueList.Item>
```

### Don't

```html
<!-- the text wraps or loses its end, and nothing keeps the button in the middle -->
<div class="flex items-start"><span class="break-all">{{ acsUrl }}</span><CopyButton :value="acsUrl" /></div>
```

## Hard prohibitions

- Never read a scrolled distance with `Math.abs(el.scrollLeft)`, and never leave a sideways scroller without `overscroll-x-none` (see [Sideways scrollers stay in their frame](#sideways-scrollers-stay-in-their-frame)).
- Do not place text and a `CopyButton` side by side by hand, and do not break, shorten or end with "…" a value people copy: `CopyText` or the part of its kind above.
- Do not cut the value of a fact: no `truncate`, `line-clamp-*` or `text-ellipsis` inside a `KeyValueList.Item` or a `<dd>`.

- Do not ship an interactive component whose spec omits its state matrix.
- Do not render a state with a `:class` ternary: use `data-*` + a Tailwind variant.
- Do not hand-roll a loading placeholder or empty message when `Skeleton` / `EmptyState` exists, or a list state row when `ListState` exists.
- Do not fetch data or own async state inside a component to drive its states; the trigger comes from the consumer.
- Do not place an `EmptyState` by hand for a list's loading, failed, empty or no-match state, or branch around a list with `v-if` to reach one: render `ListState`.
- Do not draw a disabled arrow beside a strip it cannot scroll: show it only while there is more on its side.
- Do not leave a disabled part without `cursor-not-allowed`, and do not put `pointer-events-none` on it.

## Enforcement

- **`check-contracts.mjs`** (`check:contracts`, the `contracts` gate and a `toolkit` CI step) fails a list component that loses a state of the contract above or its data prop. Today's gaps are in `scripts/code-quality-baseline.json`, which only shrinks.

- **[`validate-spec-compliance.mjs`](../hooks/validate-spec-compliance.mjs)** checks the props/events behind each state against the spec; the state-matrix section becomes a required part of the spec (see [`.specs/_template.md`](../../.specs/_template.md)).
- **[`validate-tokens.mjs`](../hooks/validate-tokens.mjs)** + `azion-ui/no-style-override` keep state styling on `data-*` + tokens.
- **`disabled-pointer-events`** (the shared token-checks engine, so the write-time hook and the `check-authoring` CI ratchet; marked `wide`, so it runs over components, blocks, examples and the docs and demos apps) blocks `pointer-events-none` under a disabled variant (`disabled:`, `data-[disabled]:`, `aria-disabled:`, `group-data-[disabled]/…:`); pinned both ways in [`token-checks.test.mjs`](../../packages/ui/test/eslint-plugin/token-checks.test.mjs). A disabled part that lacks `cursor-not-allowed` is held in review (`ui-craft`): no static check can tell which element a pointer reaches.
- **A fact shows its whole value**: [`fact-values.test.mjs`](../../packages/ui/test/standards/fact-values.test.mjs) (the toolkit tests) fails `truncate`, `line-clamp-*` or `text-ellipsis` on the value of a `KeyValueList.Item`, a `SummaryFact` or a `<dd>` in components, blocks, examples and the docs and demos apps, pinned both ways; `key-value-list.test.ts` measures the long-values example at a phone, a drawer and a desktop width.
- **A value to copy keeps one line**: [`copy-values.test.mjs`](../../packages/ui/test/standards/copy-values.test.mjs) (the toolkit tests) fails a `CopyButton` placed by hand after a plain text value in blocks, examples and the docs and demos apps, outside a table cell. [`copy-value-line.test.ts`](../../packages/ui/src/test/copy-value-line.test.ts) and its examples twin render every block and example at 390 and 1280 px, find each value beside a copy button and fail one that takes two lines or whose button is more than 1px off its middle.
- **ListState for every list** is held in review (`ui-craft`) and by `check:contracts` for the nine list components above; a hand-placed `EmptyState` around a list in an app is a review finding.
- **Sideways scrollers stay in their frame** is gated by [`sideways-scroll.test.mjs`](../../packages/ui/test/standards/sideways-scroll.test.mjs), which fails a `Math.abs(…scrollLeft)` in any source and a sideways scroller without `overscroll-x-none`, and by the styled suite [`sideways-swipe.test.ts`](../../packages/ui/src/test/sideways-swipe.test.ts), which swipes tabs, filters and tables with a finger: nothing pulls a strip back, and a vertical swipe scrolls the page.
- **`idle-scroll-arrow`** in the styled visual suite: [`apps/visual/tests/scroll-arrows.ts`](../../apps/visual/tests/scroll-arrows.ts) fails a visible, disabled previous or next arrow on the row of a sideways scroller or inside a carousel. [`probes.spec.ts`](../../apps/visual/tests/probes.spec.ts) runs it on the first example of every component and the primary state of every block at 390 and 1280, [`demos.spec.ts`](../../apps/visual/tests/demos.spec.ts) on every demo route, and [`scroll-arrows-detector.spec.ts`](../../apps/visual/tests/scroll-arrows-detector.spec.ts) pins it both ways. `tabs.test.ts` and `carousel.test.ts` hold the two components.
- Examples: each mutually-exclusive state is shown in an example (`examples/<name>/`, Loading / Disabled / Empty / Invalid), so the docs page and the visual suite show it.

## Why this rule exists

State handling was implicit: the spec's state matrix existed but did not have to be complete, and "loading" or "empty" got re-invented at each call site (a spinner here, a `v-if="!items.length"` string there) instead of routed through `Skeleton` / `EmptyState`. Declaring the state surface per component and rendering it from the package's own components is what makes a screen's loading/empty/error look identical everywhere, and keeps the data that triggers them where it belongs, in the consuming app.
