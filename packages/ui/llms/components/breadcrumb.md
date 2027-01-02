---
title: Breadcrumb
description: "Shows the page hierarchy so users can navigate back to parent views."
import: "@aziontech/ui/breadcrumb"
structure: composition
stability: ga
url: https://design.azion.run/components/breadcrumb
md_url: https://design.azion.run/components/breadcrumb.md
json_url: https://design.azion.run/components/breadcrumb.json
---

# Breadcrumb

> Shows the page hierarchy so users can navigate back to parent views. Composes `BreadcrumbList`, `BreadcrumbItem`, and `BreadcrumbSeparator` (chevron). Accepts an `items` array for the common case or slot composition for custom layouts. Reference: PrimeNG Breadcrumb (adapted to Azion UI tokens).

- Import (dot notation): `import Breadcrumb from '@aziontech/ui/breadcrumb'`
- Root only (tree-shakeable): `import BreadcrumbRoot from '@aziontech/ui/breadcrumb-root'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [breadcrumb.json](breadcrumb.json)

## Usage

```vue
<script setup>
  import Breadcrumb from '@aziontech/ui/breadcrumb'
</script>

<template>
  <Breadcrumb>
    <Breadcrumb.List>
      <li>
        <Breadcrumb.Item
          label="Home"
          href="/"
          show-icon
          icon="az az-home"
        />
      </li>
      <Breadcrumb.Separator />
      <li>
        <Breadcrumb.Item
          label="Applications"
          href="/applications"
        />
      </li>
      <Breadcrumb.Separator />
      <li>
        <Breadcrumb.Item
          label="my-application"
          active
        />
      </li>
    </Breadcrumb.List>
  </Breadcrumb>
