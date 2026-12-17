# Recognition Marquee Section

> The analyst-recognition band: a section title over a framed strip of signed quotes (one per report, marked by the firm's logo) that scrolls continuously and pauses on hover, on focus or from its pause control; the loop is the one `marquee` runs on. It is a page section: the site places it from a `{ _id: 'recognition-marquee-section', props }` entry and binds `props` straight onto it, and it composes `module`, `module-header`, `registration-frame`, `quote`, `tag` and `button`.

- Import: `import RecognitionMarqueeSection from '@aziontech/ui/recognition-marquee-section'`
- Category: section · Surface: site · Structure: monolithic
- API as JSON: [recognition-marquee-section.json](recognition-marquee-section.json)

## When to use

- Use RecognitionMarqueeSection only for a looping row of analyst or press quotes.
- To list analyst reports and awards on a page that needs third-party proof.

## Do

- Five to eight items; the loop needs enough width to read as continuous.
- Give an item a `tag` only to say what kind of proof it is (a ranking, an award), and an `action` only when the report has a page to read.
- Leave `duration` at `0` to let the strip pace itself (twelve seconds per item).
- Take each firm's logo from the Recognitions group, the analyst firms and review sites of the kit: `import { recognition } from '@aziontech/ui/assets/recognition-registry'`, then `logo` and `logoLight` from `recognition('gigaom')`, or import one file such as `@aziontech/ui/assets/gigaom-extended-color.svg`. The group is for the Azion team (Marketing › Recognitions) and stays out of the public Brand marks gallery; the G2 Leader and High Performer badge files are not in it yet, so sign a G2 recognition with the G2 logo.

## Don’t

- For office photos: use `photo-marquee-section`.
- For customer quotes: use `client-quotes-section`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [quote](quote.md): the signed card each recognition renders with.
- [photo-marquee-section](photo-marquee-section.md): the sibling strip of pictures with the same loop.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `eyebrow` | `string` | `''` | false | Eyebrow above the section title. |
| `title` | `string` | `''` | false | Headline of the band, rendered by the section title as its `h2`; the band renders no header when empty. |
| `ariaLabel` | `string` | `''` | false | Accessible name of the scrolling region. |
| `duration` | `number` | `0` | false | Seconds one loop of the strip takes; `0` paces it at twelve seconds per item. |
| `items` | `RecognitionMarqueeSectionItem[]` | `[]` | false | The recognitions, in order; each is `{ text, reportName, date?, firmName, logo, logoLight?, tag?, action? }` where `logo` is the firm's mark on the dark theme and `logoLight` the one on the light theme, `tag` a short label over the card and `action` `{ label, href, trailing?, target? }` a link under the attribution. |
| `anchor` | `string` | `''` | false | In-page id set on the band so a `#hash` link can scroll to it. |

## States

- Visual states: `default`, paused while the strip is hovered or holds focus, or while its pause control is pressed (the track carries `data-paused`)
- Empty: when `items` is empty the band renders nothing
- An item with a `tag` draws an accent `Tag` over its quote; an item with an `action` draws a ghost link button under the attribution (a trailing chevron when `trailing`)
- The list is rendered twice for a seamless loop; the duplicate is `inert` and hidden under reduced motion, where the region scrolls by hand instead

## Accessibility

- Visible focus: the scrolling region is focusable; its 2px `--ring-color` ring is drawn inset on a layer above the strip (the loop's frame shows it while the region is `:focus-visible`), so the quote cards and the edge fade never cover it.
- Keyboard map: `Tab` reaches the region, which pauses the loop, then each item's action link (focus inside the strip keeps it paused), then the pause control (`Enter` / `Space` toggles it, WCAG 2.2.2); under reduced motion the control is hidden and arrow keys scroll the region.
- ARIA: the band is a `<section>` named by its title (`aria-label`); the strip is a `region` named by `ariaLabel`; the second copy of the list is `inert`, so assistive technology skips it and none of its action links takes focus; an action with `target: '_blank'` says it opens a new tab in its accessible name; each firm mark carries `firmName` as `alt`; each recognition is a `blockquote` signed by its report and date.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): owned by `quote` on `var(--bg-surface)`.
- `motion-reduce:animate-none` on the strip; the duplicate list is hidden so nothing moves and nothing repeats.
- Touch target ≥40×40 px, not applicable beyond the focusable region.

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Motion: under `dir="rtl"` the marquee track starts offset (`rtl:translate-x-1/2`) and the animation runs reversed; `motion-reduce` stops it in both.
- Keyboard: no horizontal arrow-key logic.
- User data: none.

## Internationalization

No built-in strings: every visible and announced text is a prop from the page JSON.

- Formatting: none.

## Responsive

- Container queries: none: the strip is a fixed-height row that loops horizontally.
- Narrow (below `sm`): each card is 85 % of the viewport wide, capped at `--container-md`.
- Touch: the strip is one focusable region; hover pauses the loop on a pointer device and focus pauses it on any device.
- Reflow: the strip clips inside its frame, so the page never scrolls horizontally at 320 px and 200 % zoom.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use the band to show what analysts say about the product, as the analyst-recognitions page does: the eyebrow and headline above a framed strip of seven signed recognitions, each marked by its firm logo. A band with no items renders nothing at all.

File: `examples/recognition-marquee-section/default.vue`
