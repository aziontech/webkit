---
name: investor-marks-section
category: section
structure: monolithic
status: implemented
spec_version: 6
created: 2026-11-04
last_updated: 2026-12-28
checksum: 64f8d925c359efc63d31b70e5fc527116416a34b009f506f0101ad3fe7d14d96
template: 2
---

# InvestorMarksSection — Component Spec

## Purpose

The investors band: a centered section title over a two-column bento grid where each cell is an investor's mark, linked to its site, that lifts on hover to reveal a "visit website" line. It is a page section: the site places it from a `{ _id: 'investor-marks-section', props }` entry and binds `props` straight onto it, and it composes `module`, `module-header`, `registration-frame` and `bento-grid`.

## When to use

- On the company page, to name the investors with their marks.

## When NOT to use

- For client marks: use `client-mosaic-section` or `logo-wall-section`.

## Related

- `bento-grid`: the grid the marks are laid in.

## Best practices

- Give each item a `logoLight` when its mark needs a different file on the light theme; otherwise one `logo` serves both.
- Keep `linkLabel` short; it is revealed under the mark on hover and read before the investor name.

## Usage

```vue
<script setup>
  import InvestorMarksSection from '@aziontech/ui/investor-marks-section'
</script>

<template>
  <InvestorMarksSection
    eyebrow="Investors"
    title="Backed by visionary investors"
    link-label="Visit website"
    :items="[
      {
        name: 'monashees+',
        logo: '/logos/monashees-reversed.svg',
        logoLight: '/logos/monashees-mono.svg',
        href: 'https://www.monashees.com'
      },
      {
        name: 'Qualcomm Ventures',
        logo: '/logos/qualcomm-reversed.svg',
        logoLight: '/logos/qualcomm-mono.svg',
        href: 'https://www.qualcommventures.com'
      }
    ]"
  />
</template>
```

## Props

| Prop        | Type                         | Default | Required | JSDoc                                                                                                                                                      |
| ----------- | ---------------------------- | ------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `eyebrow`   | `string`                     | `''`    | false    | Eyebrow above the section title.                                                                                                                           |
| `title`     | `string`                     | `''`    | false    | Headline of the band, rendered by the centered section title as its `h2`; the band renders no header when empty.                                           |
| `linkLabel` | `string`                     | `''`    | false    | Line revealed under a mark on hover, and the start of each link's accessible name.                                                                         |
| `items`     | `InvestorMarksSectionItem[]` | `[]`    | false    | The investors, in order; each is `{ name, logo, logoLight?, href }` where `logo` is the mark on the dark theme and `logoLight` the one on the light theme. |
| `anchor`    | `string`                     | `''`    | false    | In-page id set on the band so a `#hash` link can scroll to it.                                                                                             |

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`, `hover` and `focus-visible` on each cell (fill rises, mark lifts, the link line appears)
- Empty: when `items` is empty the band renders nothing

## Motion & Animations

| Trigger                               | Animation / Transition                                                                  | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback                |
| ------------------------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------ | -------------------------------------- |
| hover / focus fill on a cell          | `before:transition-opacity before:duration-moderate-01 before:ease-productive-entrance` | inline (matches catalog)                               | `motion-reduce:before:transition-none` |
| hover / focus lift of the mark        | `transition-transform duration-moderate-01 ease-productive-entrance`                    | inline (matches catalog)                               | `motion-reduce:transition-none`        |
| hover / focus reveal of the link line | `transition duration-moderate-01 ease-productive-entrance`                              | inline (matches catalog)                               | `motion-reduce:transition-none`        |

## Tokens

| Region                 | Token (TOKENS.md)       |
| ---------------------- | ----------------------- |
| typography (link line) | `.text-overline-md`     |
| link line text         | `var(--text-default)`   |
| cell hover fill        | `var(--bg-hover)`       |
| focus ring             | `var(--ring-color)`     |
| cell inset             | `var(--spacing-xl)`     |
| link line offset       | `var(--spacing-md)`     |
| mark lift              | `var(--spacing-sm)`     |
| link line gap          | `var(--spacing-2xs)`    |
| frame rules and marks  | `var(--border-default)` |
| anchor scroll offset   | `var(--spacing-2xl)`    |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.2 AA)

- Visible focus: each cell link carries `focus-ring-inset` and shows the same reveal as hover.
- Keyboard map: `Tab` moves between investor links; `Enter` follows one (opens in a new tab).
- ARIA: the band is a `<section>` named by its title (`aria-label`); each link's accessible name is "`linkLabel`, `name` (opens in a new tab)", or "`name` (opens in a new tab)" when `linkLabel` is empty; the revealed line is `aria-hidden` since the name already carries it; the two theme marks share the investor's name as `alt`.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): link line `var(--text-default)` on `var(--bg-hover)`.
- `motion-reduce:transition-none motion-reduce:transform-none` on every transition above.
- Touch target: each link is a full 12rem-tall cell.

## Internationalization

| Key             | English source         | Override prop |
| --------------- | ---------------------- | ------------- |
| `common.newTab` | `(opens in a new tab)` | —             |

- Formatting: none; the revealed link line is the `linkLabel` prop.

## Right-to-left

- Layout: logical utilities only; the two-column grid mirrors under `dir="rtl"`.
- Icons: the `az-arrow-up-right` glyph is mirrored under `dir="rtl"` by the stylesheet; the investor marks are not mirrored.
- Keyboard: no arrow-key handling; `Tab` order follows the grid.
- User data: investor names render as given.

## Responsive

- Container queries: none of its own; `bento-grid` lays the cells in two columns.
- Narrow (below `md`): the cells keep two columns and the marks scale down to their `max-w-48` box.
- Touch: each link is a full 12rem-tall cell; the hover reveal also shows on focus, and the link works without it.
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Performance

- Bundle budget: the `investor-marks-section` entry in `.size-limit.json`.
- Runtime budget: none: static.
- Heavy parts: none; marks are plain images.

## Examples

- Default

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
