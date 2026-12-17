# Media Split

> A two-column band pairing a block of copy with a piece of media (a screenshot, diagram or short video) each holding half the frame. It is the workhorse section of a product page: one claim, one picture of the claim, repeated down the page with the sides alternating. It is a **sub-section**, not a section header, and its typography says so: the headline is `heading-md` against `module-header`'s `heading-xl`, because these bands sit _inside_ a section that a `module-header` has already opened. A band that needs the larger weight is opening a section, and wants `module-header`. Typographic weight and heading level are separate choices. The band sets its headline at `heading-md`, or `heading-xl` when `size` is `large`; `headingLevel` decides whether that headline is an `h2` or an `h3`, so a band nested under a section that already has its own `h2` does not open a second one at the same level. The seam between the two cells is the grid's own one-pixel gap over a rule fill, so neither cell draws a border and the hairline lands in the same place whichever side the media is on: horizontal while the band is stacked, vertical once it splits. `divided` drops it for a band whose two halves should read as one plate. Whether the band ever splits is `orientation`'s call. `horizontal` is the band proper: it splits on its own width, not the screen's (stacked while the band is narrower than 60rem, two equal cells once it is 60rem wide) so a band in a narrow column (a docs preview, a sidebar layout) stacks while a full-width one splits. `vertical` holds the stacked form at every width, and `variant` then picks whether the media sits above the copy or below it rather than left or right: the shape a band takes in a column too narrow to carry two halves.

- Import: `import MediaSplit from '@aziontech/ui/media-split'`
- Category: marketing · Surface: site · Structure: monolithic
- API as JSON: [media-split.json](media-split.json)

## When to use

- Rendering page JSON, or you need a whole band with no custom content: the section (`media-split-section`). Building an SFC by hand, needing slots, or nesting inside another band: the primitive (`media-split`).
- Use MediaSplit (primitive) to pair copy with one piece of media in a hand-built SFC.
- To pair one capability's explanation with a screenshot or diagram of it.
- Down a product page, alternating `variant` so consecutive bands mirror each other.
- With `framed` off inside a page column that already draws the frame, and on when the band stands alone.
- With `heading-level="3"` whenever a `module-header` has already opened the section the band sits in.
- With `orientation="vertical"` in a column too narrow for two halves (a page aside, a grid cell) where the band would otherwise squeeze both.
- Whenever the media carries as much of the message as the copy does.

## Do

- By default the band draws no frame of its own: the rule and the corner marks belong to the `module` or `registration-frame` that the page assembles it into, so a band placed in a framed column never lands a second hairline on the column's own.
- A run of bands goes in a `split-stack`, not in a frame per band: the stack draws each band's rules and the band frames its two cells. Leave `framed` off there, or the band draws a second set of rules over the stack's.
- Alternate `variant` down a page so consecutive bands mirror; two identical bands in a row read as one.
- Reach for `orientation="vertical"` when the column is too narrow to carry two halves, not to vary the rhythm of a wide page: a vertical band across a full-width page reads as a card that lost its grid.
- Composed into a grid of cells, the band fills the cell it is given: the copy column floors its actions, so a row of vertical bands lines up on its buttons. Let the grid own the seams there: `divided` off, `framed` off.
- Keep the seam unless the two halves are meant to read as one thing: `divided` off on a `surface` fill is a single plate with a picture in it, and on a `canvas` fill it is two cells that merely touch.
- Keep the copy to a headline and a short paragraph: the media is the other half of the argument, not decoration beside a wall of text.
- Give the media a real `alt` that says what it shows, not what it is. "Deployment succeeded in 1.2s" beats "screenshot".
- Reach for an official `illustration` scene before a screenshot: it is vector, it follows the canvas the library is drawn on, and its transparent ground is what the band's lattice is there for. `src` is the plain-picture path: a raster covers the ground rather than sitting on it.
- Use the `media` slot when the media is not a plain image: a video, a chart or a composed figure belongs there rather than in `src`.
- Let the band's own ground carry a scene with a transparent canvas: an `illustration` needs nothing behind it. Quiet or kill the lattice from the call site with `--texture-ink`, which the layer inherits from the band's root; a media element that paints its own opaque backdrop covers it anyway.

