# Key Value List

> Use KeyValueList to show read-only label/value facts about one resource, including its tags; rows with their own actions are Item rows. A grid of labelled facts about one subject: each pair is a key (the term) and its value, which may be plain text or a composed component such as a `TableCellLink`, `Tag`, `CopyButton` or `StatusIndicator`. It renders a native description list laid out in 1 to 4 responsive columns, optionally split into titled groups, and owns its loading and empty-value surfaces. It replaces the hand-rolled label/value grids the resource detail templates (`ResourceSummary`, the detail Overview tabs) draw today.

- Import: `import KeyValueListRoot from '@aziontech/ui/key-value-list-root'`
- Compound import (dot notation, not tree-shakeable): `import KeyValueList from '@aziontech/ui/key-value-list'`
- Category: content · Surface: app · Structure: composition
- API as JSON: [key-value-list.json](key-value-list.json)

## When to use

- The facts band of a resource detail or Overview page: ID, status, region, created at, domain.
- A read-only summary of settings before a confirm step (review step, deploy summary).
- Any set of named attributes of a single subject where the reader scans keys to find a value.
- Facts that fall into named clusters (General, Networking, Source) shown side by side as titled columns.
- The rows of a summary card, label on the left and value on the right (a subscription plan: Plan Price, Billing Period, Next Invoice): `variant="split"`.

## Do

- Keep keys short nouns in sentence case ("Created", "Region"), never sentences or trailing colons.
- Order pairs by what the reader looks for first: identity, status, then the rest.
- Pick `variant` by the box: `stacked` (label over value) for a facts band that spans a page; `split` (label at the start, value at the end of one row) for a narrow summary card where each row reads as a line of a receipt. Do not hand-write a `<dl>` with `justify-between` for it.
- Use `columns` for width, not for grouping; use `KeyValueList.Group` when the facts form named clusters, one group per column.
- Do not mix bare Items and Groups at the same level; pick one shape per instance.
- Leave the value slot out (or render nothing in it) when a value is absent; the component shows the em dash and its accessible "Not set". Do not type your own "-", "N/A" or "None".
- Put a `CopyButton` after an ID or key, never in place of the visible value.
- Use the `info` slot for a short `Hint` that explains the key; long explanations belong in the page, not in a tooltip.
- Drive `loading` from the data request so the labels stay in place and only the values shimmer.

## Don’t

- Rows of many subjects compared attribute by attribute: use `table`.
- Editable fields: use the form field components (`field` with `input`, `select`, …); this component is read-only.
- A single headline figure with a trend: use `stat-tile`.
- A list of items with no key/value relation: use a plain list or `item`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [table](table.md): many subjects, one row each; KeyValueList describes one subject.
- [card](card.md): the surface a KeyValueList usually sits in; KeyValueList brings no surface of its own.
- [copy-button](copy-button.md): the trailing copy affordance for IDs and keys inside a value.
- [status-indicator](status-indicator.md), `tag`: status and category values.
- `table-cell-link`: a value that opens another page or resource (a domain, a linked resource, an ID): `var(--text-default)` with no underline at rest, underlined on hover only, never the link colour, led by the muted glyph of its resource type (`icon`), with its own tooltip and the external-link glyph for an absolute address (LNK-1, LNK-2, DL7). Never a blue `Link` or a `Button variant="link"` as a value.
- [link](link.md): a standalone call to action beside the list (View all, Open in Deployments), never a value.
- [hint](hint.md): the info glyph composed into an Item's `info` slot.
- [skeleton](skeleton.md): rendered in place of each value while the root is `loading`.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `variant` | `'stacked' \| 'split'` | `'stacked'` | false | How each pair is laid out: `stacked` puts the label over the value, `split` puts the label at the start and the value at the end of one row. |
| `columns` | `1 \| 2 \| 3 \| 4` | `1` | false | Columns at full width; fewer columns when a cell would get narrower than `--container-3xs`. |
| `loading` | `boolean` | `false` | false | Replaces every value with a skeleton while the data loads; labels stay visible. |
| `ariaLabel` | `string` | `''` | false | Accessible name of the list when no visible heading names it. |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | `KeyValueList.Item` children, or `KeyValueList.Group` children — one shape per instance. |

