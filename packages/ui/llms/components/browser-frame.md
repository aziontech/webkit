---
title: "Browser Frame"
description: "A browser window that renders live Azion UI components inside a viewport of its own, so a page or example can show a real screen at a real device size (desktop, tablet or mobile) and resize it by hand."
import: "@aziontech/ui/browser-frame"
structure: monolithic
stability: ga
url: https://design.azion.run/components/browser-frame
md_url: https://design.azion.run/components/browser-frame.md
json_url: https://design.azion.run/components/browser-frame.json
---

# Browser Frame

> A browser window that renders live Azion UI components inside a viewport of its own, so a page or example can show a real screen at a real device size (desktop, tablet or mobile) and resize it by hand. The default slot is teleported into an internal `iframe`, which gives the content a true width × height viewport: CSS breakpoints fire against the frame's simulated width, viewport units resolve against its simulated height, and content taller than the viewport scrolls inside it like a page. When the simulated width is wider than the space available, the frame scales the whole viewport down to fit instead of clamping it. The chrome's window dots, address and size readout are decoration; its one control is a copy button inside the address bar, and the frame's other controls are the resize handles on its right edge, bottom edge and bottom-right corner.

- Import: `import BrowserFrame from '@aziontech/ui/browser-frame'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app
- API as JSON: [browser-frame.json](browser-frame.json)

On this page: [Usage](#usage) · [When to use](#when-to-use) · [When not to use](#when-not-to-use) · [Do](#do) · [Related](#related) · [API](#api) · [v-model](#v-model) · [States](#states) · [Accessibility](#accessibility) · [Right-to-left](#right-to-left) · [Examples](#examples)

## Usage

```vue
<script setup>
  import { ref } from 'vue'
  import BrowserFrame from '@aziontech/ui/browser-frame'
  import ModuleHeader from '@aziontech/ui/module-header'
  import Button from '@aziontech/ui/button'

  const width = ref(768)
  const height = ref(1024)
</script>

<template>
  <BrowserFrame
    v-model:width="width"
    v-model:height="height"
    address="https://www.azion.com/en/pricing"
    aria-label="Pricing page at tablet size"
  >
    <ModuleHeader title="Pricing that scales with you" />
    <Button label="Start for free" />
  </BrowserFrame>
