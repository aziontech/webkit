---
title: "Article Highlight Section"
description: "The band that opens a blog under its hero."
import: "@aziontech/ui/article-highlight-section"
structure: monolithic
stability: ga
url: https://design.azion.run/components/article-highlight-section
md_url: https://design.azion.run/components/article-highlight-section.md
json_url: https://design.azion.run/components/article-highlight-section.json
---

# Article Highlight Section

> The band that opens a blog under its hero. One article is shown large (its cover beside its overline, headline, deck, read time and a button into it) over a wall of the highlight articles that acts as its selector. The wall is a tablist and the large article its panel; selecting a title on the wall swaps the panel with a short slide in the direction of travel, and every article is drawn invisibly under the panel so the band keeps the height of its tallest article and never jumps.

- Import: `import ArticleHighlightSection from '@aziontech/ui/article-highlight-section'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, site pages (page JSON)
- API as JSON: [article-highlight-section.json](article-highlight-section.json)

With four or more articles the wall runs four across. It is a page section: the site places it from a `{ _id: 'article-highlight-section', props }` entry and binds `props` straight onto it, and it composes `module`, `registration-frame`, `card-grid` and `button`; the selection is local state. With `autoplay` the band advances on its own every `autoplayInterval`, drawing a primary progress line at the panel's foot, and pauses while the pointer is over it or keyboard focus is inside it; it never autoplays under reduced motion or with one article. With `fill`, from `lg` the band fills the first viewport under the sticky site header.

## Usage

```vue
<script setup>
  import ArticleHighlightSection from '@aziontech/ui/article-highlight-section'
</script>

<template>
  <ArticleHighlightSection
    anchor="articles"
    action-label="Read article"
    aria-label="Highlight articles"
    :items="[
      {
        key: 'ship-portfolio-two-commands-azion-cli',
        href: '/blog/ship-portfolio-two-commands-azion-cli',
        image: '/media/blog/ship-portfolio-two-commands.png',
        meta: 'Developers • SEP 25, 2026',
        title: 'How I Shipped My Portfolio in Just Two Commands',
        description: 'See how a portfolio site went from template to live URL.',
        readTime: '9 min read'
      }
    ]"
  />
</template>
```

## When to use

- To open a blog or a resource page with its newest or most important articles.

## When not to use

- For a closing row of related articles: use `article-cards-section`.
- For the full list of articles: use `article-index-section`.

## Do

- Feature three to five articles; the wall sets one column per article from `lg`, so five sit in one row of five as on azion.com's blog.
- Give a `highlightImage` cropped for the panel when the cover does not read at that size.
- Bind `v-model` (the selected index) to open on an article other than the first; without `autoplay` the band never advances on its own, so it holds whatever the reader or the page picked.

## Related

- [article-cards-section](article-cards-section.md): the closing row of related articles.
- [card-grid](card-grid.md): the frame grid the wall of titles sits on.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `anchor` | `string` | `''` | In-page id set on the band so a `#hash` link can scroll to it. |
| `items` | `ArticleHighlightSectionItem[]` | `[]` | The highlight articles in wall order, the one at the bound index (the first by default) selected on load; each is `{ key, href, image, highlightImage?, meta, title, description, readTime }`. |
| `actionLabel` | `string` | `''` | Label of the button into the selected article; the button is omitted when empty. |
| `ariaLabel` | `string` | `''` | Accessible name of the wall of titles. |
| `autoplay` | `boolean` | `false` | Advances to the next article every `autoplayInterval`, with a visible pause control, pausing under hover and keyboard focus; off under reduced motion and with one article. |
| `autoplayInterval` | `number` | `6000` | Milliseconds each article is held before the band advances. |
| `fill` | `boolean` | `false` | From `lg` up, the band fills the first viewport under the sticky site header. |

