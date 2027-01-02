# The site frame

The column, the header bar, the card grids and the footer of a marketing page. It is a reference file
of [Page layout](../SKILL.md) and keeps its section number; read it when you build a page inside
`SiteLayout`.

## 6. The site frame

The marketing site has its own column, and it is a **frame** rather than a content cap.

```vue site-layout.vue
<template>
  <div class="layout-column-site border-x border-(--border-default)">…</div>
</template>
```

`layout-column-site` is inset from the window **at every width**, which is the whole reason it is a
utility rather than a `max-w-()`. On a wide screen the inset is free: the measure is narrower than the
window, the column centres, and its rules read as the page's vertical frame with canvas either side.
Below the cap that stops doing anything (the column becomes the window) and the rules land _on_ the
window edges, where a hairline is not a frame, it is a seam against the bezel.

One `min()` covers the whole range with no breakpoint: the cap is whichever binds first, the measure
or the window less a boundary a side. The two mechanisms hand off to each other, so a phone gets the
same framed column a desktop gets.

**It carries no padding, deliberately.** The inset belongs to the frame, not to the copy: the bands
inside are grids whose hairline rules have to reach the frame's own verticals, and a padding here
would pull them off it. A band that wants its content inset too adds `layout-boundary-inline` on top.

The site bar is **one rung wider** than the page, via `--layout-measure-site-header`. A bar is chrome,
not content: it carries the brand at one end and the account actions at the other, held apart by a
navigation region that ran out of room on a laptop when held to the reading frame. It is the one band
allowed outside the frame, and it says so in a token of its own, which is what keeps the exception
reviewable in both directions. Nobody widens the bar by retuning the page, and nobody widens the page
by retuning the bar.

The bar is **`--layout-header-height`** tall (56px, the `AppHeader` height). A band that fills the
first screen under it takes that token out of the screen: `HeroSection` does by default
(`headerOffset`), and a bare `Hero variant="screen"` takes `offset="var(--layout-header-height)"`.
Never a literal. A sticky part further down (a plan table's head row) sticks at
**`--layout-sticky-top`**, which defaults to the bar's height, so it stops right under the bar. Inside
a scroller with no bar above it (a preview card, an embedded frame) set `--layout-sticky-top: 0` on
that scroller; otherwise the sticky part is pushed down at rest and covers what follows it.

**A grid of cards fills its rows.** A framed or divided card grid (`CardGrid`, and every section
built on it) takes `columns` as the most a row may hold, not how many it must: by default
(`layout="balanced"`) it uses the fewest rows that cap allows on the narrowest track count that keeps
them, so a count that splits evenly fills every row: under three columns 2 > halves, 3 > thirds,
4 > 2 × 2. A short last row keeps the column width and leaves its trailing tracks empty, as azion.com
does (5 > 3 + 2, 7 > 3 + 3 + 1; under four, 7 > 4 + 3): a stretched last cell reads as a different,
wider card. `layout="fixed"` is for tiles whose width must not change (square logo walls, a cell
spanning rows or columns, a floor that keeps its track count).

**The footer closes the frame and nothing follows it.** `SiteLayout` places `SiteFooterSection` as its
last child, unwrapped: a page never adds one. The page ends on its bottom bar at every width: the
brand leads the social row from `md`; on phones there is no wordmark row and the status line stacks
over the language select.
