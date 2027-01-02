---
title: "Third Party Logo"
description: "A third-party mark (a client, a competitor, an analyst firm, a standard or certification, a coding agent) drawn right on both themes."
import: "@aziontech/ui/third-party-logo"
structure: monolithic
stability: ga
url: https://design.azion.run/components/third-party-logo
md_url: https://design.azion.run/components/third-party-logo.md
json_url: https://design.azion.run/components/third-party-logo.json
---

# Third Party Logo

> A third-party mark (a client, a competitor, an analyst firm, a standard or certification, a coding agent) drawn right on both themes. The asset registries already hold the files (`@aziontech/ui/assets/client-registry`, `@aziontech/ui/assets/competitor-registry` and the `@aziontech/ui/assets/<file>.svg` exports); every surface that drew one repeated the same theme rule by hand (two `img` tags revealed per `[data-theme]`, a `brightness-0` silhouette, a CSS mask in `currentColor`) and none had every route.

- Import: `import ThirdPartyLogo from '@aziontech/ui/third-party-logo'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, Generative UI, docs pages (MDX), site pages (page JSON)
- API as JSON: [third-party-logo.json](third-party-logo.json)

`ThirdPartyLogo` holds the rule once: a light/dark pair of files, or one file inverted on the theme where it would vanish, or one ink (the theme's black or white, the surrounding `currentColor`, or black pinned for a coloured fill), and the company's name as a typographic wordmark when there is no file yet. It is a renderer: it takes the file URLs from a registry entry and imports no registry itself, so a page pays only for the marks it shows.

## Usage

```vue
<script setup>
  import { CLIENTS } from '@aziontech/ui/assets/client-registry'
  import ThirdPartyLogo from '@aziontech/ui/third-party-logo'

  const client = CLIENTS[0]
</script>

<template>
  <ThirdPartyLogo
    :name="client.name"
    :src="client.logo"
    :src-light="client.logoLight"
    :artwork="client.artwork"
    size="large"
    class="max-w-40"
  />
</template>
```

**Docs tag and page JSON** (rule `azion-ui-content-channels`). The same data renders from a docs page as the `<ThirdPartyLogo>` tag `DocMarkdown` mounts (braced attribute values are JSON); `src` is the URL of the logo file. The site places logos through `logo-wall-section`.

## When to use

- Use ThirdPartyLogo for any other company's mark (client, competitor, agent, certification).
- A logo wall, a trust strip, a client story card, a quote attribution, a comparison column head: any place that shows another company's mark.
- The coding agents a prompt works with (Claude, Codex, Gemini, Cursor), drawn in the ink of the surface they sit on.
- A list of standards or analyst firms (SOC, PCI DSS, Gartner, Forrester).

## When not to use

- The Azion logo: use `Brand`.
- A card network beside a payment method: use `PaymentBrand`.
- A person or an account: use `Avatar`.
- A product icon or a UI glyph: use an icon from `@aziontech/icons`.
- A grid of client marks: use `LogoWall`; it renders each mark and can render `ThirdPartyLogo` in its `mark` slot.

## Do

- Pass a registry entry as it stands: `name`, `src` from `logo`, `src-light` from `logoLight`, `artwork` from `artwork`. The registry knows which theme each file is drawn for.
- Set the height with `size`: `small` (16 px) beside a label or in a table cell, `medium` (24 px, the default) in a card or a list, `large` (32 px) in a logo wall or a quote attribution. The width follows each file's own aspect ratio. Cap wide wordmarks with `max-w-*`.
- In a list of many clients, use `variant="monochrome"`: per-brand colour reads as noise next to twenty others.
- On a coloured fill (white, `--primary`), use `variant="knockout"`: a fill does not follow the theme, so the ink must not either.
- On a surface that is dark in both themes, or among drawn diagram parts, use `variant="current"` so the mark takes the surface's own ink.
- When the text beside the mark already names the company, set `decorative`.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `kind` is now `variant`.

## Related

- [brand](brand.md): the Azion lockup; `ThirdPartyLogo` is everyone else's.
- [payment-brand](payment-brand.md): card-network plates, drawn in tokens.
- [logo-wall](logo-wall.md): the grid that lays marks out; `ThirdPartyLogo` draws one mark.
- [avatar](avatar.md): a person's or an organization's picture with initials.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` |  | **Required.** The company or product the mark belongs to; the accessible name, and the typographic wordmark drawn when no file is set. |
| `src` | `string` | `''` | URL of the mark; on its own it serves both themes, and with `srcLight` it is the dark-theme file. Empty draws the wordmark. |
| `srcLight` | `string` | `''` | URL of the light-theme file; with `src` both files render and the theme reveals one. |
| `artwork` | `'color' \| 'light' \| 'dark'` | `'color'` | The ink a single file is drawn in: `light` art (for dark surfaces) is inverted on the light theme, `dark` art is inverted on the dark theme, `color` is kept as is. Ignored when `srcLight` is set or `variant` is not `color`. |
| `variant` | `'color' \| 'monochrome' \| 'current' \| 'knockout'` | `'color'` | Ink: `color` keeps the vendor's colours, `monochrome` paints one silhouette black on light and white on dark, `current` paints it in the surrounding text colour, `knockout` pins it black for a mark on a coloured fill. |
| `ariaLabel` | `string` | `''` | Accessible name when it should differ from `name`. |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | Height of the mark: `small` 16 px, `medium` 24 px, `large` 32 px; the width follows the file's aspect ratio. |
| `decorative` | `boolean` | `false` | Hides the mark from assistive technology when the text beside it already names the company. |

