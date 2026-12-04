# Breadcrumb

> Shows the page hierarchy so users can navigate back to parent views. Composes `BreadcrumbList`, `BreadcrumbItem`, and `BreadcrumbSeparator` (chevron). Accepts an `items` array for the common case or slot composition for custom layouts. Reference: PrimeNG Breadcrumb (adapted to Azion UI tokens).

- Import: `import BreadcrumbRoot from '@aziontech/ui/breadcrumb-root'`
- Compound import (dot notation, not tree-shakeable): `import Breadcrumb from '@aziontech/ui/breadcrumb'`
- Category: navigation · Surface: app · Structure: composition
- API as JSON: [breadcrumb.json](breadcrumb.json)

## When to use

- Use Breadcrumb (with `items`, or Breadcrumb.Item parts) for the page trail.
- A page sits two or more levels deep and the reader needs a way back to its parents (resource detail under a list, a settings sub-page).
- The trail is known as data — pass `items` and let the component render the segments, separators and the fold when the segments do not fit its own box.
- The trail needs a custom layout the `items` array cannot express — compose `Breadcrumb.List`, `Breadcrumb.Item` and `Breadcrumb.Separator` in the default slot.

## Do

- Prefer `items`; only `items` mode folds segments into an overflow menu when they do not fit its own box. The default slot renders only when `items` is empty, and a hand-composed trail never collapses.
- Let the last entry be the current page — it is treated as current unless its `active` is set to `false`; give every ancestor an `href`.
- Handle routing in `@navigate`, which receives `(event, href)` for ancestor segments; call `event.preventDefault()` when a client-side router takes over.
- **Vue Router:** a segment has no `to`; put the route's path in `href` (for a named route, `router.resolve(to).href`) and write `@navigate="(event, href) => { event.preventDefault(); router.push(href) }"`. The segment stays a real link, so open-in-new-tab keeps working; leave a modified click (Ctrl, ⌘, Shift, middle button) to the browser.
- In slot mode, wrap each `Breadcrumb.Item` in an `li`: `Breadcrumb.List` is an `ol` and the item renders an `a` / `span`, while `Breadcrumb.Separator` is already an `li`.

## Don’t

- It is the app's primary navigation → use `navigation-menu` or `sidebar` with `sidebar-menu`.
- It moves between sibling views of the same page → use `tabs`.
- It is the previous / next pair at the end of a docs page → use `doc-previous-next`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [breadcrumb-item](breadcrumb-item.md) — the single segment this component renders; use it alone only inside a hand-composed trail.
- [navigation-menu](navigation-menu.md) — top-level navigation with dropdown panels, not a location trail.
- [link](link.md) — a standalone link; a breadcrumb segment is a link with the trail's muted / current styling.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `items` | `BreadcrumbItemData[]` | `() => []` | false | Ordered path segments; the last entry is treated as the current page when `active` is omitted on that entry. |
| `ariaLabel` | `string` | `''` | false | Accessible name of the navigation landmark; empty uses the locale catalog (`Breadcrumb`). |

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `navigate` | `(event: MouseEvent, href: string)` | Fires when an ancestor segment is activated. `event` is the activation event; `href` is the segment's destination. |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | Custom composition (`BreadcrumbList` + items + separators). Used when `items` is empty. |

## Sub-component imports

- `@aziontech/ui/breadcrumb-item`

## Sub-components

- `breadcrumb.vue` — Root `<nav>` with `aria-label` from `ariaLabel`, or the locale catalog (`Breadcrumb`) when empty; a consumer `aria-label` lands on the prop and wins.
- `breadcrumb-list.vue` — Ordered list wrapper (`<ol>`) for segments.
- `breadcrumb-item/breadcrumb-item.vue` — `Breadcrumb.Item`, the segment control; it lives in this component's folder and keeps its flat export `@aziontech/ui/breadcrumb-item`.
- `breadcrumb-separator.vue` — Decorative chevron between segments (`aria-hidden`).

## States

