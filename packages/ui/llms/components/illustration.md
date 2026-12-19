---
title: Illustration
description: "Renders an **official product illustration**: one of the scenes that ships with this package as an SVG."
import: "@aziontech/ui/illustration"
structure: monolithic
stability: ga
url: https://design.azion.run/components/illustration
md_url: https://design.azion.run/components/illustration.md
json_url: https://design.azion.run/components/illustration.json
---

# Illustration

> Renders an **official product illustration**: one of the scenes that ships with this package as an SVG. **Illustrations are deprecated as a kind:** the names keep rendering so live pages do not break, but no new page takes one and no new scene is added; show the product with `ConsoleMockup` (a product visual) instead. `name` selects a scene from a closed registry; there is no way to assemble artwork out of markup, so a page can only render illustrations design has actually signed off, and a scene can never drift between the screens that use it. The library is drawn once, in dark mode. The scene is drawn into the page as inline SVG and every colour it carries is repainted from the `illustration` theme foundation of `@aziontech/theme` (`--illustration-*` roles that alias the global tokens) so the one export follows light and dark like the rest of the page.

- Import: `import Illustration from '@aziontech/ui/illustration'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [illustration.json](illustration.json)

## Usage

```vue
<script setup>
  import Illustration from '@aziontech/ui/illustration'
</script>

<template>
  
  <Illustration name="modern-frontends" />

  
  <Illustration
    name="deploy-secure-mcp-server"
    aria-label="An MCP server deployed behind the firewall"
  />

  
  <Illustration />
</template>
```

Every drawing in the illustration folder is a registered scene, so any name in the list below works with `name`. The drawings a section shows as a picture also ship as files; import one by its final name (the folder it lives in is not part of the path, so the file can move without breaking the import) when an image, not an inline themed scene, is wanted.

```vue
<script setup>
  import ddosProtection from '@aziontech/ui/assets/ddos-protection.svg'
</script>

<template>
  <img
    :src="ddosProtection"
    alt=""
  />
</template>
```

**Three ways in**. The same data renders from a docs page as the `<Illustration>` tag `DocMarkdown` mounts (braced attribute values are JSON). The site draws it as the `Illustration` scene.

## When to use

- Use Illustration for a static official scene.
- An empty state, error page, onboarding step, or marketing tile needs a diagrammatic illustration of a product concept (a deploy, a request path, a connected service).
- The same concept appears on more than one screen and must be the same drawing every time.
- The artwork must scale to its container without rasterizing or re-exporting.

## When not to use

- A single glyph is enough: use an icon from `@aziontech/icons` (`<i class="az az-…">`).
- The artwork is a brand mark (a client logo, a framework mark): those are brand assets, not illustrations.
- The whole component is "no data here, with a title and an action": use `empty-state`, which already owns that layout and may embed an `Illustration`.
- The graphic is a live data visualization: that is a chart, not an illustration.
- The scene you need is not in the registry: no new scene is added (illustrations are deprecated); use a product visual (`ConsoleMockup`) or a `Diagram`. Do not approximate a scene in markup.

## Do

- Leave the illustration decorative (no `ariaLabel`) unless it carries information the surrounding copy does not. A decorative illustration is hidden from assistive tech, which keeps screen readers out of a graphic that adds nothing.
- Size the illustration from the call site with a class. The root is `w-full` at the canvas aspect ratio, so a narrower column simply gets a smaller scene.
- Pick the scene that draws the claim next to it, not the one whose filename matches the page title.
- Find the names in `llms/foundations/illustrations.md` (installed under `node_modules/@aziontech/ui/llms/`), the MCP tool `list_assets` (`kind: "illustration"`) or the Assets example. Never guess a name from a file name or a page title: an unknown name renders the placeholder.
- No scene is added any more. The registry is closed: the test still fails if a drawing is unregistered, and the catalog marks every name `deprecated`, with `replacedBy` naming the product visual that takes its place.
- Leave `<Illustration />` unnamed where a scene is still being drawn: the placeholder frame reserves the space and reads as unfinished on the screen, which is louder than a gap nobody notices.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `name` values: `build-databases-from-code` → `sql-sdk-code-cards`, `distributed-sql-for-resilient-global-reads` → `globe-with-sql-nodes`, `enable-owasp-protection-with-customizable-rules` → `waf-threat-families-panel`, `reputation-intelligence-for-enhanced-protection` → `reputation-rings-hub`, `saas-platforms` → `azion-to-commerce-tiles`, `stay-in-control` → `traffic-and-cost-bar-chart`, `stream-security-events-for-investigation-and-response` → `data-stream-destinations-map`, `white-gloves-when-it-matters` → `chat-and-headset-tiles`.

## Related

- [empty-state](empty-state.md): the surrounding layout (illustration + title + description + actions); reach for it first and put an `Illustration` inside it.
- [flow-diagram](flow-diagram.md): a real interactive node/edge diagram driven by data; `Illustration` is decorative and static by comparison.
- [skeleton](skeleton.md): the loading placeholder; an illustration is never a loading state.
- [brand](brand.md): the Azion mark; an illustration never draws it.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` | `''` | Name of an official scene in the illustration asset library. |
| `ariaLabel` | `string` | `''` | Accessible name; empty keeps the illustration decorative and hidden from assistive tech. |

