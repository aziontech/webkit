---
name: breadcrumb-item
category: navigation
structure: monolithic
status: implemented
spec_version: 11
figma:
  url: https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=3374-6288
  node_id: 3374:6288
checksum: 7a95bd308d641268f58bcafcde01c61c26ed7b6f30add027c3743c1910858597
created: 2026-05-25
last_updated: 2026-12-28
---

# BreadcrumbItem — Component Spec

## Purpose

Single segment in a breadcrumb trail. Ancestor segments use muted label text and optional leading icon; the current page uses default text. Hover and focus-visible states match the Azion UI navigation pattern (ghost overlay + focus ring).

## When to use

- Use Breadcrumb.Item only as a part of Breadcrumb; for the page trail itself use Breadcrumb.
- Composing a breadcrumb trail by hand inside `Breadcrumb.List`, one segment per ancestor plus the current page.
- A single ancestor or current-page segment that must match the breadcrumb's muted / current styling and focus ring.

## When NOT to use

- The whole trail is known as data: use `breadcrumb` with `items`, which renders the segments for you.
- It is a standalone text link in content or a page footer: use `link`.
- It is a navigation row in an app menu: use `sidebar-menu`.

## Related

- `breadcrumb`: the trail root; renders `breadcrumb-item` for each entry of `items` and re-exports it as `Breadcrumb.Item`.
- `link`: a general-purpose link without the segment's ghost hover and current-page treatment.

## Best practices

- Set `active` on the last segment only; it renders a `span` with `aria-current="page"`, drops out of the tab order and ignores `href`.
- Pass a real `href` on every ancestor that has a page. An ancestor with no page of its own (a menu group) takes no `href`: the segment renders as plain text, outside the tab order, and emits no `click`.
- Use `show-icon` together with `icon` (an Azion icon class; empty shows `az az-box`); `icon` alone renders nothing.
- `disabled` suppresses the `click` emit and removes the segment from the tab order; prefer omitting an unreachable ancestor over disabling it.

## Usage

```vue
<script setup>
  import BreadcrumbItem from '@aziontech/ui/breadcrumb-item'
</script>

<template>
  <BreadcrumbItem
    label="Applications"
    href="/applications"
    show-icon
    icon="az az-box"
  />
</template>
```

## Props

| Prop       | Type      | Default | Required | JSDoc                                                                                                            |
| ---------- | --------- | ------- | -------- | ---------------------------------------------------------------------------------------------------------------- |
| `label`    | `string`  | `''`    | false    | Visible segment label.                                                                                           |
| `href`     | `string`  | `''`    | false    | Destination when the segment is a link (ignored when `active` is true); empty renders the segment as plain text. |
| `active`   | `boolean` | `false` | false    | Marks the current page (last segment); renders as span with `aria-current="page"`.                               |
| `showIcon` | `boolean` | `false` | false    | When true, renders a leading icon before the label.                                                              |
| `icon`     | `string`  | `''`    | false    | Azion icon class for the leading icon when `showIcon` is true; empty shows `az az-box`.                          |
| `disabled` | `boolean` | `false` | false    | Disables interaction and applies disabled tokens.                                                                |

## Events

| Event   | Payload                                                      | Notes                                                                                                                                                                      |
| ------- | ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `click` | `(event: MouseEvent, item: { label: string; href: string })` | Fires when the segment's link is activated (the `active` segment and one with no `href` render a non-interactive `span`). `item` carries the segment's `label` and `href`. |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`, `hover`, `focus-visible`, `disabled`
- `data-active` mirrors the `active` prop
- `data-inert` marks a segment with no usable `href`: a `span` in the muted color, with no hover, press or touch target
- `data-disabled` mirrors the `disabled` prop; a disabled segment has no `href`, so neither a click, a middle click nor the browser's link menu can open it

## Motion & Animations

| Trigger      | Animation / Transition                                            | Token  | Reduced-motion fallback         |
| ------------ | ----------------------------------------------------------------- | ------ | ------------------------------- |
| state change | `transition-colors duration-moderate-01 ease-productive-entrance` | inline | `motion-reduce:transition-none` |

## Tokens

| Region                 | Token (TOKENS.md)       |
| ---------------------- | ----------------------- |
| typography             | `.text-label-lg`        |
| text (ancestor)        | `var(--text-muted)`     |
| text (current / hover) | `var(--text-default)`   |
| surface (focus)        | `var(--bg-mask)`        |
| border (focus)         | `var(--border-default)` |
| spacing gap | `var(--spacing-xs)` |
| padding x | `var(--spacing-xs)` |
| padding y | `var(--spacing-2xs)` |
| shape | `var(--shape-button)` |
| ring                   | `var(--ring-color)`     |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.2 AA)

- Visible focus: `focus-ring`
- Keyboard map: `Tab` focuses link segments; `Enter` activates.
- ARIA: current segment uses `aria-current="page"`; disabled segments use `role="link"` (the anchor has no `href`) and `aria-disabled="true"`.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons), including disabled state.
- `motion-reduce:transition-none` on color transitions.
- Touch target: a linked segment is drawn at its text size; on a coarse pointer an invisible `data-slot="touch-target"` span extends its hit area to 44 × 44 px.
- Unsafe `href` (`javascript:`, `data:`, any non-web scheme, `//host`): the segment renders as plain text.

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Icons: a directional glyph passed to `icon` (chevrons, angles, arrows, carets, `sign-in`/`sign-out`, `reply`, `undo`: the list in `utils/directional-icons.ts`) gets `rtl:-scale-x-100`; external-link arrows, media and brand glyphs do not mirror.
- Keyboard: no horizontal arrow-key logic.
- User data: none.

## Examples

- Default
- Active
- WithIcon
- Disabled
- WithSwitcher — justification: a crumb slot holds a ghost small Select that opens a searchable picker with an add action; no prop of the item shows it.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
