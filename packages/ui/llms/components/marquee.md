# Marquee

> An endlessly looping row of brand marks: the trust strip that names the companies running on the platform, and the stack strip that names the frameworks and clouds a workload already uses. The marks come from the package's own registry and are drawn in one ink (the one exception is a brand that forbids recolouring, Datadog, which keeps its own colours), so a strip reads as a list rather than as a dozen competing palettes. The same strip can instead print short claims, each with an optional leading icon, for the benefits line that floors a closing band. Its loop (the travelling track, the duplicate copy hidden from assistive technology, hover/focus pause and the pause control) is an internal part shared with `recognition-marquee-section` and `photo-marquee-section`.

- Import: `import Marquee from '@aziontech/ui/marquee'`
- Category: marketing · Surface: site · Structure: monolithic
- API as JSON: [marquee.json](marquee.json)

## When to use

- Use Marquee for a decorative moving strip of brand marks.
- Under a hero, to name the companies a product already serves ("Trusted by mission-critical workloads").
- To state compatibility as a list of framework, cloud and tooling marks ("Your Stack, Your Way").
- Whenever the set of marks is longer than the row that holds it and no single mark has to be read.
- To run a handful of short benefits ("Deploy to 330+ cities instantly") along the floor of a closing band, where each claim restates what the band above already argues.

## Do

- Name marks from the registry rather than passing artwork: the registry is what keeps one company's mark identical on every surface, and a name with no entry still renders as its own wordmark so a strip is never incomplete. Splunk, Google BigQuery, Amazon S3 and Kinesis, Rust and Datadog are registered marks, shipped with their owners' consent; Datadog keeps its own colours (its purple file on a light theme, its white file on a dark one), because its owner forbids recolouring. The G2 Leader and High Performer badges are recognitions: until their badge files ship, the row writes their proper names (`g2-leader` → G2 Leader) in the same fallback type, never the raw id.
- Let `duration` derive itself. The component holds speed constant rather than duration (two seconds per mark, six per item, since a claim is read and a mark is not), so an eleven-mark strip and a thirty-mark strip advance at the same rate; pass a number only to slow one deliberately.
- Keep `label` to the claim the row makes, not to a heading: the strip sits under a hero, and a second heading competes with the one above it.
- The strip has one scale, the scale of the Azion site's logo row: marks are 24 px tall at their own width, one fixed gap apart. It is proof under a claim, never the loudest thing on the page, so there is no larger size.
- Keep each `items` label to a short clause with no punctuation to end it, and give every item the same kind of icon; the row repeats, so a claim is read as one of a run, never on its own.
- Never put a call to action, a price or anything else a reader needs inside a strip. It scrolls away, and under `prefers-reduced-motion` it becomes a wrapped grid instead.

## Don’t

- When every mark must be seen: use `logo-wall`, which wraps into a grid and never moves.
- When the reader chooses how far to go through browsable content: use `carousel`, which is user-driven and never advances on its own.
- For a mark a reader must act on, such as a partner directory: the strip is decorative motion, so put linked marks in a `logo-wall`.
- For one mark in its own right (a header lockup, a client story card): use `brand`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [logo-wall](logo-wall.md): the static, wrapping grid of consumer-supplied marks; reach for the strip only when the wall would be too long.
- [carousel](carousel.md): the user-driven snap scroller; this one moves on its own and holds no essential content.
- [brand](brand.md): the Azion lockup, for the product's own mark rather than a third party's.
- [eyebrow](eyebrow.md): renders the `label` above the row.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `variant` | `'plain' \| 'band'` | `'plain'` | false | Whether the strip paints its own ground; `band` fills it with the page canvas so a textured hero cannot show through the marks, and the floor still reads continuous with the band above it. |
| `marks` | `string[]` | `[]` | false | Registry names of the marks rendered in the row, in order; an unregistered name renders as its own typographic wordmark so the row stays complete. |
| `items` | `MarqueeItem[]` | `[]` | false | Short claims printed in the row instead of marks, each with its label and an optional leading icon class; when set, `marks` is not rendered. |
| `label` | `string` | `''` | false | Eyebrow above the row, stating the claim the marks make. |
| `duration` | `number` | `0` | false | Seconds for one full pass; left at `0` it is derived from the number of marks, or of items, so every strip moves at one speed. |
| `ariaLabel` | `string` | `''` | false | Accessible name for the row of marks, announced instead of an unnamed list; left empty, the eyebrow names the row. |

## Assets

- Brand marks: every valid name is in [brand-marks.md](../foundations/brand-marks.md) (MCP `list_assets({ kind: "brandMarks" })`). An unknown name is not drawn as a mark: `Marquee` prints it as a typographic wordmark, the quote components show no mark.

## States

- Visual states: every mark rests at 70% opacity and lifts to full on `hover`; an item is real text and rests at full ink
- `data-content` is `items` when `items` is set and `marks` otherwise; in `items` mode the cells size to their text, the row gap widens to `--spacing-2xl` (never under twice `--spacing-xl`, so a phone keeps room between claims)
- `data-variant` mirrors the `variant` prop; `band` paints the page canvas and the strip's own vertical rhythm so nothing behind it shows through while the fill still matches the band it floors, `plain` leaves it transparent over whatever it sits on
- `data-duplicate` marks every `aria-hidden` copy after the first: the copies the loop translates into place, and the ones hidden outright under reduced motion
- Short rows: the row repeats until half the track is at least as wide as the strip, so a strip with few marks never shows an empty run; the pass lengthens with each repeat so the speed stays the same; the strip never takes its width from its own track (inline-size containment) and the row repeats at most 12 times, so a host that sizes to its content (an auto grid column, a fit-content box) cannot feed the track's width back into the repeats
- Empty: when `marks` and `items` are both empty the row renders nothing, so a page with no marks to name shows no empty band
- Reduced motion: the track stops and wraps into a centred static grid, with the duplicate rows removed, so every mark stays reachable; below `sm` a row of marks lays out on two equal columns, so the marks never fall into uneven pairs
- Artwork is drawn once: each registered mark renders a single time as an SVG `symbol` in a hidden, `aria-hidden` drawing (`data-slot="marquee-symbols"`), and every cell of every copy is a small `svg` with a `use` reference to it, so a repeated strip costs one node per cell instead of the mark's whole drawing; the track holds its loop (`data-loading`) until each mark's box is measured

