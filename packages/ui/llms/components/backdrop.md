# Backdrop

> The decorative backdrop a site, hub or docs band stands on, for a `Hero` `background` slot or any band with `relative overflow-hidden`: `globe` hangs half a globe past the page's inline-end rule over the dot lattice, `map` insets the world map beside the copy, `network` lays the map full bleed with its data centers lit, the sample's `MapMesh` traffic crossing between them (`NetworkMap` `traffic`: arcs and packets, the arcs alone as the still frame under reduced motion) and a scrim over the copy column. From the design sample's `shared/ui/banners` (GlobeBanner, MapBanner, NetworkBanner), drawn with Azion UI's own `NetworkMap` (`projection="globe"` for the globe) so there is one map and one globe in the system. The inventory's "`Banner` `art` variants" became this sibling component, `backdrop`: `Banner` is an announcement band with its own surfaces, and a backdrop layer is a different thing.

- Import: `import Backdrop from '@aziontech/ui/backdrop'`
- Category: marketing · Surface: site · Structure: monolithic
- API as JSON: [backdrop.json](backdrop.json)

## When to use

- Behind the opening band of a landing, the hub or the docs home.

## Do

- One backdrop per page.
- Keep the copy at the inline start: every art is washed toward it.

## Don’t

- As content: it is `aria-hidden` and says nothing.
- Behind dense text or a form.
- For a plain texture — use `Texture`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- `Hero` — the `background` slot it fills.
- `NetworkMap` — what it draws, flat or as a globe.
- `Texture` — the dot lattice.
- `Banner` — the announcement band (unrelated surface).

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `variant` | `BackdropVariant` | `'map'` | false | Which backdrop to draw: `globe`, `map` or `network`. |
| `animated` | `boolean` | `true` | false | Spins the globe or pulses the data centers; a still frame when false or under reduced motion. |

## Assets

- Backdrops: every valid name is in [backdrops.md](../foundations/backdrops.md) (MCP `list_assets({ kind: "backdrops" })`). An unknown variant falls back to the component default.

## States

- `data-variant` mirrors the backdrop drawn.

## Accessibility

- `aria-hidden="true"` and `pointer-events-none`: never announced, never in the way of a click.
- The fades mask the art out of the copy column, so the copy sits on the plain canvas.

## Right-to-left

- The globe hangs off the inline-end rule and the washes run from the inline start in both directions (`rtl:` variants).
- Keyboard: not focusable.

## Internationalization

- Built-in strings: none.

## Responsive

- The globe is sized off the band height (a size container on the backdrop) and capped by `150vw` and `--container-5xl`.
- The map takes the full width below medium and the inline-end three fifths from medium.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

- Default: `examples/backdrop/default.vue`
- Arts: `examples/backdrop/arts.vue`
