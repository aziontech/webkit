---
title: "Empty State"
description: "Centered placeholder shown when a page, section or region has no content yet."
import: "@aziontech/ui/empty-state"
structure: monolithic
stability: ga
url: https://design.azion.run/components/empty-state
md_url: https://design.azion.run/components/empty-state.md
json_url: https://design.azion.run/components/empty-state.json
---

# Empty State

> Centered placeholder shown when a page, section or region has no content yet. It is the visual block only: the states of a list (loading, failed, empty, no match) go through `ListState`, which draws this block. Stacks an optional standardized adornment, a title, an optional description, and a consumer-composed actions area (buttons + documentation link) to guide the user toward a first action. The adornment is a standardized, size-scaled featured-icon tile driven by the `icon` prop; the consumer may instead supply custom content via the `icon` slot, or omit both for no adornment. Unlike `Alert`, which is an inline severity banner, `EmptyState` is a full-region zero-data state and renders either inside a bordered surface card or on a plain transparent background.

- Import: `import EmptyState from '@aziontech/ui/empty-state'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, Generative UI
- API as JSON: [empty-state.json](empty-state.json)

## Usage

```vue
<script setup>
  import EmptyState from '@aziontech/ui/empty-state'
  import Button from '@aziontech/ui/button'
  import Link from '@aziontech/ui/link'
</script>

<template>
  <EmptyState
    title="No domains yet"
    description="Create a domain to serve your application on it."
    bordered
  >
    <template #actions>
      <div class="flex gap-(--spacing-sm)">
        <Button
          variant="outline"
          label="Import domains"
        />
        <Button
          variant="primary"
          label="Create domain"
        />
      </div>
      <Link
        label="View documentation"
        icon="az az-arrow-right"
        size="medium"
        href="https://www.azion.com/en/documentation/"
      />
    </template>
  </EmptyState>
</template>
```

## When to use

- A page or region with nothing in it yet and a first action that fills it ("No domains yet", Create domain).
- A page that cannot show what was asked for (a resource that was not found or was deleted).
- A region that is not a list and has nothing to show: a chart box, a chat before its first message, a panel waiting for a selection.
- The `#empty` slot of a `table` or `data-table`, when the first-run empty needs its own call to action.

## When not to use