## Don’t

- For copy with no media: use `module-header`, which is the header band.
- For one claim beside its picture or scene placed from page JSON: use `media-split-section`.
- For the closing ask: use `call-to-action`; for a mid-page announcement: use `call-to-action` with `variant="announcement"`.
- For several short claims side by side: use `feature-item` in a `card-grid`.
- For a picture with no explanation: use `illustration` directly.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [module-header](module-header.md): the copy-only section header.
- [feature-item](feature-item.md): the smaller unit when a page needs several claims rather than one.
- [illustration](illustration.md): the media itself; a scene dropped in the `media` slot is what the band's ground is drawn for.
- [texture](texture.md): the material the media half is grounded with; compose it yourself when a band needs a different one.
- [registration-frame](registration-frame.md): the frame the band is drawn with. With `framed` on, or inside a `split-stack`, each of the band's two cells is its own `registration-frame`.
- [split-stack](split-stack.md): the run that stacks these bands; inside it every band frames its two cells, left and right, under the rules the stack draws.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `title` | `string` | `—` | true | Headline of the band, rendered as its `h2`. |
| `description` | `string` | `''` | false | Supporting paragraph under the headline; overridden by the default slot. |
| `eyebrow` | `string` | `''` | false | Short uppercase overline rendered above the headline. |
| `src` | `string` | `''` | false | URL of the band's image; ignored when the `media` slot is filled. |
| `alt` | `string` | `''` | false | Alternative text describing what the image shows. |
| `fetchPriority` | `MediaSplitFetchPriority` | `'auto'` | false | Browser fetch priority of the image (`fetchpriority`): `'high'` for the image that is the page's largest paint above the fold, which also loads it eagerly; `'auto'` and `'low'` keep it lazy. |
| `variant` | `MediaSplitVariant` | `'media-end'` | false | Which end the media sits on: the closing cell once the band splits, or the lower one when the band is vertical. `media-end` puts the copy first. |
| `orientation` | `MediaSplitOrientation` | `'horizontal'` | false | Axis the band splits on. `horizontal` sets the cells side by side once the band is 60rem wide; `vertical` holds them stacked at every width. |
| `fill` | `MediaSplitFill` | `'canvas'` | false | The copy cell's fill. `canvas` lets the band sit in the page column; `surface` lifts it onto its own plate. The media cell follows `mediaFill`. |
| `mediaFill` | `MediaSplitFill` | `'surface'` | false | The media cell's fill. `surface` sets the asset on its own plate, one step off the page; `canvas` lets the whole band sit on the page. |
| `framed` | `boolean` | `false` | false | Draw the band's own registration frame: its top and bottom rules, with the copy and the media framed as two cells, each with its four marks. Turn it off when the page already wraps the band in a frame. |
| `divided` | `boolean` | `true` | false | Draw the seam between the copy and the media. Turn it off for a band whose two halves should read as one plate. |
| `headingLevel` | `MediaSplitHeadingLevel` | `2` | false | Level of the band's headline element. Drop it to `3` when the band is a sub-band of a section a `module-header` has already opened with its `h2`, so the document outline stays in order. |
| `texture` | `TextureVariant` | `'grid'` | false | Texture the media half is grounded with; `none` leaves the cell bare. |
| `textureSize` | `TextureSize` | `'medium'` | false | Pitch of the ground's tiling — how far apart its cells sit. |
| `textureFade` | `TextureFade` | `'vignette'` | false | How the ground fades out before the cell's edges. |
| `mediaPadded` | `boolean` | `false` | false | Inset the media from the cell's edges. An exported asset carries its own air and runs flush; a screenshot or a composed panel wants the inset. |
| `mediaHref` | `string` | `''` | false | URL the band links to. With it set the media cell is one link named by the band's `title`, a click anywhere else on the band follows it, and hovering the band reveals the chevron affordance and the hover state of its link actions. |
| `align` | `MediaSplitAlign` | `'start'` | false | Where the copy sits down its cell. `start` holds the copy at the cell's top and floors the actions so consecutive bands align on them; `center` sets the copy on the cell's vertical middle and still floors the actions, so they line up with the media cell's chevron affordance. |
| `size` | `MediaSplitSize` | `'medium'` | false | Type scale and air of the copy. `medium` sets the headline at heading-md for a band beside other content; `large` sets it at heading-xl with a larger description and pads the copy cell a step wider, for a band that carries only its headline and actions. |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | Description body; replaces the `description` prop when provided. |
| `content` | — | Further copy-column content under the description — an inventory, a list of surfaces — inside the paragraph's own measure. |
| `media` | — | The band's media; replaces the image built from `src`. |
| `actions` | — | Optional controls under the copy, floored so consecutive bands align on them. Default-size (40px) buttons: `variant="secondary"` for the action, `variant="outline"` for a second beside it, `icon="az az-chevron-right"` + `icon-position="trailing"` when it leaves the page. |

