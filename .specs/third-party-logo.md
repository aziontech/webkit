---
name: third-party-logo
category: content
structure: monolithic
status: implemented
spec_version: 6
template: 2
checksum: 2fbd882e1800334aa7f017bea9e7f8eca4e5a5a486cdd55aca5096076568e1c9
created: 2026-11-14
last_updated: 2026-12-28
---

# ThirdPartyLogo — Component Spec

## Purpose

A third-party mark (a client, a competitor, an analyst firm, a standard or certification, a coding agent) drawn right on both themes. The asset registries already hold the files (`@aziontech/ui/assets/client-registry`, `@aziontech/ui/assets/competitor-registry` and the `@aziontech/ui/assets/<file>.svg` exports); every surface that drew one repeated the same theme rule by hand (two `img` tags revealed per `[data-theme]`, a `brightness-0` silhouette, a CSS mask in `currentColor`) and none had every route. `ThirdPartyLogo` holds the rule once: a light/dark pair of files, or one file inverted on the theme where it would vanish, or one ink (the theme's black or white, the surrounding `currentColor`, or black pinned for a coloured fill), and the company's name as a typographic wordmark when there is no file yet. It is a renderer: it takes the file URLs from a registry entry and imports no registry itself, so a page pays only for the marks it shows.

## When to use

- Use ThirdPartyLogo for any other company's mark (client, competitor, agent, certification).
- A logo wall, a trust strip, a client story card, a quote attribution, a comparison column head: any place that shows another company's mark.
- The coding agents a prompt works with (Claude, Codex, Gemini, Cursor), drawn in the ink of the surface they sit on.
- A list of standards or analyst firms (SOC, PCI DSS, Gartner, Forrester).

## When NOT to use

- The Azion logo: use `Brand`.
- A card network beside a payment method: use `PaymentBrand`.
- A person or an account: use `Avatar`.
- A product icon or a UI glyph: use an icon from `@aziontech/icons`.
- A grid of client marks: use `LogoWall`; it renders each mark and can render `ThirdPartyLogo` in its `mark` slot.

## Related

- `brand`: the Azion lockup; `ThirdPartyLogo` is everyone else's.
- `payment-brand`: card-network plates, drawn in tokens.
- `logo-wall`: the grid that lays marks out; `ThirdPartyLogo` draws one mark.
- `avatar`: a person's or an organization's picture with initials.

## Best practices

- Pass a registry entry as it stands: `name`, `src` from `logo`, `src-light` from `logoLight`, `artwork` from `artwork`. The registry knows which theme each file is drawn for.
- Set the height with `size`: `small` (16 px) beside a label or in a table cell, `medium` (24 px, the default) in a card or a list, `large` (32 px) in a logo wall or a quote attribution. The width follows each file's own aspect ratio. Cap wide wordmarks with `max-w-*`.
- In a list of many clients, use `variant="monochrome"`: per-brand colour reads as noise next to twenty others.
- On a coloured fill (white, `--primary`), use `variant="knockout"`: a fill does not follow the theme, so the ink must not either.
- On a surface that is dark in both themes, or among drawn diagram parts, use `variant="current"` so the mark takes the surface's own ink.
- When the text beside the mark already names the company, set `decorative`.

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

## Props

| Prop         | Type                                                 | Default    | Required | JSDoc                                                                                                                                                                                                                           |
| ------------ | ---------------------------------------------------- | ---------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`       | `string`                                             | —          | true     | The company or product the mark belongs to; the accessible name, and the typographic wordmark drawn when no file is set.                                                                                                        |
| `src`        | `string`                                             | `''`       | false    | URL of the mark; on its own it serves both themes, and with `srcLight` it is the dark-theme file. Empty draws the wordmark.                                                                                                     |
| `srcLight`   | `string`                                             | `''`       | false    | URL of the light-theme file; with `src` both files render and the theme reveals one.                                                                                                                                            |
| `artwork`    | `'color' \| 'light' \| 'dark'`                       | `'color'`  | false    | The ink a single file is drawn in: `light` art (for dark surfaces) is inverted on the light theme, `dark` art is inverted on the dark theme, `color` is kept as is. Ignored when `srcLight` is set or `variant` is not `color`. |
| `variant`    | `'color' \| 'monochrome' \| 'current' \| 'knockout'` | `'color'`  | false    | Ink: `color` keeps the vendor's colours, `monochrome` paints one silhouette black on light and white on dark, `current` paints it in the surrounding text colour, `knockout` pins it black for a mark on a coloured fill.       |
| `ariaLabel`  | `string`                                             | `''`       | false    | Accessible name when it should differ from `name`.                                                                                                                                                                              |
| `size`       | `'small' \| 'medium' \| 'large'`                     | `'medium'` | false    | Height of the mark: `small` 16 px, `medium` 24 px, `large` 32 px; the width follows the file's aspect ratio.                                                                                                                    |
| `decorative` | `boolean`                                            | `false`    | false    | Hides the mark from assistive technology when the text beside it already names the company.                                                                                                                                     |

## Events

_none_

## Slots

_none_

## States

- `data-variant` on the root: `color` | `monochrome` | `current` | `knockout`.
- `data-route` on the root: `pair` (both files in the DOM, the theme reveals one), `single` (one file, filtered by `artwork` or the ink of `variant`), `wordmark` (no file: the name in type).
- `data-artwork` on the root mirrors `artwork`.
- `data-size` on the root mirrors `size`: `small` is `h-4`, `medium` is `h-6`, `large` is `h-8`.
- `data-sized` on the root when the caller's class sets a height (`h-*` or `size-*`, with or without a breakpoint); it then wins over `size`.
- Not applicable: `loading`, `empty`, `error`, `disabled`, `readonly`, `invalid`, `open`/`closed` (a static mark).

## Motion & Animations

_none_

## Tokens

| Region        | Token (TOKENS.md)     |
| ------------- | --------------------- |
| wordmark type | `.text-heading-2xs`   |
| wordmark ink  | `var(--text-default)` |

The inks need no colour token: `current` paints `currentColor` through a CSS mask, `monochrome` and `knockout` are filters (`brightness-0`, then `invert` on the dark theme for `monochrome`).

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.2 AA)

- Pattern: an image (`role="img"` on the root) named by `ariaLabel`, else `name`. The files inside have empty `alt` and are `aria-hidden`, so a light/dark pair is announced once.
- With `decorative` the root is `aria-hidden="true"` and has no role.
- Not focusable; no keyboard map (a static mark).
- Contrast: marks are logos (WCAG 1.4.3 exempts logotypes); the `monochrome` route makes a mark pure black or white against the page, and `knockout` pure black on a light fill.
- Forced colors: the `current` route paints `currentColor`, so it follows `CanvasText`.
- No motion.

## Internationalization

No built-in strings: the accessible name and the wordmark are the `name` the consumer passes (a trademark, not translated).

- Formatting: none.

## Right-to-left

- Layout: one inline element; no physical spacing.
- Icons: logos are never mirrored.
- Keyboard: none.
- User data: the wordmark is the company name, wrapped in `dir="auto"` so a name in another script keeps its own direction.

## Responsive

- Container queries: none; `size` sets the height and the caller sets the width cap (`max-w-*`).
- Narrow: the files keep their aspect ratio inside the cap (`object-contain`); the wordmark does not wrap.
- Touch: not interactive.
- Reflow: no horizontal scroll at 320 px when the caller caps the width.

## Performance

- Bundle budget: the `third-party-logo` entry in `.size-limit.json`.
- Runtime budget: one or two `img` elements per mark; files decode asynchronously (`decoding="async"`).
- Heavy parts: none. The component imports no registry and no asset; the caller imports only the files it shows.

## Examples

- Default: a client from the registry with its light/dark pair, in the `color` ink.
- Monochrome, TextInk, Knockout: the same client pair in each other ink, one file each (`monochrome.vue`, `text-ink.vue` for `current`, `knockout.vue` on a `--primary` fill).
- Sizes: `small`, `medium` and `large` on the same client pair and a wordmark.
- LightArtwork: a single `light` artwork file, inverted on the light theme (`light-artwork.vue`).
- Wordmark: a name with no file, drawn as a wordmark (`wordmark.vue`).
- Markdown: a logo as a `<ThirdPartyLogo />` tag rendered by `DocMarkdown` inside `DocProse`. Justified: the docs channel.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
