# Connectors Section

> The "where we connect" band of a marketing page: a centered statement with an optional button, framed in the middle of the band, with partner marks set on tiles to either side and a connector routed from each tile into the statement. It is a page section: the site places it from a `{ _id: 'connectors-section', props }` entry and binds `props` straight onto it. It composes the shared `SectionBand` part (`module` and `registration-frame`, with `label` set to `title`), `module-header` for the statement, `third-party-logo` for the marks and `button` for the action. The connectors are measured from the rendered layout, so they follow the tiles at every width; below `md` the tiles wrap in a row under the statement and the connectors rise into it. Ported from the 5.x connectors band (main #1217).

- Import: `import ConnectorsSection from '@aziontech/ui/connectors-section'`
- Category: section · Surface: site · Structure: monolithic
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- API as JSON: [connectors-section.json](connectors-section.json)

## When to use

- Use ConnectorsSection to show that Azion plugs into a set of named platforms (cloud marketplaces, providers, distributors), and the statement is what those platforms connect to.
- Rendering page JSON, or you need a whole band with no custom content: the section (`connectors-section`). There is no hand-composed primitive: build a custom band from `Module`, `ModuleHeader` and `RegistrationFrame`.
- With two to eight marks; the first half sits at the inline start, the rest at the inline end.

## Do

- Pass `logoLight` beside `logo` for any mark whose dark-theme file differs, such as a wordmark drawn in black (`logo` is then the reversed file).
- Keep the `title` to one line on desktop; the statement cell is sized for a short sentence.
- Use symbol marks or short wordmarks: a tile is 56 px (64 px from `md`) and the mark is 24 px tall.

## Don’t

- For a wall of customer logos with no relationship to show: use `logo-wall-section` or `recognition-marquee-section`.
- For integrations the reader browses or filters: use `listing-index-section`.
- For a product diagram with named nodes and flows: use `architecture-tabs-section`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [module-header](module-header.md): the statement the connectors dock into.
- [logo-wall-section](logo-wall-section.md): marks as social proof, without connectors.
- [stats-section](stats-section.md): the same frame, for figures.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `marks` | `ConnectorsSectionMark[]` | `[]` | false | The marks set on tiles, in order, the first half at the inline start and the rest at the inline end; each is `{ name, logo, logoLight? }`. The band renders nothing when empty. |
| `anchor` | `string` | `''` | false | In-page id set on the band so a `#hash` link can scroll to it. |
| `eyebrow` | `string` | `''` | false | Eyebrow above the statement. |
| `title` | `string` | `''` | false | The statement the connectors dock into, rendered as the band's `h2` and naming its region. |
| `description` | `string` | `''` | false | Supporting sentence under the statement. |
| `primaryAction` | `ModuleHeaderAction` | `undefined` | false | Large button under the statement; `{ label, href, trailing?, target? }`. Shown only with a label and a link. |

## States

- Extension points: `ConnectorsSectionProps` and `ConnectorsSectionMark` are exported (and `ModuleHeaderAction` re-exported); the consumer `class` merges onto the root; the root `data-testid` falls back to `connectors-section` and the parts are `${testId}__region`, `__tile`, `__connectors`; the root carries `data-slot="connectors-section"` and the parts carry `data-slot` (`connectors-section-region`, `-hub`, `-tile`, `-connector`, `-packet`).
- Visual states: `default`, `still` (the reader prefers reduced motion: the connectors are drawn and nothing travels on them)
- Layout: `data-layout` on the region is `side` from `md` (the tiles sit on both sides of the statement and each connector bends into a port on the statement's edge) and `stack` below it (the tiles wrap in a centered row under the statement and each connector rises into its bottom edge)
- Empty: when `marks` is empty the band renders nothing, header included
- The action renders only when `primaryAction` has both `label` and `href`
- A mark with `logoLight` draws `logo` on the dark theme and `logoLight` on the light theme (`third-party-logo`'s pair)
- The connectors are drawn after the first measure; before it (and on the server) the SVG is empty

## Accessibility

- Visible focus: the action is a `button` link and carries its focus ring; nothing else is interactive.
- Keyboard map: `Tab` reaches the action, `Enter` follows it.
- ARIA: the root `<section>` (from `SectionBand`) is the band's one region, named by `title`; the statement is its `h2`; each mark is an image named by its `name`; the glow, the side frames and the connector `svg` are `aria-hidden="true"`. An action whose `target` is `_blank` is named by its label followed by the locale's `common.newTab` words.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): text is owned by `module-header`; marks are logos and carry their own colours.
- No CSS transition or animation classes; the SVG motion is not rendered under reduced motion.
- Touch target ≥40×40 px: the action is a large button.

## Right-to-left

- Layout: logical utilities and `insetInlineStart` only; the first half of the marks sits at the inline start, so the sides swap under `dir="rtl"`. The connectors are routed from the measured positions, so they follow the mirrored tiles.
- Icons: the action's trailing chevron is mirrored by the stylesheet.
- Keyboard: the action only.
- User data: none.

## Internationalization

No built-in strings: every visible and announced text is a prop from the page JSON, and the new-tab words come from the locale through `SectionActions`.

- Formatting: none.

## Responsive

- Container queries: none; the band switches layout at the `md` breakpoint (`48rem`).
- Narrow (below `md`): the tiles wrap in a centered row under the statement, the side frames and the glow are hidden, and the connectors rise from each tile into the statement's bottom edge.
- Touch: the action is a large button; nothing depends on hover.
- Reflow: no horizontal scroll at 320 px and 200 % zoom; the tiles wrap.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it to show the marketplaces where the product is sold: three cloud marketplaces on tiles beside a centered statement, each joined to it by a connector a packet travels along. Below the md breakpoint the tiles wrap under the statement and the connectors rise into it. A band with no marks renders nothing at all.

File: `examples/connectors-section/default.vue`