## Sub-component imports

- `@aziontech/ui/key-value-list-item`
- `@aziontech/ui/key-value-list-group`

## Sub-components

The root `key-value-list.vue` renders a `<dl>` that is the grid. It provides a context (`injection-key.ts` + `composables/use-key-value-list-context.ts`) holding the root test id and the `loading` state, read-only. Every part throws a clear error when used outside `<KeyValueList>`.

Markup is valid HTML in both shapes: an Item is a `<div>` wrapping one `<dt>` and one `<dd>` (allowed as a direct child of `<dl>`). A Group is also a `<div>` child of the root `<dl>`: its title is the `<dt>`, and its `<dd>` holds a nested `<dl>` with the group's Items, a term whose description is a list of pairs. A heading element is not used for the group title because `<dt>` does not allow heading content.

- `key-value-list.vue`: the root: the `<dl>` grid, the `columns` layout, `aria-label`, `aria-busy`, the context. The compound `./key-value-list` exports `useKeyValueListContext` and the `KeyValueListContext` type (`CODE_QUALITY.md` § 3.5).
- `key-value-list-item/key-value-list-item.vue`: one pair: `<div>` > `<dt>` (label + `info`) + `<dd>` (value).
  - Props: `label: string` (required: the key, rendered in the `<dt>`).
  - Events: _none_.
  - Slots: `default`: the value (text or composed components); fallback is the empty-value marker (`<span aria-hidden="true">—</span><span class="sr-only">Not set</span>`), shown when the slot is omitted or renders nothing. `info`: optional affordance after the label text inside the `<dt>`, such as a `Hint`.
  - While the root is `loading`, the `<dd>` renders a `Skeleton` in place of the value; the label stays visible. In the `split` variant the value cell shrinks to its content, so the skeleton there is `6rem` wide instead of the full cell.
  - `data-testid` fallback `${rootTestId}__item`; a consumer `data-testid` on the Item wins.
