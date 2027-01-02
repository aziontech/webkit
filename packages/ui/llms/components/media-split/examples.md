# Media Split examples

> Every example of [Media Split](../media-split.md).

Each example ships in `@aziontech/ui`: open its file for the code.

## Variants

### Default

Use it for one claim and one picture of that claim, copy leading and media closing: `variant="media-end"`, the default, in the default `horizontal` band. The band is one column while it is narrower than 60rem and two equal cells from 60rem; it splits on its own width, not the screen's, and narrow it collapses to one column with the copy first, so reading order follows the argument. The picture is an official `Illustration` scene: vector, drawn on the system's own canvas and transparent, so it sits on the band's ground, a grid lattice that fades radially to nothing before the cell's edges. Set `src` to an image URL and the band swaps the scene for a plain image, which covers the ground instead; clear both and the copy column takes the full frame instead of leaving an empty half.

File: `examples/media-split/default.vue`

### Media start

Use it for the next band down a product page: `variant="media-start"` mirrors the band so the media leads. Down a real page bands alternate `media-end` and `media-start`, each with its own claim; the mirroring keeps consecutive bands from reading as one long column. The flip applies only once the band splits; narrower, both variants collapse to one column with the copy first.

File: `examples/media-split/media-start.vue`

## Sizes

### Sizes

Use it to pick the type scale of the copy. The whole `size` scale, one band under the other with the same headline and action: `medium`, the default, sets the headline at `heading-md` for a band beside other content; `large` sets it at `heading-xl`, the description at `body-lg`, and pads the copy cell a step wider, for a band that carries only its headline and actions.

File: `examples/media-split/sizes.vue`

## States

### Placeholder

Use it while the artwork for a band is still to be made. An `Illustration` with no `name` draws the placeholder frame from the asset library, so the band keeps its proportions and says so. Swap it for a named scene or an image when the artwork lands.

File: `examples/media-split/placeholder.vue`

## Content

### Actions

Use it when a band ends on one next step. The band's action pattern is fixed, not per page: one `secondary` button at the default 40px size (the touch floor). The quieter variant, not a smaller size, keeps repeated bands from competing with the page's own `primary` call to action. The `actions` slot takes the controls bare, and the band floors them under the copy so consecutive bands align on the same line.

File: `examples/media-split/actions.vue`

### Second action

Use it when a band offers a second route. The second action goes beside the first as an `outline` button at the same 40px size, so the band still has one obvious next step.

File: `examples/media-split/second-action.vue`

## Layout

### Vertical

Use it in a page aside or a grid cell too narrow for two halves. `orientation="vertical"` keeps the stacked form at every width, and `variant` changes meaning with it: `media-start` puts the media above the copy instead of to its left. The copy cell stays first in the DOM either way, so tab order and screen-reader order follow the argument, not the picture.

File: `examples/media-split/vertical.vue`

### Undivided

Use it when the two halves should read as one plate. By default (`divided`) the band draws a seam: not a border either cell draws, but the grid's own 1px gap over a rule fill, which is why it lands in the same place whichever side the media is on. `:divided="false"` closes the gap: on the `surface` fill, as here, that gives one plate with a picture in it; on the `canvas` fill it gives two cells that merely touch.

File: `examples/media-split/undivided.vue`

### Texture

Use it to change the material the media is grounded on. `texture` picks the material (`grid`, the default lattice; `dots`, the quiet one for a busy scene; `dither`, a density ramp; `pixelate`, the loudest, a wash in the brand accent with two crests travelling under it) and `textureSize` its pitch: here `dots` at `small`, the tightest. The band paints the layer itself, so a page names the material it wants instead of composing one. Each material is shown on the `Texture` page.

File: `examples/media-split/texture.vue`

### Texture fade

Use it when the ground should die at the sides. `textureFade` decides how the texture reaches zero before the cell's edges: `vignette`, the default, hugs a centred scene; `edges`, as here on the `dither` ramp, fades it out toward the sides instead.

File: `examples/media-split/texture-fade.vue`

### Without texture

Use it when the media already fills its half with something opaque. `texture="none"` leaves the cell bare.

File: `examples/media-split/without-texture.vue`

## Behavior

### Media link

Use it when the whole band leads to one page. Without `mediaHref` the picture is inert: no link, no affordance and nothing to reach by keyboard. With it the media cell is the anchor, one control named by the band's `title`, and a click anywhere else on the band follows the same URL (`Cmd` or `Ctrl` opens a new tab; selecting text or clicking a control inside does not navigate). Hovering the band fades in the chevron at the media's closing corner and lights the hover state of every link in `actions`, so the band and its action read as one. The chevron is `aria-hidden` decoration, never a nested button, and it also answers to the cell's own `focus-visible`, so a keyboard sees what a pointer sees; under `prefers-reduced-motion` it appears without travelling.

File: `examples/media-split/media-link.vue`
