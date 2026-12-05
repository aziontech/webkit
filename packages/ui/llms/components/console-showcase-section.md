# Console Showcase Section

> A full-width framed panel that presents a product scene (a console mock or a diagram) under a section title, on a texture, with optional tabs that each play one beat of the scene. The scene is a slot: the page passes a `ConsoleMockup` or a diagram and reads the selected tab from the slot scope. In `console` variant the scene keeps a 1.9:1 aspect and can be cropped and faded at the bottom. From the design sample's site `ConsoleShowcaseSection`.

- Import: `import ConsoleShowcaseSection from '@aziontech/ui/console-showcase-section'`
- Category: section · Surface: site · Structure: monolithic
- API as JSON: [console-showcase-section.json](console-showcase-section.json)

## When to use

- Use ConsoleShowcaseSection for a marketing band that plays a product scene under a section title.
- Showing the product itself on a landing page.
- A tour of three or four views of one screen.

## Do

- Two to four tabs, each a different view, labelled with one word.
- Crop the scene only to remove empty space at its bottom (0.1–0.3).

## Don’t

- For a screenshot with copy beside it — use `MediaSplitSection`.
- For code — use `FeatureScrollSection` (a step with `code`) or `CliTerminalSection`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- `ConsoleMockup` — the console scenes it frames.
- `ToggleGroup` — the tab control.
- `Texture`, `RegistrationFrame`, `ModuleHeader`.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `variant` | `'console' \| 'diagram'` | `'console'` | false | What the panel frames: `console` crops and fades a console mock at a fixed aspect, `diagram` lets a scene keep its own height. |
| `titleAlign` | `ModuleHeaderAlign` | `'center'` | false | Layout of the headline block. |
| `titlePadding` | `ModuleHeaderPadding` | `'medium'` | false | Vertical padding of the headline block. |
| `size` | `ModuleHeaderSize` | `'medium'` | false | Step of the headline on the heading scale. |
| `anchor` | `string` | `''` | false | In-page id set on the band so a hash link can target it. |
| `eyebrow` | `string` | `''` | false | Eyebrow above the title. |
| `title` | `string` | `''` | false | Headline of the band, rendered as its `h2`. |
| `description` | `string` | `''` | false | One or two sentences under the headline. |
| `texture` | `TextureVariant` | `'pixelate'` | false | Texture the panel is grounded with. |
| `textureFade` | `TextureFade` | `'top'` | false | Axis the texture fades out along. |
| `tabs` | `ConsoleShowcaseSectionTab[]` | `[]` | false | Tabs over the frame, each `{ value, title }`; each plays its own beat of the scene. |
| `tabsAriaLabel` | `string` | `''` | false | Accessible name of the tab control; empty uses the built-in "Console views". |
| `crop` | `number` | `0` | false | Share of the scene height clipped off its bottom, from 0 to 0.5, from the medium breakpoint up. |
| `primaryAction` | `ConsoleShowcaseSectionAction` | `undefined` | false | First button under the headline, `secondary`; `{ label, href, trailing?, target? }`. Shown only with a label and a link. |
| `secondaryAction` | `ConsoleShowcaseSectionAction` | `undefined` | false | Second button under the headline, `outline`; same shape. Shown only with a label and a link. |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `scene` | `{ tab: string | undefined }` \| The scene the band presents; `tab` is the selected tab value (undefined without tabs). |

## Assets

- Backdrops: every valid name is in [backdrops.md](../foundations/backdrops.md) (MCP `list_assets({ kind: "backdrops" })`). An unknown variant falls back to the component default.

## States

- `data-variant` mirrors `variant`.
- The first tab is selected on render.
- `--console-mockup-fade-start` / `--console-mockup-fade-end` are set for a `ConsoleMockup` scene when cropped.

- Only the `console` panel paints the texture (RV-T2-1): `variant="diagram"` draws its scene on the plain canvas and keeps its bottom padding at every width, so a chart, diagram or any page-JSON content scene never sits on the dots or on the band edge. A scene that is not a console window takes `variant="diagram"`.

## Accessibility

- A `section` named by its title.
- A button whose `target` is `_blank` is named by its label followed by the locale's `common.newTab` words, so it says it opens a new tab.
- Tabs are a `ToggleGroup` (radio group) named by `tabsAriaLabel` or "Console views"; arrow keys move between them. On a coarse pointer each tab's hit area is at least 44 × 44 px.
- The scene supplies its own accessible content (a mock is usually `aria-hidden` with a description in the copy).

## Right-to-left

- Layout: logical utilities only (`ps-*`, `border-e`, `ms-*`).
- Icons: none mirrored.
- Keyboard: unchanged.

## Internationalization

| Key                            | English source  | Override prop   |
| ------------------------------ | --------------- | --------------- |
| `consoleShowcaseSection.views` | `Console views` | `tabsAriaLabel` |

- Every other string is marketing copy passed through props.

## Responsive

- Below medium the console scene is square and uncropped; from medium it is 1.9:1 with the crop applied. Below medium a diagram scene takes its own height; from medium its frame is at least `--size-96` tall.
- No horizontal scroll at 320 px.
- The tab control is the large `ToggleGroup` from 25rem and the medium one below it (a 390 px phone); every option keeps its 44 px touch hit area. Below 40rem it spans the full width as a grid instead of a wrapping row: up to three views sit in one row whose columns size to their labels and share the free space, four or more in two equal columns (an odd last view spans both), so no view is ever left alone on a stretched row. A label too long for its column wraps between words, never inside one.

## Examples

### Default

```vue
<script setup>
  import ConsoleMockup from '@aziontech/ui/console-mockup'
  import ConsoleShowcaseSection from '@aziontech/ui/console-showcase-section'

  const tabs = [
    { value: 'workloads-list', title: 'Workloads' },
    { value: 'workload-deployments', title: 'Deployments' },
    { value: 'workload-deploy-logs', title: 'Logs' }
  ]
</script>

<template>
  <ConsoleShowcaseSection
    eyebrow="Console"
    title="One console for every workload"
    description="Deploy, observe and secure from the same place."
    :tabs="tabs"
    :crop="0.2"
  >
    <template #scene="{ tab }">
      <ConsoleMockup :name="tab ?? 'workloads-list'" />
    </template>
  </ConsoleShowcaseSection>
</template>
```

### Diagram

```vue
<script setup>
  import ConsoleShowcaseSection from '@aziontech/ui/console-showcase-section'
  import Illustration from '@aziontech/ui/illustration'
</script>

<template>
  <ConsoleShowcaseSection
    variant="diagram"
    title="Requests take the shortest path"
    :primary-action="{ label: 'See the network', href: '/network', trailing: true }"
  >
    <template #scene>
      <Illustration
        name="global-network"
        aria-label="Requests routed to the nearest location"
        class="max-w-(--container-lg)"
      />
    </template>
  </ConsoleShowcaseSection>
</template>
```
