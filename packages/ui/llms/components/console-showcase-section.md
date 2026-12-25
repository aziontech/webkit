---
title: "Console Showcase Section"
description: "A full-width framed panel that presents a product scene (a console mock or a diagram) under a section title, on a texture, with optional tabs that each play one beat of the scene."
import: "@aziontech/ui/console-showcase-section"
structure: monolithic
stability: ga
url: https://design.azion.run/components/console-showcase-section
md_url: https://design.azion.run/components/console-showcase-section.md
json_url: https://design.azion.run/components/console-showcase-section.json
---

# Console Showcase Section

> A full-width framed panel that presents a product scene (a console mock or a diagram) under a section title, on a texture, with optional tabs that each play one beat of the scene. The scene is a slot: the page passes a `ConsoleMockup` or a diagram and reads the selected tab from the slot scope. In `console` variant the scene keeps a 1.9:1 aspect and can be cropped and faded at the bottom. From the design sample's site `ConsoleShowcaseSection`.

- Import: `import ConsoleShowcaseSection from '@aziontech/ui/console-showcase-section'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [console-showcase-section.json](console-showcase-section.json)

## Usage

```vue
<script setup>
  import ConsoleShowcaseSection from '@aziontech/ui/console-showcase-section'
  import ConsoleMockup from '@aziontech/ui/console-mockup'
</script>

<template>
  <ConsoleShowcaseSection
    title="One console for every workload"
    :tabs="[
      { value: 'apps', title: 'Applications' },
      { value: 'logs', title: 'Logs' }
    ]"
  >
    <template #scene="{ tab }">
      <ConsoleMockup :name="tab === 'logs' ? 'workload-deploy-logs' : 'workloads-list'" />
    </template>
  </ConsoleShowcaseSection>
</template>
```

## When to use

- Use ConsoleShowcaseSection for a marketing band that plays a product scene under a section title.
- Showing the product itself on a landing page.
- A tour of three or four views of one screen.

## When not to use

- For a screenshot with copy beside it: use `MediaSplitSection`.
- For code: use `FeatureScrollSection` (a step with `code`) or `CliTerminalSection`.

## Do

- Two to four tabs, each a different view, labelled with one word.
- Crop the scene only to remove empty space at its bottom (0.1–0.3).

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `actions` was removed: pass the first action as primaryAction and the second as secondaryAction (same { label, href, trailing?, target?, variant? } shape); a third action has no slot, put it in the page instead.
- `kind` is now `variant`.
- `titleKind` is now `titleAlign`.
- `titleVariant` is now `titleAlign`.

## Related

- `ConsoleMockup`: the console scenes it frames.
- `ToggleGroup`: the tab control.
- `Texture`, `RegistrationFrame`, `ModuleHeader`.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `'console' \| 'diagram'` | `'console'` | What the panel frames: `console` crops and fades a console mock at a fixed aspect, `diagram` lets a scene keep its own height. |
| `titleAlign` | `'start' \| 'center' \| 'split'` | `'center'` | Layout of the headline block. |
| `titlePadding` | `'small' \| 'medium'` | `'medium'` | Vertical padding of the headline block. |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | Step of the headline on the heading scale. |
| `anchor` | `string` | `''` | In-page id set on the band so a hash link can target it. |
| `eyebrow` | `string` | `''` | Eyebrow above the title. |
| `title` | `string` | `''` | Headline of the band, rendered as its `h2`. |
| `description` | `string` | `''` | One or two sentences under the headline. |
| `texture` | `'dots' \| 'grid' \| 'lines' \| 'dither' \| 'pixelate' \| 'none'` | `'pixelate'` | Texture the panel is grounded with. |
| `textureFade` | `'none' \| 'top' \| 'bottom' \| 'left' \| 'right' \| 'edges' \| 'vignette'` | `'top'` | Axis the texture fades out along. |
| `tabs` | `ConsoleShowcaseSectionTab[]` | `[]` | Tabs over the frame, each `{ value, title }`; each plays its own beat of the scene. |
| `tabsAriaLabel` | `string` | `''` | Accessible name of the tab control; empty uses the built-in "Console views". |
| `crop` | `number` | `0` | Share of the scene height clipped off its bottom, from 0 to 0.5, from the medium breakpoint up. |
| `primaryAction` | `ConsoleShowcaseSectionAction` | `undefined` | First button under the headline, `secondary`; `{ label, href, trailing?, target? }`. Shown only with a label and a link. |
| `secondaryAction` | `ConsoleShowcaseSectionAction` | `undefined` | Second button under the headline, `outline`; same shape. Shown only with a label and a link. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `scene` | `{ tab: string | undefined }` \| The scene the band presents; `tab` is the selected tab value (undefined without tabs). |

## Assets

- Backdrops: every valid name is in [backdrops.md](../foundations/backdrops.md) (MCP `list_assets({ kind: "backdrops" })`). An unknown variant falls back to the component default.

## States

- `data-variant` mirrors `variant`.
- The first tab is selected on render, and again when the selected one leaves `tabs`.

- Only the `console` panel paints the texture: `variant="diagram"` draws its scene on the plain canvas and keeps its bottom padding at every width, so a chart, diagram or any page-JSON content scene never sits on the dots or on the band edge. A scene that is not a console window takes `variant="diagram"`.

## Accessibility

- A `section` named by its title.
- A button whose `target` is `_blank` is named by its label followed by the locale's `common.newTab` words, so it says it opens a new tab.
- Tabs are a `ToggleGroup` (radio group) named by `tabsAriaLabel` or "Console views"; arrow keys move between them. On a coarse pointer each tab's hit area is at least 44 × 44 px.
- The scene supplies its own accessible content (a mock is usually `aria-hidden` with a description in the copy).

## Right-to-left

- Icons: none mirrored.
- Keyboard: unchanged.

## Responsive

- Below medium the console scene is square and uncropped; from medium it is 1.9:1 with the crop applied. Below medium a diagram scene takes its own height; from medium its frame is at least `--size-96` tall.
- No horizontal scroll at 320 px.
- The tab control is the large `ToggleGroup` from 25rem and the medium one below it (a 390 px phone); every option keeps its 44 px touch hit area. Below 40rem it spans the full width as a grid instead of a wrapping row: up to three views sit in one row whose columns size to their labels and share the free space, four or more in two equal columns (an odd last view spans both), so no view is ever left alone on a stretched row. A label too long for its column wraps between words, never inside one.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `consoleShowcaseSection.views` | `Console views` | `tabsAriaLabel` |

- Every other string is marketing copy passed through props.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Variants

#### Default

Use `variant="console"` (the default) to show a product in its console: a ConsoleMockup screen in the framed panel with three tabs, where the scene slot receives the selected tab and shows that widget. The bottom fifth is cropped and faded from the medium breakpoint up.

File: `examples/console-showcase-section/default.vue`

#### Diagram

Use `variant="diagram"` for a diagram or any scene that is not a console window: the scene keeps its own height, centered on the plain canvas with no texture, with an action under the title instead of tabs.

File: `examples/console-showcase-section/diagram.vue`

### Sizes

#### Sizes

The whole `size` scale side by side, to pick the step of the headline above the console: `small` for a band deep in a page, `medium` (the default) for most bands, and `large` for the band that opens a page. Only the header steps; the console window keeps its width.

File: `examples/console-showcase-section/sizes.vue`