- The loading, failed, empty or no-match state of a list (rows, cards, options, a feed, a sidebar of chats), or a search or filter over a list that matched nothing: use `list-state`. ListState decides which state to show from the list's values, draws this block for you and announces the change; an EmptyState placed by hand around a list does neither.
- A list component of Azion UI (Select, Command, Tree, Table, DataTable, CardList, ConversationHistory…): pass it `loading`, `error`, `emptyTitle` or `noMatch`; it renders ListState itself.
- The data is still loading: use `skeleton` (inside a list, ListState's `loading` slot).
- An inline warning or error about content that is present: use `alert`.

## Do

- `title` is required. Say what is missing ("No domains yet"), not that something went wrong.
- Keep the `actions` slot to one primary action, plus an optional documentation link.
- Leave the actions at their own width, centred, on every screen size. Do not add `w-full` to a button in the slot to make it span a phone screen.
- Use the `icon` prop for the standard featured-icon tile. Use the `icon` slot only for custom art, and omit both when the context already explains the state.
- Use `bordered` when the block sits directly on the page. Leave it off inside a card or panel that already has a border, and use `size="small"` there.

## Related

- [list-state](list-state.md): the loading, failed, empty and no-match states of a list; it renders this block at its `medium` size.
- [skeleton](skeleton.md): the loading placeholder shown before the empty state is known.
- [alert](alert.md): inline severity banner, not a zero-data block.
- [table](table.md): renders its list states through ListState; its `empty` slot takes this block for a first-run call to action.
- [button](button.md): the usual content of the `actions` slot.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` |  | **Required.** Primary heading announcing the empty resource. |
| `description` | `string` | `''` | Supporting body copy below the title. |
| `icon` | `string` | `''` | Azion icon class for the standardized adornment (e.g. `az az-inbox`). When set, renders a size-scaled featured-icon tile; when empty and the `icon` slot is unused, no adornment renders. |
| `size` | `'small' \| 'medium'` | `'medium'` | Size token (subset — only `small` and `medium`; no `large`). Scales the whole block on one harmonic ramp — the adornment size, the title and description typography, the surrounding padding, and the gaps between adornment, text, and actions all step up together. |
| `bordered` | `boolean` | `false` | When true, wraps the content in a dashed-bordered surface card; otherwise renders on a transparent background. |
| `severity` | `EmptyStateSeverity` | `'neutral'` | Tone: neutral for an empty result, danger for a failed load, which marks the icon and title and is announced as an alert. |
| `headingLevel` | `1 \| 2 \| 3 \| 4 \| 5 \| 6` | `2` | Heading level of the title: 2 under the page heading, 3 inside a section or card with its own h2. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `icon` | — | Custom adornment centered above the title, rendered inside an `aria-hidden` container. Overrides the `icon` prop's featured-icon tile. When neither this slot nor the `icon` prop is provided, no adornment renders. |
| `actions` | — | Action area below the description; consumer composes buttons and the documentation link. |

## Assets

- Icons: every valid name is in [icons.md](../foundations/icons.md) (MCP `list_assets({ kind: "icons" })`). An unknown class renders nothing.

## States

- Visual states: `default`, `danger` (a failed load)
- `data-size` mirrors the `size` prop
- `data-bordered` mirrors the `bordered` prop
- Responsive: padding and gaps follow the semantic spacing steps, which tighten on a phone. The actions keep their own width and stay centred at every box width, a phone included; the action column is capped at `max-w-full`, so a long label wraps inside the box instead of overflowing it.

## Accessibility

- Keyboard map: `Tab` focuses the consumer-supplied controls in the `actions` slot in DOM order; the region itself is non-interactive.
- ARIA: root uses `role="status"` (`role="alert"` for `danger`) so assistive tech announces the empty-data message; the `icon` slot container is `aria-hidden="true"`. A `role` attribute the host passes replaces it: a host that already speaks the state through `useAnnouncer` (`ListState`) passes `role="none"`, so the message is spoken once, never by the announcer and a live region together.
- Heading: the title renders as an `h1`–`h6` element at `headingLevel` (default `2`, exported as `EmptyStateHeadingLevel`), so a reader jumping by heading finds it; set it one level below the heading of the section or card the empty state sits in (`3` under an `h2`). The visual size stays on the `size` ramp whatever the level.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it when a list or a page has nothing to show yet: the standardized featured-icon tile from the `icon` prop, a title, a description, and the actions that create the first item.

File: `examples/empty-state/default.vue`

### Sizes

#### Sizes

The two sizes stacked, small and medium; there is no large. Use small inside a card or a panel; the whole block, from the adornment to the gaps, steps up with the size, so the actions of a small block are small buttons too.

File: `examples/empty-state/sizes.vue`

### States

#### Error

A region that is not a list failed to load, never shown as an empty one: `severity="danger"` marks the icon and title and announces the block as an alert; the cause is the description and Try again is the action. A list that failed to load uses ListState's `error` instead.

File: `examples/empty-state/error.vue`

### Icons

#### Icon

The standardized featured-icon tile adornment, driven by the `icon` prop. Use it for every empty state that has an icon; it scales with `size`.

File: `examples/empty-state/icon.vue`

#### No adornment

Leave out both the `icon` prop and the `icon` slot when a mark would add nothing; the adornment container does not render.

File: `examples/empty-state/no-adornment.vue`

### Layout

#### Bordered

Use `bordered` when the block sits directly on the page: it wraps the content in a dashed surface card. Leave it off inside a card or a panel that already has a border.

File: `examples/empty-state/bordered.vue`
