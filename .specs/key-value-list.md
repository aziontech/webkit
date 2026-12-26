---
name: key-value-list
category: content
structure: composition
status: implemented
checksum: 047771ec71505c1667535e6754036c2e602c6234aa40a55510a9a04add37ab1e
spec_version: 11
created: 2026-11-10
last_updated: 2026-12-26
---

# KeyValueList — Component Spec

## Purpose

Use KeyValueList to show read-only label/value facts about one resource, including its tags; rows with their own actions are Item rows.

A grid of labelled facts about one subject: each pair is a key (the term) and its value, which may be plain text or a composed component such as a `TableCellLink`, `Tag`, `CopyButton` or `StatusIndicator`. It renders a native description list laid out in 1 to 4 responsive columns, optionally split into titled groups, and owns its loading and empty-value surfaces. It replaces the hand-rolled label/value grids the resource detail templates (`ResourceSummary`, the detail Overview tabs) draw today.

## When to use

- The facts band of a resource detail or Overview page: ID, status, region, created at, domain.
- A read-only summary of settings before a confirm step (review step, deploy summary).
- Any set of named attributes of a single subject where the reader scans keys to find a value.
- Facts that fall into named clusters (General, Networking, Source) shown side by side as titled columns.
- The rows of a summary card, label on the left and value on the right (a subscription plan: Plan Price, Billing Period, Next Invoice): `variant="split"`.

## When NOT to use

- Rows of many subjects compared attribute by attribute: use `table`.
- Editable fields: use the form field components (`field` with `input`, `select`, …); this component is read-only.
- A single headline figure with a trend: use `stat-tile`.
- A list of items with no key/value relation: use a plain list or `item`.

## Related

- `table`: many subjects, one row each; KeyValueList describes one subject.
- `card`: the surface a KeyValueList usually sits in; KeyValueList brings no surface of its own.
- `copy-button`: the trailing copy affordance for IDs and keys inside a value.
- `status-indicator`, `tag`: status and category values.
- `table-cell-link`: a value that opens another page or resource (a domain, a linked resource, an ID): `var(--text-default)` with no underline at rest, underlined on hover only, never the link colour, led by the muted glyph of its resource type (`icon`), with its own tooltip and the external-link glyph for an absolute address (LNK-1, LNK-2, DL7). Never a blue `Link` or a `Button variant="link"` as a value.
- `link`: a standalone call to action beside the list (View all, Open in Deployments), never a value.
- `hint`: the info glyph composed into an Item's `info` slot.
- `skeleton`: rendered in place of each value while the root is `loading`.

## Best practices

- Keep keys short nouns in sentence case ("Created", "Region"), never sentences or trailing colons.
- Order pairs by what the reader looks for first: identity, status, then the rest.
- Pick `variant` by the box: `stacked` (label over value) for a facts band that spans a page; `split` (label at the start, value at the end of one row) for a narrow summary card where each row reads as a line of a receipt. Do not hand-write a `<dl>` with `justify-between` for it.
- Leave `columns` at its default of 2 in a card, a drawer or a side panel; ask for 3 or 4 only when the list spans a page.
- Do not shorten a name in the value: no `truncate`, no "…". The list decides where a long value goes (§ Long values).
- Use `columns` for width, not for grouping; use `KeyValueList.Group` when the facts form named clusters, one group per column.
- Do not mix bare Items and Groups at the same level; pick one shape per instance.
- Leave the value slot out (or render nothing in it) when a value is absent; the component shows the em dash and its accessible "Not set". Do not type your own "-", "N/A" or "None".
- Put a `CopyButton` after an ID or key, never in place of the visible value.
- Use the `info` slot for a short `Hint` that explains the key; long explanations belong in the page, not in a tooltip.
- Drive `loading` from the data request so the labels stay in place and only the values shimmer.

## Long values

One rule for every value (owner decision A10-FACT-1, 2026-12-26). It holds for every `<dd>` of a detail page, a card or a drawer, in this component or in a block's own facts. The list applies 1 to 5 by itself; 6 to 8 are the author's choice of component.

