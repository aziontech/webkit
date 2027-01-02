---
name: empty-state
category: feedback
structure: monolithic
status: implemented
spec_version: 11
figma:
  url: https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=446-864
  node_id: 446:864
checksum: 476b6f776d18b2ac545efcd59ba9709d0ce596eca1282065d5a4d6f8e8275467
created: 2026-06-25
last_updated: 2026-12-28
---

# EmptyState — Component Spec

## Purpose

Centered placeholder shown when a page, section or region has no content yet. It is the visual block only: the states of a list (loading, failed, empty, no match) go through `ListState`, which draws this block. Stacks an optional standardized adornment, a title, an optional description, and a consumer-composed actions area (buttons + documentation link) to guide the user toward a first action. The adornment is a standardized, size-scaled featured-icon tile driven by the `icon` prop; the consumer may instead supply custom content via the `icon` slot, or omit both for no adornment. Unlike `Alert`, which is an inline severity banner, `EmptyState` is a full-region zero-data state and renders either inside a bordered surface card or on a plain transparent background.

## When to use

- A page or region with nothing in it yet and a first action that fills it ("No domains yet",
  Create domain).
- A page that cannot show what was asked for (a resource that was not found or was deleted).
- A region that is not a list and has nothing to show: a chart box, a chat before its first
  message, a panel waiting for a selection.
- The `#empty` slot of a `table` or `data-table`, when the first-run empty needs its own call to
  action.

## When NOT to use

- The loading, failed, empty or no-match state of a list (rows, cards, options, a feed, a sidebar
  of chats), or a search or filter over a list that matched nothing: use `list-state`. ListState
  decides which state to show from the list's values, draws this block for you and announces the
  change; an EmptyState placed by hand around a list does neither.
- A list component of Azion UI (Select, Command, Tree, Table, DataTable, CardList,
  ConversationHistory…): pass it `loading`, `error`, `emptyTitle` or `noMatch`; it renders
  ListState itself.