## Assets

- Illustrations: every valid name is in [illustrations.md](../foundations/illustrations.md) (MCP `list_assets({ kind: "illustrations" })`). An unknown name renders a "PLACE DESIGN ASSET" placeholder and warns in the console.

## States

- Visual states: `default`: an illustration is decorative and has no `hover`, `focus-visible`, `disabled`, `loading`, or `active` state, and is never interactive.
- Most scenes are drawn on the one 592×300 canvas, so they line up with each other in a grid; a few tiles and crops (listed with their canvas, which the component test checks against every SVG) keep the canvas they were drawn on. The root is in the page from the first render, before the scene's SVG loads, and declares the canvas that scene was drawn on as its intrinsic `width`/`height` from the start (592×300 for the placeholder and every scene on the shared canvas), so the box has its final size and nothing below it moves when the scene arrives. It renders at its container's width at that aspect ratio. Until a scene is painted the empty root stays decorative (`aria-hidden`), and takes its `ariaLabel` once the scene is drawn. A call site that wants it smaller caps it with a class.
- A `name` that resolves to no scene (empty, or not in the registry) renders the **placeholder**: a tinted frame reading `PLACE DESIGN ASSET`, marked `data-placeholder`, on the 592×300 canvas. An unregistered `name` also warns in the console, naming where the valid names are listed; neither case throws, and neither collapses the layout. The placeholder is always decorative, `ariaLabel` or not: it draws no scene, so announcing a description of the missing artwork would describe something that is not on the page.
- While a registered scene's SVG is still resolving, the frame already on screen stays: the placeholder never flashes in front of a scene that is about to arrive.
- A dotted scene (a dot map, a pixel grid) is stored with the dots of one paint merged into one path, so it draws a few hundred nodes; a standards test caps every inline asset at 200 paths.
- Every scene fills its frame: the asset's `viewBox` is cropped to the drawn artwork (glows included) with a small margin, at the frame's aspect ratio. Artwork that runs off an edge on purpose keeps the full frame.
- Direction: the root carries the SVG presentation attribute `direction="ltr"`. A drawing does not mirror in right-to-left, so on a right-to-left page its text keeps the anchors it was drawn with and stays inside its boxes.
- Every instance scopes the SVG's internal ids, so two scenes (or two copies of one) on the same page never resolve each other's gradients, masks or filters.

## Accessibility

- Keyboard map: _none_: no interactive elements, nothing in the tab order.
- ARIA: the root is an inline `<svg>`. With no `ariaLabel` it carries `aria-hidden="true"` and no role, so assistive tech skips a purely decorative graphic; with an `ariaLabel` it carries `role="img"` and the label as its `aria-label`.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): the component declares no text and no colour. An exported scene is decorative shape, not information: no meaning is conveyed by the artwork alone, so the copy beside it must carry the claim.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use to place a scene beside copy that already says what it shows. Select the scene by name; it is decorative by default.

File: `examples/illustration/default.vue`

### States

#### Placeholder

Use while a screen waits for its artwork. A `name` that resolves to no scene, empty or not in the registry, renders the placeholder frame instead of collapsing the layout, so the screen says the artwork is missing. An unregistered name also warns in development. The placeholder is always decorative: it draws no scene, so an `ariaLabel` written for the missing artwork is not announced.

File: `examples/illustration/placeholder.vue`

### Content

#### Assets

Use to pick a scene: every registered scene, one per drawing in the illustration folder. These are the only values `name` accepts (the same list is in `llms/foundations/illustrations.md` and the MCP tool `list_assets`). A drawing that is not here is drawn in code and registered first (contributor skill `asset-create`).

File: `examples/illustration/assets.vue`

#### Labeled

Use in the rare case where the artwork carries meaning the surrounding copy does not. With an `ariaLabel` the scene is announced instead of skipped.

File: `examples/illustration/labeled.vue`

### Compositions

#### Files

Use where an inline, theme-following scene is not wanted: the drawings a section shows as a picture also ship as files, rendered as an image. Import one by its final name from `@aziontech/ui/assets/`; the folder it lives in is not part of the path, so the file can move without breaking the import. A file cannot follow the theme: the files are drawn for the dark theme, so place them on a dark ground (here a `data-theme="dark"` panel).

File: `examples/illustration/files.vue`

#### Markdown

Use to put the same scene in a docs page: `DocMarkdown` turns a `<Illustration>` tag into a real `Illustration`. Braced attribute values are JSON, so a docs author copies them from the props or a page entry and never imports the component.

File: `examples/illustration/markdown.vue`
