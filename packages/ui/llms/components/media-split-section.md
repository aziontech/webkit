---
title: "Media Split Section"
description: "One claim beside its picture, on its own frame: the copy cell with its overline, headline and sentence on one side, and the media on a raised, pixel-textured surface on the other."
import: "@aziontech/ui/media-split-section"
structure: monolithic
stability: ga
url: https://design.azion.run/components/media-split-section
md_url: https://design.azion.run/components/media-split-section.md
json_url: https://design.azion.run/components/media-split-section.json
---

# Media Split Section

> One claim beside its picture, on its own frame: the copy cell with its overline, headline and sentence on one side, and the media on a raised, pixel-textured surface on the other. It is a page section: the site places it from a `{ _id: 'media-split-section', props }` entry and binds `props` straight onto it, and it composes `module`, a framed `media-split`, `button`, `illustration`, `console-mockup` and the Azion UI scene assets. The media is required and is a drawn asset: an illustration (a name of the illustration registry) or a registered scene, of which a product console widget (`widget`) is one; request-flow diagrams and code do not go in a media band; with one action the whole band links to it (unless `linked` is off), with two the band stays unlinked. The media sits beside the copy, or under it when `orientation` is `vertical`.

- Import: `import MediaSplitSection from '@aziontech/ui/media-split-section'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [media-split-section.json](media-split-section.json)

## Usage

```vue
<script setup>
  import MediaSplitSection from '@aziontech/ui/media-split-section'
</script>

<template>
  <MediaSplitSection
    eyebrow="Our values"
    title="Four values shape every role at Azion"
    description="Quality, Drive, Accountability, and Innovation."
    size="large"
    :scene="{ component: 'BrandGlobeScene' }"
  />
