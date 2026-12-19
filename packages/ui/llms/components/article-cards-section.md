---
title: "Article Cards Section"
description: "A titled row of three linked article cards on one hairline frame grid with no gutter, stacking to one column on mobile."
import: "@aziontech/ui/article-cards-section"
structure: monolithic
stability: ga
url: https://design.azion.run/components/article-cards-section
md_url: https://design.azion.run/components/article-cards-section.md
json_url: https://design.azion.run/components/article-cards-section.json
---

# Article Cards Section

> A titled row of three linked article cards on one hairline frame grid with no gutter, stacking to one column on mobile. Each card is a single link: a 16:9 media cell holding the article's cover (or, when it has none, the client's mark in one flat ink that follows the theme) then the headline, the deck and a `meta` overline pinned to the foot. It is a page section: the site places it from a `{ _id: 'article-cards-section', props }` entry and binds `props` straight onto it, and it composes `module`, `module-header`, `registration-frame` and `card-grid`. `variant` places the heading only: `start` at the start (an article's closing row), `center` centred over the cards under an overline (a landing-page band); the cards keep the same shape in both.

- Import: `import ArticleCardsSection from '@aziontech/ui/article-cards-section'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [article-cards-section.json](article-cards-section.json)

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

## When to use

- To close a blog post with its related articles, or a success story with its related stories.
- To show three stories as a landing-page band under a centred heading.

## When not to use

- For the full, filterable list of articles: use `article-index-section`.
- For one featured article selected from a wall: use `article-highlight-section`.

## Do

- Give a card either `image` or `mark`; the mark is drawn only when there is no cover.
- Keep the band to three cards so the frame row stays full.
- Set `target: '_blank'` on a card whose article lives on another site; it opens in a new tab and says so to assistive technology.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `kind` is now `align`; values: `left` → `start`, `centered` → `center`.
- `variant` is now `align`.

## Related

- [card-grid](card-grid.md): the frame grid the cards sit on.
- [article-highlight-section](article-highlight-section.md): the blog's opening band.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `align` | `'start' \| 'center'` | `'start'` | Placement of the heading: `start` sets it at the start, `center` centres it over the cards. |
| `anchor` | `string` | `''` | Id set on the band so an in-page `#hash` link can target it. |
| `eyebrow` | `string` | `''` | Eyebrow above the heading. |
| `title` | `string` | `''` | Headline of the band; the band renders no header when empty. |
| `items` | `ArticleCardsSectionItem[]` | `[]` | The cards, in order; each is `{ id, href, title, description, meta, image?, mark?, target? }`; a card whose `target` is `_blank` opens in a new tab. |
| `ariaLabel` | `string` | `''` | Accessible name of the card grid. |

## States

- Visual states: `default`, `hover` (the card lifts to the raised surface and its media scales up), `focus-visible` (inset ring)
- `data-align` mirrors the `align` prop and places the heading
- Empty: when `items` is empty the band renders nothing, not the header, not the frame
- The header renders only when `title` is set
- `anchor` sets the band's `id`; a card whose `target` is `_blank` links with `rel="noopener"`
- A card title clamps to two lines (`line-clamp-2`); the clamp is visual only, so the full title stays in the accessibility tree, with no `title` attribute.

## Accessibility

- Keyboard map: `Tab` moves card to card; `Enter` follows the link.
- ARIA: the band is a `<section>` named by its title (`aria-label`) when one is set; the grid is a `group` named by `ariaLabel` when set; the headline is the section title's `h2` and each card's headline an `h3`; a cover is decorative (`alt=""`), a client mark is named by the client; a `_blank` card appends the visually hidden `(opens in a new tab)` to its name.

## Right-to-left

- Icons: none; a client mark is a logo and never mirrors.
- Keyboard: unchanged (`Tab` order follows the DOM).

## Responsive

- Container queries: none; the grid is three columns from `md` and one column below (from `CardGrid`).
- Narrow (≤ 640 px): the cards stack in one column and keep the 16:9 media cell.
- Touch: the whole card is the target.
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `articleCardsSection.opensInNewTab` | `(opens in a new tab)` | — |

- Formatting: none. Every other string is editorial copy that arrives through props.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use the band to close a blog post with related posts: the `start` heading over three of them, each with its cover. A band with no items renders nothing, and one with no title drops its header. Azion UI ships no editorial media, so the covers here are the neutral `@aziontech/ui/assets/placeholder-image.svg`; pass your own image URLs.

File: `examples/article-cards-section/default.vue`

### Layout

#### Center

Use `align="center"` for a landing-page band: the heading is centred under an eyebrow over three cards. Give an item a `mark` in place of an `image` and the card draws its client's mark, as for success stories.

File: `examples/article-cards-section/center.vue`
