---
name: compliance-logos-section
category: section
structure: monolithic
status: implemented
spec_version: 7
created: 2026-11-04
last_updated: 2026-12-28
checksum: d826154ea83f3f5857f6bc7265b9d42b3fff233089cf6fef4c56a69f6e9bcbbf
template: 2
---

# ComplianceLogosSection — Component Spec

## Purpose

The compliance band: a framed media split whose copy states the certifications and whose media is a frame grid of badges, each a picture over a check-marked pill, closed by a "see more" cell. It is a page section: the site places it from a `{ _id: 'compliance-logos-section', props }` entry and binds `props` straight onto it, and it composes `module`, `media-split` and `card-grid`.

## When to use

- On security, enterprise or pricing pages, to list the certifications and link to the compliance page.

## When NOT to use

- For client logos: use `logo-wall-section` or `client-mosaic-section`.

## Related

- `media-split`: the copy-beside-media band this section renders through.

## Best practices

- Four or five certifications plus the link cell fill two rows of three.
- Give every badge an `alt` naming the certification; the pill repeats it for sighted readers.

## Usage

```vue
<script setup>
  import ComplianceLogosSection from '@aziontech/ui/compliance-logos-section'
</script>

<template>
  <ComplianceLogosSection
    eyebrow="Compliance"
    title="Meet your compliance requirements"
    aria-label="Compliance certifications"
    :certifications="[
      { label: 'SOC 2 & 3', badge: '/badges/soc.svg', alt: 'AICPA SOC 2 Type 2 and SOC 3 badge' },
      { label: 'PCI DSS', badge: '/badges/pci.svg', alt: 'PCI DSS badge' }
    ]"
    :primary-action="{ label: 'See more', href: '/compliance' }"
  />
</template>
```

## Props

| Prop             | Type                                    | Default     | Required | JSDoc                                                                                                                                                                            |
| ---------------- | --------------------------------------- | ----------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `eyebrow`        | `string`                                | `''`        | false    | Eyebrow above the headline.                                                                                                                                                      |
| `title`          | `string`                                | `''`        | false    | Headline of the band, rendered by the media split as its `h2`; the band renders nothing when empty.                                                                              |
| `description`    | `string`                                | `''`        | false    | Supporting sentence under the headline.                                                                                                                                          |
| `ariaLabel`      | `string`                                | `''`        | false    | Accessible name of the badge list.                                                                                                                                               |
| `certifications` | `ComplianceLogosSectionCertification[]` | `[]`        | false    | The badges, in order; each is `{ label, badge, alt }` where `badge` is the picture URL and `label` the pill text.                                                                |
| `primaryAction`  | `ModuleHeaderAction`                    | `undefined` | false    | The closing "see more" cell; `{ label, href, target? }`. `target: '_blank'` opens a new tab with `rel="noopener noreferrer"` and says so to screen readers. Omitted when absent. |
| `anchor`         | `string`                                | `''`        | false    | In-page id set on the band so a `#hash` link can scroll to it.                                                                                                                   |

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`, `hover` and `focus-visible` on the see-more cell
- Empty: when `title` is empty the band renders nothing; when `certifications` is empty the media holds only the see-more cell, if any

## Motion & Animations

| Trigger                            | Animation / Transition                                                                                                                     | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback         |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------ | ------------------------------- |
| hover / focus on the see-more cell | `transition-colors` (label) and `before:transition-opacity` (the shared linked-cell fill), `duration-moderate-01 ease-productive-entrance` | inline (matches catalog)                               | `motion-reduce:transition-none` |
| hover on the see-more chevron      | `transition-transform duration-moderate-02 ease-expressive-entrance`                                                                       | inline (matches catalog)                               | `motion-reduce:transition-none` |

## Tokens

| Region                | Token (TOKENS.md)           |
| --------------------- | --------------------------- |
| typography (pill)     | `.text-overline-sm`         |
| typography (see more) | `.text-overline-md`         |
| pill text             | `var(--text-default)`       |
| see-more text         | `var(--text-muted)`         |
| pill border           | `var(--border-default)`       |
| pill fill             | `var(--bg-surface-raised)`  |
| check bubble fill     | `var(--success-foreground)` |
| check glyph           | `var(--success)`            |
| see-more hover fill   | `var(--bg-hover)`           |
| focus ring            | `var(--ring-color)`         |
| cell rhythm           | `var(--spacing-lg)`         |
| cell inset            | `var(--spacing-xl)`         |
| pill gap              | `var(--spacing-xs)`         |
| anchor scroll offset  | `var(--spacing-2xl)`        |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.2 AA)

- Visible focus: the see-more cell is a shared linked cell (`linkedCell`): the inset focus ring (`focus-ring-inset`) and the `var(--bg-hover)` fill on hover and keyboard focus.
- Keyboard map: `Tab` reaches the see-more link; `Enter` follows it.
- ARIA: the band is a plain `div`; the named landmark is `media-split`'s own section (labelled by `title`), so no second landmark is added; the badge grid is a list (`role="list"` named by `ariaLabel`) of list items; each badge image carries its `alt`; the check bubble and chevron are `aria-hidden`.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): pill `var(--text-default)` on `var(--bg-surface-raised)`; see-more `var(--text-muted)` rising to `var(--text-default)` on hover.
- `motion-reduce:transition-none motion-reduce:transform-none` on both transitions above.
- Touch target: the see-more cell is a full grid cell.

## Internationalization

No built-in strings: every visible and announced text is a prop from the page JSON.

- Formatting: none.

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Icons: the "more" chevron mirrors (`rtl:-scale-x-100`) and its hover nudge moves toward the end edge.
- Keyboard: no horizontal arrow-key logic.
- User data: none.

## Responsive

- Container queries: none of its own; `media-split` stacks the copy over the grid below its breakpoint.
- Narrow (below `md`): the badge grid drops from three columns to two.
- Touch: the see-more cell is a full grid cell; nothing depends on hover.
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Performance

- Bundle budget: the `compliance-logos-section` entry in `.size-limit.json`.
- Runtime budget: none: static.
- Heavy parts: none.

## Examples

- Default

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
