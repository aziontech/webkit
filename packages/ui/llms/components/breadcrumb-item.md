---
title: "Breadcrumb Item"
description: "Single segment in a breadcrumb trail."
import: "@aziontech/ui/breadcrumb-item"
structure: monolithic
stability: ga
url: https://design.azion.run/components/breadcrumb#breadcrumb-item
md_url: https://design.azion.run/components/breadcrumb-item.md
json_url: https://design.azion.run/components/breadcrumb-item.json
---

# Breadcrumb Item

> Single segment in a breadcrumb trail. Ancestor segments use muted label text and optional leading icon; the current page uses default text. Hover and focus-visible states match the Azion UI navigation pattern (ghost overlay + focus ring).

- Import: `import BreadcrumbItem from '@aziontech/ui/breadcrumb-item'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [breadcrumb-item.json](breadcrumb-item.json)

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

## When to use

- Use Breadcrumb.Item only as a part of Breadcrumb; for the page trail itself use Breadcrumb.
- Composing a breadcrumb trail by hand inside `Breadcrumb.List`, one segment per ancestor plus the current page.
- A single ancestor or current-page segment that must match the breadcrumb's muted / current styling and focus ring.

## When not to use

- The whole trail is known as data: use `breadcrumb` with `items`, which renders the segments for you.
- It is a standalone text link in content or a page footer: use `link`.
- It is a navigation row in an app menu: use `sidebar-menu`.

## Do

- Set `active` on the last segment only; it renders a `span` with `aria-current="page"`, drops out of the tab order and ignores `href`.
- Pass a real `href` on every ancestor that has a page. An ancestor with no page of its own (a menu group) takes no `href`: the segment renders as plain text, outside the tab order, and emits no `click`.
- Use `show-icon` together with `icon` (an Azion icon class; empty shows `az az-box`); `icon` alone renders nothing.
- `disabled` suppresses the `click` emit and removes the segment from the tab order; prefer omitting an unreachable ancestor over disabling it.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `current` is now `active`.

## Related

- [breadcrumb](breadcrumb.md): the trail root; renders `breadcrumb-item` for each entry of `items` and re-exports it as `Breadcrumb.Item`.
- [link](link.md): a general-purpose link without the segment's ghost hover and current-page treatment.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `''` | Visible segment label. |
| `href` | `string` | `''` | Destination when the segment is a link (ignored when `active` is true); empty renders the segment as plain text. |
| `active` | `boolean` | `false` | Marks the current page (last segment); renders as span with `aria-current="page"`. |
| `showIcon` | `boolean` | `false` | When true, renders a leading icon before the label. |
| `icon` | `string` | `''` | Azion icon class for the leading icon when `showIcon` is true; empty shows `az az-box`. |
| `disabled` | `boolean` | `false` | Disables interaction and applies disabled tokens. |

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `click` | `(event: MouseEvent, item: { label: string; href: string })` | Fires when the segment's link is activated (the `active` segment and one with no `href` render a non-interactive `span`). `item` carries the segment's `label` and `href`. |

## States

- Visual states: `default`, `hover`, `focus-visible`, `disabled`
- `data-active` mirrors the `active` prop
- `data-inert` marks a segment with no usable `href`: a `span` in the muted color, with no hover, press or touch target
- `data-disabled` mirrors the `disabled` prop; a disabled segment has no `href`, so neither a click, a middle click nor the browser's link menu can open it

## Accessibility

- Keyboard map: `Tab` focuses link segments; `Enter` activates.
- ARIA: current segment uses `aria-current="page"`; disabled segments use `role="link"` (the anchor has no `href`) and `aria-disabled="true"`.
- Unsafe `href` (`javascript:`, `data:`, any non-web scheme, `//host`): the segment renders as plain text.

## Right-to-left

- Icons: a directional glyph passed to `icon` (chevrons, angles, arrows, carets, `sign-in`/`sign-out`, `reply`, `undo`: the list in `utils/directional-icons.ts`) gets `rtl:-scale-x-100`; external-link arrows, media and brand glyphs do not mirror.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it for every ancestor of the current page in a trail: a link with a muted label that goes back up one level.

File: `examples/breadcrumb-item/default.vue`

### States

#### Active

Use `active` on the last segment, the page you are on. It renders a span with `aria-current="page"` and the default text colour instead of the muted one, so it reads as where you are, not as a link.

File: `examples/breadcrumb-item/active.vue`

#### Disabled

Use `disabled` when an ancestor exists but cannot be opened, such as a level the person has no access to. Interaction is blocked and the disabled tokens apply.

File: `examples/breadcrumb-item/disabled.vue`

### Icons

#### With icon

Use `show-icon` when a segment names a kind of resource that has its own glyph: the icon sits before the label. `icon` takes an Azion icon class.

File: `examples/breadcrumb-item/with-icon.vue`

### Compositions

#### With switcher

Use it when a crumb opens a picker, such as the environment of an application: the crumb is a small ghost Select with a search field and an Add environment action in its footer.

File: `examples/breadcrumb-item/with-switcher.vue`
