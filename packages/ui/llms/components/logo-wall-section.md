# Logo Wall Section

> The customers band: a section title over a framed logo wall of linked client marks with one signed quote in its aside, closed by a call to action. It is a page section: the site places it from a `{ _id: 'logo-wall-section', props }` entry and binds `props` straight onto it, and it composes `module`, `module-header`, `registration-frame`, `logo-wall`, `quote` and `button`.

- Import: `import LogoWallSection from '@aziontech/ui/logo-wall-section'`
- Category: section · Surface: site · Structure: monolithic
- API as JSON: [logo-wall-section.json](logo-wall-section.json)

## When to use

- Use LogoWallSection for customer logos plus one featured quote.
- To prove adoption with marks and let one customer speak, early on a home or solution page.

## Do

- Eight or nine logos fill the rectangle wall beside the aside.
- Pass client registry entries (`@aziontech/ui/assets/client-registry`) as they stand: each carries `name`, `logo` and either `logoLight` (a light-theme drawing) or `artwork` (which theme a single file must be inverted on), and every mark renders through `ThirdPartyLogo`.
- Without a registry entry, set `logoTreatment` per mark: `monochrome` for a mark drawn in one ink that must follow the theme, `knockout` for a black mark on a coloured fill, `color` for a colour mark, and `artwork: 'light'` for a reversed mark that must flip on the light theme; give a `logoLight` file instead when the light theme needs a different drawing.
- Give the quote's company mark a `logoLight` (or an `artwork`) the same way, so it stays legible on both themes.
- Keep to one or two actions under the quote: the primary (`secondary` variant) and an optional outlined `secondaryAction`.

## Don’t

- For several quotes in turn: use `client-quotes-section`.
- For marks with photos and stories in a mosaic: use `client-mosaic-section`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [logo-wall](logo-wall.md): the wall the marks are laid in, with the quote in its aside.
- [third-party-logo](third-party-logo.md): draws every mark (the wall's and the quote's) right on both themes.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `variant` | `LogoWallSectionVariant` | `'wall'` | false | Layout of the band: `wall` sets the client marks with the quote in their aside, `quote` sets the quote alone as a full-width band (the design sample's QuoteBand) and needs no logos. |
| `quoteVariant` | `LogoWallSectionQuoteVariant` | `'signed'` | false | Register of the quote in the `quote` layout: the featured `highlight` or the band-sized `signed` sentence. |
| `anchor` | `string` | `''` | false | In-page id set on the band so a hash link can target it. |
| `eyebrow` | `string` | `''` | false | Eyebrow above the section title. |
| `title` | `string` | `''` | false | Headline of the band, rendered by the section title as its `h2`; the band renders no header when empty. |
| `ariaLabel` | `string` | `''` | false | Accessible name of the logo wall. |
| `logos` | `LogoWallSectionLogo[]` | `[]` | false | The client marks, in order; each is `{ name, logo, logoLight?, logoTreatment?, artwork?, href? }` where `logoTreatment` is the shared `ThirdPartyLogoTreatment` (`'color'`, `'monochrome'` or `'knockout'`, the `ThirdPartyLogo` looks) and `artwork` is the registry's `'color'`, `'light'` or `'dark'`. |
| `quote` | `LogoWallSectionQuote` | `undefined` | false | The signed quote in the wall's aside; `{ text, name, jobTitle, logo, logoAlt, logoLight?, artwork? }`. Omitted when absent. |
| `primaryAction` | `ModuleHeaderAction` | `undefined` | false | Button under the quote; `{ label, href, trailing?, target? }`. Omitted when absent. |
| `secondaryAction` | `ModuleHeaderAction` | `undefined` | false | Outlined button beside the primary one under the quote; `{ label, href, trailing?, target? }`. Omitted when absent. |

## States

- Visual states: `default`
- Empty: when `logos` is empty the band renders nothing
- Each mark is a `ThirdPartyLogo` carrying `data-treatment` (the `logoTreatment`, default `color`), `data-variant`, `data-artwork` and `data-route` (`pair`, `single` or `wordmark`), so the theme-following inks are driven by data attributes
- Not applicable: `loading`, `error`, `disabled`, `readonly`, `invalid`, `open`/`closed`

## Accessibility

- Visible focus: owned by `logo-wall` (each mark link) and `button`.
- Keyboard map: `Tab` moves between mark links and the action; `Enter` follows.
- ARIA: the band is a `<section>` named by its title (`aria-label`); the wall is `logo-wall`'s own list named by `ariaLabel`; every mark is a `ThirdPartyLogo` (`role="img"`) named by the client `name`, announced once even when a light/dark pair renders; the quote is a `blockquote` signed by its author. A button whose `target` is `_blank` is named by its label followed by the locale's `common.newTab` words, so it says it opens a new tab.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): owned by the composed components; marks follow the theme through their treatment.
- `motion-reduce:transition-none motion-reduce:transform-none`: the band adds no motion.
- Touch target ≥40×40 px: each mark link spans its wall cell.

## Right-to-left

- Layout: the composed `module-header`, `logo-wall`, `quote` and `button` use logical utilities; the band adds none of its own.
- Icons: the trailing chevron of an action is mirrored by `button`; logos are never mirrored.
- Keyboard: `Tab` order follows the DOM, which follows the reading direction.
- User data: a client name drawn as a wordmark is wrapped in `dir="auto"` by `ThirdPartyLogo`.

## Internationalization

No built-in strings: the title, the quote, the client names and the action labels are content the page passes.

- Formatting: none.

## Responsive

- Container queries: none of its own; `logo-wall` reflows the marks and moves the aside under them on narrow widths.
- Narrow: the marks cap at the wall cell's width (`max-w-full`), widening to a 96 px cap from `sm`.
- Touch: each mark link spans its wall cell (well over 44 px); actions are `large` buttons.
- Reflow: no horizontal scroll at 320 px.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Variants

#### Default

Use `variant="wall"` (the default) for the customers band: the overline and headline over a nine-mark logo wall, with one signed quote from Zoop in the aside and a link out to its case study. A band with no logos and no quote renders only its title.

File: `examples/logo-wall-section/default.vue`

#### Quote band

Use `variant="quote"` to set one quote alone as a full-width band, with no logos: the design sample's QuoteBand. The quote takes the band-sized `signed` register (`quote-variant`, the default).

File: `examples/logo-wall-section/quote-band.vue`

#### Quote highlight

Use `quote-variant="highlight"` on the quote band for a featured quote: the larger register with the company mark beside the text.

File: `examples/logo-wall-section/quote-highlight.vue`

### Content

#### Registry

Use the client registry to build the wall: each entry's light and dark pair, or its single file with the `artwork` that says which theme inverts it, is drawn right on both themes by `ThirdPartyLogo`. The quote's company mark comes from the registry too, and an outlined `secondary-action` sits beside the primary one.

File: `examples/logo-wall-section/registry.vue`
