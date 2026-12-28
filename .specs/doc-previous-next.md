---
name: doc-previous-next
category: docs
structure: monolithic
status: implemented
spec_version: 6
checksum: 02f073408a623fefd394c01ac8251504c053b3b5c3b9a5f46030307c03dd3977
created: 2026-08-22
last_updated: 2026-12-28
---

# DocPreviousNext — Component Spec

## Purpose

The previous / next pair that closes a documentation page. Each side is a link carrying an eyebrow and the destination's title; a side with no neighbour leaves its half of the row empty, so the remaining link stays anchored to its own edge rather than drifting to the centre.

## When to use

- Use DocPreviousNext only at the foot of a documentation page to link the previous and next documents.
- At the foot of a page that sits in a reading order: a guide, a tutorial, a numbered series.
- Whenever "what do I read next" has a single obvious answer in each direction.

## When NOT to use

- To page through a data set: that is `Pagination`, which walks pages of rows and owns a page number. This links two neighbouring documents and knows nothing about a total.
- On a page with no reading order (a reference index, a landing page): a next link that points somewhere arbitrary is worse than none.

## Related

- `Pagination`: the data counterpart; numbered pages over a collection, not two named documents.
- `DocTableOfContents`: navigation _within_ the page, where this is navigation _between_ pages.

## Best practices

- Pass the destination's real title, not "Next page". The title is what tells the reader whether they want to go.
- Leave a side `null` at the ends of a series rather than looping around.
- Handle `navigate` when the app routes client-side; the anchor's `href` is what makes the link real for everyone else.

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

## Props

| Prop            | Type                          | Default | Required | JSDoc                                                                       |
| --------------- | ----------------------------- | ------- | -------- | --------------------------------------------------------------------------- |
| `previous`      | `DocPreviousNextLink \| null` | `null`  | false    | The page before this one.                                                   |
| `next`          | `DocPreviousNextLink \| null` | `null`  | false    | The page after this one.                                                    |
| `previousLabel` | `string`                      | `''`    | false    | Eyebrow over the previous link. Empty uses the locale catalog (`Previous`). |
| `nextLabel`     | `string`                      | `''`    | false    | Eyebrow over the next link. Empty uses the locale catalog (`Next`).         |

`DocPreviousNextLink`: `{ label: string; href: string }`, `label` is the destination page title shown on the link.

## Events

| Event      | Payload                                          | Notes                                                                                                                |
| ---------- | ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| `navigate` | `(event: MouseEvent, page: DocPreviousNextLink)` | Fired when either neighbour is activated; `page` is the side that was clicked. Event first, per `event-payloads.md`. |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`, `hover` (the chevron travels outward), `focus-visible`
- One side absent renders an empty placeholder so the other stays edge-anchored; there is no `data-*` state, because the component holds none
- At every width the two links share one row in two equal columns, Previous on the start edge and Next on the end edge; a long title wraps inside its column. Each eyebrow lines up with its chevron on the outer edge, and the chevrons sit on the page's content edges.

## Motion & Animations

| Trigger              | Animation / Transition                                                                | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback         |
| -------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------- |
| hover on either side | `transition-transform duration-moderate-01 ease-productive-entrance` on the chevron | inline (matches catalog)                               | `motion-reduce:transition-none` |

## Tokens

| Region                | Token (TOKENS.md)                                                |
| --------------------- | ---------------------------------------------------------------- |
| typography (eyebrow)  | `.text-label-sm`                                                 |
| typography (title)    | `.text-label-md`                                                 |
| text (title, chevron) | `var(--text-default)`                                            |
| text (eyebrow)        | `var(--text-muted)`                                              |
| shape                 | `var(--shape-control)`                                           |
| spacing               | `var(--spacing-md)` / `var(--spacing-xs)` / `var(--spacing-2xs)` |
| ring                  | `var(--ring-color)`                                              |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.2 AA)

- Visible focus: `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring-color)` on each link.
- Keyboard map: `Tab` reaches each present side; `Enter` follows it. Nothing else: the component owns no keyboard model of its own.
- ARIA: the root is a `nav` labelled "Page navigation", so a screen reader announces it as a landmark distinct from the page's own nav. That name is **overridable** by passing `aria-label`: two nav landmarks may not share an accessible name (axe `landmark-unique`), so a page carrying two paginations must distinguish them. Each link's accessible name is its eyebrow plus the destination title; the chevrons are decorative (`aria-hidden`).
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons).
- Touch target: each side is a padded block, well over 44 × 44 px.

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Icons: the previous/next chevrons mirror (`rtl:-scale-x-100`) and their hover nudges point away from the label (`rtl:` flips the `translate-x`).
- Keyboard: no horizontal arrow-key logic.
- User data: none.

## Examples

- Default: both neighbours present.
- FirstPage: next only; the link stays anchored to its own edge instead of centring.
- LastPage: previous only, anchored to the start edge. Justified in writing here because that edge-anchoring is the component's one layout decision.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
