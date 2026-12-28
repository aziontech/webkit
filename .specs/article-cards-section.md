---
name: article-cards-section
category: section
structure: monolithic
status: implemented
spec_version: 9
template: 2
created: 2026-11-05
last_updated: 2026-12-28
checksum: fbdf9e43286488f404310470939aa6ca819951251b8ef117466f5932ad0b48d7
---

# ArticleCardsSection — Component Spec

## Purpose

A titled row of three linked article cards on one hairline frame grid with no gutter, stacking to one column on mobile. Each card is a single link: a 16:9 media cell holding the article's cover (or, when it has none, the client's mark in one flat ink that follows the theme) then the headline, the deck and a `meta` overline pinned to the foot. It is a page section: the site places it from a `{ _id: 'article-cards-section', props }` entry and binds `props` straight onto it, and it composes `module`, `module-header`, `registration-frame` and `card-grid`. `variant` places the heading only: `start` at the start (an article's closing row), `center` centred over the cards under an overline (a landing-page band); the cards keep the same shape in both.

## When to use

- To close a blog post with its related articles, or a success story with its related stories.
- To show three stories as a landing-page band under a centred heading.

## When NOT to use

- For the full, filterable list of articles: use `article-index-section`.
- For one featured article selected from a wall: use `article-highlight-section`.

## Related

- `card-grid`: the frame grid the cards sit on.
- `article-highlight-section`: the blog's opening band.

## Best practices

- Give a card either `image` or `mark`; the mark is drawn only when there is no cover.
- Keep the band to three cards so the frame row stays full.
- Set `target: '_blank'` on a card whose article lives on another site; it opens in a new tab and says so to assistive technology.

## Usage

```vue
<script setup>
  import ArticleCardsSection from '@aziontech/ui/article-cards-section'
</script>

<template>
  <ArticleCardsSection
    align="start"
    title="Related articles"
    aria-label="Related articles"
    :items="[
      {
        id: 'how-to-reduce-ai-agent-latency',
        href: '/blog/how-to-reduce-ai-agent-latency',
        title: 'How do you reduce AI agent latency?',
        description: 'Learn where latency builds up in AI agents.',
        meta: 'SEP 23, 2026 • 8 min read',
        image: '/media/blog/reduce-ai-agent-latency.png'
      }
    ]"
  />
</template>
```

## Props

| Prop        | Type                        | Default   | Required | JSDoc                                                                                                                                                |
| ----------- | --------------------------- | --------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `align`     | `ArticleCardsSectionAlign`  | `'start'` | false    | Placement of the heading: `start` sets it at the start, `center` centres it over the cards.                                                          |
| `anchor`    | `string`                    | `''`      | false    | Id set on the band so an in-page `#hash` link can target it.                                                                                         |
| `eyebrow`   | `string`                    | `''`      | false    | Eyebrow above the heading.                                                                                                                           |
| `title`     | `string`                    | `''`      | false    | Headline of the band; the band renders no header when empty.                                                                                         |
| `items`     | `ArticleCardsSectionItem[]` | `[]`      | false    | The cards, in order; each is `{ id, href, title, description, meta, image?, mark?, target? }`; a card whose `target` is `_blank` opens in a new tab. |
| `ariaLabel` | `string`                    | `''`      | false    | Accessible name of the card grid.                                                                                                                    |

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`, `hover` (the card lifts to the raised surface and its media scales up), `focus-visible` (inset ring)
- `data-align` mirrors the `align` prop and places the heading
- Empty: when `items` is empty the band renders nothing, not the header, not the frame
- The header renders only when `title` is set
- `anchor` sets the band's `id`; a card whose `target` is `_blank` links with `rel="noopener"`
- A card title clamps to two lines (`line-clamp-2`); the clamp is visual only, so the full title stays in the accessibility tree, with no `title` attribute.
- Broken cover: an `image` that fails to load is dropped, so the cover shows its `mark` when it has one and otherwise the plain `--bg-surface` panel, never the browser's broken-image glyph.

## Motion & Animations

| Trigger                     | Animation / Transition                                               | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback         |
| --------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------- |
| hover fill change on a card | `transition-colors duration-fast-02 ease-productive-entrance`        | inline (matches catalog)                               | `motion-reduce:transition-none` |
| hover scale of the media    | `transition-transform duration-moderate-02 ease-productive-entrance` | inline (matches catalog)                               | `motion-reduce:transition-none` |

## Tokens

| Region            | Token (TOKENS.md)                                        |
| ----------------- | -------------------------------------------------------- |
| card fill         | `var(--bg-canvas)`, hover `var(--bg-surface-raised)`     |
| media cell        | `var(--bg-surface)`, rule `var(--border-default)`        |
| headline          | `text-heading-sm`, `var(--text-default)`                 |
| deck and overline | `text-body-sm` / `text-overline-sm`, `var(--text-muted)` |
| focus ring        | `var(--ring-color)`                                      |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.2 AA)

- Visible focus: each card is one link with an inset `focus-visible` ring.
- Keyboard map: `Tab` moves card to card; `Enter` follows the link.
- ARIA: the band is a `<section>` named by its title (`aria-label`) when one is set; the grid is a `group` named by `ariaLabel` when set; the headline is the section title's `h2` and each card's headline an `h3`; a cover is decorative (`alt=""`), a client mark is named by the client; a `_blank` card appends the visually hidden `(opens in a new tab)` to its name.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): text uses `--text-default` / `--text-muted` on the canvas.
- `motion-reduce:transition-none` on every transition.
- Touch target: the whole card is the target.

## Internationalization

| Key             | English source         | Override prop |
| --------------- | ---------------------- | ------------- |
| `common.newTab` | `(opens in a new tab)` | —             |

- Formatting: none. Every other string is editorial copy that arrives through props.

## Right-to-left

- Layout: logical utilities only; the frame grid mirrors through `CardGrid`.
- Icons: none; a client mark is a logo and never mirrors.
- Keyboard: unchanged (`Tab` order follows the DOM).
- User data: none.

## Responsive

- Container queries: none; the grid is three columns from `md` and one column below (from `CardGrid`).
- Narrow (≤ 640 px): the cards stack in one column and keep the 16:9 media cell.
- Touch: the whole card is the target.
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Performance

- Bundle budget: the `./article-cards-section` entry in `.size-limit.json`.
- Runtime budget: none: static.
- Heavy parts: none; covers load lazily.

## Examples

- Default
- Center: `align="center"`, the heading centred under an overline over cards that draw their client marks. One card per `align` value; Default shows `start`.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
