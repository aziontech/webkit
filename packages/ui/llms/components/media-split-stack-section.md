---
title: "Media Split Stack Section"
description: "A run of large media-split bands that pile up under the site header as the page scrolls, each a centered claim with a large, outlined \"learn more\" button beside its picture, the whole band linking through."
import: "@aziontech/ui/media-split-stack-section"
structure: monolithic
stability: ga
url: https://design.azion.run/components/media-split-stack-section
md_url: https://design.azion.run/components/media-split-stack-section.md
json_url: https://design.azion.run/components/media-split-stack-section.json
---

# Media Split Stack Section

> A run of large media-split bands that pile up under the site header as the page scrolls, each a centered claim with a large, outlined "learn more" button beside its picture, the whole band linking through. An optional centered section title at the medium size opens the run, as the run headers of the live product pages do.

- Import: `import MediaSplitStackSection from '@aziontech/ui/media-split-stack-section'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [media-split-stack-section.json](media-split-stack-section.json)

It is a page section: the site places it from a `{ _id: 'media-split-stack-section', props }` entry and binds `props` straight onto it, and it composes `module`, `module-header`, `split-stack`, `media-split`, `illustration`, `console-mockup` and `button`. Every band has a picture, and it is a drawn asset: a registered `scene`, a `ConsoleMockup` console mock (`widget`, itself a registered scene), or a registry `illustration`. The band type is a union that requires one of them; request-flow diagrams and code do not go in a media band. Every band sets its picture at the closing end, so the run reads down one edge.

## Usage

```vue
<script setup>
  import MediaSplitStackSection from '@aziontech/ui/media-split-stack-section'
</script>

<template>
  <MediaSplitStackSection
    eyebrow="Managed Infrastructure"
    title="Stop managing regions and capacity by hand"
    :bands="[
      {
        title: 'Run closer to users',
        description: 'Handle requests close to users.',
        illustration: 'fastest-path-to-live-website',
        illustrationLabel: 'Requests served from the nearest data center',
        action: { label: 'Learn more', href: '/products/application-accelerator' }
      }
    ]"
  />
</template>
```

## When to use

- Use MediaSplitStackSection for a run of linked claims that pile up as the reader scrolls.
- To list the solution areas or the claims of a page, one large band each, with a link through to its own page.

## When not to use

- For a single claim beside its picture or scene: use `media-split-section`.
- For a request-flow diagram: use `console-showcase-section` with `variant: 'diagram'`; for code: use `feature-scroll-section`.
- For small reasons in a grid: use `feature-tiles-section`.

## Do

- Give every band one picture: `scene`, `widget` (a `ConsoleMockup` name, the product's console screen), or `illustration` (a name of the illustration registry, with `illustrationLabel`); a band takes no picture URL. The type requires one; when several are set the first in that order wins. Page JSON is untyped, so a band with none renders without its media cell, logs a development warning, and fails the site-composition check (`test/standards/site-composition.test.mjs`). A `Diagram` scene counts as none.
- Give every band an `action`; it is both the button and the link the whole band follows.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `kind` was removed: the alternating layout is gone and every picture sits at the closing end; drop the attribute.
- `variant` was removed: the alternating layout is gone and every picture sits at the closing end; drop the attribute.

## Related

- [split-stack](split-stack.md): the sticky run the bands pile up in.
- [media-split](media-split.md): the band each entry renders through.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `anchor` | `string` | `''` | In-page id set on the run so a `#hash` link can scroll to it. |
| `eyebrow` | `string` | `''` | Eyebrow above the section title. |
| `title` | `string` | `''` | Headline of the run, rendered by the medium centered section title as its `h2`; the run renders no header when empty, and with a header each band's headline drops to an `h3`. |
| `description` | `string` | `''` | Supporting sentence under the section title. |
| `bands` | `MediaSplitStackSectionBand[]` | `[]` | The bands, in order; each is `{ title, description, eyebrow?, href?, action? }` plus its required picture, one of `scene`, `widget` or `illustration` (with `illustrationLabel?` and `illustrationFill?`), where `eyebrow` is the band's overline, `href` the link the whole band follows (falling back to the action's), `scene` an Azion UI scene asset other than `Diagram`, `widget` a `ConsoleMockup` name, `illustration` a name of the illustration registry, and `action` `{ label, href, target? }` the outlined button. |

