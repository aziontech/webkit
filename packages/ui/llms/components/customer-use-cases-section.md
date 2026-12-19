---
title: "Customer Use Cases Section"
description: "The \"what teams use it for\" band of a product page: a three-column frame whose first cell carries the band's overline, headline, lead and one call to action, followed by one cell per use case."
import: "@aziontech/ui/customer-use-cases-section"
structure: monolithic
stability: ga
url: https://design.azion.run/components/customer-use-cases-section
md_url: https://design.azion.run/components/customer-use-cases-section.md
json_url: https://design.azion.run/components/customer-use-cases-section.json
---

# Customer Use Cases Section

> The "what teams use it for" band of a product page: a three-column frame whose first cell carries the band's overline, headline, lead and one call to action, followed by one cell per use case. It is a page section (the site places it from a `{ _id: 'customer-use-cases-section', props }` entry and binds `props` straight onto it) so its whole API is the props below, and it composes `card-grid`, `registration-frame`, `eyebrow`, `feature-item` and `button` rather than owning any anatomy of its own.

- Import: `import CustomerUseCasesSection from '@aziontech/ui/customer-use-cases-section'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [customer-use-cases-section.json](customer-use-cases-section.json)

## Usage

```vue
<script setup>
  import CustomerUseCasesSection from '@aziontech/ui/customer-use-cases-section'
</script>

<template>
  <CustomerUseCasesSection
    eyebrow="SQL Database"
    title="What teams use SQL Database for"
    description="Four ways teams put vector search and SQL to work."
    :primary-action="{ label: 'Docs', href: '/docs', trailing: true }"
    :items="[
      {
        icon: 'az az-comments',
        title: 'RAG Applications',
        description: 'Build topic-specific chatbots with the data stored in SQL Database.'
      },
      {
        icon: 'az az-search',
        title: 'Search Applications',
        description: 'Power search with vector similarity queries on stored embeddings.'
      }
    ]"
  />
</template>
```

## When to use

- Use CustomerUseCasesSection when the band's title sits in the first grid cell with one action.
- On a product or solution page, right after the opening band, to name the concrete jobs the product is bought for. It is the one use-case band of a product page.
- Whenever a page needs three to six short, icon-led use cases with one link out to the documentation.

## When not to use

- For a grid of features with artwork: use `feature-tiles-section`.
- For use cases that each link to their own page, or any grid of claims with no single action: use `capability-grid-section`.
- Inside another band's cell: compose `feature-item` directly.

## Do

- On a product page give exactly four `items`; the first cell spans two rows at `lg`, so four cases fill the grid exactly. Elsewhere keep to four or so.
- Write `title` as the heading the page's outline needs; it is the band's `h2`.
- Give `primaryAction` an `href` to the documentation and set `trailing` so the chevron reads as "go".
- Leave `eyebrow` as the product name; it is the overline the reader scans first.

## Related

- [feature-item](feature-item.md): the icon, title and description cell each use case is rendered with.
- [card-grid](card-grid.md): the frame grid this band lays its cells in.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `eyebrow` | `string` | `''` | Eyebrow above the headline in the title cell, closed by the blinking cursor. |
| `title` | `string` | `''` | Headline of the band, rendered as its `h2` in the title cell. |
| `description` | `string` | `''` | One-line lead under the headline. |
| `primaryAction` | `ModuleHeaderAction` | `undefined` | Button pinned to the foot of the title cell; `{ label, href, trailing?, target? }` where `trailing` adds the chevron. Omitted when absent. |
| `items` | `CustomerUseCasesSectionItem[]` | `[]` | The use cases rendered as frame cells, in order; each item is `{ icon, title, description, href? }`, and an `href` renders the cell's claim as a link. |
| `anchor` | `string` | `''` | In-page id set on the band so a hash link can target it. |

## States

- Visual states: `default`
- Empty: when `items` is empty the band renders nothing (not the title cell, not the frame) because a use-case band with no use cases is absent from the page, not an `empty-state`
- The title cell spans two rows from `lg`, so four items fill a three-column grid exactly
- An item with `href` renders its `feature-item` as a link to it, its headline closing on a trailing arrow; items without one stay plain cells
- The eyebrow carries the `//` prefix that marks every marketing section header.

## Accessibility

- Keyboard map: `Tab` reaches the action link, then each linked use case in order; `Enter` follows it. Nothing else in the band is interactive.
- ARIA: the band is a `<section>` labelled by its `h2` (`aria-labelledby`); each use case is a `feature-item` with an `h3`, so the outline reads band > use cases. The overline is decorative text. An action whose `target` is `_blank` opens a new tab (the button adds `rel="noopener noreferrer"`) and is named by its label followed by the locale's `common.newTab` words.

## Right-to-left

- Layout: the composed `card-grid`, `registration-frame` and `feature-item` use logical utilities, so the intro cell sits at the inline start.
- Icons: the trailing chevron of the action is the `button`'s own and follows its mirroring.
- Keyboard: unchanged.

## Responsive

- Below small the intro cell and the use cases stack in one column; from small to large the intro cell spans the row over the use cases, which run two across with an odd last case spanning the row; from large the intro cell spans two rows beside the use cases.
- The action button takes the full width of the title cell below small and its own width from small up.
- No horizontal scroll at 320 px.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it to list what customers build with a product, as the SQL Database page does: the product name as overline, the headline and lead in the title cell with a link out to the documentation, and four icon-led use cases filling the rest of the three-column frame. A band with no items renders nothing at all.

File: `examples/customer-use-cases-section/default.vue`
