---
name: architecture-tabs-section
category: section
structure: monolithic
status: implemented
spec_version: 9
created: 2026-11-05
last_updated: 2026-12-28
checksum: 080073e7c0e265aa53655acd1464b0a0409c55e7b8d319b91dddefa99a865d40
---

# ArchitectureTabsSection — Component Spec

## Purpose

The architecture band of a product page: a horizontal section title with one large button, over a row of up to five tabs whose active tab draws its named diagram the full width of the frame. It is a page section: the site places it from a `{ _id: 'architecture-tabs-section', props }` entry and binds `props` straight onto it, and it composes `module`, `module-header`, `button`, `registration-frame`, `media-tabs` and `diagram`. The tabs advance on a timer that pauses under the pointer or keyboard focus and never runs under reduced motion; that state is owned by `media-tabs`.

## When to use

- Use ArchitectureTabsSection only when every tab shows a full-width official diagram (up to five tabs).
- To plot several architectures of one product, or one request across the platform, one diagram at a time.

## When NOT to use

- For features shown by an illustration each: use `feature-tabs-section`.
- For a scroll-driven walkthrough: use `feature-scroll-section`.

## Related

- `media-tabs`: the timed tab row this section renders through.
- `diagram`: the named architecture diagram each tab draws.

## Best practices

- Keep to five tabs with `tabsSide` `top` or `bottom`, three with `start` or `end`; tabs past the limit are not rendered.
- Give every tab a `diagram` from the diagram library and a stable `value`.

## Usage

```vue
<script setup>
  import ArchitectureTabsSection from '@aziontech/ui/architecture-tabs-section'
</script>

<template>
  <ArchitectureTabsSection
    eyebrow="Routing"
    title="Every AI request through one control point"
    description="Every client calls one endpoint."
    tabs-side="bottom"
    :tabs="[
      {
        value: 'request-path',
        title: 'Request path',
        description: 'A call crosses Firewall before it reaches a model.',
        diagram: 'ai-gateway'
      },
      {
        value: 'failover',
        title: 'Provider failover',
        description: 'The gateway moves to the next model on the alias.',
        diagram: 'ai-gateway-provider-failover'
      }
    ]"
    :primary-action="{ label: 'Docs', href: '/docs', trailing: true }"
  />
</template>
```

## Props

| Prop               | Type                           | Default     | Required | JSDoc                                                                                                                                                                                                                                         |
| ------------------ | ------------------------------ | ----------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `anchor`           | `string`                       | `''`        | false    | In-page id set on the band so a `#hash` link can scroll to it.                                                                                                                                                                                |
| `eyebrow`          | `string`                       | `''`        | false    | Eyebrow above the section title.                                                                                                                                                                                                              |
| `title`            | `string`                       | `''`        | false    | Headline of the band, rendered by the horizontal section title as its `h2`; the band renders no header when empty.                                                                                                                            |
| `description`      | `string`                       | `''`        | false    | Supporting sentence beside the headline.                                                                                                                                                                                                      |
| `tabsSide`         | `ArchitectureTabsSectionSide`  | `'top'`     | false    | Side of the diagram the tabs sit on: `top`, `bottom`, `start` or `end`; start and end hold up to three tabs.                                                                                                                                  |
| `tabs`             | `ArchitectureTabsSectionTab[]` | `[]`        | false    | The architectures, in order; each is `{ value, title, description, diagram, diagramAriaLabel? }` where `diagram` is the name of the diagram drawn while the tab is active and `diagramAriaLabel` replaces the description that diagram ships. |
| `autoplay`         | `boolean`                      | `true`      | false    | Opens the next tab on a timer, with the composed tabs' visible pause control.                                                                                                                                                                 |
| `autoplayInterval` | `number`                       | `6000`      | false    | Milliseconds each tab holds before the next one opens.                                                                                                                                                                                        |
| `primaryAction`    | `ModuleHeaderAction`           | `undefined` | false    | Large button in the section title; `{ label, href, trailing?, target? }`. Omitted when absent.                                                                                                                                                |

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`; the active tab, its progress and the timer are owned by `media-tabs`
- Empty: when `tabs` is empty the band renders nothing, not the header, not the frame
- The header renders only when `title` is set
- The timer holds each tab for `autoplayInterval` milliseconds (owned by `media-tabs`)

## Motion & Animations

_none_

## Tokens

| Region       | Token (TOKENS.md)       |
| ------------ | ----------------------- |
| diagram fill | `var(--bg-surface)`     |
| frame rule   | `var(--border-default)` |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.2 AA)

- Visible focus: owned by `media-tabs` (the tabs) and `button`.
- Keyboard map: `Tab` reaches the button and the tab row; the tab row's keys are owned by `media-tabs`.
- ARIA: the band is a `<section>` named by its title (`aria-label`) when one is set; the headline is the section title's `h2`; each diagram carries the description its spec ships, or the tab's `diagramAriaLabel` when one is set. A button whose `target` is `_blank` is named by its label followed by the locale's `common.newTab` words, so it says it opens a new tab.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): owned by `module-header`, `media-tabs` and `diagram`.
- `motion-reduce:transition-none motion-reduce:transform-none`: the band adds no motion; the timer never runs under reduced motion (owned by `media-tabs`).
- Touch target: the large button and the tab rows.

## Examples

- Default: carries `diagramAriaLabel` on one tab and a custom `autoplayInterval`.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
