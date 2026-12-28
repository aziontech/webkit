---
name: process-scroll-section
category: section
structure: monolithic
status: implemented
spec_version: 9
template: 2
checksum: fbd8b5bcb3b335e9bb050f7e577cc7f5e8d4626a6796cf2d6ab83390272c4c34
created: 2026-11-11
last_updated: 2026-12-28
---

# ProcessScrollSection — Component Spec

## Purpose

The stages of a process as a row of numbered dark cards on a pixel texture, under a section title. On narrow screens the row scrolls sideways with snap; from the large breakpoint up the cards share the width, or, with `pinned`, keep a 26rem card width while the band pins under the site header and the page scroll slides the row sideways until its last card is in view (azion.com's careers hiring process). The retired `'sticky-carousel'` `_id` resolves here with `pinned: true` and `titleAlign: 'center'`.

## When to use

- Use ProcessScrollSection for numbered stage cards; set `pinned` to pin them under the header while they slide.
- How something works in three to five ordered stages (build, deploy, observe), or five to eight short numbered points pinned on scroll (`pinned`, `title-align="center"`).

## When NOT to use

- For more than five stages or stages with art: use `FeatureScrollSection`.

## Related

- `Texture`, `RegistrationFrame`, `ModuleHeader`.

## Best practices

- Name each stage with a verb.
- Keep descriptions to two lines.
- Set `pinned` when the stages run wider than the page column (five tall cards, as the careers hiring process): the band stays on screen while the page scroll walks the row. Do not nest a pinned band in a container that clips overflow; sticky positioning needs the page scroll.

## Usage

```vue
<script setup>
  import ProcessScrollSection from '@aziontech/ui/process-scroll-section'
</script>

<template>
  <ProcessScrollSection
    title="From commit to production"
    :steps="[
      { title: 'Push', description: 'Every push builds a new version.' },
      { title: 'Deploy', description: 'The version goes live everywhere at once.' },
      { title: 'Observe', description: 'Metrics and logs arrive in seconds.' }
    ]"
  />
</template>
```

## Props

| Prop               | Type                           | Default                         | Required | JSDoc                                                                                                                                                                                                                                                                                                       |
| ------------------ | ------------------------------ | ------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `anchor`           | `string`                       | `''`                            | false    | In-page id set on the band so a hash link can target it.                                                                                                                                                                                                                                                    |
| `eyebrow`          | `string`                       | `''`                            | false    | Eyebrow above the title.                                                                                                                                                                                                                                                                                    |
| `titleAlign`       | `ModuleHeaderAlign`            | `'split'`                       | false    | Alignment of the section title over the card row.                                                                                                                                                                                                                                                           |
| `title`            | `string`                       | `''`                            | false    | Headline of the band, rendered as its `h2`; the band renders nothing when empty.                                                                                                                                                                                                                            |
| `description`      | `string`                       | `''`                            | false    | Paragraph beside the headline.                                                                                                                                                                                                                                                                              |
| `descriptionWidth` | `ModuleHeaderDescriptionWidth` | `'narrow'`                      | false    | Column span of the paragraph: `wide` runs it across the middle column too.                                                                                                                                                                                                                                  |
| `steps`            | `ProcessScrollSectionStep[]`   | `[]`                            | false    | The stages, in order; each is `{ title, description }` and gets its own numbered card.                                                                                                                                                                                                                      |
| `ariaLabel`        | `string`                       | `''`                            | false    | Accessible name of the scrollable card row; defaults to the title.                                                                                                                                                                                                                                          |
| `pinned`           | `boolean`                      | `false`                         | false    | From the large breakpoint, pins the band under the site header while the page scrolls and slides the card row sideways until its last card is in view; under reduced motion it does not pin and the cards share one row in equal columns. Below that breakpoint the row always scrolls sideways on its own. |
| `headerOffset`     | `string`                       | `'var(--layout-header-height)'` | false    | Height of the sticky site header a pinned band sticks under; defaults to the SiteHeaderSection bar's token, any CSS length.                                                                                                                                                                                 |

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- Renders nothing without a title or steps.
- Cards are `data-theme="dark"` in both themes.
- `data-pinned` on the root mirrors `pinned`. From `lg` with motion allowed, the band is `sticky` under `headerOffset` and one screen tall, the root (the runway) grows by the row's overflow, and the row's `translate` follows the page scroll (mirrored in right-to-left); below `lg` the band does not pin and the row scrolls inside itself; from `lg` under `prefers-reduced-motion` the band does not pin and every card shares one row in equal columns, as the unpinned band does, so no card sits off-screen without a scrollbar. The runway is measured on mount and on scroll/resize, so the server HTML is the unpinned band.

## Motion & Animations

None of its own; `Texture` animates its pixel field and stops under reduced motion.

## Tokens

| Region  | Token (TOKENS.md)                             |
| ------- | --------------------------------------------- |
| card    | `var(--bg-surface)` under `data-theme="dark"` |
| number  | `.text-big-number-lg`                         |
| heading | `.text-heading-sm`, `var(--text-default)`     |
| copy    | `.text-body-md`, `var(--text-muted)`          |
| focus   | `var(--ring-color)`                           |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.2 AA)

- The band root is a plain container; the scroll row is a `region`, named by `ariaLabel` or the title, so the page has one landmark per band. It is a tab stop only while it overflows and can scroll (measured on resize; the server markup keeps the tab stop until hydration measures it), so keyboard users can scroll it with the arrow keys and never land on a row with nothing to scroll. Its focus ring is drawn on a layer above the cards, inside the frame, so the cards never cover it.
- Stages are an ordered list; the big number is `aria-hidden` because the list already orders them.
- Each stage heading is an `h3`.

## Internationalization

- Built-in strings: none. Every visible string is marketing copy and arrives through props, so the page supplies it in its own language.

## Right-to-left

- Layout: logical utilities only (`ps-*`, `border-e`, `ms-*`).
- Icons: none mirrored.
- Keyboard: unchanged.

## Responsive

- Below large: cards are `min(22rem, 80vw)` wide (`min(22rem, 38vw)` from medium, so a tablet row always shows part of the next card) and snap; the row scrolls inside itself, never the page.
- From large: cards share the width; with `pinned`, cards keep a 26rem width and the pinned band slides them sideways.

## Performance

- Bundle budget: the `process-scroll-section` entry in `.size-limit.json` (the `pinned` runway logic included).

## Examples

- Default: four stages.
- Pinned: the careers hiring process: five stages, centered title, the band pinned while the row slides sideways.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
