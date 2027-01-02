---
title: "Key Value List"
description: "Use KeyValueList to show read-only label/value facts about one resource, including its tags; rows with their own actions are Item rows."
import: "@aziontech/ui/key-value-list"
structure: composition
stability: ga
url: https://design.azion.run/components/key-value-list
md_url: https://design.azion.run/components/key-value-list.md
json_url: https://design.azion.run/components/key-value-list.json
---

# Key Value List

> Use KeyValueList to show read-only label/value facts about one resource, including its tags; rows with their own actions are Item rows. A grid of labelled facts about one subject: each pair is a key (the term) and its value, which may be plain text or a composed component such as a `TableCellLink`, `Tag`, `CopyText` or `StatusIndicator`. It renders a native description list laid out in 1 to 4 responsive columns, optionally split into titled groups, and owns its loading and empty-value surfaces.

- Import (dot notation): `import KeyValueList from '@aziontech/ui/key-value-list'`
- Root only (tree-shakeable): `import KeyValueListRoot from '@aziontech/ui/key-value-list-root'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, Generative UI, docs pages (MDX), site pages (page JSON)
- API as JSON: [key-value-list.json](key-value-list.json)

On this page: [Usage](#usage) · [When to use](#when-to-use) · [When not to use](#when-not-to-use) · [Do](#do) · [Common mistakes](#common-mistakes) · [Related](#related) · [API](#api) · [States](#states) · [Accessibility](#accessibility) · [Right-to-left](#right-to-left) · [Examples](#examples)

## Usage

```vue
<script setup>
  import KeyValueList from '@aziontech/ui/key-value-list'
  import CopyText from '@aziontech/ui/copy-text'
  import Hint from '@aziontech/ui/hint'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import TableCellLink from '@aziontech/ui/table-cell-link'
</script>

<template>
  <KeyValueList
    :columns="2"
    aria-label="Workload details"
  >
    <KeyValueList.Group label="General">
      <KeyValueList.Item label="Workload ID">
        <CopyText
          value="1752167890"
          aria-label="Copy workload ID"
          size="small"
          :bordered="false"
        />
      </KeyValueList.Item>
      <KeyValueList.Item label="Status">
        <StatusIndicator
          severity="success"
          label="Active"
        />
      </KeyValueList.Item>
      <KeyValueList.Item label="Created">Nov 10, 2026, 2:32 PM</KeyValueList.Item>
    </KeyValueList.Group>
    <KeyValueList.Group label="Networking">
      <KeyValueList.Item label="Domain">
        <TableCellLink
          label="shop.example.com"
          href="https://shop.example.com"
        />
      </KeyValueList.Item>
      <KeyValueList.Item label="Region">
        <template #info>
          <Hint content="Where the workload was first provisioned." />
        </template>
        US East (Virginia)
      </KeyValueList.Item>
      <KeyValueList.Item label="Custom certificate" />
    </KeyValueList.Group>
  </KeyValueList>
</template>
```

Tree-shaking alternative: the standalone root plus each sub-component from its own entry:

```vue
<script setup>
  import KeyValueList from '@aziontech/ui/key-value-list-root'
  import KeyValueListItem from '@aziontech/ui/key-value-list-item'
  import KeyValueListGroup from '@aziontech/ui/key-value-list-group'