## Accessibility

- Visible focus: no mark is a focusable target; the one tab stop is the pause control (an `IconButton`, which owns its ring). When `MarqueeLoop` runs with `reduced="scroll"` (the photo and recognition bands), its strip is a focusable region whose ring is drawn on a layer above the strip, so the edge fade and the cards never hide it. The loop still pauses on `:focus-within`, so anything a consumer places over it stays still while it is reached.
- Keyboard map: no arrow-key model, this is a list, not a composite widget; `Tab` reaches the pause control and `Enter` / `Space` toggles it.
- ARIA: the row is a `<ul>` of `<li>` named by `ariaLabel` when set, or else by the eyebrow (`label`) through `aria-labelledby`; every copy after the first carries `aria-hidden="true"` so a screen reader hears each mark once. Each drawn mark carries its name as visually hidden text next to its `aria-hidden` artwork (a `title` alone is not read in browse mode), and keeps the `title` as its tooltip. In `items` mode the labels are the row's text and each icon is `aria-hidden`.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): marks are drawn in `var(--text-default)` at 70%, which WCAG 1.4.11 exempts as a logotype; the typographic fallback is real text and clears the minimum in both themes at that strength. Item labels are real text drawn at full `var(--text-default)`, so their contrast is the ground's to meet, and a strip placed on anything but the canvas or a surface must keep the labels at body size or larger.
- `motion-reduce:animate-none` on the track and `motion-reduce:transition-none` on the mark hover. WCAG 2.2.2 applies: the loop is longer than five seconds, so a visible outlined `IconButton` at the strip's end pauses it ("Pause scrolling") and resumes it ("Resume scrolling") for touch and screen-reader users (`data-paused` on the track holds `animation-play-state`); it also pauses on hover and on focus-within, and stops outright under `prefers-reduced-motion`, where the control is hidden.
- Touch target ≥40×40 px: marks are not interactive targets; the pause control is the composed `IconButton`.

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Motion: the marquee runs toward the start edge in both directions: under `dir="rtl"` the track starts offset (`rtl:translate-x-1/2`) and the animation runs reversed; `motion-reduce` stops it in both.
- Keyboard: no horizontal arrow-key logic.
- User data: none.

## Internationalization

| Key                      | English source     | Override prop |
| ------------------------ | ------------------ | ------------- |
| `common.pauseScrolling`  | `Pause scrolling`  | —             |
| `common.resumeScrolling` | `Resume scrolling` | —             |

- Marks and item labels are content passed through props.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Variants

#### Default

Use it for a row of client marks under an eyebrow, on a plain section (`variant="plain"`, the default, paints no ground of its own). Eleven marks loop at the scale of the Azion site's logo row: every mark is 24px tall at its own width, with one fixed gap between marks. Every mark is an inline SVG drawn in `currentColor`, so the row takes one ink from the surface it sits on and follows the theme without a second asset or a filter. The track holds the row twice and travels exactly -50%, which is why the seam never shows; the second copy is `aria-hidden`, so a screen reader hears each company once. Hover anywhere on the strip to pause it. Leave `duration` at 0 and the pass is derived from the mark count.

File: `examples/marquee/default.vue`

#### Band

Use it on the floor of a textured band, such as `Hero`'s `bottom` slot. Without a ground of its own the marks read through the lattice behind them; `variant="band"` gives the strip its own fill and vertical rhythm so it lands as a band.

File: `examples/marquee/band.vue`

### States

#### Fallback

Use it when some marks are not in the registry yet. Two of these six have no entry, and they render as their own name set in the heading scale, never as a gap. A page can state the list it means to state before every asset has landed: the company is named either way, one gap from the artwork beside it. An unregistered name is never an error, and adding the artwork later changes nothing at the call site.

File: `examples/marquee/fallback.vue`

### Content

#### Frameworks

Use it to show the frameworks, clouds and tools a product runs, instead of customers. The registry holds both populations, so a framework mark resolves exactly as a client mark does. A square icon keeps its own width, so the icons sit one gap apart instead of each floating in a wide cell, and the row drifts slowly. Marks load on demand, so a page carries only the ones it names.

File: `examples/marquee/frameworks.vue`

#### Integrations

Use it to list the services a product connects to, here the Data Stream connectors, every one a registered mark. Datadog, Splunk, Google BigQuery, Amazon Kinesis and Amazon S3 ship with their owners' consent, beside Elastic and Kafka. Datadog keeps its own purple, or its white file on a dark theme, because its owner forbids recolouring; the rest take the row's ink.

File: `examples/marquee/integrations.vue`

#### Benefits

Use it to loop short claims instead of marks, as on the floor of the closing band of `CallToAction`. `items` replaces `marks`, and each item is a label with an optional leading icon. A cell sizes to its text, so the row gap is the only rhythm, and the labels rest at full ink because they are real text a reader has to read. It is slow on purpose: a claim is read, so each item gets six seconds of the pass where a mark gets two.

File: `examples/marquee/benefits.vue`
