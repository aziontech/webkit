---
title: "Feature Widgets Section"
description: "The \"three ways to start\" band of a product page: a centered section title with up to two calls to action, over a bento grid where every cell is a live console scene (or an illustration) above a bold-led sentence and…"
import: "@aziontech/ui/feature-widgets-section"
structure: monolithic
stability: ga
url: https://design.azion.run/components/feature-widgets-section
md_url: https://design.azion.run/components/feature-widgets-section.md
json_url: https://design.azion.run/components/feature-widgets-section.json
---

# Feature Widgets Section

> The "three ways to start" band of a product page: a centered section title with up to two calls to action, over a bento grid where every cell is a live console scene (or an illustration) above a bold-led sentence and its affordances, a link button, a copy button that puts a prompt on the clipboard and confirms it with "Copied" for two seconds, or both. A cell's scene plays its beat while the pointer is over the cell. It is a page section: the site places it from a `{ _id: 'feature-widgets-section', props }` entry and binds `props` straight onto it, and it composes `module`, `module-header`, `button`, `registration-frame`, `bento-grid`, `illustration`, `copy-prompt-button` and the Azion UI scene assets.

- Import: `import FeatureWidgetsSection from '@aziontech/ui/feature-widgets-section'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [feature-widgets-section.json](feature-widgets-section.json)

## Usage

```vue
<script setup>
  import FeatureWidgetsSection from '@aziontech/ui/feature-widgets-section'
</script>

<template>
  <FeatureWidgetsSection
    anchor="get-started"
    eyebrow="Get started"
    title="Start where you already work"
    description="The same function, three ways to ship it."
    :primary-action="{ label: 'Start for free', href: '/signup' }"
    :secondary-action="{ label: 'Docs', href: '/docs', trailing: true }"
    :items="[
      {
        title: 'Ask your coding agent.',
        description: 'Connect the Azion MCP servers to your agent.',
        illustration: 'deploy-secure-mcp-server',
        copy: {
          label: 'Copy prompt',
          text: 'Create a function that answers 401 when a request has no Authorization header.'
        }
      },
      {
        title: 'Build it in the Console.',
        description: 'Write the handler in the editor and create it.',
        illustration: 'build-applications',
        action: { label: 'Docs', href: '/docs' }
      }
    ]"
  />
</template>
```

## When to use

- Use FeatureWidgetsSection when each cell has its own action or copy button.
- To offer the same outcome through two or three entry points (agent, console, terminal), each with its own next step.

## When not to use

- For reasons without an action per cell: use `feature-tiles-section` (with pictures) or `capability-grid-section` (without).
- For a long argument per feature: use `feature-scroll-section`.

## Do

- Give each item an `action` (a link), a `copy` (text to put on the clipboard), or both when the reader may want the docs and the prompt.
- On a product page give each item a `scene` naming a `ConsoleMockup` fragment (`{ component: 'ConsoleMockup', props: { name } }`); keep `illustration` for cells with no console to show.
- Keep `copy.text` self-contained; it is what the reader pastes into their agent.
- Set `anchor` when a hero button scrolls to this band.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `titleKind` is now `titleAlign`; values: `centered` → `center`, `left` → `start`, `horizontal` → `split`.
- `kind` is now `variant`.
- `titleVariant` is now `titleAlign`.

## Related

- [bento-grid](bento-grid.md): the grid the cells are laid in.
- [copy-prompt-button](copy-prompt-button.md): the copy affordance a cell renders when it carries `copy`, with the marks of the agents it works with.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `anchor` | `string` | `''` | In-page id set on the band so a `#hash` link can scroll to it. |
| `eyebrow` | `string` | `''` | Eyebrow above the section title. |
| `title` | `string` | `''` | Headline of the band, rendered by the section title as its `h2`, and the accessible name of the band. |
| `description` | `string` | `''` | Supporting sentence under the headline. |
| `primaryAction` | `ModuleHeaderAction` | `undefined` | First button under the headline; `{ label, href, trailing?, target? }`. Omitted when absent. |
| `secondaryAction` | `ModuleHeaderAction` | `undefined` | Second, outlined button under the headline; `{ label, href, trailing?, target? }` where `trailing` adds the chevron. Omitted when absent. |
| `titleAlign` | `'start' \| 'center' \| 'split'` | `'center'` | Alignment of the section title over the grid: `center`, `start` or `split`. |
| `columns` | `2 \| 3 \| 4` | `2` | Column count of the grid from the medium breakpoint up: `2`, `3` or `4`. |
| `copiedLabel` | `string` | `''` | Label a cell's copy button shows for two seconds after a copy; empty uses the catalog's `Copied`. |
| `items` | `FeatureWidgetsSectionItem[]` | `[]` | The cells, in order; each is `{ title, description, scene?, illustration?, action?, copy? }` where `scene` is `{ component, props? }` naming an Azion UI scene asset drawn in a 20rem window and handed `hover` while the pointer is over the cell, `illustration` is drawn when no scene is set, `action` is `{ label, href }` rendered as an outlined link button and `copy` is `{ label, text }` rendered as the `text` itself, shown in full in a code box, over a copy button that puts it on the clipboard; a cell may carry both. |

