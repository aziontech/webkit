---
name: customer-use-cases-section
category: section
structure: monolithic
template: 2
status: implemented
spec_version: 12
created: 2026-11-04
last_updated: 2026-12-28
checksum: 344566c542a8b4ca50e25b042d1494a77115231a2d7bfed268408edcba7945b3
---

# CustomerUseCasesSection — Component Spec

## Purpose

The "what teams use it for" band of a product page: a three-column frame whose first cell carries the band's overline, headline, lead and one call to action, followed by one cell per use case. It is a page section (the site places it from a `{ _id: 'customer-use-cases-section', props }` entry and binds `props` straight onto it) so its whole API is the props below, and it composes `card-grid`, `registration-frame`, `eyebrow`, `feature-item` and `button` rather than owning any anatomy of its own.

## When to use

- Use CustomerUseCasesSection when the band's title sits in the first grid cell with one action.
- On a product or solution page, right after the opening band, to name the concrete jobs the product is bought for. It is the one use-case band of a product page.
- Whenever a page needs three to six short, icon-led use cases with one link out to the documentation.

## When NOT to use

- For a grid of features with artwork: use `feature-tiles-section`.
- For use cases that each link to their own page, or any grid of claims with no single action: use `capability-grid-section`.
- Inside another band's cell: compose `feature-item` directly.

## Related

- `feature-item`: the icon, title and description cell each use case is rendered with.
- `card-grid`: the frame grid this band lays its cells in.

## Best practices

- On a product page give exactly four `items`; the first cell spans two rows at `lg`, so four cases fill the grid exactly. Elsewhere keep to four or so.
- Write `title` as the heading the page's outline needs; it is the band's `h2`.
- Give `primaryAction` an `href` to the documentation and set `trailing` so the chevron reads as "go".
- Leave `eyebrow` as the product name; it is the overline the reader scans first.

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

## Props

| Prop            | Type                            | Default     | Required | JSDoc                                                                                                                                                  |
| --------------- | ------------------------------- | ----------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `eyebrow`       | `string`                        | `''`        | false    | Eyebrow above the headline in the title cell, closed by the blinking cursor.                                                                           |
| `title`         | `string`                        | `''`        | false    | Headline of the band, rendered as its `h2` in the title cell.                                                                                          |
| `description`   | `string`                        | `''`        | false    | One-line lead under the headline.                                                                                                                      |
| `primaryAction` | `ModuleHeaderAction`            | `undefined` | false    | Button pinned to the foot of the title cell; `{ label, href, trailing?, target? }` where `trailing` adds the chevron. Omitted when absent.             |
| `items`         | `CustomerUseCasesSectionItem[]` | `[]`        | false    | The use cases rendered as frame cells, in order; each item is `{ icon, title, description, href? }`, and an `href` renders the cell's claim as a link. |
| `anchor`        | `string`                        | `''`        | false    | In-page id set on the band so a hash link can target it.                                                                                               |

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`
- Empty: when `items` is empty the band renders nothing (not the title cell, not the frame) because a use-case band with no use cases is absent from the page, not an `empty-state`
- The title cell spans two rows from `lg`, so four items fill a three-column grid exactly
- An item with `href` renders its `feature-item` as a link to it, its headline closing on a trailing arrow; items without one stay plain cells
- The eyebrow carries the `//` prefix that marks every marketing section header.

## Motion & Animations

_none_

## Tokens

| Region                | Token (TOKENS.md)       |
| --------------------- | ----------------------- |
| typography (headline) | `.text-heading-lg`      |
| typography (lead)     | `.text-body-md`         |
| headline text         | `var(--text-default)`   |
| lead text             | `var(--text-muted)`     |
| title cell rhythm     | `var(--spacing-md)`     |
| lead to action gap    | `var(--spacing-xl)`     |
| frame rules and marks | `var(--border-default)` |
| cell fill             | `var(--bg-canvas)`      |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.2 AA)

- Visible focus: owned by the composed `button`, whose anchor carries its own focus ring.
- Keyboard map: `Tab` reaches the action link, then each linked use case in order; `Enter` follows it. Nothing else in the band is interactive.
- ARIA: the band is a `<section>` labelled by its `h2` (`aria-labelledby`); each use case is a `feature-item` with an `h3`, so the outline reads band → use cases. The overline is decorative text. An action whose `target` is `_blank` opens a new tab (the button adds `rel="noopener noreferrer"`) and is named by its label followed by the locale's `common.newTab` words.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): headline `var(--text-default)`, lead `var(--text-muted)`; icon colours are `feature-item`'s.
- `motion-reduce:transition-none motion-reduce:transform-none`: the overline cursor and the button's hover belong to `eyebrow` and `button`, which carry their own reduced-motion fallback; this band adds no motion.
- Touch target: the action is a large `button`.

## Internationalization

- No built-in strings: the eyebrow, title, description, items and action label are marketing copy passed through props.

## Right-to-left

- Layout: the composed `card-grid`, `registration-frame` and `feature-item` use logical utilities, so the intro cell sits at the inline start.
- Icons: the trailing chevron of the action is the `button`'s own and follows its mirroring.
- Keyboard: unchanged.

## Responsive

- Below small the intro cell and the use cases stack in one column; from small to large the intro cell spans the row over the use cases, which run two across with an odd last case spanning the row; from large the intro cell spans two rows beside the use cases.
- The action button takes the full width of the title cell below small and its own width from small up.
- No horizontal scroll at 320 px.

## Performance

- Bundle budget: the `customer-use-cases-section` entry in `.size-limit.json`.
- Renders a handful of static cells; no state, timers or observers.

## Examples

- Default

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