</template>
```

## When to use

- Use BrowserFrame to run real components inside a resizable device viewport (docs, examples); for a screenshot or clip in documentation use DocFrame, for third-party iframe content use Embed.
- Showing a real screen: a site band, a console page, a template, built from Azion UI components, at a device size you choose.
- Letting a reader drag a layout from desktop to tablet to mobile to see how it responds, on a documentation page.
- Pinning a composed example to a device size (`v-model:width` + `v-model:height`) so an example or page always shows the tablet or mobile layout.
- Showing that a result lives at a URL (a deployed site, a preview link) by setting `address`.

## When not to use

- For a static screenshot or clip in documentation: use `doc-frame`.
- For third-party content loaded from another origin: use `embed`.
- For a mock of the Azion console's own shell on a marketing band: use the console shell mockup the page composes; it draws the console chrome and staggers its parts.
- For content whose layout depends on an overlay (`dialog`, `drawer`, a dropdown panel) or a JS breakpoint composable: those still read the outer page (see States), so the frame cannot show them at the simulated size.
- For a framed page section or grid cell: use `registration-frame`.
- In a docs Markdown page or the site's page JSON. BrowserFrame is app-only (rule `azion-ui-content-channels`): it wraps a live Vue page in a resizable viewport, which neither Markdown nor page JSON can carry. A docs page writes `<Frame>` around a screenshot (`DocFrame`); a site band frames a scene or a `ConsoleMockup` itself.

## Do

- Compose the default slot exactly as the screen would be composed in an app: the frame mirrors the page's stylesheets and theme into its viewport, so no extra wiring or classes are needed.
- Pin the device the example is about with `v-model:width` and `v-model:height` (`375 × 812` mobile, `768 × 1024` tablet, `1280 × 800` desktop); leave `width` unset to fill the container.
- Give the frame an `ariaLabel` that names what is shown (`Pricing page at tablet size`); it becomes the viewport's accessible name.
- Viewport-height units (`h-screen`, `min-h-dvh`) in slot content resolve against the simulated height, so a full-height shell renders as it would on the device.
- Do not add controls to the chrome: the address's copy button and the resize handles are the frame's only controls. Interactive content belongs in the default slot.

## Related

- [doc-frame](doc-frame.md): the documentation figure frame for stills and clips; no live viewport.
- [embed](embed.md): a titled `iframe` for another origin's document; `browser-frame` renders our own components.
- [registration-frame](registration-frame.md): the page's registration frame (hairlines + corner marks), not a window.
- [copy-button](copy-button.md): the clipboard control the address bar composes; reach for it directly to copy any other value.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `address` | `string` | `''` | Read-only URL shown in the chrome's address bar; the address bar is not rendered when empty. |
| `minWidth` | `number` | `320` | Smallest viewport width the resize handles can reach, in pixels. |
| `maxWidth` | `number` | `1920` | Largest viewport width the resize handles can reach, in pixels; widths wider than the container are scaled down to fit. |
| `minHeight` | `number` | `320` | Smallest viewport height the resize handles can reach, in pixels. |
| `maxHeight` | `number` | `1440` | Largest viewport height the resize handles can reach, in pixels. |
| `ariaLabel` | `string` | `''` | Accessible name of the viewport; when empty it falls back to `address`, then to `Preview`. |
| `copyAriaLabel` | `string` | `''` | Accessible name of the address bar's copy button. Empty uses the locale catalog (`Copy address`). |
| `widthHandleAriaLabel` | `string` | `''` | Accessible name of the right-edge width handle. Empty uses the locale catalog (`Resize preview width`). |
| `heightHandleAriaLabel` | `string` | `''` | Accessible name of the bottom-edge height handle. Empty uses the locale catalog (`Resize preview height`). |

Two-way values (`v-model:width`, `v-model:height`) are in [v-model](#v-model).

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The live content, teleported into the frame's viewport `iframe` once it is ready. Renders client-side only. |

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model:width` | `number` | `undefined` | `update:width` | Simulated viewport width in pixels via `defineModel('width')`. Undefined fills the container; the width and corner handles write a number, clamped to `minWidth`…`maxWidth`, on every resize step. Works controlled or uncontrolled. |
| `v-model:height` | `number` | `800` | `update:height` | Simulated viewport height in pixels via `defineModel('height', { default: 800 })`. The height and corner handles write a number, clamped to `minHeight`…`maxHeight`, on every resize step. Works controlled or uncontrolled. |

## States

The frame is static apart from its resize handles.