- Visual states: inherited from `BreadcrumbItem` (default, hover, focus-visible, disabled)
- Last segment in `items` is current when its `active` is not explicitly `false`

#### Responsive contract

- The trail is always a **single row**. A segment wider than the space available shrinks and ellipsizes its label; the current (last) segment gives way first, down to a 2.5rem floor, so the parent link stays readable (the current page is also the page title); a trail that still does not fit scrolls horizontally. It never wraps to a second line and never extends past its container.
- **`items` mode** additionally folds when its segments do not fit the `nav`'s own width (a `ResizeObserver` on the landmark, so a breadcrumb in a narrow panel or drawer folds on a wide screen too, and unfolds when its box grows). It folds one step at a time and stops at the first step that fits: every segment; then the first segment, an overflow menu holding the segments between, the parent and the current page; then the overflow menu, the parent and the current page; then the overflow menu holding every ancestor and the current page. A step fits when no ancestor label is cut; the current page may truncate only once the parent is the one ancestor left, so the way back stays readable. The overflow entries are links (`href`) inside the menu, so they navigate natively, open in a new tab, and still emit `navigate`. The fit is owned by the component's own `use-breadcrumb-collapse` composable.
- **Slot (hand-composed) mode** keeps every segment it was given, since the root cannot know which of the consumer's children are middle segments, so on a narrow screen it degrades through the single-row rules above rather than through a collapse.
- Server render and hydration: the fold measures the `nav` only after mount (`use-breadcrumb-collapse` measures in `onMounted`, then follows a `ResizeObserver`), so the server HTML and the first client render are the full trail and match; in a narrow box the fold applies in the same tick as mount, before paint.

## Accessibility

- Visible focus: on each interactive `BreadcrumbItem` segment.
- Keyboard map: `Tab` moves between ancestor links; current page is not in tab order when rendered as `span`.
- ARIA: root `nav` with `aria-label="Breadcrumb"`; list uses `<ol>` / `<li>`; separators are `aria-hidden`.
- Contrast ≥4.5:1 for labels and chevron.
- `motion-reduce:transition-none` on segment color transitions.

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Icons: the separator chevron and any directional item `icon` mirror (`rtl:-scale-x-100`), so the trail reads from the start edge.
- Keyboard: no horizontal arrow-key logic.
- User data: item labels are text; page names in another script keep their own direction.

## Examples

### Default

```vue
<script setup>
  import Breadcrumb from '@aziontech/ui/breadcrumb-root'

  const items = [
    { label: 'Home', href: '/' },
    { label: 'Resources', href: '/resources' },
    { label: 'web-app', href: '/resources/web-app' },
    { label: 'Rules', href: '/resources/web-app/rules' },
    { label: 'Edit rule', active: true }
  ]
</script>

<template>
  <Breadcrumb
    :items="items"
    class="max-w-[42.5rem]"
  />
</template>
```

### Depths

```vue
<script setup>
  import Breadcrumb from '@aziontech/ui/breadcrumb-root'

  const single = [{ label: 'Resources', active: true }]
  const two = [
    { label: 'Resources', href: '/resources' },
    { label: 'web-app', active: true }
  ]
  const full = [
    { label: 'Home', href: '/' },
    { label: 'Resources', href: '/resources' },
    { label: 'web-app', href: '/resources/web-app' },
    { label: 'Rules', href: '/resources/web-app/rules' },
    { label: 'Edit rule', active: true }
  ]
</script>

<template>
  <div class="flex flex-col gap-(--spacing-md) max-w-[42.5rem]">
    <Breadcrumb :items="single" />
    <Breadcrumb :items="two" />
    <Breadcrumb :items="full" />
  </div>
</template>
```

### LongLabel

```vue
<script setup>
  import Breadcrumb from '@aziontech/ui/breadcrumb-root'

  const items = [
    { label: 'Resources', href: '/resources' },
    { label: 'production-application-with-a-very-long-configuration-name', active: true }
  ]
</script>

<template>
  <Breadcrumb :items="items" />
</template>
```