- The data is still loading: use `skeleton` (inside a list, ListState's `loading` slot).
- An inline warning or error about content that is present: use `alert`.

### EmptyState or ListState

EmptyState is a block (adornment, title, description, actions) and decides nothing: you choose when
it shows. ListState is the state of a list: it reads `loading`, `error`, the row count and whether
a search narrows the list, picks one state, draws it with this block and speaks it through the page
announcer. If the code around a list branches on `loading`, `error`, `items.length === 0` or a
search with no results, the answer is ListState.

## Related

- `list-state`: the loading, failed, empty and no-match states of a list; it renders this block
  at its `medium` size.
- `skeleton`: the loading placeholder shown before the empty state is known.
- `alert`: inline severity banner, not a zero-data block.
- `table`: renders its list states through ListState; its `empty` slot takes this block for a
  first-run call to action.
- `button`: the usual content of the `actions` slot.

## Best practices

- `title` is required. Say what is missing ("No domains yet"), not that something went wrong.
- Keep the `actions` slot to one primary action, plus an optional documentation link.
- Leave the actions at their own width, centred, on every screen size. Do not add `w-full` to a button in the slot to make it span a phone screen.
- Use the `icon` prop for the standard featured-icon tile. Use the `icon` slot only for custom art, and omit both when the context already explains the state.
- Use `bordered` when the block sits directly on the page. Leave it off inside a card or panel that already has a border, and use `size="small"` there.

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

## Props

| Prop           | Type                     | Default     | Required | JSDoc                                                                                                                                                                                                                                                                 |
| -------------- | ------------------------ | ----------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title`        | `string`                 | `—`         | true     | Primary heading announcing the empty resource.                                                                                                                                                                                                                        |
| `description`  | `string`                 | `''`        | false    | Supporting body copy below the title.                                                                                                                                                                                                                                 |
| `icon`         | `string`                 | `''`        | false    | Azion icon class for the standardized adornment (e.g. `az az-inbox`). When set, renders a size-scaled featured-icon tile; when empty and the `icon` slot is unused, no adornment renders.                                                                             |
| `size`         | `'small' \| 'medium'`    | `'medium'`  | false    | Size token (subset — only `small` and `medium`; no `large`). Scales the whole block on one harmonic ramp — the adornment size, the title and description typography, the surrounding padding, and the gaps between adornment, text, and actions all step up together. |
| `bordered`     | `boolean`                | `false`     | false    | When true, wraps the content in a dashed-bordered surface card; otherwise renders on a transparent background.                                                                                                                                                        |
| `severity`     | `EmptyStateSeverity`     | `'neutral'` | false    | Tone: neutral for an empty result, danger for a failed load, which marks the icon and title and is announced as an alert.                                                                                                                                             |
| `headingLevel` | `EmptyStateHeadingLevel` | `2`         | false    | Heading level of the title: 2 under the page heading, 3 inside a section or card with its own h2.                                                                                                                                                                     |

## Events

| _none_ | — | — |

## Slots

| Slot      | Scope | Notes                                                                                                                                                                                                                |
| --------- | ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `icon`    | —     | Custom adornment centered above the title, rendered inside an `aria-hidden` container. Overrides the `icon` prop's featured-icon tile. When neither this slot nor the `icon` prop is provided, no adornment renders. |
| `actions` | —     | Action area below the description; consumer composes buttons and the documentation link.                                                                                                                             |

## States

- Visual states: `default`, `danger` (a failed load)
- `data-size` mirrors the `size` prop
- `data-bordered` mirrors the `bordered` prop
- `data-severity` mirrors the `severity` prop. `neutral` (default) is an empty result, `role="status"`. `danger` is a failed load: the icon takes `--danger-mark`, the title `--text-danger`, the description stays muted, and the block is `role="alert"`, so a failed load is never read or seen as an empty one. Tables, lists and code views use it for their failed state, with a Try again action in the `actions` slot; `EmptyStateSeverity` is `Extract<Severity, 'neutral' | 'danger'>`.
- Responsive: padding and gaps follow the semantic spacing steps, which tighten on a phone (see the harmonic scale). The actions keep their own width and stay centred at every box width, a phone included; the action column is capped at `max-w-full`, so a long label wraps inside the box instead of overflowing it.

## Motion & Animations

_none_

## Tokens

| Region                      | Token (TOKENS.md)                                               |
| --------------------------- | --------------------------------------------------------------- |
| title typography            | per-`size` — see harmonic scale below                           |
| description typography      | per-`size` — see harmonic scale below                           |
| surface (bordered)          | `var(--bg-surface)`                                             |
| border (bordered)           | `var(--border-default)` (dashed, `var(--border-width-default)`) |
| title text                  | `var(--text-default)`                                           |
| description text            | `var(--text-muted)`                                             |
| adornment tile surface      | `var(--bg-surface)`                                             |
| adornment tile border       | `var(--border-default)`                                         |
| adornment decorative layers | `var(--bg-canvas)` · `var(--border-strong)`                     |
| adornment shape             | `var(--shape-card)` · `var(--shape-control)`                    |
| adornment icon              | `var(--text-default)`                                           |
| shape (bordered)            | `var(--shape-button)`                                           |
| spacing (title gap)         | `var(--spacing-xs)`                                             |
| spacing (actions gap)       | `var(--spacing-xs)`                                             |

### Harmonic scale (per `size`)

Type and the adornment step up one rung per size on a single harmonic ramp; padding and gap follow the semantic spacing steps below. The title climbs the **heading** scale (`heading` tokens only, never `body`); the description climbs the **body** scale one rung below it, so the pair stays in proportion at every size.

| Axis                   | `small`                                                         | `medium`                                                            |
| ---------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------- |
| title typography       | `.text-heading-2xs` (14px); `.text-title-sm` in the console set | `.text-heading-sm` (14 → 18px); `.text-title-md` in the console set |
| description typography | `.text-body-xs` (12px)                                          | `.text-body-sm` (14px)                                              |
| adornment tile         | `size-8` (32px)                                                 | `size-10` (40px)                                                    |
| adornment glyph        | `.text-label-md` (14px)                                         | `.text-label-lg` (16px)                                             |
| padding (x · y)        | `var(--spacing-lg)` · `var(--spacing-xl)`                       | `var(--spacing-xl)` · `var(--spacing-xl)`                           |
| stack gap              | `var(--spacing-md)`                                             | `var(--spacing-xl)`                                                 |

Padding and gap use semantic spacing steps only. The steps grow with the viewport
(`--spacing-lg` 16 → 24px from `sm`; `--spacing-xl` 24 → 32px from `sm` and 48px from `xl`), so a
phone gets a tighter state and a wide screen keeps the roomy one. The component adds no breakpoint
of its own.

## Theme gaps

_none_: the title now uses `heading` tokens at every size (`.text-heading-2xs` is 14px regular, matching the Figma `Typography/Heading/xss` title), so the previous body-token workaround is retired.

## Accessibility (WCAG 2.2 AA)

- Visible focus: not applicable to the region; the controls in `actions` keep their own focus ring.
- Keyboard map: `Tab` focuses the consumer-supplied controls in the `actions` slot in DOM order; the region itself is non-interactive.
- ARIA: root uses `role="status"` (`role="alert"` for `danger`) so assistive tech announces the empty-data message; the `icon` slot container is `aria-hidden="true"`. A `role` attribute the host passes replaces it: a host that already speaks the state through `useAnnouncer` (`ListState`) passes `role="none"`, so the message is spoken once, never by the announcer and a live region together.
- Heading: the title renders as an `h1`–`h6` element at `headingLevel` (default `2`, exported as `EmptyStateHeadingLevel`), so a reader jumping by heading finds it; set it one level below the heading of the section or card the empty state sits in (`3` under an `h2`). The visual size stays on the `size` ramp whatever the level.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons), including the disabled state.
- `motion-reduce:transition-none motion-reduce:transform-none` on animated states.
- Touch target: not applicable to the region; the controls in `actions` keep their own target.

## Examples

- Default: renders the standardized featured-icon tile via the `icon` prop.
- Sizes: one comparison file rendering every `size` value side by side (adornment scales with `size`).
- Icon: the standardized featured-icon tile adornment driven by the `icon` prop; justified because the tile is the primary adornment path and must be documented distinctly from custom slot content.
- NoAdornment: omits both the `icon` prop and the `icon` slot; justified because "no adornment" is a distinct rendered state (the adornment container does not render) that the default illustration previously masked.
- Error: `severity="danger"` with the error mark, the cause and a Try again action; justified because the failed tone is a distinct rendered state that tables and lists reuse.
- Bordered: state example (`bordered: true`); justified because the bordered surface card is a distinct top-level Figma frame (446:864) that materially changes the rendered container.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
