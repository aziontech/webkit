# Template Gallery Section

> The templates band of a solution page: a framed media split whose copy side invites the reader to start from a template and whose media side is a two-column wall, scrolling once the band splits, of deployable template cards, closed by a marquee of the frameworks and clouds it works with. Each card is a mark, a title, one line and a deploy action. It is a page section (the site places it from a `{ _id: 'template-gallery-section', props }` entry and binds `props` straight onto it) so its whole API is the props below, and it composes `module`, `media-split`, `scroll-area`, `card-grid`, `button`, `registration-frame` and `marquee` rather than owning any anatomy of its own. With `closing` set it is the page's closing band: the hatched closing frame follows it, with no rules of its own, because the site footer under it opens with one (`hatch` turns that frame off when another closing band stacks directly below and draws the shared one).

- Import: `import TemplateGallerySection from '@aziontech/ui/template-gallery-section'`
- Category: section · Surface: site · Structure: monolithic
- API as JSON: [template-gallery-section.json](template-gallery-section.json)

## When to use

- Use TemplateGallerySection on marketing pages to show deployable templates; set `closing` when it is the last band.
- On a solution page (Retail, Web Apps, AI Workloads, Security, Performance, Streaming) to show the templates a reader can deploy right away.
- Whenever a band pairs one pitch with a long, browsable list of deployable starters.

## Do

- Keep the wall to an even number of templates so the two columns end level.
- Turn on `invertInDark` only for a mark whose artwork ships in dark ink, so it stays legible on the dark theme.
- Set `templatesAriaLabel` so the scrolling wall is announced by name.
- Set `closing` only on the last band of the page, right above `site-footer-section`: it draws the hatched closing frame itself, so nothing follows it inside the page column (no trailing `Spacer`, no closing `RegistrationFrame`).
- Turn `hatch` off only on a closing band that another closing band follows directly; the last one keeps the frame.

## Don’t

- For a grid of features with artwork: use `feature-tiles-section`.
- For a marquee of marks alone: compose `marquee` directly.
- For a handful of icon-led use cases: use `customer-use-cases-section`.
- For a closing ask with links or a command and no templates: use `closing-call-to-action-section`; for an email sign-up close: use `newsletter-section`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [media-split](media-split.md): the framed copy-and-media split the band is built on; it owns the band's named region.
- [marquee](marquee.md): the row of framework and cloud marks that closes the band.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `anchor` | `string` | `''` | false | In-page id set on the band so a `#hash` link can scroll to it. |
| `eyebrow` | `string` | `''` | false | Eyebrow above the headline. |
| `title` | `string` | `''` | false | Headline of the band, rendered by the media split as its `h2` and naming its region. |
| `description` | `string` | `''` | false | Paragraph under the headline. |
| `primaryAction` | `ModuleHeaderAction` | `undefined` | false | First button under the copy, drawn as the large secondary button; `{ label, href, trailing?, target? }`. Omitted when absent. |
| `secondaryAction` | `ModuleHeaderAction` | `undefined` | false | Second button under the copy, drawn as the large outlined button; `{ label, href, trailing?, target? }`. Omitted when absent. |
| `templates` | `TemplateGallerySectionTemplate[]` | `[]` | false | The template cards of the scrolling wall, in order; each is `{ title, description?, icon?, invertInDark?, href? }` where `href` makes the whole card a link to the template. Templates without a title are skipped. |
| `deployLabel` | `string` | `''` | false | Label of the deploy button on each card; a card renders its button only when both this and its `href` are set. The button is named `<label>, <template title>`, so each card's action is told apart. |
| `templatesAriaLabel` | `string` | `''` | false | Accessible name of the scrolling wall of templates. |
| `marqueeLabel` | `string` | `''` | false | Eyebrow above the row of marks. |
| `marqueeMarks` | `string[]` | `[]` | false | Registry names of the frameworks and clouds in the row of marks, in order; the marquee is omitted when empty. |
| `closing` | `boolean` | `false` | false | Makes the band the page's closing band: the hatched closing frame follows it, as the closing call to action draws it. |
| `hatch` | `boolean` | `true` | false | Draws the hatched closing frame under a `closing` band; turn it off when another closing band stacks directly below and draws the shared frame. Ignored without `closing`. |

## Assets

- Brand marks: every valid name is in [brand-marks.md](../foundations/brand-marks.md) (MCP `list_assets({ kind: "brandMarks" })`). An unknown name is not drawn as a mark: `Marquee` prints it as a typographic wordmark, the quote components show no mark.
- Backdrops: every valid name is in [backdrops.md](../foundations/backdrops.md) (MCP `list_assets({ kind: "backdrops" })`). An unknown variant falls back to the component default.