## Assets

- Backdrops: every valid name is in [backdrops.md](../foundations/backdrops.md) (MCP `list_assets({ kind: "backdrops" })`). An unknown variant falls back to the component default.

## States

- Visual states: `default`
- The `src` image decodes off the main thread and loads lazily (`loading="lazy"`, `decoding="async"`); `fetchPriority="high"` lands as `fetchpriority="high"` and `loading="eager"`, for a band whose image is the page's largest paint
- `data-variant` mirrors the `variant` prop and drives which column the media occupies
- `data-media` is present when the band has media (either `src` or the `media` slot), and is what switches the band between one and two columns
- `data-orientation` mirrors the `orientation` prop; `vertical` holds the stacked layout at every width, so the band never reaches two columns and `variant` decides which cell is on top instead of which is on the right
- With `framed` on, or when the band sits inside a `split-stack`, each cell (the copy and the media) is its own `registration-frame` with no rules and all four registration marks, so the band reads as two frames, left and right, and every corner of each half is ticked, including both sides of the seam. `framed` adds the band's top and bottom rules around them; inside a `split-stack` the stack draws those. Below the split the same two frames stack, and their marks flank the horizontal seam
- `data-divided` mirrors the `divided` prop and is what draws the seam: the grid's own gap over a rule fill. With it off the grid closes the gap and the two cells meet on their own fills
- Below a 40rem band width the actions stack full width, one per line, as every band's phone actions do; from 40rem up they sit in one row at their own width and wrap when the row runs out
- Below the split a horizontal band is one column with the copy first, so reading order matches the argument regardless of `variant`; a vertical band honours `variant` at every width, and does it with grid `order` so the copy (which carries the actions) stays first in DOM and in tab order either way
- When neither `src` nor the `media` slot is given, the copy column spans the full width rather than leaving an empty half
- The media half is grounded on a `texture` the band paints itself: `texture` picks the material, `textureSize` its pitch and `textureFade` how it reaches zero before the cell's edges, so a transparent scene has something to sit on and the seam stays the only hard line. `texture="none"` leaves the cell bare; no media, no layer
- `data-media-padded` mirrors the `mediaPadded` prop and is what insets the media from the cell's edges, by the same padding token as the copy cell (`--spacing-xl`, `--spacing-2xl` at `size="large"`): off by default, because an exported asset already carries its own air and a padded cell pays for that margin twice. The ground fills the cell either way, so the texture reaches the seam even when the media does not
- `data-media-fill` mirrors the `mediaFill` prop. `surface` paints the media cell `var(--bg-surface)`, so the asset sits on its own plate one step off the page; `canvas` paints it `var(--bg-canvas)` and, with `divided` off, the whole band sits on the page
- `data-size` mirrors the `size` prop; `large` sets the headline at `heading-xl` and the description at `body-lg`, and pads the copy cell `var(--spacing-2xl)` on every side instead of `var(--spacing-xl)`, for a band whose copy cell holds only a headline and its actions. While a horizontal band is split but narrower than 72rem, its halves are too narrow for that padding, so the large copy cell pads `var(--spacing-xl)` there and the `heading-xl` headline keeps its width (a two-line headline stays two lines from the split up). The padding follows the type, so a call site never re-spaces a large band by hand
- `data-align` mirrors the `align` prop; `start` spreads the copy column so the headline sits at the cell's top and the actions on its floor, `center` sets the stack on the cell's vertical middle and floors the actions all the same. The text stays flush with the leading edge either way
- `data-media-href` is present when `mediaHref` is set, and is what turns the band into a link: the media cell is a single `<a>` named by the band's `title`, and a chevron affordance sits at its closing lower corner, inset by the copy cell's own padding (`var(--spacing-2xl)` when `size` is `large`) so it shares the floor of the actions, and grown to the large button's height and type (`text-button-lg`) on a `large` band so it reads as the same control: `opacity-0` at rest, revealed on `hover` anywhere on the band and on the cell's own `focus-visible`, so the keyboard reaches the same affordance the pointer does. The cell also takes the shared linked-cell fill (roadmap 2.13): one `var(--bg-hover)` layer behind its content rises on hover of the band and on the cell's own `focus-visible`, under the inset ring. The affordance is `aria-hidden` decoration, never a nested control: the cell is the link
- An unsafe `mediaHref` (`javascript:`, `data:`, any non-web scheme, `//host`) counts as unset: no `data-media-href`, no link, and a click on the band follows nothing.
- A band carrying `mediaHref` is clickable as a whole: the pointer turns to `cursor-pointer`, and a click anywhere outside a control follows the URL: in a new tab with `Cmd`/`Ctrl` held (opened with `noopener,noreferrer`), and not at all while the reader is selecting text or when a consumer's own `click` listener called `preventDefault()`. Links and buttons inside the band keep their own destinations. The keyboard path is the media cell's link, so the band adds no tab stop
- Hovering a band carrying `mediaHref` lights every link in the `actions` slot as if it were hovered itself (its hover overlay shows and a trailing icon nudges forward) and pressing the band shows their active overlay, so the band and its action read as one target. Actions rendered as `<button>` are left alone

