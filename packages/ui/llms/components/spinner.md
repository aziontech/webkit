---
title: Spinner
description: "Use Spinner only for an inline busy mark in a row, log line or custom control that has no loading prop; buttons use their own `loading`, a loading region with a known shape uses Skeleton, and measurable work uses Prog…"
import: "@aziontech/ui/spinner"
structure: monolithic
stability: ga
url: https://design.azion.run/components/spinner
md_url: https://design.azion.run/components/spinner.md
json_url: https://design.azion.run/components/spinner.json
---

# Spinner

> Use Spinner only for an inline busy mark in a row, log line or custom control that has no loading prop; buttons use their own `loading`, a loading region with a known shape uses Skeleton, and measurable work uses Progress. A small rotating mark that says work is in progress, for a row, a log line or a custom control that has no loading state of its own. It is decorative by default; with an `aria-label` it becomes a `status` region that announces the work, and it stops rotating under reduced motion.

- Import: `import Spinner from '@aziontech/ui/spinner'`
- Classes on the tag: any class is accepted (style seam: this component is built to be personalized).
- API as JSON: [spinner.json](spinner.json)

## Usage

```vue
<script setup>
  import Spinner from '@aziontech/ui/spinner'
</script>

<template>
  <Spinner class="size-4" />
  
  <Spinner
    class="size-4"
    aria-label="Loading"
  />
</template>
```

## When to use

- An inline busy mark inside a row, log line or custom control that has no loading state of its own.
- A small in-progress indicator next to text in a toast or status row.

## When not to use

- A button waiting on its action: set `loading` on `button`, `icon-button` or `highlight-button`.
- Content that is still loading: use `skeleton`.
- Progress you can measure: use `progress`.
- A status with a color and a label: use `status-indicator`.

## Do

- Its one prop is `ariaLabel`: size it with a `size-*` class (`size-3`, `size-4`) and color it through the inherited text color (it strokes `currentColor`).
- `class` on its tag is its sizing API, not a restyle: the spec is a `style_seam`, so `azion-ui/no-style-override` accepts `<Spinner class="size-4" />`. Keep the class to a `size-*` and, when it must differ from the surrounding text, a text color token.
- Without `aria-label` it is `aria-hidden`: announce the busy state on the surrounding element (`aria-busy`, a live region or visible text). A standalone Spinner that is the only sign of the wait sets `aria-label` (`aria-label="Loading"`); it then renders `role="status"` with that name, so the wait is announced. Do not set it inside a control that already announces its own busy state (a `loading` button).
- The spin stops under reduced motion, so pair it with text when the wait matters.

## Related

- [skeleton](skeleton.md): reserves the shape of content while it loads.
- [progress](progress.md): determinate progress.
- [button](button.md): renders a Spinner itself when `loading` is set.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `ariaLabel` | `string` | `''` | Accessible name; when set the spinner renders role status with this name, otherwise it stays aria-hidden. Size and color come through `class`. |

## States

- Visual states: `default`, `hover`, `focus-visible`, `active`, `disabled`

## Accessibility

- Keyboard map: `Tab` focuses; `Enter`/`Space` activates; `Escape` closes overlays where applicable.
- ARIA: `aria-hidden="true"` by default (decorative, the surrounding element announces the wait); with `ariaLabel` set, `role="status"` and `aria-label` instead. Not focusable.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it on its own to show that something is loading: named Loading, so it renders role status and assistive technology announces it. Sized with `size-4` and coloured through `currentColor`.

File: `examples/spinner/default.vue`

### Sizes

The spinner scales with the theme `size-*` utilities applied through `class`, and its colour inherits from the parent. Leave it unnamed inside a control that already says it is busy, such as a button: it then stays hidden from assistive technology.

File: `examples/spinner/sizes.vue`
