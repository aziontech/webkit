---
title: "Subject Grid Section"
description: "A library of learning subjects in a divider grid: each subject is one framed card with its name, what it covers and a list of its article links, and an optional closing call to action spans every cell left in the grid…"
import: "@aziontech/ui/subject-grid-section"
structure: monolithic
stability: ga
url: https://design.azion.run/components/subject-grid-section
md_url: https://design.azion.run/components/subject-grid-section.md
json_url: https://design.azion.run/components/subject-grid-section.json
---

# Subject Grid Section

> A library of learning subjects in a divider grid: each subject is one framed card with its name, what it covers and a list of its article links, and an optional closing call to action spans every cell left in the grid's last row so the grid ends without an empty cell. It is a page section (the site places it from a `{ _id: 'subject-grid-section', props }` entry and binds `props` straight onto it) so its whole API is the props below, and it composes `module`, `registration-frame`, `card-grid`, `call-to-action` and `button` rather than owning any anatomy of its own.

- Import: `import SubjectGridSection from '@aziontech/ui/subject-grid-section'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [subject-grid-section.json](subject-grid-section.json)

## Usage

```vue
<script setup>
  import SubjectGridSection from '@aziontech/ui/subject-grid-section'
</script>

<template>
  <SubjectGridSection
    anchor="subjects"
    :subjects="[
      {
        slug: 'cdn',
        title: 'CDN',
        description: 'Reduce latency by caching content close to users.',
        articles: [{ label: 'What is a CDN?', href: '/learning/cdn/what-is-a-cdn/' }]
      }
    ]"
    :closing="{
      eyebrow: 'Next step',
      title: 'Put what you learned to work.',
      titleMuted: 'On Azion.',
      description: 'Deploy your first application in minutes.',
      primaryAction: { label: 'Start for free', href: '/signup' },
      secondaryAction: { label: 'Talk to sales', href: '/contact', trailing: true }
    }"
  />
</template>
```

## When to use

- On the Learning Center index, to list every subject with the articles that teach it.
- Whenever a page needs a grid of topic cards that each carry a short list of links, closed by one call to action.

## When not to use

- For a grid of features with artwork: use `feature-tiles-section`.
- For a filterable list of rows: use `listing-index-section`.
- Inside another band's cell: compose `registration-frame` and `call-to-action` directly.

## Do

- Give every subject a unique `slug`; it is the card's `id`, so a `#slug` link lands on it.
- Keep the subject count at a multiple of three plus one when `closing` is set, so the closing cell takes two thirds of the last row on desktop; any other count still ends flush, with the closing cell across one cell or a full row.
- Keep each subject's articles to a handful; the card grows with its list.

## Related

- [call-to-action](call-to-action.md): the `lead` band drawn in the closing cell.
- [card-grid](card-grid.md): the divider grid the subject cards sit in.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `anchor` | `string` | `''` | In-page `id` of the band, the target of a `#hash` link. |
| `subjects` | `SubjectGridSectionSubject[]` | `[]` | The subject cards, in order; each is `{ slug, title, description, articles }` where every article is `{ label, href }`. Subjects without a title or a linked article are skipped. |
| `closing` | `SubjectGridSectionClosing` | `undefined` | Call to action across the cells left in the grid's last row; `{ eyebrow, title, titleMuted, description, primaryAction, secondaryAction }` where each action is `{ label, href, trailing?, target? }`. Omitted when absent. |
| `ariaLabel` | `string` | `''` | Accessible name of the band; empty leaves the section unnamed. Set it so the band is a named region landmark. |

## States

- Visual states: `default`
- Up to three columns from the large breakpoint, one below the small one. With `closing` the grid takes `card-grid`'s `fixed` layout (equal tracks whatever the count), so the closing cell spans the cells the subjects leave in the last row (`3 - count % 3` from the large breakpoint, `2 - count % 2` from the small one), never leaving a divider-coloured empty cell; with a count of three times n plus one it takes two thirds of the last row on desktop, as on azion.com's learning page. Without `closing` it takes the `balanced` layout: two subjects sit in halves, four in two rows of two, and the cells an uneven last row leaves are filled with the canvas
- Empty: when no subject carries a title and a linked article the band renders nothing, not the grid, not the closing cell

## Accessibility

- Keyboard map: `Tab` moves through the article links in reading order, then the closing actions; `Enter` follows one. Nothing else in the band is interactive.
- ARIA: the band is a `<section>` carrying `anchor` as its `id` and named by `ariaLabel` when set, so it becomes a region landmark; each subject is an `h3` over a `role="list"` of links; the closing cell is `call-to-action`'s own section, named by its title. A button whose `target` is `_blank` is named by its label followed by the locale's `common.newTab` words, so it says it opens a new tab.

## Right-to-left

- Layout: the composed `card-grid` and `call-to-action` use logical utilities, so the grid fills from the inline start.
- Icons: the closing buttons' chevrons mirror (owned by `button`).
- Keyboard: unchanged.

## Responsive

- One subject per row on phones (`mobileColumns: 1`), up to three columns from the grid's breakpoint up; the closing cell spans the cells left in the last row.
- No horizontal scroll at 320 px.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use the band for a library of subjects with their articles, as the Learning Center places it: two subject cards with their articles and the closing call to action in the last cell. Remove `closing` and the grid ends on the last subject; a band with no subjects renders nothing at all.

File: `examples/subject-grid-section/default.vue`