## States

- `data-variant` on the root: `color` | `monochrome` | `current` | `knockout`.
- `data-route` on the root: `pair` (both files in the DOM, the theme reveals one), `single` (one file, filtered by `artwork` or the ink of `variant`), `wordmark` (no file: the name in type).
- `data-artwork` on the root mirrors `artwork`.
- `data-size` on the root mirrors `size`: `small` is `h-4`, `medium` is `h-6`, `large` is `h-8`.
- `data-sized` on the root when the caller's class sets a height (`h-*` or `size-*`, with or without a breakpoint); it then wins over `size`.
- Not applicable: `loading`, `empty`, `error`, `disabled`, `readonly`, `invalid`, `open`/`closed` (a static mark).

## Accessibility

- Pattern: an image (`role="img"` on the root) named by `ariaLabel`, else `name`. The files inside have empty `alt` and are `aria-hidden`, so a light/dark pair is announced once.
- With `decorative` the root is `aria-hidden="true"` and has no role.
- Not focusable; no keyboard map (a static mark).
- No motion.

## Right-to-left

- Layout: one inline element; no physical spacing.
- Icons: logos are never mirrored.
- User data: the wordmark is the company name, wrapped in `dir="auto"` so a name in another script keeps its own direction.

## Responsive

- Container queries: none; `size` sets the height and the caller sets the width cap (`max-w-*`).
- Narrow: the files keep their aspect ratio inside the cap (`object-contain`); the wordmark does not wrap.
- Reflow: no horizontal scroll at 320 px when the caller caps the width.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Variants

#### Default

Use to show a client or partner logo in its own colours, such as on a customer wall: a client from the asset registry, `variant="color"` (the default), which keeps each file's colours. Its dark-theme file and its light-theme file both render, and the theme reveals one.

File: `examples/third-party-logo/default.vue`

#### Monochrome

Use when a row of logos must read as one, such as a logo wall in a quiet band: `variant="monochrome"` paints one silhouette per theme, black on light and white on dark. A light/dark pair draws one file in this ink.

File: `examples/third-party-logo/monochrome.vue`

#### Text ink

Use when the logo should match the text around it: `variant="current"` takes the surface's text colour, here `--text-muted`.

File: `examples/third-party-logo/text-ink.vue`

#### Knockout

Use for a logo set on a coloured fill, such as an orange `--primary` band: `variant="knockout"` pins the mark black.

File: `examples/third-party-logo/knockout.vue`

### Sizes

#### Sizes

The whole scale side by side: `small` (16 px), `medium` (24 px, the default) and `large` (32 px), on the same client pair and on a wordmark with no file. The width follows each file's aspect ratio.

File: `examples/third-party-logo/sizes.vue`

### Content

#### Light artwork

Use when a vendor ships only one file, drawn for dark surfaces: `artwork="light"` keeps it as is on the dark theme and inverts it on the light theme.

File: `examples/third-party-logo/light-artwork.vue`

#### Wordmark

Use when there is no logo file for the company: a name with no `src` draws its wordmark in type.

File: `examples/third-party-logo/wordmark.vue`

### Compositions

#### Markdown

Use to put a logo in a docs page, here the colour symbol of a coding agent, Claude: `DocMarkdown` turns a `<ThirdPartyLogo name="…" src="…" />` tag into a real `ThirdPartyLogo`. `src` is the URL of the logo file, the same value the props and page JSON take.

File: `examples/third-party-logo/markdown.vue`