</script>
```

**Docs tag and page JSON** (rule `azion-ui-content-channels`). The same facts render from a docs page as tags (`DocMarkdown`) and from the site's page JSON as the `KeyValueList` scene a band draws by name (a `console-showcase-section` with `variant: "diagram"` in its `scene` slot). The items nest: in Markdown each `<KeyValueListItem label="…">` (and `<KeyValueListGroup label="…">`) sits inside the `<KeyValueList>` tag and its value is the text between the tags, with inline Markdown (bold, emphasis, code, links) and an inline `<StatusIndicator severity label />` tag; in page JSON the items are the scene's `children` and a value is a text child or a `StatusIndicator` scene. A status reads as the same dot and label in all three channels:

```mdx
<KeyValueList aria-label="Workload details">
  <KeyValueListItem label="Status"><StatusIndicator severity="success" label="Active" /></KeyValueListItem>
  <KeyValueListItem label="Region">US East (Virginia)</KeyValueListItem>
  <KeyValueListItem label="Domain">[shop.example.com](https://shop.example.com)</KeyValueListItem>
</KeyValueList>
```

```json
{
  "component": "KeyValueList",
  "props": { "ariaLabel": "Workload details" },
  "children": [
    {
      "component": "KeyValueListItem",
      "props": { "label": "Status" },
      "children": [{ "component": "StatusIndicator", "props": { "severity": "success", "label": "Active" } }]
    },
    { "component": "KeyValueListItem", "props": { "label": "Region" }, "children": ["US East (Virginia)"] }
  ]
}
```

A value composed of other components (a `CopyText`) and the `info` slot stay Vue. `DocMarkdown` and the scene registry load the list and its parts as async chunks.

## When to use

- The facts band of a resource detail or Overview page: ID, status, region, created at, domain.
- A read-only summary of settings before a confirm step (review step, deploy summary).
- Any set of named attributes of a single subject where the reader scans keys to find a value.
- Facts that fall into named clusters (General, Networking, Source) shown side by side as titled columns.
- The rows of a summary card, label on the left and value on the right (a subscription plan: Plan Price, Billing Period, Next Invoice): `variant="split"`.

## When not to use

- Rows of many subjects compared attribute by attribute: use `table`.
- Editable fields: use the form field components (`field` with `input`, `select`, …); this component is read-only.
- A single headline figure with a trend: use `stat-tile`.
- A list of items with no key/value relation: use a plain list or `item`.

## Do

- Keep keys short nouns in sentence case ("Created", "Region"), never sentences or trailing colons.
- Order pairs by what the reader looks for first: identity, status, then the rest.
- Pick `variant` by the box: `stacked` (label over value) for a facts band that spans a page; `split` (label at the start, value at the end of one row) for a narrow summary card where each row reads as a line of a receipt. Do not hand-write a `<dl>` with `justify-between` for it.
- Leave `columns` at its default of 2 in a card, a drawer or a side panel; ask for 3 or 4 only when the list spans a page.
- Do not shorten a name in the value: no `truncate`, no "…". The list decides where a long value goes (§ Long values).
- Use `columns` for width, not for grouping; use `KeyValueList.Group` when the facts form named clusters, one group per column.
- Do not mix bare Items and Groups at the same level; pick one shape per instance.
- Leave the value slot out (or render nothing in it) when a value is absent; the component shows the em dash and its accessible "Not set". Do not type your own "-", "N/A" or "None".
- Show an ID, a key or an address people copy as a `CopyText`, never a copy button in place of the visible value and never text with a `CopyButton` placed by hand.
- Use the `info` slot for a short `Hint` that explains the key; long explanations belong in the page, not in a tooltip.
- Drive `loading` from the data request so the labels stay in place and only the values shimmer.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- On `KeyValueList.Group`: `title` is now `label`.

## Related

- [table](table.md): many subjects, one row each; KeyValueList describes one subject.
- [card](card.md): the surface a KeyValueList usually sits in; KeyValueList brings no surface of its own.
- [copy-text](copy-text.md): an ID, a key or an address with its copy button inside a value (`bordered` off for a fact, the box for a value to paste elsewhere).
- [status-indicator](status-indicator.md), `tag`: status and category values.
- `table-cell-link`: a value that opens another page or resource (a domain, a linked resource, an ID): `var(--text-default)` with no underline at rest, underlined on hover only, never the link colour, led by the muted glyph of its resource type (`icon`), with its own tooltip and the external-link glyph for an absolute address. Never a blue `Link` or a `Button variant="link"` as a value.
- [link](link.md): a standalone call to action beside the list (View all, Open in Deployments), never a value.
- [hint](hint.md): the info glyph composed into an Item's `info` slot.
- [skeleton](skeleton.md): rendered in place of each value while the root is `loading`.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `'stacked' \| 'split'` | `'stacked'` | How each pair is laid out: `stacked` puts the label over the value, `split` puts the label at the start and the value at the end of one row. |
| `columns` | `1 \| 2 \| 3 \| 4` | `2` | Most columns the list shows: two from 288 px, three from 816 px, four from 1,096 px, one below. |
| `loading` | `boolean` | `false` | Replaces every value with a skeleton while the data loads; labels stay visible. |
| `ariaLabel` | `string` | `''` | Accessible name of the list when no visible heading names it. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | `KeyValueList.Item` children, or `KeyValueList.Group` children — one shape per instance. |

The root `key-value-list.vue` renders a `<dl>` that is the grid. It provides a context (`injection-key.ts` + `composables/use-key-value-list-context.ts`) holding the root test id and the `loading` state, read-only. `columns` is in the context too, so each Item sizes itself; a Group hands its Items `group`: one column beside other Groups, two facts to a row while the Group has the whole row. Every part throws a clear error when used outside `<KeyValueList>`.

Markup is valid HTML in both shapes: an Item is a `<div>` wrapping one `<dt>` and one `<dd>` (allowed as a direct child of `<dl>`). A Group is also a `<div>` child of the root `<dl>`: its title is the `<dt>`, and its `<dd>` holds a nested `<dl>` with the group's Items, a term whose description is a list of pairs. A heading element is not used for the group title because `<dt>` does not allow heading content.

- `key-value-list.vue`: the root: the `<dl>`, a container of wrapping rows, the `columns` layout, `aria-label`, `aria-busy`, the context. The compound `./key-value-list` exports `useKeyValueListContext` and the `KeyValueListContext` type.

### KeyValueList.Item

Import: `import KeyValueListItem from '@aziontech/ui/key-value-list-item'`

one pair: `<div>` → `<dt>` (label + `info`) + `<dd>` (value).
- Props: `label: string` (required: the key, rendered in the `<dt>`); `expandable?: boolean` (default `false`: holds a long text to three lines with a Show more button, shown only when the text is longer).
- Events: _none_.
- Slots: `default`: the value (text or composed components); fallback is the empty-value marker (`<span aria-hidden="true">—</span><span class="sr-only">Not set</span>`), shown when the slot is omitted or renders nothing. `info`: optional affordance after the label text inside the `<dt>`, such as a `Hint`.
- While the root is `loading`, the `<dd>` renders a `Skeleton` in place of the value; the label stays visible. In the `split` variant the value cell shrinks to its content, so the skeleton there is `4rem` wide instead of the full cell, narrow enough to stay beside a long label.
- `data-testid` fallback `key-value-list-item`; a consumer `data-testid` on the Item wins.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` |  | **Required.** The key, rendered in the term. |
| `expandable` | `boolean` | `false` | Holds a long text to three lines with a Show more button, shown only when the text is longer. |

### KeyValueList.Group

Import: `import KeyValueListGroup from '@aziontech/ui/key-value-list-group'`

a titled column: `<div>` → `<dt>` (label) + `<dd>` → nested `<dl>` stacking its Items in one column (two facts to a row while the Group has the whole row, on a phone or in a drawer).
- Props: `label: string` (required: the group's term, shown above its Items).
- Events: _none_.
- Slots: `default`: the group's `KeyValueList.Item` children.
- Occupies one cell of the root grid, so `columns` sets how many groups sit side by side.
- `data-testid` fallback `key-value-list-group`; a consumer `data-testid` on the Group wins.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` |  | **Required.** The group's term, shown above its Items. |

## States

- Visual states: `default`, `loading`, empty value (per Item)
- `data-variant` on the root and on each Item mirrors `variant`; `split` turns each Item into one row (label start, value end, wrapping under the label only when the value does not fit)
- `data-columns` on the root mirrors `columns` and drives the width of each Item
- `data-loading` on the root mirrors `loading`; `aria-busy="true"` while loading
- Empty value: the Item's `<dd>` shows `—` (`aria-hidden`) plus a visually hidden "Not set"
- Responsive columns follow the list's own box, not the viewport (container `facts`): one column under 18rem (288 px), two up to 51rem, then three, and four from 68.5rem, never more than `columns`. In two columns an Item is at least half the row and grows with its value up to the whole row, so a long value moves to its own row. In three and four columns every Item keeps the width of its column. Groups need `--container-3xs` each, so two of them sit side by side from 33.5rem.
- `data-columns` on each Item and Group is the count it sizes itself for: `group` inside a Group, and 1 in `split` unless a `split` list asks for 3 or 4.
- `data-state="open|closed"` on an `expandable` value: `open` while its whole text shows.

- No `disabled`, `invalid`, `readonly`, `error`, `open` states: the component is read-only and fetches nothing. An error loading the facts is the page's surface (e.g. `message`), not this component's.

## Accessibility

- Native description list: root `<dl>`, each Item `<div>` → `<dt>` + `<dd>`; each Group `<div>` → `<dt>` + `<dd>` → nested `<dl>`. Screen readers announce term/definition pairs with no ARIA roles added.
- `ariaLabel` is applied as `aria-label` on the root `<dl>` only when non-empty; when a visible heading precedes the list, the consumer names it with `aria-labelledby` through `$attrs` instead.
- Loading: `aria-busy="true"` on the root; each `Skeleton` is decorative (`aria-hidden`), so assistive tech reads the labels and waits for the values.
- Empty value: `—` is `aria-hidden="true"`; a `sr-only` "Not set" gives the `<dd>` an announced value.
- Keyboard map: the component itself has no tab stop. Focus moves only through interactive values and `info` affordances (`TableCellLink`, `CopyButton`, `Hint`) in reading order, each with its own focus ring and key handling.
- Reading order follows source order: row by row across the grid, top to bottom inside a group.
- No motion of its own; the composed `Skeleton` carries `motion-reduce:animate-none`.

## Right-to-left

- Layout uses logical properties only: in the `split` variant the value sits at the inline end (`ms-auto`, `justify-end`, `text-end`), so it moves to the left edge on a right-to-left page.
- Every value is isolated: the `<dd>` renders the default slot inside a `<bdi dir="auto">` that is its own wrapping flex box (a `display: contents` box isolates nothing in Firefox). A value takes the direction of its own text, so `$0.00 / month` and `/api/orders` keep their order on a right-to-left page in every engine; the parts of a composed value sit in that box with the same gap, in the value's direction, and each value hugs its text at the page's start (or end, in `split`) edge, on every line when it wraps (`text-align: match-parent`, and a physical `justify-content` read from the `<dd>`, so it follows the page and not the value's own direction).

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Variants

#### Default

Use the default `stacked` list for the facts band of a resource detail page: an ID with its copy button, a status, the creation date, a region and a linked domain, each label over its value. Short facts share a row, and a list in a very narrow box shows one per row.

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

#### Long values

Use this as the pattern for long names: a value that does not fit half a row takes the whole row, and a name longer than the row breaks onto the next line in full, never cut. The version tag moves under the bucket when both do not fit, and `expandable` holds the note to three lines with Show more.

File: `examples/key-value-list/long-values.vue`

### Layout

#### Columns

Use `columns` to spread many facts across a wide page: the same facts at 2, 3 and 4 columns, stacked to compare. The columns follow the list's own width: one under 288px, two on a phone and in a drawer, three from 816px and four from 1,096px.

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