- **Breakpoints.** CSS media queries and viewport units in the content resolve against the viewport's width and height. JS breakpoint reads (`matchMedia` in a composable) and overlays that teleport to the document `body` still resolve against the host page: a documented limit, not a bug.
- **Size.** The viewport renders at the effective width (`width` when set, otherwise the container's width) and at `height`. Content taller or wider than the viewport scrolls inside the `iframe`'s own document, exactly as a page scrolls in a browser.
- **Scale.** When the effective width exceeds the container, the viewport is scaled down by `container / effective` on both axes, and the frame's on-page height is `height × scale`. A frame narrower than its container is centered in it.
- **Resizing.** Three handles resize the viewport:
  - the **width handle** on the right edge writes `width`;
  - the **height handle** on the bottom edge writes `height`; it sits in a 24px strip the frame reserves under the viewport (`pb-6`), so its grip never covers the preview's last line;
  - the **corner handle** at the bottom-right writes both at once. Pointer drags use pointer capture. A width drag moves the right edge under the pointer (the frame is centered, so the width changes by twice the pointer's travel) and is clamped to `minWidth` and the container width; a height drag follows the pointer's travel divided by the current scale and is clamped to `minHeight`…`maxHeight`. The keyboard reaches up to `maxWidth` / `maxHeight`. While any handle is dragged the root sets `data-resizing` and the content ignores the pointer.
- **Size readout.** While any handle is dragged or focused, the chrome shows the viewport size (`768 × 1024`) at its trailing end; it is hidden otherwise.
- **Scaled.** The root sets `data-scaled` while the viewport is scaled below 1.
- **Address.** Rendered only when `address` is non-empty, centered in the chrome as a compact, fully rounded pill up to `--container-xs` wide and exactly as tall as the small copy button (28px), which sits flush at its trailing end, never overlapping the window dots or the readout. The pill is filled with the skeleton placeholder fill (static: no sweep) and edged with a muted hairline. Its text is set in the monospace code label and centered in the space left of the copy button and stays on one line: a long address scrolls sideways inside the pill, under a fade on the edge that hides more, while the copy button stays still (the `CopyTextValue` part of CopyText).
- **Copy.** The address bar's trailing end composes the package's `CopyButton` (`variant="ghost"`, `size="small"`) with `value` = the full `address`; its copied feedback is the `CopyButton`'s own.
- **Test ids.** Root fallback `browser-frame` (consumer override wins); `${testId}__address`, `${testId}__viewport` (the `iframe`), `${testId}__copy`, `${testId}__width-handle`, `${testId}__height-handle`, `${testId}__corner-handle`.
- **Composable.** The document mirroring and teleport target live in a co-located lifecycle composable, `composables/use-frame-document.ts`, that disconnects every observer on scope dispose.

## Accessibility

- Keyboard map:
  - width handle: `ArrowLeft` / `ArrowRight` change the width by 10px, `Shift` + arrow by 100px, `Home` jumps to `minWidth`, `End` to `maxWidth`;
  - height handle: `ArrowUp` / `ArrowDown` change the height by 10px, `Shift` + arrow by 100px, `Home` jumps to `minHeight`, `End` to `maxHeight`;
  - the corner handle is pointer-only and not focusable: both of its axes are already reachable through the two keyboard handles;
  - the copy button is a normal tab stop before the handles and keeps `CopyButton`'s own keyboard behavior (`Enter` / `Space` copy);
  - the viewport's content is reached with `Tab` as part of the page's normal order.
- Single clicks (WCAG 2.5.7): a click on a handle, or `Space` on an edge handle, opens the [handle menu](dropdown-menu.md) (`<testid>__resize-menu`), 100 px a click: Wider, Narrower and Fit the space (back to the width of the container) on the width handle, Taller and Shorter on the height handle, all five on the corner. Fit the space leaves `width` undefined.
- ARIA:
  - width handle: focusable `role="separator"`, `aria-orientation="vertical"`, `aria-valuenow` (effective width), `aria-valuemin` (`minWidth`), `aria-valuemax` (`maxWidth`), `aria-valuetext` (`768 pixels wide`), `aria-controls` (the viewport id, from `useId()`), `aria-label` from `widthHandleAriaLabel`;
  - height handle: focusable `role="separator"`, `aria-orientation="horizontal"`, `aria-valuenow` (`height`), `aria-valuemin` (`minHeight`), `aria-valuemax` (`maxHeight`), `aria-valuetext` (`1024 pixels tall`), `aria-controls` (the viewport id), `aria-label` from `heightHandleAriaLabel`;
  - the corner handle, the window dots and the size readout are `aria-hidden="true"`; the chrome bar itself is not hidden, so the address reads as text and the copy button stays reachable, named by `copyAriaLabel`; an address longer than the pill is one more tab stop, a `group` named by the address, that the arrow keys scroll;
  - the `iframe` carries `title` from `ariaLabel` → `address` → `Preview`.

## Right-to-left

- Icons: none mirror.
- Keyboard: the width handle grows with `ArrowRight` and shrinks with `ArrowLeft` in reading order, swapped under `dir="rtl"` (`logicalArrowKey`).
- Pointer: the width drag delta is inverted under `rtl`.
- Scale: a viewport scaled down to fit scales from its inline-start top corner (`origin-top-left`, `rtl:origin-top-right`), the edge an over-wide box is laid out from, so the scaled preview stays inside its clip in both directions.
- User data: the address bar renders `dir="ltr"`: a URL always reads left to right.
- Viewport: the frame's document takes the `dir` and `lang` of the nearest ancestors that set them (a `ConfigProvider`, the page's `<html>`) and follows their changes, so the previewed screen mirrors and is read in the page's language.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use to show a real screen built from Azion UI components, such as a platform page, at the width of its container and the default 800-pixel height. Drag the right edge to change the width, the bottom edge to change the height, or the corner to change both, and the grid, the header and the closing band reflow.

File: `examples/browser-frame/default.vue`

### Sizes

#### Breakpoints

Use to show one screen at device sizes side by side: mobile (375 × 812), tablet (768 × 1024) and desktop (1280 × 800), each pinned with `width` and `height`. Mobile and tablet sit side by side on wide canvases and wrap below on narrow ones; the desktop frame takes its own row. Each viewport resolves its own breakpoints and scrolls its content inside, and a frame wider than its column is scaled down to fit instead of clamped.

File: `examples/browser-frame/breakpoints.vue`

### Content

#### Long address

Use when the address is a long URL in a narrow column, such as a deep documentation page. The address stays on one line and scrolls sideways inside the pill; the copy button stays still.

File: `examples/browser-frame/long-address.vue`