## Assets

- Illustrations: every valid name is in [illustrations.md](../foundations/illustrations.md) (MCP `list_assets({ kind: "illustrations" })`). An unknown name renders a "PLACE DESIGN ASSET" placeholder and warns in the console.
- Diagrams: every valid name is in [diagrams.md](../foundations/diagrams.md) (MCP `list_assets({ kind: "diagrams" })`). An unknown name draws nothing.
- Product visuals: every valid name is in [product-visuals.md](../foundations/product-visuals.md) (MCP `list_assets({ kind: "productVisuals" })`). An unknown name renders nothing and warns in the console.
- Scenes: every valid name is in [scenes.md](../foundations/scenes.md) (MCP `list_assets({ kind: "scenes" })`). An unknown scene name in page data draws nothing.
- Backdrops: every valid name is in [backdrops.md](../foundations/backdrops.md) (MCP `list_assets({ kind: "backdrops" })`). An unknown variant falls back to the component default.

## States

- Visual states: `default`; hovering a linked band reveals its link affordance (owned by `media-split`)
- Empty: when `bands` is empty the run renders nothing, not the header, not the stack
- The header renders only when `title` is set; a band renders its button only when it has an `action`, links as a whole to its `href` (or its action's when it has none and the action does not open a new tab, so the band never opens the button's destination in a different tab), the button opening in a new tab, with `rel="noopener noreferrer"` and a new-tab note in its name, when the action's `target` is `_blank`, and renders its media cell only when it has a picture; a band's `eyebrow` sits above its headline
- Band headlines are `h2` when the run has no header and `h3` under the section title, so the outline never repeats a level
- Media precedence per band: `scene`, then `widget`, then `illustration`. A widget is inset from the cell's edges (`media-split`'s `mediaPadded`); a scene runs flush; an illustration runs flush too, drawn at four fifths of the cell's width and centred (`data-fit`, owner request 2026-12-10), so the drawing keeps its proportion to the band instead of a small figure in the middle of the texture; a band with `illustrationFill` draws its illustration across the whole width of the cell instead, for a map or another full-bleed drawing
- A widget plays its beat while the pointer is over its band (`hover`), and shows its finished state on touch and under reduced motion (owned by `console-mockup`); it draws no collaborator cursor (`cursor` off), so the band reads as the product screen
- The widget loads on demand (`defineAsyncComponent`): a run that uses none never downloads it

## Accessibility

- Keyboard map: `Tab` reaches each band's media link and button; `Enter` follows them.
- ARIA: the run is a `<section>` named by its title (`aria-label`) when one is set; each band is `media-split`'s own section named by the band's title, with its headline as an `h3` under the run's `h2` (an `h2` when the run has no title); each band's action is named by its label and the band's title (`Learn more, Functions`), so five "Learn more" links read apart, and the band's media link, which repeats the action's destination, leaves the tab order; illustrations are named by `illustrationLabel`, or decorative when empty; a widget is an inert, `aria-hidden` picture of the console, so the band's copy carries its meaning.

## Right-to-left

- Icons: the button's trailing chevron mirrors (owned by `button`).
- Keyboard: unchanged.

## Responsive

- Container queries: none; `media-split` stacks the media under the copy below `lg`.
- Narrow (≤ 640 px): one column per band; a widget and an illustration scale down with the cell.
- Touch: a widget shows its finished state instead of the hover beat; the whole band stays one link.
- Reflow: no horizontal scroll at 320 px.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use the stack when a page walks through several claims, each beside its own picture, like five solution areas under a section title and description, every picture at the closing end. Each band carries its own overline; the AI band draws a live `ConsoleMockup` scene, and the performance band links as a whole to its own `href` while its button keeps its own. Under the section title each band headline is an `h3`. Clear the `title` to drop the header.

File: `examples/media-split-stack-section/default.vue`

### Product media

Use product pictures when the bands describe the product itself: a ConsoleMockup console screen (`widget`), which plays its beat while the pointer is over the band, and a registry `illustration` of the product's metrics. The widget loads only when a band uses it.

File: `examples/media-split-stack-section/product-media.vue`
