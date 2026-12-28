---
name: article-highlight-section
category: section
structure: monolithic
status: implemented
spec_version: 7
template: 2
created: 2026-11-05
last_updated: 2026-12-28
checksum: 8fcb35fd1aa95f0b76ef770749fff86e62b1fd5f01d81564362917218cd5811e
---

# ArticleHighlightSection — Component Spec

## Purpose

The band that opens a blog under its hero. One article is shown large (its cover beside its overline, headline, deck, read time and a button into it) over a wall of the highlight articles that acts as its selector. The wall is a tablist and the large article its panel; selecting a title on the wall swaps the panel with a short slide in the direction of travel, and every article is drawn invisibly under the panel so the band keeps the height of its tallest article and never jumps. With four or more articles the wall runs four across. It is a page section: the site places it from a `{ _id: 'article-highlight-section', props }` entry and binds `props` straight onto it, and it composes `module`, `registration-frame`, `card-grid` and `button`; the selection is local state. With `autoplay` the band advances on its own every `autoplayInterval`, drawing a primary progress line at the panel's foot, and pauses while the pointer is over it or keyboard focus is inside it; it never autoplays under reduced motion or with one article. With `fill`, from `lg` the band fills the first viewport under the sticky site header.

## When to use

- To open a blog or a resource page with its newest or most important articles.

## When NOT to use

- For a closing row of related articles: use `article-cards-section`.
- For the full list of articles: use `article-index-section`.

## Related

- `article-cards-section`: the closing row of related articles.
- `card-grid`: the frame grid the wall of titles sits on.

## Best practices

- Feature three to five articles; the wall sets one column per article from `lg`, so five sit in one row of five as on azion.com's blog.
- Give a `highlightImage` cropped for the panel when the cover does not read at that size.
- Bind `v-model` (the selected index) to open on an article other than the first; without `autoplay` the band never advances on its own, so it holds whatever the reader or the page picked.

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

## Props

| Prop               | Type                            | Default | Required | JSDoc                                                                                                                                                                                          |
| ------------------ | ------------------------------- | ------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `anchor`           | `string`                        | `''`    | false    | In-page id set on the band so a `#hash` link can scroll to it.                                                                                                                                 |
| `items`            | `ArticleHighlightSectionItem[]` | `[]`    | false    | The highlight articles in wall order, the one at the bound index (the first by default) selected on load; each is `{ key, href, image, highlightImage?, meta, title, description, readTime }`. |
| `actionLabel`      | `string`                        | `''`    | false    | Label of the button into the selected article; the button is omitted when empty.                                                                                                               |
| `ariaLabel`        | `string`                        | `''`    | false    | Accessible name of the wall of titles.                                                                                                                                                         |
| `autoplay`         | `boolean`                       | `false` | false    | Advances to the next article every `autoplayInterval`, with a visible pause control, pausing under hover and keyboard focus; off under reduced motion and with one article.                    |
| `autoplayInterval` | `number`                        | `6000`  | false    | Milliseconds each article is held before the band advances.                                                                                                                                    |
| `fill`             | `boolean`                       | `false` | false    | From `lg` up, the band fills the first viewport under the sticky site header.                                                                                                                  |

## v-model