## Accessibility

- Visible focus: a media cell carrying `mediaHref` draws the inset ring (`focus-ring-inset`, `focus-visible:ring-2 focus-visible:ring-(--ring-color) focus-visible:ring-inset`) over its `var(--bg-hover)` fill; the band itself takes no focus; controls composed into `actions` keep their own `focus-visible:ring-2 focus-visible:ring-(--ring-color) focus-visible:ring-offset-2 focus-visible:ring-offset-(--bg-canvas)` ring.
- Keyboard map: none of its own, `Tab` reaches the controls placed in the `actions` slot, in DOM order, which is the copy column first at every width, then the media cell's link when `mediaHref` is set. When a link in the `actions` slot already points at `mediaHref`, the media cell's link takes `tabindex="-1"`, so one destination is one tab stop. The band-wide click is a pointer convenience over that link, not a second tab stop.
- ARIA: the headline is a real `h2` and the band is a `<section>` labelled by it; the image carries `alt`, and an image given no `alt` is marked `aria-hidden` rather than announced as an unnamed graphic.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): the headline is `var(--text-default)` on `var(--bg-surface)`; the description uses `var(--text-muted)`, which clears AA on the dark canvas and is a known theme-level shortfall on the light one (see `stats`).
- `motion-reduce:transition-none motion-reduce:transform-none`, not applicable, the band is static.
- Touch target: the band composes no control of its own; the buttons its `actions` pattern calls for are the default 40 px size, the package's touch floor (never `small`, 28 px, in a marketing band).

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Icons: the call-to-action chevron mirrors (`rtl:-scale-x-100`).
- Keyboard: no horizontal arrow-key logic.
- User data: none.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Variants

#### Default

Use it for one claim and one picture of that claim, copy leading and media closing: `variant="media-end"`, the default, in the default `horizontal` band. The band is one column while it is narrower than 60rem and two equal cells from 60rem; it splits on its own width, not the screen's, and narrow it collapses to one column with the copy first, so reading order follows the argument. The picture is an official `Illustration` scene: vector, drawn on the system's own canvas and transparent, so it sits on the band's ground, a grid lattice that fades radially to nothing before the cell's edges. Set `src` to an image URL and the band swaps the scene for a plain image, which covers the ground instead; clear both and the copy column takes the full frame instead of leaving an empty half.

