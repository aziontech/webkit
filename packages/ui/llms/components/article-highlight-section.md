# Article Highlight Section

> The band that opens a blog under its hero. One article is shown large (its cover beside its overline, headline, deck, read time and a button into it) over a wall of the highlight articles that acts as its selector. The wall is a tablist and the large article its panel; selecting a title on the wall swaps the panel with a short slide in the direction of travel, and every article is drawn invisibly under the panel so the band keeps the height of its tallest article and never jumps. With four or more articles the wall runs four across. It is a page section: the site places it from a `{ _id: 'article-highlight-section', props }` entry and binds `props` straight onto it, and it composes `module`, `registration-frame`, `card-grid` and `button`; the selection is local state. With `autoplay` the band advances on its own every `autoplayInterval`, drawing a primary progress line at the panel's foot, and pauses while the pointer is over it or keyboard focus is inside it; it never autoplays under reduced motion or with one article. With `fill`, from `lg` the band fills the first viewport under the sticky site header.

- Import: `import ArticleHighlightSection from '@aziontech/ui/article-highlight-section'`
- Category: section · Surface: site · Structure: monolithic
- API as JSON: [article-highlight-section.json](article-highlight-section.json)

## When to use

- To open a blog or a resource page with its newest or most important articles.

## Do

- Feature three to five articles; the wall sets one column per article from `lg`, so five sit in one row of five as on azion.com's blog.
- Give a `highlightImage` cropped for the panel when the cover does not read at that size.
- Bind `v-model` (the selected index) to open on an article other than the first; the band never advances on its own, so it holds whatever the reader or the page picked.

## Don’t

- For a closing row of related articles: use `article-cards-section`.
- For the full list of articles: use `article-index-section`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [article-cards-section](article-cards-section.md): the closing row of related articles.
- [card-grid](card-grid.md): the frame grid the wall of titles sits on.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `anchor` | `string` | `''` | false | In-page id set on the band so a `#hash` link can scroll to it. |
| `items` | `ArticleHighlightSectionItem[]` | `[]` | false | The highlight articles in wall order, the one at the bound index (the first by default) selected on load; each is `{ key, href, image, highlightImage?, meta, title, description, readTime }`. |
| `actionLabel` | `string` | `''` | false | Label of the button into the selected article; the button is omitted when empty. |
| `ariaLabel` | `string` | `''` | false | Accessible name of the wall of titles. |
| `autoplay` | `boolean` | `false` | false | Advances to the next article every `autoplayInterval`, with a visible pause control, pausing under hover and keyboard focus; off under reduced motion and with one article. |
| `autoplayInterval` | `number` | `6000` | false | Milliseconds each article is held before the band advances. |
| `fill` | `boolean` | `false` | false | From `lg` up, the band fills the first viewport under the sticky site header. |
| `modelValue` | `number` | `0` | false | Two-way value (`v-model`). |

## v-model

| Model     | Type     | Default | Emits               | Notes                                                                                                                                                                           |
| --------- | -------- | ------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `v-model` | `number` | `0`     | `update:modelValue` | Index of the selected article; left unbound the band starts on the first one. A click or an arrow key writes the new index back; an index past the ends is clamped to the wall. |

## States

- Visual states: `default`, `hover` (a wall title lights, the panel cover scales up and the panel copy fills with `var(--bg-hover)`), `focus-visible` (inset ring; while the panel headline link has focus its copy keeps the same `var(--bg-hover)` fill, the shared linked-cell look R1-N2-5), `selected` (`data-active` on the selected wall title)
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

## Accessibility

- Autoplay (WCAG 2.2.2): off by default; when on, a visible pause control ("Pause rotation" / "Resume rotation") stops and resumes it for touch and screen-reader users, and it also pauses while the pointer is over the band or keyboard focus is inside it, never runs under `prefers-reduced-motion: reduce`, and the panel is not a live region, so an advance is never announced.
- Visible focus: the panel headline link (the shared `STRETCHED_LINK_CLASS`) and every wall title show an inset `focus-visible` ring; the panel copy also fills with `var(--bg-hover)` while its link has focus.
- Keyboard map: on the wall, `ArrowRight` / `ArrowDown` select the next title, `ArrowLeft` / `ArrowUp` the previous one (wrapping), `Home` the first and `End` the last; selection follows focus and only the selected title is in the tab order (roving `tabindex`).
- ARIA: the wall is a `tablist` named by `ariaLabel`, each title a `tab` with `aria-selected` and `aria-controls`; the panel is a `tabpanel` labelled by the selected tab; the panel headline is an `h2` whose link covers the article; the invisible sizer is `aria-hidden` and `inert`; covers are decorative (`alt=""`). Ids come from `useId`.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): text uses `--text-default` / `--text-muted` on the canvas.
- `motion-reduce:transition-none` on every transition.
- Touch target ≥40×40 px: every wall title is a full-cell button.

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Icons: the external-link arrow does not mirror.
- Keyboard: `ArrowRight`/`ArrowLeft` move between the highlighted articles, swapped under `dir="rtl"` (`logicalArrowKey`).
- User data: article titles in another script keep their own direction.

## Internationalization

| Key                     | English source    | Override prop |
| ----------------------- | ----------------- | ------------- |
| `common.pauseRotation`  | `Pause rotation`  | —             |
| `common.resumeRotation` | `Resume rotation` | —             |

- Every other visible string arrives through props.
- Formatting: none; dates and read times arrive pre-formatted.

## Responsive

- Container queries: none; from `lg` the panel splits cover and copy and the wall runs one column per article (three to five).
- Narrow (< `lg`): the cover stacks over the copy; the wall is one column below `sm` and two from `sm`, where an odd last title spans the row so the wall never shows an empty cell; `fill` has no effect.
- Touch: every wall title is a full-cell button; autoplay pauses only under hover or keyboard focus, and a tap selects.
- Reflow: no horizontal scroll at 320 px; the hidden sizer is `min-w-0`.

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
