---
title: "Scroll Area"
description: "Structural layout primitive for scrolling regions: native overflow with themed thin scrollbars and keyboard scrolling."
import: "@aziontech/ui/scroll-area"
structure: monolithic
stability: ga
url: https://design.azion.run/components/scroll-area
md_url: https://design.azion.run/components/scroll-area.md
json_url: https://design.azion.run/components/scroll-area.json
---

# Scroll Area

> Structural layout primitive for scrolling regions: native overflow with themed thin scrollbars and keyboard scrolling. With `fade`, the edges that still have content to scroll to fade out, each sized by the distance left on that side (capped at 64px or a sixth of the viewport), so a list reads as continuing past its frame. A sticky header inside the viewport keeps its full opacity; the top fade starts below it.

- Import: `import ScrollArea from '@aziontech/ui/scroll-area'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [scroll-area.json](scroll-area.json)

## Usage

```vue
<script setup>
  import ScrollArea from '@aziontech/ui/scroll-area'
</script>

<template>
  <ScrollArea
    aria-label="Recent activity"
    orientation="vertical"
    fade
    class="max-h-80"
  >
    <ul>
      <li>Deploy finalized</li>
      <li>Domain attached</li>
      <li>Cache purged</li>
    </ul>
  </ScrollArea>
</template>
```

## When to use

- A region that must scroll inside a bounded box: a navigation list, a panel body, a wide table (`orientation="horizontal"`), a code region (`orientation="both"`).
- A long list whose edges should fade while more content lies beyond them (`fade`).

## When not to use

- The region is one of several the reader resizes by dragging: use `resizable`, with a ScrollArea inside a pane if its content overflows.
- It is an application navigation rail: use `sidebar`, which already scrolls its items.
- It is a code sample: use `code-block`, which already scrolls its lines.

## Do

- Give it a bounded height, or a flex parent that constrains it. Without a limit the content never overflows and nothing scrolls.
- While its content overflows, the root is focusable (`tabindex` 0) and scrolls with the arrow keys, Page Up/Down and Home/End. When the content fits, or while it holds a control `Tab` reaches (a link, an enabled button or field, an element with `tabindex` 0, none of them with a negative `tabindex`, inside a closed `<details>` other than its `<summary>`, or hidden by CSS; through the shared `use-holds-tabbable`, whose first answer at mount reads attributes only and which checks rendering from the first resize tick on and whenever the content, a `style` or a `class` changes), the root drops its tab stop, so Tab goes straight to the first control inside and the browser scrolls it into view. Until the root has measured its content (the server markup, before hydration), it keeps the tab stop, so a prerendered region that overflows is never unreachable by keyboard. Set `aria-label` when no visible heading names the region.
- Pass `tabindex="-1"` only when the content is itself focusable and keyboard users can already reach all of it.
- Match `orientation` to the overflow axis: `vertical` clips horizontal overflow, and `horizontal` clips vertical overflow.

## Related

- [sidebar](sidebar.md): scrolls its navigation inside a built-in ScrollArea.
- [code-block](code-block.md): runs its code lines in a ScrollArea with `orientation="both"`.
- [resizable](resizable.md): draggable regions; each pane can hold a ScrollArea.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `orientation` | `'vertical' \| 'horizontal' \| 'both'` | `'vertical'` | Scroll direction: `vertical` (lists, sidebars), `horizontal` (wide tables), `both` for two-axis overflow. |
| `ariaLabel` | `string` | `''` | Accessible name when the region is not labelled by visible text; omit when content provides context. |
| `fade` | `boolean` | `false` | Fades the edges that still have content to scroll to, sized by the distance left on each side. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | — |

## States

- Visual states: `default`, `focus-visible` (while the viewport is a tab stop)
- `data-fade` is present while `fade` is on and at least one edge has content beyond it; the per-edge fade lengths are exposed as `--scroll-area-fade-top|bottom|left|right` on the root. The left and right lengths are physical edges, read from the viewport's computed direction: in right-to-left the start is the right edge, so at the start the left edge fades and the right edge does not.

## Accessibility

- Keyboard map: `Tab` reaches the viewport while it is a tab stop; on the focused viewport `ArrowUp`/`ArrowDown` scroll 40px and `PageUp`/`PageDown` one viewport height vertically, `Home`/`End` jump to the top/bottom, and `ArrowLeft`/`ArrowRight` scroll 40px horizontally, each only along an axis the `orientation` scrolls; keys pressed on a control inside are left to that control, and a key with `Alt`, `Ctrl` or `Meta` to the browser (`Alt` + `ArrowLeft` goes back).
- ARIA: the viewport sets only `aria-label` (from the prop), `tabindex`, and `role="region"` when `ariaLabel` is set (a name on a role-less `div` is not exposed; a named, focusable scroll region is the APG pattern). Every other consumer attribute (`role`, `aria-*`, `id`, listeners) is forwarded to it, so a log body can be `role="log"` with `aria-live`.
- Overscroll: the scroller holds only an axis it can scroll (`data-overscroll`, from `useOverscroll`), with `overscroll-behavior: none` on that axis: no bounce at its edges and no swipe passed to the page or the browser. The vertical axis is held only when nothing around the area scrolls, so a pull at its end still reaches the page.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use for a list or a log taller than its box, such as a deployment log: a vertical scroll region (`orientation="vertical"`, the default) sized via `class`, with a themed thin scrollbar.

File: `examples/scroll-area/default.vue`

### Layout

#### Horizontal

Use `orientation="horizontal"` for one row wider than its box, such as a strip of regions: the content scrolls along the inline axis only.

File: `examples/scroll-area/horizontal.vue`

#### Both

Use `orientation="both"` for content that overflows on both axes, such as a request log whose lines do not wrap.

File: `examples/scroll-area/both.vue`

### Behavior

#### Fade

Use `fade` to show that a list continues past its edge: only the edges that still have content fade out, and each fade grows with the distance left to scroll. Here on a vertical list and a horizontal row. The border sits on a wrapper so the fade never eats the frame.

File: `examples/scroll-area/fade.vue`
