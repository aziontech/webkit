---
name: logo-wall-section
category: section
structure: monolithic
status: implemented
spec_version: 10
template: 2
created: 2026-11-04
last_updated: 2026-12-28
checksum: 27a4c65236cad78067aa6813c632b2423cbc14406f3feffb1605261b99eba222
---

# LogoWallSection — Component Spec

## Purpose

The customers band: a section title over a framed logo wall of linked client marks with one signed quote in its aside, closed by a call to action. It is a page section: the site places it from a `{ _id: 'logo-wall-section', props }` entry and binds `props` straight onto it, and it composes `module`, `module-header`, `registration-frame`, `logo-wall`, `quote` and `button`.

## When to use

- Use LogoWallSection for customer logos plus one featured quote.
- To prove adoption with marks and let one customer speak, early on a home or solution page.

## When NOT to use

- For several quotes in turn: use `client-quotes-section`.
- For marks with photos and stories in a mosaic: use `client-mosaic-section`.

## Related

- `logo-wall`: the wall the marks are laid in, with the quote in its aside.
- `third-party-logo`: draws every mark (the wall's and the quote's) right on both themes.

## Best practices

- Eight or nine logos fill the rectangle wall beside the aside.
- Pass client registry entries (`@aziontech/ui/assets/client-registry`) as they stand: each carries `name`, `logo` and either `logoLight` (a light-theme drawing) or `artwork` (which theme a single file must be inverted on), and every mark renders through `ThirdPartyLogo`.
- Without a registry entry, set `logoTreatment` per mark: `monochrome` for a mark drawn in one ink that must follow the theme, `knockout` for a black mark on a coloured fill, `color` for a colour mark, and `artwork: 'light'` for a reversed mark that must flip on the light theme; give a `logoLight` file instead when the light theme needs a different drawing.
- Give the quote's company mark a `logoLight` (or an `artwork`) the same way, so it stays legible on both themes.
- Keep to one or two actions under the quote: the primary (`secondary` variant) and an optional outlined `secondaryAction`.

## Usage

```vue
<script setup>
  import LogoWallSection from '@aziontech/ui/logo-wall-section'
</script>

<template>
  <LogoWallSection
    eyebrow="Customers"
    title="Trusted by the world's largest banks and e-commerce companies"
    aria-label="Banks and e-commerce companies running on Azion"
    :logos="[
      { name: 'Magalu', logo: '/logos/magalu.svg', href: '/success-case/magalu' },
      {
        name: 'Banco de la Nación',
        logo: '/logos/banco-de-la-nacion.svg',
        logoTreatment: 'monochrome',
        href: '/success-case/banco'
      }
    ]"
    :quote="{
      text: 'Azion delivered the advanced protection and superior performance we needed.',
      name: 'Priya Patel',
      jobTitle: 'Information security manager at Zoop',
      logo: '/logos/zoop.svg',
      logoAlt: 'Zoop'
    }"
    :primary-action="{
      label: 'Read the case study',
      href: '/success-case/zoop',
      trailing: true,
      target: '_blank'
    }"
  />
</template>
```

## Props

