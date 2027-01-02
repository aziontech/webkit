---
title: "Listing Table Section"
description: "A titled preview of a longer listing: a few linked rows in columns, and one outlined button into the full list."
import: "@aziontech/ui/listing-table-section"
structure: monolithic
stability: ga
url: https://design.azion.run/components/listing-table-section
md_url: https://design.azion.run/components/listing-table-section.md
json_url: https://design.azion.run/components/listing-table-section.json
---

# Listing Table Section

> A titled preview of a longer listing: a few linked rows in columns, and one outlined button into the full list. It is a page section: the site places it from a `{ _id: 'listing-table-section', props }` entry and binds `props` straight onto it, and it composes `module`, `module-header`, `registration-frame`, `table` and, below `sm`, `item`. Each row is one link named by its first column; a pointer click anywhere on the row follows that link (with the same modifier keys), and the link stays the keyboard and screen-reader path. The other columns are metadata in the small overline, each clamped to two lines with its full text as a tooltip. Below `sm` the same rows become a list of items, the first column as the title and the second as the description in the small overline, with the button going full width.

- Import: `import ListingTableSection from '@aziontech/ui/listing-table-section'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, site pages (page JSON)
- API as JSON: [listing-table-section.json](listing-table-section.json)

## Usage

```vue
<script setup>
  import ListingTableSection from '@aziontech/ui/listing-table-section'
</script>

<template>
  <ListingTableSection
    title="Latest roles"
    :columns="[
      { key: 'role', label: 'Role', grow: 2 },
      { key: 'team', label: 'Team and location', grow: 2 },
      { key: 'type', label: 'Work type', align: 'end' }
    ]"
    :data="[
      {
        href: '/careers/software-engineer-go',
        values: {
          role: 'Software Engineer (Go)',
          team: 'Engineering · Porto Alegre',
          type: 'Hybrid · Full-time'
        }
      }
    ]"
    :primary-action="{ label: 'See all 23 roles', href: '/careers/jobs', trailing: true }"
  />
</template>
```

## When to use

- To preview the latest entries of a listing (open roles, releases, events) with a way into the full list.

## When not to use

- For a filterable or paginated listing: use `listing-index-section`.
- For a comparison of plans or features: use the pricing matrix.

## Do

- Keep three columns at most; the first names the row and the second describes it on phones.
- Give the wide columns `grow: 2` and align a short trailing column to `end`.
- Keep the preview to a handful of rows and point `primaryAction` at the full listing.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `rows` is now `data`.

## Related

- [table](table.md): the composition table the wide layout renders.
- [listing-index-section](listing-index-section.md): the full listing this band links into.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `anchor` | `string` | `''` | In-page id set on the band so a `#hash` link can scroll to it. |
| `title` | `string` | `''` | Headline of the band, rendered by the left-aligned section title as its `h2`; the band renders no header when empty. |
| `columns` | `ListingTableSectionColumn[]` | `[]` | The columns left to right; each is `{ key, label, grow?, align? }` where `key` picks the row value, `grow` is the flex weight (1, 2 or 3) and `align` is `start` or `end`. The first column names the row and the second describes it on phones. |
| `data` | `ListingTableSectionRow[]` | `[]` | The linked rows, in order; each is `{ href, values }` where `values` maps a column key to its text. |
| `primaryAction` | `ModuleHeaderAction` | `undefined` | Outlined button into the full listing, in the table footer; `{ label, href, trailing? }` where `trailing` adds the chevron. Omitted when absent. |

## States

- Whole-row navigation: a click on a row outside its link is forwarded to the link, keeping `ctrl`/`meta`/`shift`/`alt`; a click that ends a text selection is not forwarded
- Empty: when `data` or `columns` is empty the band renders nothing, not the header, not the frame
- The header renders only when `title` is set; the footer button only when `primaryAction` is set
- Below `sm` the table is hidden and the rows render as an item list

## Accessibility

- Keyboard map: `Tab` reaches each row's link and then the button; `Enter` follows it.
- ARIA: the band is a `<section>` named by its title (`aria-label`) when one is set; the table keeps its native column headers; the phone list is the same rows as list items.

## Right-to-left

- Icons: the button's trailing chevron mirrors (owned by `button`).

## Responsive

- Narrow (< `sm`): the table is hidden and the rows render as an item list, the description in the small overline, the button full width.
- Touch: each phone row is a whole-item link; each table row is a whole-row target.
- Reflow: no horizontal scroll at 320 px; from `sm` to `lg` the role wraps and metadata clamps to two lines instead of widening the table, its full text in the tooltip.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it to show the latest few records with a way into the full list, as the Careers page does with its latest roles and the button in the table footer. A band with no rows renders nothing, and one with no `primaryAction` drops its button.

File: `examples/listing-table-section/default.vue`