## States

- Visual states: `default`
- Four templates or fewer fit without scrolling: the wall (`data-few`) sizes to its cards instead of holding the 44rem scrolling panel, so no empty framed space sits under them.
- A card with an `href` is a link target as a whole: a click anywhere on it follows the `href` (and a modified or middle click opens it in a new tab, as any link does), the pointer turns to the hand over it, and hovering it or focusing a link in it fills it with `var(--bg-hover)`, the shared linked-cell fill (roadmap 2.13), and lights its deploy button. With a deploy button the card keeps one tab stop (the button) and the card-wide link is a pointer-only target hidden from assistive technology; without a deploy button the card-wide link is the card's one tab stop, named by the template title
- A card without an `href` is not interactive: no hand pointer, no hover light
- Empty: when no template carries a title the band renders nothing, not the split, not the marquee, not the closing frame
- `closing`: the tall hatched closing frame (`data-hatch="true"`, decorative) follows the band; `hatch` off drops it
- A template `icon` that is a colour logo (`az-color az-<name>`) paints only when the app's stylesheet compiles that logo: the site lists every logo its page JSON may name with `@source inline("az-<name>")` in its `azion-ui.css`, since page JSON is not scanned source

## Accessibility

- Visible focus: owned by the composed `button`s and the `scroll-area`; a card-wide link that is a card's only tab stop draws `focus-visible:ring-2 focus-visible:ring-(--ring-color) focus-visible:ring-inset` over the card.
- Keyboard map: `Tab` reaches the copy's actions, the scrolling wall and each card's one link (its deploy button, or the card itself when it has none) in reading order; `Enter` follows a link. Nothing else in the band is interactive.
- ARIA: the band's root is a plain `div`, because `media-split` already renders the band's region named by its title; the wall is `scroll-area`'s region named by `templatesAriaLabel`; the template marks and the closing frame are decorative (`aria-hidden`, or no content); a card-wide link duplicated by a deploy button is `aria-hidden` with `tabindex="-1"`, so each card is announced once. A button whose `target` is `_blank` is named by its label followed by the locale's `common.newTab` words, so it says it opens a new tab.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): card titles `var(--text-default)`, card lines `var(--text-muted)`; marks flagged `invertInDark` invert under the dark theme.
- `motion-reduce:transition-none motion-reduce:transform-none`: the button hover and the marquee scroll belong to `button` and `marquee`, which carry their own reduced-motion fallback; this band adds no motion.
- Touch target ≥40×40 px: the deploy buttons are medium `button`s, the copy's actions are large.

## Right-to-left

- Layout: logical utilities and the composed components' own mirroring, so the ask and the template grid follow the reading direction.
- Icons: action chevrons mirror (owned by `button`).
- Keyboard: unchanged.

## Internationalization

- No built-in strings: every visible string arrives through props.

## Responsive

- The composed `media-split` splits on its own width: from a band 60rem wide the ask and the template grid sit side by side as two equal halves, in a docs preview as on a full-width page; a narrower band (a phone, a tablet, a narrow column) stacks the ask over the grid.
- The headline keeps two lines from the split up: in a band 60 to 72rem wide the large copy cell pads `var(--spacing-xl)` instead of `var(--spacing-2xl)` (owned by `media-split`), which leaves the `heading-xl` headline room for its longest line. It wraps naturally (`text-wrap: balance` from the type scale); no line breaks are written into the copy.
- The template grid keeps two columns inside its half; titles and descriptions wrap, and each deploy button stays inside its card.
- Once the band splits, the grid scrolls inside its `scroll-area`, 44rem tall with faded edges (the root is a size container for this); a narrower band lets every card flow in the page, with no nested scroll box and no fade cutting a card.
- No horizontal scroll at 320 px.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use the band to pitch a set of ready-made starters, like the Retail page's band: the storefront pitch beside a scrolling wall of eight deploy templates, closed by a marquee of compatible frameworks and clouds. Marks flagged `invertInDark` invert under the dark theme. A band with no templates renders nothing at all. Every card with an `href` links as a whole: a click anywhere on it follows the template, while its deploy button stays the one tab stop. The band carries an `anchor`.

File: `examples/template-gallery-section/default.vue`

### Compositions

#### Closing

Set `closing` when the templates band closes the page: the hatched closing frame follows it. Here `hatch` is off because a `panel` closing call to action stacks right under it and draws the page's one closing frame.

File: `examples/template-gallery-section/closing.vue`