| Prop              | Type                          | Default     | Required | JSDoc                                                                                                                                                                                                                                                                                                     |
| ----------------- | ----------------------------- | ----------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `variant` | `LogoWallSectionVariant` | `'wall'` | false | Layout of the band: `wall` sets the client marks with the quote in their aside, `quote` sets the quote alone as a full-width band and needs no logos. |
| `quoteVariant`    | `LogoWallSectionQuoteVariant` | `'signed'`  | false    | Register of the quote in the `quote` layout: the featured `highlight` or the band-sized `signed` sentence.                                                                                                                                                                                                |
| `anchor`          | `string`                      | `''`        | false    | In-page id set on the band so a hash link can target it.                                                                                                                                                                                                                                                  |
| `eyebrow`         | `string`                      | `''`        | false    | Eyebrow above the section title.                                                                                                                                                                                                                                                                          |
| `title`           | `string`                      | `''`        | false    | Headline of the band, rendered by the section title as its `h2`; the band renders no header when empty.                                                                                                                                                                                                   |
| `ariaLabel`       | `string`                      | `''`        | false    | Accessible name of the logo wall.                                                                                                                                                                                                                                                                         |
| `logos`           | `LogoWallSectionLogo[]`       | `[]`        | false    | The client marks, in order; each is `{ name, logo, logoLight?, logoTreatment?, artwork?, href? }` where `logoTreatment` is the shared `ThirdPartyLogoTreatment` (`'color'`, `'monochrome'` or `'knockout'`, the `ThirdPartyLogo` looks) and `artwork` is the registry's `'color'`, `'light'` or `'dark'`. |
| `quote`           | `LogoWallSectionQuote`        | `undefined` | false    | The signed quote in the wall's aside; `{ text, name, jobTitle, logo, logoAlt, logoLight?, artwork? }`. Omitted when absent.                                                                                                                                                                               |
| `primaryAction`   | `ModuleHeaderAction`          | `undefined` | false    | Button under the quote; `{ label, href, trailing?, target? }`. Omitted when absent.                                                                                                                                                                                                                       |
| `secondaryAction` | `ModuleHeaderAction`          | `undefined` | false    | Outlined button beside the primary one under the quote; `{ label, href, trailing?, target? }`. Omitted when absent.                                                                                                                                                                                       |

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`
- Empty: when `logos` is empty the band renders nothing
- Each mark is a `ThirdPartyLogo` carrying `data-treatment` (the `logoTreatment`, default `color`), `data-variant`, `data-artwork` and `data-route` (`pair`, `single` or `wordmark`), so the theme-following inks are driven by data attributes
- Not applicable: `loading`, `error`, `disabled`, `readonly`, `invalid`, `open`/`closed`

## Motion & Animations

_none_

## Tokens

| Region                | Token (TOKENS.md)       |
| --------------------- | ----------------------- |
| frame rules and marks | `var(--border-default)` |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.2 AA)

- Visible focus: owned by `logo-wall` (each mark link) and `button`.
- Keyboard map: `Tab` moves between mark links and the action; `Enter` follows.
- ARIA: the band is a `<section>` named by its title (`aria-label`); the wall is `logo-wall`'s own list named by `ariaLabel`; every mark is a `ThirdPartyLogo` (`role="img"`) named by the client `name`, announced once even when a light/dark pair renders; the quote is a `blockquote` signed by its author. A button whose `target` is `_blank` is named by its label followed by the locale's `common.newTab` words, so it says it opens a new tab.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): owned by the composed components; marks follow the theme through their treatment.
- `motion-reduce:transition-none motion-reduce:transform-none`: the band adds no motion.
- Touch target: each mark link spans its wall cell.

## Internationalization

No built-in strings: the title, the quote, the client names and the action labels are content the page passes.

- Formatting: none.

## Right-to-left

- Layout: the composed `module-header`, `logo-wall`, `quote` and `button` use logical utilities; the band adds none of its own.
- Icons: the trailing chevron of an action is mirrored by `button`; logos are never mirrored.
- Keyboard: `Tab` order follows the DOM, which follows the reading direction.
- User data: a client name drawn as a wordmark is wrapped in `dir="auto"` by `ThirdPartyLogo`.

## Responsive

- Container queries: none of its own; `logo-wall` reflows the marks and moves the aside under them on narrow widths.
- Narrow: the marks cap at the wall cell's width (`max-w-full`), widening to a 96 px cap from `sm`.
- Touch: each mark link spans its wall cell (well over 44 px); actions are `large` buttons.
- Reflow: no horizontal scroll at 320 px.

## Performance

- Bundle budget: the `logo-wall-section` entry in `.size-limit.json` (`ThirdPartyLogo` adds little because the band already ships `cn`).
- Runtime budget: one or two `img` per mark; files decode asynchronously.
- Heavy parts: none; the band imports no registry, the page passes the entries it shows.

## Examples

- Default: `variant="wall"`, the logo wall with a signed quote in the aside.
- QuoteBand: `variant="quote"`, the quote alone as a full-width band, in the `signed` register.
- QuoteHighlight: `variant="quote"` with `quoteVariant="highlight"`, the featured register. One card per register, because each is a different quote a reader copies.
- Registry: the wall and the quote mark built from client registry entries, and both actions; it shows the props this change adds.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