- `key-value-list-group/key-value-list-group.vue`: a titled column: `<div>` > `<dt>` (label) + `<dd>` > nested `<dl>` stacking its Items in one column.
  - Props: `label: string` (required: the group's term, shown above its Items).
  - Events: _none_.
  - Slots: `default`: the group's `KeyValueList.Item` children.
  - Occupies one cell of the root grid, so `columns` sets how many groups sit side by side.
  - `data-testid` fallback `${rootTestId}__group`; a consumer `data-testid` on the Group wins.

## States

- Visual states: `default`, `loading`, empty value (per Item)
- `data-variant` on the root and on each Item mirrors `variant`; `split` turns each Item into one row (label start, value end, wrapping under the label only when the value does not fit)
- `data-columns` on the root mirrors `columns` and drives the grid template through `data-[columns=n]:` variants
- `data-loading` on the root mirrors `loading`; `aria-busy="true"` while loading
- Empty value: the Item's `<dd>` shows `—` (`aria-hidden`) plus a visually hidden "Not set"
- Responsive columns follow the list's own box, not the viewport: the grid is `repeat(auto-fill, minmax(min(100%, max(--container-3xs, share)), 1fr))`, where the share is the box divided by `columns`. It shows `columns` columns when every cell gets at least `--container-3xs` (256 px), fewer otherwise, and one column in a narrow box; a list in a drawer or split view lays out for that box.

- No `disabled`, `invalid`, `readonly`, `error`, `open` states: the component is read-only and fetches nothing. An error loading the facts is the page's surface (e.g. `message`), not this component's.

## Accessibility

- Native description list: root `<dl>`, each Item `<div>` > `<dt>` + `<dd>`; each Group `<div>` > `<dt>` + `<dd>` > nested `<dl>`. Screen readers announce term/definition pairs with no ARIA roles added.
- `ariaLabel` is applied as `aria-label` on the root `<dl>` only when non-empty; when a visible heading precedes the list, the consumer names it with `aria-labelledby` through `$attrs` instead.
- Loading: `aria-busy="true"` on the root; each `Skeleton` is decorative (`aria-hidden`), so assistive tech reads the labels and waits for the values.
- Empty value: `—` is `aria-hidden="true"`; a `sr-only` "Not set" gives the `<dd>` an announced value.
- Keyboard map: the component itself has no tab stop. Focus moves only through interactive values and `info` affordances (`TableCellLink`, `CopyButton`, `Hint`) in reading order, each with its own focus ring and key handling.
- Reading order follows source order: row by row across the grid, top to bottom inside a group.
- Contrast: `var(--text-muted)` keys and `var(--text-default)` values at ≥4.5:1 on `var(--bg-surface)` and `var(--bg-canvas)` in both themes.
- No motion of its own; the composed `Skeleton` carries `motion-reduce:animate-none`.
- Touch targets belong to the composed interactive values; the component adds none, but on a coarse pointer a value that holds a link, button or field grows to 44 px (`pointer-coarse:min-h-11`), so the 44 px hit areas of neighbouring values never overlap (F13-RF-S-1).

## Right-to-left

- Layout uses logical properties only: in the `split` variant the value sits at the inline end (`ms-auto`, `justify-end`, `text-end`), so it moves to the left edge on a right-to-left page.
- Every value is isolated: the `<dd>` renders the default slot inside a `<bdi dir="auto">` that is its own wrapping flex box (a `display: contents` box isolates nothing in Firefox). A value takes the direction of its own text, so `$0.00 / month` and `/api/orders` keep their order on a right-to-left page in every engine; the parts of a composed value sit in that box with the same gap, in the value's direction, and each value hugs its text at the page's start (or end, in `split`) edge.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Variants

#### Default

Use the default `stacked` list for the facts band of a resource detail page: an ID with its copy button, a status, the creation date, a region and a linked domain, in one column, each label over its value.

File: `examples/key-value-list/default.vue`

#### Split

Use `variant="split"` in a summary card, such as a subscription plan: each label at the start and its value at the end of one row. The payment method is not set, so it shows the empty-value marker.

File: `examples/key-value-list/split.vue`

### States

#### Loading

Use `loading` while the data loads: every value becomes a skeleton and the labels stay in place, so the layout does not jump when the values arrive.

File: `examples/key-value-list/loading.vue`

#### Empty value

Leave an item without a value when a setting is not set: it shows the empty-value marker, a hidden dash with Not set announced to screen readers.

File: `examples/key-value-list/empty-value.vue`

### Content

#### With hint

Use the `info` slot with a `Hint` when a key needs a short explanation, such as where a workload's region comes from.

File: `examples/key-value-list/with-hint.vue`

### Layout

#### Columns

Use `columns` to spread many facts across a wide page: the same facts at 2, 3 and 4 columns, stacked to compare. Below md every grid collapses to one column, and 3 or 4 columns fall back to two at md.

File: `examples/key-value-list/columns.vue`

#### Groups

Use `KeyValueList.Group` to split many facts into titled columns, one group per column. The Region key carries an info hint, and the custom certificate has no value, so it shows the empty-value marker.

File: `examples/key-value-list/groups.vue`

### Compositions

#### Markdown

Use this in a docs page: `DocMarkdown` turns a `<KeyValueList>` tag with `<KeyValueListItem label="…">` tags inside into a real `KeyValueList`. Each value is the text between the item tags, with inline Markdown (`**bold**`, `` `code` ``, links); an empty item shows the empty-value marker.

File: `examples/key-value-list/markdown.vue`

#### Page JSON

Use this in the marketing site's page JSON: `KeyValueList` is a scene, so a band places it by name in its `scene` slot (here `console-showcase-section` with `variant: "diagram"`). Its items are the scene's `children`, and each item's value is a text child.

File: `examples/key-value-list/page-entry.vue`