</template>
```

## When to use

- Rendering page JSON, or you need a whole band with no custom content: the section (`media-split-section`). Building an SFC by hand, needing slots, or nesting inside another band: the primitive (`media-split`).
- Use MediaSplitSection for one marketing claim beside its picture or scene.
- To make one point beside one picture and move on (a values statement, a single product claim).

## When not to use

- For several claims stacked one after the other: use `media-split-stack-section`.
- For a claim beside the code that delivers it: use `feature-scroll-section` (each item's `code`); a media band shows no code.
- For a request-flow diagram: use `console-showcase-section` with `variant: 'diagram'` (the diagram as its `scene`) or `architecture-tabs-section`; a media band shows no diagram.
- For a full-width terminal session with no copy column: use `cli-terminal-section`.
- For copy beside one piece of media in a hand-built SFC that needs the `media` slot: use `media-split`.

## Do

- Give the band exactly one media: `scene`, `widget` (a `ConsoleMockup` name) or `illustration` (a registry name); when several are set the first of that order wins. A band with a title and no media logs a development warning, and the site-composition check (`test/standards/site-composition.test.mjs`) fails it in the shipped page JSON. A `Diagram` scene counts as no media.
- Use `size="large"` for a band that carries only its headline and description.
- Use `orientation="vertical"` for a wide scene that needs the full width of the frame under the copy.
- Turn `linked` off when the media holds controls of its own, so a click in it is not taken as a click on the band.
- Set `anchor` when another part of the page links to the band.
- Name a registry scene in `illustration` for art; the band takes no picture URL.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `codeTabs` was removed: a media band shows no code; put the claim and its files in FeatureScrollSection (one item per file, its code in item.code).
- `defaultFile` was removed: a media band shows no code; FeatureScrollSection opens on its first step.
- `copyAriaLabel` was removed: a media band shows no code; set copyAriaLabel on each FeatureScrollSection item.code.
- `diagram` was removed: a media band shows no request-flow diagram; use ConsoleShowcaseSection with variant="diagram" and the Diagram in its scene slot, or give the band an illustration, a widget or a scene.
- `image` was removed: the sections take art from the illustration registry only; name a registry scene in illustration (with illustrationAriaLabel) instead of passing a picture URL.
- `illustration` values: `build-databases-from-code` → `sql-sdk-code-cards`, `distributed-sql-for-resilient-global-reads` → `globe-with-sql-nodes`, `enable-owasp-protection-with-customizable-rules` → `waf-threat-families-panel`, `reputation-intelligence-for-enhanced-protection` → `reputation-rings-hub`, `saas-platforms` → `azion-to-commerce-tiles`, `stay-in-control` → `traffic-and-cost-bar-chart`, `stream-security-events-for-investigation-and-response` → `data-stream-destinations-map`, `white-gloves-when-it-matters` → `chat-and-headset-tiles`.

## Related

- [media-split](media-split.md): the band primitive the section is rendered with.
- [media-split-stack-section](media-split-stack-section.md): the stacked sibling for a run of claims.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `anchor` | `string` | `''` | In-page id set on the band so a `#hash` link can scroll to it. |
| `eyebrow` | `string` | `''` | Short overline above the headline. |
| `title` | `string` | `''` | Headline of the band, rendered by the media split as its `h2` and naming its region; the band renders nothing when empty. |
| `description` | `string` | `''` | Paragraph under the headline. |
| `size` | `'medium' \| 'large'` | `'medium'` | Type scale of the copy; `large` sets the headline at heading-xl and centres the copy beside the media, `medium` aligns it to the top of the media. |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | Axis the band splits on; `vertical` stacks the media under the copy for a wide scene. |
| `texture` | `'dots' \| 'grid' \| 'lines' \| 'dither' \| 'pixelate' \| 'none'` | `'pixelate'` | Texture painted under the media: `dots`, `grid`, `lines`, `dither`, `pixelate` or `none`. |
| `linked` | `boolean` | `true` | Links the whole band to a lone action; turn it off when the media holds controls of its own. |
| `scene` | `MediaSplitSectionScene` | `undefined` | Scene drawn in the media cell, `{ component, props? }` naming an Azion UI scene asset other than `Diagram` and the props bound onto it; wins over every other media. |
| `widget` | `ConsoleMockupName` | `undefined` | Name of the product console widget drawn in the media cell when no scene is set. |
| `illustration` | `string` | `''` | Registry name of the illustration drawn in the media cell when neither a scene nor a widget is set. |
| `illustrationAriaLabel` | `string` | `''` | Accessible name of the illustration; empty keeps it decorative. |
| `primaryAction` | `MediaSplitSectionAction` | `undefined` | First button under the copy; `{ label, href, trailing?, icon?, target?, variant? }`. When it is the only action it renders outlined with a trailing chevron, and the whole band links to it; `variant` overrides the drawn variant. |
| `secondaryAction` | `MediaSplitSectionAction` | `undefined` | Second, outlined button beside the first; `{ label, href, trailing?, icon?, target?, variant? }`. With two actions the band stays unlinked. |

## Assets

- Illustrations: every valid name is in [illustrations.md](../foundations/illustrations.md) (MCP `list_assets({ kind: "illustrations" })`). An unknown name renders a "PLACE DESIGN ASSET" placeholder and warns in the console.
- Diagrams: every valid name is in [diagrams.md](../foundations/diagrams.md) (MCP `list_assets({ kind: "diagrams" })`). An unknown name draws nothing.
- Product visuals: every valid name is in [product-visuals.md](../foundations/product-visuals.md) (MCP `list_assets({ kind: "productVisuals" })`). An unknown name renders nothing and warns in the console.
- Scenes: every valid name is in [scenes.md](../foundations/scenes.md) (MCP `list_assets({ kind: "scenes" })`). An unknown scene name in page data draws nothing.
- Backdrops: every valid name is in [backdrops.md](../foundations/backdrops.md) (MCP `list_assets({ kind: "backdrops" })`). An unknown variant falls back to the component default.

## States