## Assets

- Illustrations: every valid name is in [illustrations.md](../foundations/illustrations.md) (MCP `list_assets({ kind: "illustrations" })`). An unknown name renders a "PLACE DESIGN ASSET" placeholder and warns in the console.
- Diagrams: every valid name is in [diagrams.md](../foundations/diagrams.md) (MCP `list_assets({ kind: "diagrams" })`). An unknown name draws nothing.
- Product visuals: every valid name is in [product-visuals.md](../foundations/product-visuals.md) (MCP `list_assets({ kind: "productVisuals" })`). An unknown name renders nothing and warns in the console.
- Scenes: every valid name is in [scenes.md](../foundations/scenes.md) (MCP `list_assets({ kind: "scenes" })`). An unknown scene name in page data draws nothing.
- Backdrops: every valid name is in [backdrops.md](../foundations/backdrops.md) (MCP `list_assets({ kind: "backdrops" })`). An unknown variant falls back to the component default.

## States

- Visual states: `default`
- Empty: when `items` is empty the band renders nothing, not the header, not the frame
- The header renders only when `title` is set; the two actions ride with it
- A cell's copy button writes `copy.text` to the clipboard on activation, then reads `copiedLabel` (or the catalog's `Copied`) with a check icon for two seconds before it returns to its label; the state and its timer belong to `copy-prompt-button`. The button loads on demand, only when a cell carries `copy`, in a box of its own height, so nothing moves when it arrives. A write the browser refuses leaves the label as it was and opens the manual-copy panel of `copy-prompt-button` on the button, with the text selected in a read-only field
- The cell's copy text (`data-slot="copy-text"`) is `dir="auto"`: a prompt is natural language, so one written in Arabic or Hebrew reads right to left with its punctuation in place
- A cell with both `action` and `copy` renders the link button first, then the copy button
- Media per cell: `scene` wins over `illustration`; the scene receives `hover: true` while the pointer is over its cell (also on `pointermove`, so a pointer left still while the page scrolls under it counts). A scene name that is not registered draws nothing
- Media height: a scene takes a fixed height and an illustration a fixed 2:1 box it is contained in, so the sentences of sibling cells start on one line whatever each drawing's ratio.

## Accessibility

- Keyboard map: `Tab` moves between the header actions and each cell's buttons; `Enter` / `Space` activates. The scene's hover beat is decorative, so keyboard users lose nothing without it.
- ARIA: the band is a `<section>` named by its title (`aria-label`) when one is set; the grid is an unnamed `bento-grid` inside that landmark, so the name is not duplicated; the cell lead is a `strong` inside the sentence, not a heading, so the outline stays the band's `h2`; a copy announces its "Copied" label through the page's one polite live region (`useAnnouncer`). A button whose `target` is `_blank` is named by its label followed by the locale's `common.newTab` words, so it says it opens a new tab.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it to offer the ways into a product side by side, as the Functions page does: the overline, headline and lead centered over two calls to action, then three illustrated cells in a three-column bento grid. A copy button puts a prompt on the clipboard for the agent path, and outlined link buttons serve the Console and terminal paths. A band with no items renders nothing at all.

File: `examples/feature-widgets-section/default.vue`

### Content

#### Live scenes

Use a `scene` per cell to draw a `ConsoleMockup` console fragment, which plays its beat while the pointer is over the cell. The last cell carries a link and a copy button together; the copy button reads Copied for two seconds after a copy.

File: `examples/feature-widgets-section/live-scenes.vue`