File: `examples/media-split/default.vue`

#### Media start

Use it for the next band down a product page: `variant="media-start"` mirrors the band so the media leads. Down a real page bands alternate `media-end` and `media-start`, each with its own claim; the mirroring keeps consecutive bands from reading as one long column. The flip applies only once the band splits; narrower, both variants collapse to one column with the copy first.

File: `examples/media-split/media-start.vue`

### Sizes

#### Sizes

Use it to pick the type scale of the copy. The whole `size` scale, one band under the other with the same headline and action: `medium`, the default, sets the headline at `heading-md` for a band beside other content; `large` sets it at `heading-xl`, the description at `body-lg`, and pads the copy cell a step wider, for a band that carries only its headline and actions.

File: `examples/media-split/sizes.vue`

### States

#### Placeholder

Use it while the artwork for a band is still to be made. An `Illustration` with no `name` draws the placeholder frame from the asset library, so the band keeps its proportions and says so. Swap it for a named scene or an image when the artwork lands.

File: `examples/media-split/placeholder.vue`

### Content

#### Actions

Use it when a band ends on one next step. The band's action pattern is fixed, not per page: one `secondary` button at the default 40px size (the touch floor). The quieter variant, not a smaller size, keeps repeated bands from competing with the page's own `primary` call to action. The `actions` slot takes the controls bare, and the band floors them under the copy so consecutive bands align on the same line.

File: `examples/media-split/actions.vue`

#### Second action

Use it when a band offers a second route. The second action goes beside the first as an `outline` button at the same 40px size, so the band still has one obvious next step.

File: `examples/media-split/second-action.vue`

### Layout

#### Vertical

Use it in a page aside or a grid cell too narrow for two halves. `orientation="vertical"` keeps the stacked form at every width, and `variant` changes meaning with it: `media-start` puts the media above the copy instead of to its left. The copy cell stays first in the DOM either way, so tab order and screen-reader order follow the argument, not the picture.

File: `examples/media-split/vertical.vue`

#### Undivided

Use it when the two halves should read as one plate. By default (`divided`) the band draws a seam: not a border either cell draws, but the grid's own 1px gap over a rule fill, which is why it lands in the same place whichever side the media is on. `:divided="false"` closes the gap: on the `surface` fill, as here, that gives one plate with a picture in it; on the `canvas` fill it gives two cells that merely touch.

File: `examples/media-split/undivided.vue`

#### Texture

Use it to change the material the media is grounded on. `texture` picks the material (`grid`, the default lattice; `dots`, the quiet one for a busy scene; `dither`, a density ramp; `pixelate`, the loudest, a wash in the brand accent with two crests travelling under it) and `textureSize` its pitch: here `dots` at `small`, the tightest. The band paints the layer itself, so a page names the material it wants instead of composing one. Each material is shown on the `Texture` page.

File: `examples/media-split/texture.vue`

#### Texture fade

Use it when the ground should die at the sides. `textureFade` decides how the texture reaches zero before the cell's edges: `vignette`, the default, hugs a centred scene; `edges`, as here on the `dither` ramp, fades it out toward the sides instead.

File: `examples/media-split/texture-fade.vue`

#### Without texture

Use it when the media already fills its half with something opaque. `texture="none"` leaves the cell bare.

File: `examples/media-split/without-texture.vue`

### Behavior

#### Media link

Use it when the whole band leads to one page. Without `mediaHref` the picture is inert: no link, no affordance and nothing to reach by keyboard. With it the media cell is the anchor, one control named by the band's `title`, and a click anywhere else on the band follows the same URL (`Cmd` or `Ctrl` opens a new tab; selecting text or clicking a control inside does not navigate). Hovering the band fades in the chevron at the media's closing corner and lights the hover state of every link in `actions`, so the band and its action read as one. The chevron is `aria-hidden` decoration, never a nested button, and it also answers to the cell's own `focus-visible`, so a keyboard sees what a pointer sees; under `prefers-reduced-motion` it appears without travelling.

File: `examples/media-split/media-link.vue`