Two-way values (`v-model`) are in [v-model](#v-model).

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model` | `number` | `0` | `update:modelValue` | Index of the selected article; left unbound the band starts on the first one. A click or an arrow key writes the new index back; an index past the ends is clamped to the wall. |

## States

- `data-columns` on the wall: one column per article from `lg`, three at least and five at most
- Empty: when `items` is empty the band renders nothing
- Without `autoplay` the band has no timer: the selected article changes only on a click, an arrow key or a bound `modelValue`
- Autoplay: with `autoplay`, more than one article and no reduced-motion preference, the band advances (wrapping to the first) every `autoplayInterval` ms after mount and writes the index back through `v-model`; `data-autoplay` is set while it runs; an outlined `IconButton` at the band's top end pauses and resumes it, and `data-paused` marks the band while the reader holds it; a progress line (`var(--primary)`, `aria-hidden`) grows along the panel's foot from the inline start; pointer hover over the band or a `:focus-visible` element inside it pauses it, and leaving resumes it; it also holds while the band is scrolled out of the viewport; any selection restarts the count
- Direction: `data-direction` on the panel is `forward` or `back` (from the arrow key, the autoplay step, or the index change) and drives an out-in slide of the panel's article, mirrored under `rtl`
- Reflow: the hidden layout sizer is `min-w-0`, so the panel never grows past a 320 px box.
- From `lg` the cover cell stretches to the article row (the hidden sizer keeps the 4:3 floor), so a long deck never leaves a strip of canvas under the cover or cuts its divider short.
- A wall overline keeps each part of its `meta` whole (`whitespace-nowrap` on the text between `•`, `·` or `|` separators), so it breaks at a separator and never inside the date.
- A wall title clamps to two lines (`line-clamp-2`); the clamp is visual only, so the full title stays the tab's accessible name, with no `title` attribute.

## Accessibility

- Autoplay (WCAG 2.2.2): off by default; when on, a visible pause control ("Pause rotation" / "Resume rotation") stops and resumes it for touch and screen-reader users, and it also pauses while the pointer is over the band or keyboard focus is inside it, never runs under `prefers-reduced-motion: reduce`, and the panel is not a live region, so an advance is never announced.
- Keyboard map: on the wall, `ArrowRight` / `ArrowDown` select the next title, `ArrowLeft` / `ArrowUp` the previous one (wrapping), `Home` the first and `End` the last; selection follows focus and only the selected title is in the tab order (roving `tabindex`).
- ARIA: the wall is a `tablist` named by `ariaLabel`, each title a `tab` with `aria-selected` and `aria-controls`; the panel is a `tabpanel` labelled by the selected tab; the panel headline is an `h2` whose link covers the article; the invisible sizer is `aria-hidden` and `inert`; covers are decorative (`alt=""`). Ids come from `useId`.

## Right-to-left

- Icons: the button's chevron mirrors (owned by `button`).
- Keyboard: arrow keys follow the reading direction through `logicalArrowKey` (`ArrowLeft` is next under `rtl`); the slide direction mirrors with `rtl:`.
- User data: article titles in another script keep their own direction.

## Responsive

- Container queries: none; from `lg` the panel splits cover and copy and the wall runs one column per article (three to five).
- Narrow (< `lg`): the cover stacks over the copy; the wall is one column below `sm` and two from `sm`, where an odd last title spans the row so the wall never shows an empty cell; `fill` has no effect.
- Below `sm` the wall titles take the inline inset of the panel copy above them, so one column has one text edge.
- Touch: every wall title is a full-cell button; autoplay pauses only under hover or keyboard focus, and a tap selects.
- Reflow: no horizontal scroll at 320 px; the hidden sizer is `min-w-0`.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `common.pauseRotation` | `Pause rotation` | — |
| `common.resumeRotation` | `Resume rotation` | — |

- Every other visible string arrives through props.
- Formatting: none; dates and read times arrive pre-formatted.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use the band to open a blog with its four newest posts: the first is featured over a four-across wall of titles. Click a title, or move along the wall with the arrow, Home and End keys, to swap the featured article. Azion UI ships no editorial media, so the covers here are the neutral `@aziontech/ui/assets/placeholder-image.svg`; pass your own image URLs.

File: `examples/article-highlight-section/default.vue`

### Behavior

#### Selected

Use `v-model` (the selected index) when the band must open on a given article, here the second; a click or an arrow key writes the new index back.

File: `examples/article-highlight-section/selected.vue`

#### Autoplay

Use `autoplay` when the band should advance the featured article on its own, every `autoplay-interval` milliseconds, with a progress line along the panel's foot; it pauses while the pointer is over the band or keyboard focus is inside it, and stays still under reduced motion. `fill` makes the band fill the first viewport under the sticky site header from the large breakpoint, as the blog opens. Azion UI ships no editorial media, so the covers here are the neutral `@aziontech/ui/assets/placeholder-image.svg`; pass your own image URLs.

File: `examples/article-highlight-section/autoplay.vue`
