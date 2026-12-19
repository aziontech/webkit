---
title: "Connectors Section"
description: "The \"where we connect\" band of a marketing page: a centered statement with an optional button, framed in the middle of the band, with partner marks set on tiles to either side and a connector routed from each tile int…"
import: "@aziontech/ui/connectors-section"
structure: monolithic
stability: preview
url: https://design.azion.run/components/connectors-section
md_url: https://design.azion.run/components/connectors-section.md
json_url: https://design.azion.run/components/connectors-section.json
---

# Connectors Section

> The "where we connect" band of a marketing page: a centered statement with an optional button, framed in the middle of the band, with partner marks set on tiles to either side and a connector routed from each tile into the statement. It is a page section: the site places it from a `{ _id: 'connectors-section', props }` entry and binds `props` straight onto it. It composes the shared `SectionBand` part (`module` and `registration-frame`, with `label` set to `title`), `module-header` for the statement, `third-party-logo` for the marks and `button` for the action. The connectors are measured from the rendered layout, so they follow the tiles at every width; below `md` the tiles wrap in a row under the statement and the connectors rise into it. Ported from the 5.x connectors band (main #1217).

- Import: `import ConnectorsSection from '@aziontech/ui/connectors-section'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- API as JSON: [connectors-section.json](connectors-section.json)

## Usage

```vue
<script setup>
  import awsExtendedColor from '@aziontech/ui/assets/aws-extended-color.svg'
  import awsExtendedReversed from '@aziontech/ui/assets/aws-extended-reversed.svg'
  import azureSymbolColor from '@aziontech/ui/assets/azure-symbol-color.svg'
  import ConnectorsSection from '@aziontech/ui/connectors-section'
  import gcpSymbolColor from '@aziontech/ui/assets/gcp-symbol-color.svg'
</script>

<template>
  <ConnectorsSection
    eyebrow="Azion on cloud marketplaces"
    title="Azion where your customers already buy cloud"
    description="Your customers can buy the Azion Platform through the cloud marketplace they already use."
    :primary-action="{ label: 'Become a partner', href: 'https://example.com/partners', trailing: true }"
    :marks="[
      { name: 'Microsoft Azure', logo: azureSymbolColor },
      { name: 'Amazon Web Services', logo: awsExtendedReversed, logoLight: awsExtendedColor },
      { name: 'Google Cloud', logo: gcpSymbolColor }
    ]"
  />
</template>
```

## When to use

- Use ConnectorsSection to show that Azion plugs into a set of named platforms (cloud marketplaces, providers, distributors), and the statement is what those platforms connect to.
- Rendering page JSON, or you need a whole band with no custom content: the section (`connectors-section`). There is no hand-composed primitive: build a custom band from `Module`, `ModuleHeader` and `RegistrationFrame`.
- With two to eight marks; the first half sits at the inline start, the rest at the inline end.

## When not to use

- For a wall of customer logos with no relationship to show: use `logo-wall-section` or `recognition-marquee-section`.
- For integrations the reader browses or filters: use `listing-index-section`.
- For a product diagram with named nodes and flows: use `architecture-tabs-section`.

## Do

- Pass `logoLight` beside `logo` for any mark whose dark-theme file differs, such as a wordmark drawn in black (`logo` is then the reversed file).
- Keep the `title` to one line on desktop; the statement cell is sized for a short sentence.
- Use symbol marks or short wordmarks: a tile is 56 px (64 px from `md`) and the mark is 24 px tall.

## Related

- [module-header](module-header.md): the statement the connectors dock into.
- [logo-wall-section](logo-wall-section.md): marks as social proof, without connectors.
- [stats-section](stats-section.md): the same frame, for figures.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `marks` | `ConnectorsSectionMark[]` | `[]` | The marks set on tiles, in order, the first half at the inline start and the rest at the inline end; each is `{ name, logo, logoLight? }`. The band renders nothing when empty. |
| `anchor` | `string` | `''` | In-page id set on the band so a `#hash` link can scroll to it. |
| `eyebrow` | `string` | `''` | Eyebrow above the statement. |
| `title` | `string` | `''` | The statement the connectors dock into, rendered as the band's `h2` and naming its region. |
| `description` | `string` | `''` | Supporting sentence under the statement. |
| `primaryAction` | `ModuleHeaderAction` | `undefined` | Large button under the statement; `{ label, href, trailing?, target? }`. Shown only with a label and a link. |

## States

- Visual states: `default`, `still` (the reader prefers reduced motion: the connectors are drawn and nothing travels on them)
- Layout: `data-layout` on the region is `side` from `md` (the tiles sit on both sides of the statement and each connector bends into a port on the statement's edge) and `stack` below it (the tiles wrap in a centered row under the statement and each connector rises into its bottom edge)
- Empty: when `marks` is empty the band renders nothing, header included
- The action renders only when `primaryAction` has both `label` and `href`
- A mark with `logoLight` draws `logo` on the dark theme and `logoLight` on the light theme (`third-party-logo`'s pair)
- The connectors are drawn after the first measure; before it (and on the server) the SVG is empty

## Accessibility

- Keyboard map: `Tab` reaches the action, `Enter` follows it.
- ARIA: the root `<section>` (from `SectionBand`) is the band's one region, named by `title`; the statement is its `h2`; each mark is an image named by its `name`; the glow, the side frames and the connector `svg` are `aria-hidden="true"`. An action whose `target` is `_blank` is named by its label followed by the locale's `common.newTab` words.
- No CSS transition or animation classes; the SVG motion is not rendered under reduced motion.

## Right-to-left

- Layout: logical utilities and `insetInlineStart` only; the first half of the marks sits at the inline start, so the sides swap under `dir="rtl"`. The connectors are routed from the measured positions, so they follow the mirrored tiles.
- Icons: the action's trailing chevron is mirrored by the stylesheet.
- Keyboard: the action only.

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