| Model     | Type     | Default | Emits               | Notes                                                                                                                                                                           |
| --------- | -------- | ------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `v-model` | `number` | `0`     | `update:modelValue` | Index of the selected article; left unbound the band starts on the first one. A click or an arrow key writes the new index back; an index past the ends is clamped to the wall. |

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`, `hover` (a wall title lights, the panel cover scales up and the panel copy fills with `var(--bg-hover)`), `focus-visible` (inset ring; while the panel headline link has focus its copy keeps the same `var(--bg-hover)` fill, the shared linked-cell look), `selected` (`data-active` on the selected wall title)
- `data-columns` on the wall: one column per article from `lg`, three at least and five at most
- Empty: when `items` is empty the band renders nothing
- Without `autoplay` the band has no timer: the selected article changes only on a click, an arrow key or a bound `modelValue`
- Autoplay: with `autoplay`, more than one article and no reduced-motion preference, the band advances (wrapping to the first) every `autoplayInterval` ms after mount and writes the index back through `v-model`; `data-autoplay` is set while it runs; an outlined `IconButton` at the band's top end pauses and resumes it, and `data-paused` marks the band while the reader holds it; a progress line (`var(--primary)`, `aria-hidden`) grows along the panel's foot from the inline start; pointer hover over the band or a `:focus-visible` element inside it pauses it, and leaving resumes it; it also holds while the band is scrolled out of the viewport; any selection restarts the count
- Direction: `data-direction` on the panel is `forward` or `back` (from the arrow key, the autoplay step, or the index change) and drives an out-in slide of the panel's article, mirrored under `rtl`
- Fill: `data-fill` is set; from `lg` the band's height is the viewport minus `var(--layout-header-height)` and the section gaps, the panel takes the free height and its cover drops its fixed aspect; under 50 rem of viewport height the copy tightens and the deck hides
- Reflow: the hidden layout sizer is `min-w-0`, so the panel never grows past a 320 px box.
- From `lg` the cover cell stretches to the article row (the hidden sizer keeps the 4:3 floor), so a long deck never leaves a strip of canvas under the cover or cuts its divider short.
- A wall overline keeps each part of its `meta` whole (`whitespace-nowrap` on the text between `•`, `·` or `|` separators), so it breaks at a separator and never inside the date.
- A wall title clamps to two lines (`line-clamp-2`); the clamp is visual only, so the full title stays the tab's accessible name, with no `title` attribute.

## Motion & Animations

| Trigger                              | Animation / Transition                                                                                                                                                                                                                                       | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback                |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------ | -------------------------------------- |
| hover scale of the panel cover       | `transition-transform duration-moderate-02 ease-productive-entrance`                                                                                                                                                                                         | inline (matches catalog)                               | `motion-reduce:transition-none`        |
| hover / focus fill of the panel copy | `transition-colors duration-moderate-01 ease-productive-entrance`                                                                                                                                                                                            | inline (matches catalog)                               | `motion-reduce:transition-none`        |
| selection fill of a wall title       | `transition-colors duration-moderate-01 ease-out`                                                                                                                                                                                                            | inline (matches catalog)                               | `motion-reduce:transition-none`        |
| hover wash of a wall title           | `before:transition-opacity before:duration-fast-02 before:ease-productive-entrance`                                                                                                                                                                          | inline (matches catalog)                               | `motion-reduce:before:transition-none` |
| panel article entering on selection  | `transition duration-moderate-01 ease-productive-entrance`                                                                                                                                                                                                   | inline (matches catalog)                               | `motion-reduce:transition-none`        |
| panel article leaving on selection   | `transition duration-moderate-01 ease-productive-exit`                                                                                                                                                                                                       | inline (matches catalog)                               | `motion-reduce:transition-none`        |
| autoplay progress line               | `animate-autoplay-progress` on the hairline: one `scale` from 0 to full width across the inline start, its `animation-duration` set on the element to `autoplayInterval`, restarted per slide and held with `animation-play-state` while the rotation pauses | `autoplay-progress` (catalog)                          | `motion-reduce:animate-none`           |

## Tokens

| Region                    | Token (TOKENS.md)                                                                         |
| ------------------------- | ----------------------------------------------------------------------------------------- |
| panel and wall fill       | `var(--bg-canvas)`, hover and link focus `var(--bg-hover)`, selected `var(--bg-selected)` |
| rules                     | `var(--border-default)`                                                                   |
| headline                  | `text-heading-lg`, wall titles `text-heading-2xs`, `var(--text-default)`                  |
| overline, deck, read time | `text-overline-sm` / `text-body-md` / `text-body-sm`, `var(--text-muted)`                 |
| focus ring                | `var(--ring-color)`                                                                       |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.2 AA)

- Autoplay (WCAG 2.2.2): off by default; when on, a visible pause control ("Pause rotation" / "Resume rotation") stops and resumes it for touch and screen-reader users, and it also pauses while the pointer is over the band or keyboard focus is inside it, never runs under `prefers-reduced-motion: reduce`, and the panel is not a live region, so an advance is never announced.
- Visible focus: the panel headline link (the shared `STRETCHED_LINK_CLASS`) and every wall title show an inset `focus-visible` ring; the panel copy also fills with `var(--bg-hover)` while its link has focus.
- Keyboard map: on the wall, `ArrowRight` / `ArrowDown` select the next title, `ArrowLeft` / `ArrowUp` the previous one (wrapping), `Home` the first and `End` the last; selection follows focus and only the selected title is in the tab order (roving `tabindex`).
- ARIA: the wall is a `tablist` named by `ariaLabel`, each title a `tab` with `aria-selected` and `aria-controls`; the panel is a `tabpanel` labelled by the selected tab; the panel headline is an `h2` whose link covers the article; the invisible sizer is `aria-hidden` and `inert`; covers are decorative (`alt=""`). Ids come from `useId`.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): text uses `--text-default` / `--text-muted` on the canvas.
- `motion-reduce:transition-none` on every transition.
- Touch target: every wall title is a full-cell button.

## Internationalization

| Key                     | English source    | Override prop |
| ----------------------- | ----------------- | ------------- |
| `common.pauseRotation`  | `Pause rotation`  | —             |
| `common.resumeRotation` | `Resume rotation` | —             |

- Every other visible string arrives through props.
- Formatting: none; dates and read times arrive pre-formatted.

## Right-to-left

- Layout: logical utilities only (`border-e`, `start-0`, `text-start`); the progress line grows from the inline start.
- Icons: the button's chevron mirrors (owned by `button`).
- Keyboard: arrow keys follow the reading direction through `logicalArrowKey` (`ArrowLeft` is next under `rtl`); the slide direction mirrors with `rtl:`.
- User data: article titles in another script keep their own direction.

## Responsive

- Container queries: none; from `lg` the panel splits cover and copy and the wall runs one column per article (three to five).
- Narrow (< `lg`): the cover stacks over the copy; the wall is one column below `sm` and two from `sm`, where an odd last title spans the row so the wall never shows an empty cell; `fill` has no effect.
- Below `sm` the wall titles take the inline inset of the panel copy above them, so one column has one text edge.
- Touch: every wall title is a full-cell button; autoplay pauses only under hover or keyboard focus, and a tap selects.
- Reflow: no horizontal scroll at 320 px; the hidden sizer is `min-w-0`.

## Performance

- Bundle budget: the `./article-highlight-section` entry in `.size-limit.json`.
- Runtime budget: the autoplay marquee runs every 100 ms only while autoplay runs, and stops on pause and unmount.
- Heavy parts: none.

## Examples

- Default
- Selected: `v-model` opens the band on the second article.
- Autoplay: `autoplay` with `fill`: the band advances on its own with its progress line and fills the first viewport from `lg` (the blog's opening layout).

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
