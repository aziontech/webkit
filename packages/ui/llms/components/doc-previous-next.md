---
title: "Doc Previous Next"
description: "The previous / next pair that closes a documentation page."
import: "@aziontech/ui/doc-previous-next"
structure: monolithic
stability: ga
url: https://design.azion.run/components/doc-previous-next
md_url: https://design.azion.run/components/doc-previous-next.md
json_url: https://design.azion.run/components/doc-previous-next.json
---

# Doc Previous Next

> The previous / next pair that closes a documentation page. Each side is a link carrying an eyebrow and the destination's title; a side with no neighbour leaves its half of the row empty, so the remaining link stays anchored to its own edge rather than drifting to the centre.

- Import: `import DocPreviousNext from '@aziontech/ui/doc-previous-next'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [doc-previous-next.json](doc-previous-next.json)

## Usage

```vue
<script setup>
  import DocPreviousNext from '@aziontech/ui/doc-previous-next'
</script>

<template>
  <DocPreviousNext
    :previous="{ label: 'Deploy an application', href: '/docs/deploy' }"
    :next="{ label: 'Bind a domain', href: '/docs/domains' }"
    @navigate="(event, page) => router.push(page.href)"
  />
</template>
```

## When to use

- Use DocPreviousNext only at the foot of a documentation page to link the previous and next documents.
- At the foot of a page that sits in a reading order: a guide, a tutorial, a numbered series.
- Whenever "what do I read next" has a single obvious answer in each direction.

## When not to use

- To page through a data set: that is `Pagination`, which walks pages of rows and owns a page number. This links two neighbouring documents and knows nothing about a total.
- On a page with no reading order (a reference index, a landing page): a next link that points somewhere arbitrary is worse than none.

## Do

- Pass the destination's real title, not "Next page". The title is what tells the reader whether they want to go.
- Leave a side `null` at the ends of a series rather than looping around.
- Handle `navigate` when the app routes client-side; the anchor's `href` is what makes the link real for everyone else.

## Related

- `Pagination`: the data counterpart; numbered pages over a collection, not two named documents.
- `DocTableOfContents`: navigation _within_ the page, where this is navigation _between_ pages.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `previous` | `DocPreviousNextLink \| null` | `null` | The page before this one. |
| `next` | `DocPreviousNextLink \| null` | `null` | The page after this one. |
| `previousLabel` | `string` | `''` | Eyebrow over the previous link. Empty uses the locale catalog (`Previous`). |
| `nextLabel` | `string` | `''` | Eyebrow over the next link. Empty uses the locale catalog (`Next`). |

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `navigate` | `(event: MouseEvent, page: DocPreviousNextLink)` | Fired when either neighbour is activated; `page` is the side that was clicked. Event first, per `event-payloads.md`. |

## States

- Visual states: `default`, `hover` (the chevron travels outward), `focus-visible`
- One side absent renders an empty placeholder so the other stays edge-anchored; there is no `data-*` state, because the component holds none
- At every width the two links share one row in two equal columns, Previous on the start edge and Next on the end edge; a long title wraps inside its column. Each eyebrow lines up with its chevron on the outer edge, and the chevrons sit on the page's content edges.

## Accessibility

- Keyboard map: `Tab` reaches each present side; `Enter` follows it. Nothing else: the component owns no keyboard model of its own.
- ARIA: the root is a `nav` labelled "Page navigation", so a screen reader announces it as a landmark distinct from the page's own nav. That name is **overridable** by passing `aria-label`: two nav landmarks may not share an accessible name (axe `landmark-unique`), so a page carrying two paginations must distinguish them. Each link's accessible name is its eyebrow plus the destination title; the chevrons are decorative (`aria-hidden`).

## Right-to-left

- Icons: the previous/next chevrons mirror (`rtl:-scale-x-100`) and their hover nudges point away from the label (`rtl:` flips the `translate-x`).

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it at the foot of a page in a series, with both neighbours present. Hover either side and the chevron travels outward. An app that routes in-page listens to `navigate`, which carries the click and the page.

File: `examples/doc-previous-next/default.vue`

### States

#### First page

The first page of a series passes only `next`. The link stays anchored to its own edge: an absent side leaves a placeholder rather than collapsing, so a lone Next never drifts into the middle of the row. A page carries one pagination, so it takes the default `aria-label`; give each its own only when two sit on one page, because two nav landmarks may not share an accessible name.

File: `examples/doc-previous-next/first-page.vue`

#### Last page

The last page of a series passes only `previous`, which stays anchored to the start edge with a placeholder where Next would be.

File: `examples/doc-previous-next/last-page.vue`