</template>
```

## When to use

- Use Breadcrumb (with `items`, or Breadcrumb.Item parts) for the page trail.
- A page sits two or more levels deep and the reader needs a way back to its parents (resource detail under a list, a settings sub-page).
- The trail is known as data: pass `items` and let the component render the segments, separators and the fold when the segments do not fit its own box.
- The trail needs a custom layout the `items` array cannot express: compose `Breadcrumb.List`, `Breadcrumb.Item` and `Breadcrumb.Separator` in the default slot.

## When not to use

- It is the app's primary navigation: use `navigation-menu` or `sidebar` with `sidebar-menu`.
- It moves between sibling views of the same page: use `tabs`.
- It is the previous / next pair at the end of a docs page: use `doc-previous-next`.

## Do

- Prefer `items`; only `items` mode folds segments into an overflow menu when they do not fit its own box. The default slot renders only when `items` is empty, and a hand-composed trail never collapses.
- Let the last entry be the current page: it is treated as current unless its `active` is set to `false`; give every ancestor that has a page an `href`. An ancestor without one is plain text in the trail and a disabled row in the overflow menu, and never emits `navigate`.
- Handle routing in `@navigate`, which receives `(event, href)` for ancestor segments; call `event.preventDefault()` when a client-side router takes over.
- **Vue Router:** a segment has no `to`; put the route's path in `href` (for a named route, `router.resolve(to).href`) and write `@navigate="(event, href) => { event.preventDefault(); router.push(href) }"`. The segment stays a real link, so open-in-new-tab keeps working; leave a modified click (Ctrl, ⌘, Shift, middle button) to the browser.
- In slot mode, wrap each `Breadcrumb.Item` in an `li`: `Breadcrumb.List` is an `ol` and the item renders an `a` / `span`, while `Breadcrumb.Separator` is already an `li`.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `current` is now `active`.
- On `Breadcrumb.Item`: `current` is now `active`.

## Related

- [breadcrumb-item](breadcrumb-item.md): the single segment this component renders; use it alone only inside a hand-composed trail.
- [navigation-menu](navigation-menu.md): top-level navigation with dropdown panels, not a location trail.
- [link](link.md): a standalone link; a breadcrumb segment is a link with the trail's muted / current styling.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `BreadcrumbItemData[]` | `() => []` | Ordered path segments; the last entry is treated as the current page when `active` is omitted on that entry. |
| `ariaLabel` | `string` | `''` | Accessible name of the navigation landmark; empty uses the locale catalog (`Breadcrumb`). |

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `navigate` | `(event: MouseEvent, href: string)` | Fires when an ancestor segment with an `href` is activated. `event` is the activation event; `href` is the segment's destination. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | Custom composition (`BreadcrumbList` + items + separators). Used when `items` is empty. |

- `breadcrumb.vue`: Root `<nav>` with `aria-label` from `ariaLabel`, or the locale catalog (`Breadcrumb`) when empty; a consumer `aria-label` lands on the prop and wins.

### Breadcrumb.Item

Import: `import BreadcrumbItem from '@aziontech/ui/breadcrumb-item'`

`Breadcrumb.Item`, the segment control; it lives in this component's folder and keeps its flat export `@aziontech/ui/breadcrumb-item`.

Full page: [breadcrumb-item.md](breadcrumb-item.md)

### Breadcrumb.List

Import: `import BreadcrumbList from '@aziontech/ui/breadcrumb-list'`

`Breadcrumb.List`, the ordered list wrapper (`<ol>`) for segments; flat export `@aziontech/ui/breadcrumb-list`.

### Breadcrumb.Separator

Import: `import BreadcrumbSeparator from '@aziontech/ui/breadcrumb-separator'`

`Breadcrumb.Separator`, the decorative chevron between segments (`aria-hidden`); flat export `@aziontech/ui/breadcrumb-separator`.

## States

- Visual states: inherited from `BreadcrumbItem` (default, hover, focus-visible, disabled)
- Last segment in `items` is current when its `active` is not explicitly `false`

#### Responsive contract

- The trail is always a **single row**. A segment wider than the space available shrinks and ellipsizes its label; the current (last) segment gives way first, down to a 2.5rem floor, so the parent link stays readable (the current page is also the page title). A last segment that is a switcher (a `Select`) keeps 4rem, so a short value such as `v14` stays whole; a trail that still does not fit scrolls horizontally. It never wraps to a second line and never extends past its container. The current page is not a control: it has no hover fill and no end padding, so its name takes the whole width.
- **`items` mode** additionally folds when its segments do not fit the `nav`'s own width (a `ResizeObserver` on the landmark, so a breadcrumb in a narrow panel or drawer folds on a wide screen too, and unfolds when its box grows), and measures again when the number of segments, a label or an icon changes. It folds one step at a time and stops at the first step that fits: every segment; then the first segment, an overflow menu holding the segments between, the parent and the current page; then the overflow menu, the parent and the current page; then the overflow menu holding every ancestor and the current page. A step fits when no label is cut, so a parent moves into the menu when that shows the whole name of the current page. When the name is cut even with the row to itself, the parent stays beside it while at least half of the name shows, so the way back stays readable; a shorter stub says nothing, so the parent moves into the menu instead. The overflow entries are links (`href`) inside the menu, so they navigate natively, open in a new tab, and still emit `navigate`. The fit is owned by the component's own `use-breadcrumb-collapse` composable.
- **Slot (hand-composed) mode** keeps every segment it was given, since the root cannot know which of the consumer's children are middle segments, so on a narrow screen it degrades through the single-row rules above rather than through a collapse.
- Server render and hydration: the fold measures the `nav` only after mount (`use-breadcrumb-collapse` measures in `onMounted`, then follows a `ResizeObserver`), so the server HTML and the first client render are the full trail and match; in a narrow box the fold applies in the same tick as mount, before paint.

## Accessibility

- Keyboard map: `Tab` moves between ancestor links; current page is not in tab order when rendered as `span`.
- ARIA: root `nav` with `aria-label="Breadcrumb"`; list uses `<ol>` / `<li>`; separators are `aria-hidden`.

## Right-to-left

- Icons: the separator chevron and any directional item `icon` mirror (`rtl:-scale-x-100`), so the trail reads from the start edge.
- User data: item labels are text; page names in another script keep their own direction.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use a breadcrumb to show where a page sits in a hierarchy and link back up it: a multi-level trail rendered from an `items` array; the last entry is the current page.

File: `examples/breadcrumb/default.vue`

### Content

#### Depths

Compare how the trail reads at each depth before you pick how much of the path to show: a single current page, a two-level path, and a full five-level trail.

File: `examples/breadcrumb/depths.vue`

### Layout

#### Long label

Check a trail whose segment is far wider than the row, such as a long resource name. It ellipsizes only once the row runs out of space, and the row stays a single line; widen the viewport and the label grows back. Collapsing cannot help here: there are no middle segments to hide.

File: `examples/breadcrumb/long-label.vue`

### Compositions

#### With switchers

Use it when the last crumbs switch a context, such as the environment and the version of an application: the trail is composed by hand and ends in two switchers, each a small ghost Select with a search field and an add action, at the height of the crumbs.

File: `examples/breadcrumb/with-switchers.vue`