- Visual states: `default`
- `size` is forwarded to the media split and drives its type scale and copy alignment
- Empty: when `title` is empty the band renders nothing but its root; with no media set (or only a `Diagram` scene) the media cell is omitted and one development warning names the band
- With exactly one action the band is a link to that action's `href` (unless `linked` is `false`, or the action opens a new tab with `target: '_blank'`, so the band never opens the button's destination in a different tab from the button), and that lone action renders as an outlined button closed by the trailing chevron; with two the first is secondary, the second outlined, and the band is not a link
- `size="medium"` aligns the copy to the top of the media, `size="large"` centres it
- `orientation` and `texture` are forwarded to the media split
- Media precedence: `scene`, `widget`, `illustration`. A widget and an illustration are inset from the cell's edges (`media-split`'s `mediaPadded`), so a drawn window never lies on the band's frame and scales inside the cell on a phone; a scene runs flush
- A widget plays its beat while the pointer is over the band, and shows its finished state on touch and under reduced motion (owned by `console-mockup`); it draws no collaborator cursor (`cursor` off), so the band reads as the product screen
- Scenes and the widget load on demand (`defineAsyncComponent`)
- An action's `variant` (`secondary`, `outline`, `ghost`) wins over the drawn default; an action's `icon` is drawn before the label when it has no trailing chevron

## Accessibility

- Keyboard map: `Tab` moves through the actions, and through the media link when the band links.
- ARIA: the media split's `<section>` is the band's named region (`aria-label` from `title`), so the root is a plain `div`; the headline is its `h2`; an illustration is named by `illustrationAriaLabel`, and is decorative when empty; a widget is an inert, `aria-hidden` picture of the console, so the copy carries its meaning. A button whose `target` is `_blank` is named by its label followed by the locale's `common.newTab` words, so it says it opens a new tab.

## Right-to-left

- Icons: a trailing chevron on an action mirrors (owned by `button`).
- Keyboard: unchanged.

## Responsive

- Container queries: none; `media-split` stacks the media under the copy below `lg`.
- Vertical: a console picture under the copy is at most `var(--container-3xl)` wide, centred, so a wide band never grows its cards past the frame's height and the whole scene stays inside the frame. Below `md`, where the `workload-topology` screen stacks its chain, that picture is a 2:3 portrait at most `var(--container-md)` wide, tall enough for the whole stack; every other console picture keeps its `var(--size-80)` minimum height.
- Narrow (≤ 640 px): one column; a widget and an illustration scale down with the cell.
- Touch: a widget shows its finished state instead of the hover beat.
- Reflow: no horizontal scroll at 320 px.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use the band when a page makes one point beside one picture, like the Careers values band: a large, centred copy cell (`size="large"`) with no actions beside the turning brand globe. Give it one action and the whole band becomes a link, two and it stays unlinked.

File: `examples/media-split-section/default.vue`

### Sizes

#### Sizes

The two steps of `size` side by side. Use `medium` (the default) when the copy runs long or carries actions: it sits at the top of the media. Use `large` for a band that carries only its headline and description: the headline steps up to heading-xl and the copy centres beside the media.

File: `examples/media-split-section/sizes.vue`

### Content

#### Product media

Use a ConsoleMockup console screen (`widget`) as the picture when the claim is about a product screen. It is inset in the media cell and plays its beat while the pointer is over the band. The lone action closes with the chevron and makes the whole band a link.

File: `examples/media-split-section/product-media.vue`

#### Illustration

Use a registry `illustration` of the product's metrics when a still picture tells the claim, with `illustrationAriaLabel` naming what it shows. It is inset in the media cell like a widget. With no action the band is not a link.

File: `examples/media-split-section/illustration.vue`

### Layout

#### Vertical

Use `orientation="vertical"` for a wide console scene: it stacks under the copy, here on a dots texture. The lone action is an outlined button closed by the chevron, and `linked` is off so the band itself stays unlinked while the scene plays.

File: `examples/media-split-section/vertical.vue`