1. **Fits half a row:** two facts share the row.
2. **Does not fit half a row:** the fact takes the whole row.
3. **A name longer than the row** (service, resource, domain, storage, email, ID) breaks onto the next line and shows in full, never cut with "…": the end is often the only part that tells two names apart, and touch has no hover to read the rest.
4. **Icon and buttons:** the leading glyph stays on the first line; the copy button stays beside the name and copies all of it.
5. **A name with a mark** (a bucket and its version `Tag`): the mark moves to the next line when both do not fit.
6. **Several values:** the first one and `+N` (`TableCellLink` `more`).
7. **A sentence or longer text:** `expandable` on the Item, three lines and Show more.
8. **A key, token or hash:** `CopyText`, which shortens the middle and copies the whole value.

In 3 or 4 columns the columns stay aligned, so a long value wraps inside its own column.

## Usage

```vue
<script setup>
  import KeyValueList from '@aziontech/ui/key-value-list'
  import CopyButton from '@aziontech/ui/copy-button'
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
        <span>1752167890</span>
        <CopyButton
          value="1752167890"
          aria-label="Copy workload ID"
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

**Three ways in** (decision RV-K2-1, rule `azion-ui-content-channels`). The same facts render from a docs page as tags (`DocMarkdown`) and from the site's page JSON as the `KeyValueList` scene a band draws by name (a `console-showcase-section` with `variant: "diagram"` in its `scene` slot). The items nest: in Markdown each `<KeyValueListItem label="…">` (and `<KeyValueListGroup label="…">`) sits inside the `<KeyValueList>` tag and its value is the text between the tags, with inline Markdown (bold, emphasis, code, links) and an inline `<StatusIndicator severity label />` tag; in page JSON the items are the scene's `children` and a value is a text child or a `StatusIndicator` scene. A status reads as the same dot and label in all three channels:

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

A value composed of other components (a `CopyButton`) and the `info` slot stay Vue. `DocMarkdown` and the scene registry load the list and its parts as async chunks.

## Sub-components

The root `key-value-list.vue` renders a `<dl>` that is the grid. It provides a context (`injection-key.ts` + `composables/use-key-value-list-context.ts`) holding the root test id and the `loading` state, read-only. `columns` is in the context too, so each Item sizes itself; a Group hands its Items `group`: one column beside other Groups, two facts to a row while the Group has the whole row. Every part throws a clear error when used outside `<KeyValueList>`.

Markup is valid HTML in both shapes: an Item is a `<div>` wrapping one `<dt>` and one `<dd>` (allowed as a direct child of `<dl>`). A Group is also a `<div>` child of the root `<dl>`: its title is the `<dt>`, and its `<dd>` holds a nested `<dl>` with the group's Items, a term whose description is a list of pairs. A heading element is not used for the group title because `<dt>` does not allow heading content.

- `key-value-list.vue`: the root: the `<dl>`, a container of wrapping rows, the `columns` layout, `aria-label`, `aria-busy`, the context. The compound `./key-value-list` exports `useKeyValueListContext` and the `KeyValueListContext` type (`CODE_QUALITY.md` § 3.5).
- `key-value-list-item/key-value-list-item.vue`: one pair: `<div>` > `<dt>` (label + `info`) + `<dd>` (value).
  - Props: `label: string` (required: the key, rendered in the `<dt>`); `expandable?: boolean` (default `false`: holds a long text to three lines with a Show more button, shown only when the text is longer).
  - Events: _none_.
  - Slots: `default`: the value (text or composed components); fallback is the empty-value marker (`<span aria-hidden="true">—</span><span class="sr-only">Not set</span>`), shown when the slot is omitted or renders nothing. `info`: optional affordance after the label text inside the `<dt>`, such as a `Hint`.
  - While the root is `loading`, the `<dd>` renders a `Skeleton` in place of the value; the label stays visible. In the `split` variant the value cell shrinks to its content, so the skeleton there is `4rem` wide instead of the full cell, narrow enough to stay beside a long label.
  - `data-testid` fallback `key-value-list-item`; a consumer `data-testid` on the Item wins.
- `key-value-list-group/key-value-list-group.vue`: a titled column: `<div>` > `<dt>` (label) + `<dd>` > nested `<dl>` stacking its Items in one column (two facts to a row while the Group has the whole row, on a phone or in a drawer).
  - Props: `label: string` (required: the group's term, shown above its Items).
  - Events: _none_.
  - Slots: `default`: the group's `KeyValueList.Item` children.
  - Occupies one cell of the root grid, so `columns` sets how many groups sit side by side.
  - `data-testid` fallback `key-value-list-group`; a consumer `data-testid` on the Group wins.

<!-- Resulting layout:

  packages/ui/src/components/content/key-value-list/
  ├── key-value-list.vue
  ├── key-value-list.test.ts
  ├── index.ts
  ├── injection-key.ts
  ├── composables/use-key-value-list-context.ts
  ├── key-value-list-item/key-value-list-item.vue
  └── key-value-list-group/key-value-list-group.vue

  Exports: "./key-value-list": index.ts, "./key-value-list-root": key-value-list.vue,
  "./key-value-list-item", "./key-value-list-group": their .vue files. -->

## Props

| Prop        | Type                   | Default     | Required | JSDoc                                                                                                                                        |
| ----------- | ---------------------- | ----------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `variant`   | `'stacked' \| 'split'` | `'stacked'` | false    | How each pair is laid out: `stacked` puts the label over the value, `split` puts the label at the start and the value at the end of one row. |
| `columns`   | `1 \| 2 \| 3 \| 4`     | `2`         | false    | Most columns the list shows: two from 288 px, three from 816 px, four from 1,096 px, one below.                                              |
| `loading`   | `boolean`              | `false`     | false    | Replaces every value with a skeleton while the data loads; labels stay visible.                                                              |
| `ariaLabel` | `string`               | `''`        | false    | Accessible name of the list when no visible heading names it.                                                                                |

## Events

| _none_ | — | — |

Read-only display; interactive values (links, copy buttons) emit their own events.

## Slots

| Slot      | Scope | Notes                                                                                    |
| --------- | ----- | ---------------------------------------------------------------------------------------- |
| `default` | —     | `KeyValueList.Item` children, or `KeyValueList.Group` children — one shape per instance. |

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

## Motion & Animations

_none_

The loading shimmer belongs to the composed `Skeleton`, which already suppresses it under reduced motion; KeyValueList adds no animation or transition of its own.

## Tokens

| Region                                        | Token (TOKENS.md)                          |
| --------------------------------------------- | ------------------------------------------ |
| key (`<dt>`)                                  | `.text-label-sm`, `var(--text-muted)`      |
| value (`<dd>`)                                | `.text-body-sm`, `var(--text-default)`     |
| empty-value marker                            | `.text-body-sm`, `var(--text-muted)`       |
| group title                                   | `.text-heading-2xs`, `var(--text-default)` |
| grid gap (column / row)                       | `var(--spacing-lg)` / `var(--spacing-md)`  |
| key → value gap                               | `var(--spacing-2xs)`                       |
| inline value components gap                   | `var(--spacing-xs)`                        |
| group title → items gap; items inside a group | `var(--spacing-sm)`                        |
| info slot gap after label                     | `var(--spacing-2xs)`                       |
| `split`: label → value gap; row gap           | `var(--spacing-md)`; `var(--spacing-sm)`   |

Layout notes: the `<dd>` is `flex flex-wrap items-center` with `min-w-0` and `break-words`, so composed values line up on one row and long unbroken IDs or URLs wrap instead of overflowing the cell. A `TableCellLink` inside the value drops its one-line cut and wraps. On a fine pointer a `CopyButton` placed directly in the value keeps its 28px box but takes a 20px line (a `--spacing-2xs` negative block margin), so its row lines up with its neighbours. No surface, border or shape tokens: the container (`card`, a page band) supplies them.

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Native description list: root `<dl>`, each Item `<div>` > `<dt>` + `<dd>`; each Group `<div>` > `<dt>` + `<dd>` > nested `<dl>`. Screen readers announce term/definition pairs with no ARIA roles added.
- `ariaLabel` is applied as `aria-label` on the root `<dl>` only when non-empty; when a visible heading precedes the list, the consumer names it with `aria-labelledby` through `$attrs` instead.
- Loading: `aria-busy="true"` on the root; each `Skeleton` is decorative (`aria-hidden`), so assistive tech reads the labels and waits for the values.
- Empty value: `—` is `aria-hidden="true"`; a `sr-only` "Not set" gives the `<dd>` an announced value.
- Keyboard map: the component itself has no tab stop. Focus moves only through interactive values and `info` affordances (`TableCellLink`, `CopyButton`, `Hint`) in reading order, each with its own focus ring and key handling.
- Reading order follows source order: row by row across the grid, top to bottom inside a group.
- Contrast: `var(--text-muted)` keys and `var(--text-default)` values at ≥4.5:1 on `var(--bg-surface)` and `var(--bg-canvas)` in both themes.
- No motion of its own; the composed `Skeleton` carries `motion-reduce:animate-none`.
- Touch targets belong to the composed interactive values; a `stacked` row is at least 52 px from the next, so their 44 px hit areas never overlap and the row does not grow; a `split` value that holds a link, button or field grows to 44 px (`--height-touch`) on a coarse pointer (F13-RF-S-1). Show more answers across 44 px and carries `aria-expanded`.

## Right-to-left

- Layout uses logical properties only: in the `split` variant the value sits at the inline end (`ms-auto`, `justify-end`, `text-end`), so it moves to the left edge on a right-to-left page.
- Every value is isolated: the `<dd>` renders the default slot inside a `<bdi dir="auto">` that is its own wrapping flex box (a `display: contents` box isolates nothing in Firefox). A value takes the direction of its own text, so `$0.00 / month` and `/api/orders` keep their order on a right-to-left page in every engine; the parts of a composed value sit in that box with the same gap, in the value's direction, and each value hugs its text at the page's start (or end, in `split`) edge, on every line when it wraps (`text-align: match-parent`, and a physical `justify-content` read from the `<dd>`, so it follows the page and not the value's own direction).

## Examples

- Default: a resource details list: Workload ID with a `CopyButton`, Status with a `StatusIndicator`, Created at, Region, and Domain as a `TableCellLink` (default text, underlined on hover only, with the globe glyph and the external-link glyph), at the default `columns` with controls driving `columns` and `loading`.
- Columns: composite: the same facts at `columns` 2, 3 and 4 stacked in one frame (the `Types` equivalent for the `columns` axis).
- Groups: two to three `KeyValueList.Group` columns (General, Networking, Source) with an `info` `Hint` on one key and one empty value.
- Loading: `loading: true` on the Default facts.
- EmptyValue: a domain setting with two unset items showing the empty-value marker; the per-Item empty state.
- WithHint: one key with an `info` `Hint`; the `info` slot on its own.
- LongValues: a service, a resource, a bucket with its version, a domain and a note with names far longer than the row, showing § Long values. Justified: it is the rule every facts list follows.
- Split: a subscription plan card with `variant="split"` (Plan price, Billing period, Next invoice, Payment method); justified because `variant` changes the layout of every pair.
- Markdown: the workload facts as `<KeyValueList>` with `<KeyValueListItem>` tags rendered by `DocMarkdown`, values with a `StatusIndicator` tag and a link, and one empty value. Justified: the docs channel (RV-K2-1).
- PageJson: the same facts as a `KeyValueList` scene with item `children`, text values and a `StatusIndicator` status in a `console-showcase-section` entry rendered by `SitePage`, with the JSON shown. Justified: the site channel (RV-K2-1).

Justification: KeyValueList has a two-value `variant` axis (`Split` shows the non-default one) and no `size` axis; its other axes are `columns` (shown as the composite `Columns` story) and the Group shape, a distinct anatomy the consumer must see composed. `Loading` is the state story for the declared `loading` prop.

## Decisions and open questions

Decisions taken while drafting (non-interactive run):

- **Group markup.** A heading inside the root `<dl>` is invalid HTML, so a Group is a `<dt>` title + `<dd>` holding a nested `<dl>`. The group title is therefore not in the document heading outline. Open: is a heading outline for groups required (it would mean the root renders a `<div>` instead of a `<dl>` when grouped)?
- **Loading shape.** Labels stay visible and only values become `Skeleton`s, because the labels are known before the data arrives and keeping them avoids a layout jump. Open: should labels also skeleton (the brief said "Skeleton label/value pairs")?
- **Empty value.** Fallback inside the default slot: `—` hidden from assistive tech plus a `sr-only` "Not set". The announced text is a fixed English string; open: expose it for localisation (an `emptyLabel` prop would need a spec revision).
- **Key typography.** Keys use `.text-body-sm` muted per the brief; the `ResourceSummary` template this replaces uses `.text-label-sm` muted. Open: confirm which one, since migrating the templates will shift the key style otherwise.
- **Repeated test ids.** Every Item shares `key-value-list-item` (as table rows share theirs); tests target one by text or by a consumer-supplied `data-testid`.
- **`aria-label` on `<dl>`.** Verify in the axe test that naming a `<dl>` passes; if axe flags it, fall back to `aria-labelledby` from a visible heading.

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
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
