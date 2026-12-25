# Hero examples

> Every example of [Hero](../hero.md).

Each example ships in `@aziontech/ui`: open its file for the code.

## Variants

### Default

Use `band`, the default, for the opening of a page that leads straight into content: the band spans the window, its copy stays on the page's measure and ends on the primary action the visitor came for.

File: `examples/hero/default.vue`

### Screen

Use `variant="screen"` when the opening should fill the first view: the band measures one viewport, minus whatever `--hero-banner-offset` a sticky bar above it declares.

File: `examples/hero/screen.vue`

## Sizes

### Sizes

The vertical rhythm side by side: `medium`, the default, and `large`, the opening a page leads with. The rhythm applies only when the band is `padded`, equal above and below the content.

File: `examples/hero/sizes.vue`

### Widths

Three `max-width` caps (`4xl`, `7xl`, `full`) in one view, because a width only reads against another. `full` keeps only the inline inset; `site` is the marketing measure.

File: `examples/hero/widths.vue`

## Content

### Texture dots

Use `texture="dots"`, the site's own lattice, for the common backdrop. Every `texture` value but `none` has its own card here. `texture` is the short path: the band builds the decorative layer for you, so there is nothing to wire. Quiet a texture with `--texture-ink` rather than with `opacity`, so the ground keeps showing through at full strength.

File: `examples/hero/texture-dots.vue`

### Texture grid

Use `texture="grid"` for a ruled backdrop instead of the dot lattice. Reach for the `background` slot instead when the backdrop is artwork rather than a texture.

File: `examples/hero/texture-grid.vue`

### Texture lines

Use `texture="lines"` for the quietest backdrop: fine vertical rules that read as ruled paper. Like `dots` and `grid` it is light enough to need no `texture-fade`.

File: `examples/hero/texture-lines.vue`

### Texture dither

Use `texture="dither"` for a backdrop whose density ramps along an axis. It is a dense texture, so it takes a `texture-fade` that clears it before the copy and the text never sits on full-density dots.

File: `examples/hero/texture-dither.vue`

### Texture pixelate

Use `texture="pixelate"` for a band lit from underneath. It is a dense texture, so it takes a `texture-fade` that clears it before the copy and the text never sits on full-density dots.

File: `examples/hero/texture-pixelate.vue`

### Background

Use the `background` slot for any backdrop the `texture` prop cannot name: page artwork, a map, a composed scene. It renders full-bleed beneath the copy and is marked decorative, so nothing in it reaches the accessibility tree. Passing both is allowed: the texture paints first and the slot stacks on top.

File: `examples/hero/background.vue`

### Asset windows

Use the `top` and `bottom` slots for assets anchored to the band's edges. Each window clips its child, so an asset larger than the band shows only the part the window frames: `--hero-banner-top-height` sizes the window and `--hero-banner-top-x` / `-y` move the asset inside it. The band is an `isolate` stacking context whose layer order is set by `--hero-banner-z-background`, `--hero-banner-z-top`, `--hero-banner-z-bottom` and `--hero-banner-z-content`.

File: `examples/hero/asset-windows.vue`

### Carousel

Use `marquee` to stand the brand strip on the band's floor, and `marquee-label` to name what the marks are evidence of. The floor holds the `bottom` window and the strip in one block, so a single ground covers both; `--hero-banner-floor-bg` plinths the floor a shade off the band's own canvas. `floorTexture` fills that window without wiring a slot: the cell is fixed, so the band already carries the ink (`--hero-banner-floor-ink`) and the horizontal falloff fitted to it, and `--texture-pool-a` / `-b` place the light inside it. `marquee` loads the strip on demand, so a band without one pulls in neither the strip nor its mark registry.

File: `examples/hero/carousel.vue`

## Layout

### Media

Fill the `media` slot to set an asset beside the copy: it splits the content column in two from `md` up, with the copy keeping the leading one. Below `md` the media stacks under the copy, so the statement is always read first. Leave the slot out for a single-column band.

File: `examples/hero/media.vue`

### Media mobile centered

Use it for a `media` band whose copy should center on a phone: with `mobile-align="center"` on `Hero.Title`, the copy keeps its start alignment beside the media from `md` up, and centers above the media below `md`, where the media stacks under it. Open the example on its own to see it at phone width.

File: `examples/hero/media-mobile-centered.vue`

### Alignment

Use `align` to place the copy in a `screen` band, so a page never computes the band's height itself. `center` is the default and puts the headline on the page's own centre line, minus `--hero-banner-offset`.

File: `examples/hero/alignment.vue`

## Compositions

### Page language

Use it to frame a whole page, drawn once by three components. The band is full-bleed and owns the page's top rule (its `border-b`); the column below owns the sides (`border-x`); the footer owns the bottom. Because the band already drew the line they meet on, the first module passes `:divided="false"`: that is the one rule of the handoff, and the reason no edge in a page is ever doubled.

File: `examples/hero/page-language.vue`

### Banner background

Use it to lay a banner scene from the package's illustration library behind the copy: `Illustration` in the `#background` slot. The scene is decorative here, so it never reaches the accessibility tree.

File: `examples/hero/banner-background.vue`

### Banner top

Use it to frame a banner scene in the window on the band's top edge: `Illustration` in the `#top` slot. Where the asset sits decides where the copy stands; the scene is decorative here, so it never reaches the accessibility tree.

File: `examples/hero/banner-top.vue`

### Banner media

Use it to set a banner scene beside the copy: `Illustration` in the `#media` slot. The scene is decorative here, so it never reaches the accessibility tree.

File: `examples/hero/banner-media.vue`
