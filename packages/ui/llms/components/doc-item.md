---
title: "Doc Item"
description: "One row of the documentation's related-content list: a leading glyph in a framed 32px tile, the row's name, and the sentence that says what the thing is."
import: "@aziontech/ui/doc-item"
structure: monolithic
stability: ga
url: https://design.azion.run/components/doc-item
md_url: https://design.azion.run/components/doc-item.md
json_url: https://design.azion.run/components/doc-item.json
---

# Doc Item

> One row of the documentation's related-content list: a leading glyph in a framed 32px tile, the row's name, and the sentence that says what the thing is. When it has an `href` the title becomes an anchor stretched over the whole row (one tab stop, the full row as the hit area) closed by a trailing chevron, or a diagonal arrow when the destination leaves the documentation. The shell keeps `role="listitem"`, so a set of rows inside an `ItemList` is a real list to assistive technology.

- Import: `import DocItem from '@aziontech/ui/doc-item'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, docs pages (MDX)
- API as JSON: [doc-item.json](doc-item.json)

## Usage

```vue
<script setup>
  import DocItem from '@aziontech/ui/doc-item'
  import RegistrationFrame from '@aziontech/ui/registration-frame'
  import ItemList from '@aziontech/ui/item-list'
</script>

<template>
  <RegistrationFrame class="w-full bg-(--bg-surface)">
    <ItemList>
      <DocItem
        title="Functions"
        icon="az az-code"
        href="/docs/functions"
      >
        Build serverless applications on Azion's global network.
      </DocItem>
      <DocItem
        title="SQL Database"
        icon="az az-database"
        href="/docs/edge-sql"
      >
        Store relational data across the network.
      </DocItem>
    </ItemList>
  </RegistrationFrame>
</template>
```

## When to use

- The "Related products" band a page ends on: peer destinations where each entry needs a sentence to be understood.
- A one-column list of concepts or next steps, read at the page's own measure, with or without links.

## When not to use

- For a grid of scannable entries whose titles carry most of the meaning: use `DocCard` inside a `DocCardGroup`; a card claims a tile, a row claims one line.
- For an application resource list: compose `Item` and its parts directly; this row is documentation chrome.
- For a single call to action at the end of a page: that is a button, not a row.

## Do

- Keep the title to a noun phrase and let the sentence carry the verb; inline code in the sentence renders as the chip.
- Give every row of one list the same shape (all with glyphs or none, all linked or none) so the column reads as one object.
- Compose rows inside a `RegistrationFrame` (with a solid surface) holding an `ItemList`: the frame draws the single box and the list draws full-width dividers, and the `role="list"` parent is what makes each row's `role="listitem"` valid.

## Related

- `DocCard`: the cell counterpart. A card claims a whole tile; this claims one line.
- `Item` / `ItemMedia` / `ItemContent` / `ItemTitle` / `ItemDescription` / `ItemActions`: the Azion UI anatomy this row composes.
- `RegistrationFrame` + `ItemList`: the documented group pattern: the page draws one framed surface holding an `ItemList`, and the list rules between the rows. There is no `DocItemGroup` in the package; the group is this composition.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `''` | The row's name — what the reader is choosing. |
| `icon` | `string` | `''` | Azion icon class for the leading glyph. |
| `href` | `string` | `''` | Destination; when set the whole row becomes the link. |
| `target` | `'_self' \| '_blank'` | `'_self'` | Where the link opens. |
| `label` | `string` | `''` | Fallback copy when the default slot is empty. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The row's copy: one or two sentences of inline prose. |

## Assets

- Icons: every valid name is in [icons.md](../foundations/icons.md) (MCP `list_assets({ kind: "icons" })`). An unknown class renders nothing.

## States

- Visual states: `default`, `hover` and `focus-visible`, the last two exist only when the row is a link, and both are driven off the single title anchor via the shell's `has-[a:hover]` / `has-[a:focus-visible]` variants; a row with no `href` is inert
- The anchor appears on data, not on a mode prop: the title wraps in an anchor when `href` is set, and the trailing glyph region renders only then
- An external destination (absolute URL, `mailto:`, or explicit `target="_blank"`) swaps the chevron for the diagonal arrow (mirrored in right-to-left, so it points up and toward the inline end and its hover nudge follows it) and, for `target="_blank"`, adds `rel="noopener noreferrer"`
- `data-doc-chrome` is the `DocProse` contract (prose rules stop at the row's edge)
- Below `sm` an internal link drops its chevron column (the whole row is already the link), so the text gets the row width; an external link keeps its new-tab arrow.

## Accessibility

- Keyboard map: `Tab` reaches a linked row's title anchor, one stop per row; `Enter` follows it. A row with no `href` is not focusable and not announced as interactive.
- ARIA: `role="listitem"` lives on the shell, never on the anchor (axe `aria-allowed-role` forbids it there), so rows inside an `ItemList` with `role="list"` form a valid list. The anchor wraps only the title text, so the accessible name is the row's name with no duplicated `aria-label`; the stretched after-pseudo makes the whole row the pointer hit area without changing the accessible structure. Both glyphs are decorative (`aria-hidden`).
- A row that leaves the documentation carries `rel="noopener noreferrer"` on `target="_blank"` and swaps the chevron for a diagonal arrow, so the destination change is visible and not colour-only.
- A link that opens a new tab (`target="_blank"`) carries a visually hidden ` (opens in a new tab)` (`common.newTab`) inside its accessible name, the same words `DocMarkdown` adds to external prose links.

## Right-to-left

- Icons: the chevron and the external-link arrow both mirror, and their hover nudge moves toward the end edge (`rtl:` flips the `translate-x`).

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use a list of linked rows to send the reader to the next page, in the documented composition: a `RegistrationFrame` holding an `ItemList`. The link wraps the name and stretches over the row, so the whole row is the hit area with one tab stop per entry, and the trailing chevron says it travels.

File: `examples/doc-item/default.vue`

### Icons

#### Without icon

Leave `icon` out when no glyph fits the entry: the row keeps its title, its copy and its link, with no leading glyph.

File: `examples/doc-item/without-icon.vue`

### Behavior

#### External

Use it for a destination outside the documentation: an absolute URL, `mailto:` or `target="_blank"` swaps the chevron for a diagonal arrow, and `target="_blank"` adds `rel="noopener noreferrer"`.

File: `examples/doc-item/external.vue`

#### Inert

Leave `href` out for a row that names a concept and goes nowhere: the title is plain text, there is no hover, and the trailing glyph region disappears.

File: `examples/doc-item/inert.vue`
