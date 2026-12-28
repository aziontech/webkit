---
name: subject-grid-section
category: section
structure: monolithic
template: 2
status: implemented
spec_version: 9
created: 2026-11-05
last_updated: 2026-12-28
checksum: 362d6ff66593a4716c4eeff8a30c9e9823789e66e01e420371c0b2c3338f5515
---

# SubjectGridSection — Component Spec

## Purpose

A library of learning subjects in a divider grid: each subject is one framed card with its name, what it covers and a list of its article links, and an optional closing call to action spans every cell left in the grid's last row so the grid ends without an empty cell. It is a page section (the site places it from a `{ _id: 'subject-grid-section', props }` entry and binds `props` straight onto it) so its whole API is the props below, and it composes `module`, `registration-frame`, `card-grid`, `call-to-action` and `button` rather than owning any anatomy of its own.

## When to use

- On the Learning Center index, to list every subject with the articles that teach it.
- Whenever a page needs a grid of topic cards that each carry a short list of links, closed by one call to action.

## When NOT to use

- For a grid of features with artwork: use `feature-tiles-section`.
- For a filterable list of rows: use `listing-index-section`.
- Inside another band's cell: compose `registration-frame` and `call-to-action` directly.

## Related

- `call-to-action`: the `lead` band drawn in the closing cell.
- `card-grid`: the divider grid the subject cards sit in.

## Best practices

- Give every subject a unique `slug`; it is the card's `id`, so a `#slug` link lands on it.
- Keep the subject count at a multiple of three plus one when `closing` is set, so the closing cell takes two thirds of the last row on desktop; any other count still ends flush, with the closing cell across one cell or a full row.
- Keep each subject's articles to a handful; the card grows with its list.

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

## Props

| Prop        | Type                          | Default     | Required | JSDoc                                                                                                                                                                                                                       |
| ----------- | ----------------------------- | ----------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `anchor`    | `string`                      | `''`        | false    | In-page `id` of the band, the target of a `#hash` link.                                                                                                                                                                     |
| `subjects`  | `SubjectGridSectionSubject[]` | `[]`        | false    | The subject cards, in order; each is `{ slug, title, description, articles }` where every article is `{ label, href }`. Subjects without a title or a linked article are skipped.                                           |
| `closing`   | `SubjectGridSectionClosing`   | `undefined` | false    | Call to action across the cells left in the grid's last row; `{ eyebrow, title, titleMuted, description, primaryAction, secondaryAction }` where each action is `{ label, href, trailing?, target? }`. Omitted when absent. |
| `ariaLabel` | `string`                      | `''`        | false    | Accessible name of the band; empty leaves the section unnamed. Set it so the band is a named region landmark.                                                                                                               |

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`
- Up to three columns from the large breakpoint, one below the small one. With `closing` the grid takes `card-grid`'s `fixed` layout (equal tracks whatever the count), so the closing cell spans the cells the subjects leave in the last row (`3 - count % 3` from the large breakpoint, `2 - count % 2` from the small one), never leaving a divider-coloured empty cell; with a count of three times n plus one it takes two thirds of the last row on desktop, as on azion.com's learning page. Without `closing` it takes the `balanced` layout: two subjects sit in halves, four in two rows of two, and the cells an uneven last row leaves are filled with the canvas
- Empty: when no subject carries a title and a linked article the band renders nothing, not the grid, not the closing cell

## Motion & Animations

| Trigger                  | Animation / Transition                                            | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback         |
| ------------------------ | ----------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------- |
| hover on an article link | `transition-colors duration-moderate-01 ease-productive-entrance` | inline (matches catalog)                               | `motion-reduce:transition-none` |

## Tokens

| Region                             | Token (TOKENS.md)          |
| ---------------------------------- | -------------------------- |
| typography (subject title)         | `.text-heading-sm`         |
| typography (description, articles) | `.text-body-sm`            |
| subject title                      | `var(--text-default)`      |
| description and article links      | `var(--text-muted)`        |
| article link hover                 | `var(--text-default)`      |
| card fill                          | `var(--bg-canvas)`         |
| closing cell fill                  | `var(--bg-surface-raised)` |
| card inset                         | `var(--spacing-xl)`        |
| card rhythm                        | `var(--spacing-lg)`        |
| focus ring                         | `var(--ring-color)`        |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.2 AA)

- Visible focus: each article link draws `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring-color)`; the closing buttons own theirs.
- Keyboard map: `Tab` moves through the article links in reading order, then the closing actions; `Enter` follows one. Nothing else in the band is interactive.
- ARIA: the band is a `<section>` carrying `anchor` as its `id` and named by `ariaLabel` when set, so it becomes a region landmark; each subject is an `h3` over a `role="list"` of links; the closing cell is `call-to-action`'s own section, named by its title. A button whose `target` is `_blank` is named by its label followed by the locale's `common.newTab` words, so it says it opens a new tab.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): titles `var(--text-default)`, descriptions and links `var(--text-muted)`.
- `motion-reduce:transition-none motion-reduce:transform-none`: the article link colour transition carries `motion-reduce:transition-none`.
- Touch target: the closing actions are large `button`s; article links are text links inside a list that grow to a 44 px tall row on a coarse pointer. With a mouse each article link answers across at least 24 px.

## Internationalization

- No built-in strings: subject titles, descriptions, article labels, the closing copy and `ariaLabel` arrive through props.

## Right-to-left

- Layout: the composed `card-grid` and `call-to-action` use logical utilities, so the grid fills from the inline start.
- Icons: the closing buttons' chevrons mirror (owned by `button`).
- Keyboard: unchanged.

## Responsive

- One subject per row on phones (`mobileColumns: 1`), up to three columns from the grid's breakpoint up; the closing cell spans the cells left in the last row.
- No horizontal scroll at 320 px.

## Performance

- Bundle budget: the `subject-grid-section` entry in `.size-limit.json`.
- Renders static cards and links; no state, timers or observers.

## Examples

- Default: a library of subjects, each with its articles, as the Learning Center lays it out.
- Site JSON `site-default.json` / `site-default.vue` holds the same band as a page JSON entry rendered by `SitePage`.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
