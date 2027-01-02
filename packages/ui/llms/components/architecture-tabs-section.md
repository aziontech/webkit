---
title: "Architecture Tabs Section"
description: "The architecture band of a product page: a horizontal section title with one large button, over a row of up to five tabs whose active tab draws its named diagram the full width of the frame."
import: "@aziontech/ui/architecture-tabs-section"
structure: monolithic
stability: ga
url: https://design.azion.run/components/architecture-tabs-section
md_url: https://design.azion.run/components/architecture-tabs-section.md
json_url: https://design.azion.run/components/architecture-tabs-section.json
---

# Architecture Tabs Section

> The architecture band of a product page: a horizontal section title with one large button, over a row of up to five tabs whose active tab draws its named diagram the full width of the frame. It is a page section: the site places it from a `{ _id: 'architecture-tabs-section', props }` entry and binds `props` straight onto it, and it composes `module`, `module-header`, `button`, `registration-frame`, `media-tabs` and `diagram`. The tabs advance on a timer that pauses under the pointer or keyboard focus and never runs under reduced motion; that state is owned by `media-tabs`.

- Import: `import ArchitectureTabsSection from '@aziontech/ui/architecture-tabs-section'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, site pages (page JSON)
- API as JSON: [architecture-tabs-section.json](architecture-tabs-section.json)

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

## When to use

- Use ArchitectureTabsSection only when every tab shows a full-width official diagram (up to five tabs).
- To plot several architectures of one product, or one request across the platform, one diagram at a time.

## When not to use

- For features shown by an illustration each: use `feature-tabs-section`.
- For a scroll-driven walkthrough: use `feature-scroll-section`.

## Do

- Keep to five tabs with `tabsSide` `top` or `bottom`, three with `start` or `end`; tabs past the limit are not rendered.
- Give every tab a `diagram` from the diagram library and a stable `value`.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `interval` is now `autoplayInterval`.
- `position` is now `tabsSide`; values: `left` → `start`, `right` → `end`.

## Related

- [media-tabs](media-tabs.md): the timed tab row this section renders through.
- [diagram](diagram.md): the named architecture diagram each tab draws.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `anchor` | `string` | `''` | In-page id set on the band so a `#hash` link can scroll to it. |
| `eyebrow` | `string` | `''` | Eyebrow above the section title. |
| `title` | `string` | `''` | Headline of the band, rendered by the horizontal section title as its `h2`; the band renders no header when empty. |
| `description` | `string` | `''` | Supporting sentence beside the headline. |
| `tabsSide` | `'top' \| 'bottom' \| 'start' \| 'end'` | `'top'` | Side of the diagram the tabs sit on: `top`, `bottom`, `start` or `end`; start and end hold up to three tabs. |
| `tabs` | `ArchitectureTabsSectionTab[]` | `[]` | The architectures, in order; each is `{ value, title, description, diagram, diagramAriaLabel? }` where `diagram` is the name of the diagram drawn while the tab is active and `diagramAriaLabel` replaces the description that diagram ships. |
| `autoplay` | `boolean` | `true` | Opens the next tab on a timer, with the composed tabs' visible pause control. |
| `autoplayInterval` | `number` | `6000` | Milliseconds each tab holds before the next one opens. |
| `primaryAction` | `ModuleHeaderAction` | `undefined` | Large button in the section title; `{ label, href, trailing?, target? }`. Omitted when absent. |

## Assets

- Diagrams: every valid name is in [diagrams.md](../foundations/diagrams.md) (MCP `list_assets({ kind: "diagrams" })`). An unknown name draws nothing.
- Backdrops: every valid name is in [backdrops.md](../foundations/backdrops.md) (MCP `list_assets({ kind: "backdrops" })`). An unknown variant falls back to the component default.

## States

- Visual states: `default`; the active tab, its progress and the timer are owned by `media-tabs`
- Empty: when `tabs` is empty the band renders nothing, not the header, not the frame
- The header renders only when `title` is set
- The timer holds each tab for `autoplayInterval` milliseconds (owned by `media-tabs`)

## Accessibility

- Keyboard map: `Tab` reaches the button and the tab row; the tab row's keys are owned by `media-tabs`.
- ARIA: the band is a `<section>` named by its title (`aria-label`) when one is set; the headline is the section title's `h2`; each diagram carries the description its spec ships, or the tab's `diagramAriaLabel` when one is set. A button whose `target` is `_blank` is named by its label followed by the locale's `common.newTab` words, so it says it opens a new tab.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use the band to walk through routing architectures, as the AI Gateway page does: five architectures with the tabs at the bottom, each drawing its diagram and holding for eight seconds (`autoplayInterval`); the failover tab names its diagram with `diagramAriaLabel`. Move the tabs with `tabsSide`, or empty `tabs` to see the band render nothing.

File: `examples/architecture-tabs-section/default.vue`
