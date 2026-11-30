# Empty State

> Centered placeholder shown when a resource list or section has no content yet. Stacks an optional standardized adornment, a title, an optional description, and a consumer-composed actions area (buttons + documentation link) to guide the user toward a first action. The adornment is a standardized, size-scaled featured-icon tile driven by the `icon` prop; the consumer may instead supply custom content via the `icon` slot, or omit both for no adornment. Unlike `Alert`, which is an inline severity banner, `EmptyState` is a full-region zero-data state and renders either inside a bordered surface card or on a plain transparent background.

- Import: `import EmptyState from '@aziontech/ui/empty-state'`
- Category: feedback · Surface: app · Structure: monolithic
- API as JSON: [empty-state.json](empty-state.json)

## When to use

- A list, table or section that has no items yet, with a first action that fills it.
- A search or filter that returned nothing, with an action to clear it.

## Do

- `title` is required. Say what is missing ("No domains yet"), not that something went wrong.
- Keep the `actions` slot to one primary action, plus an optional documentation link.
- Leave the actions at their own width, centred, on every screen size (the design sample's look). Do not add `w-full` to a button in the slot to make it span a phone screen.
- Use the `icon` prop for the standard featured-icon tile. Use the `icon` slot only for custom art, and omit both when the context already explains the state.
- Use `bordered` when the block sits directly on the page. Leave it off inside a card or panel that already has a border, and use `size="small"` there.

## Don’t

- The data is still loading → use `skeleton`.
- An inline warning or error about content that is present → use `alert`.
- The empty body of a data-driven `table` → use the `table` `empty` slot, which already renders this block by default.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [skeleton](skeleton.md) — the loading placeholder shown before the empty state is known.
- [alert](alert.md) — inline severity banner, not a zero-data block.
- [table](table.md) — renders an empty-state block in its `empty` slot.
- [button](button.md) — the usual content of the `actions` slot.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `title` | `string` | `—` | true | Primary heading announcing the empty resource. |
| `description` | `string` | `''` | false | Supporting body copy below the title. |
| `icon` | `string` | `''` | false | Azion icon class for the standardized adornment (e.g. `az az-inbox`). When set, renders a size-scaled featured-icon tile; when empty and the `icon` slot is unused, no adornment renders. |
| `size` | `'small' \| 'medium'` | `'medium'` | false | Size token (subset — only `small` and `medium`; no `large`). Scales the whole block on one harmonic ramp — the adornment size, the title and description typography, the surrounding padding, and the gaps between adornment, text, and actions all step up together. |
| `bordered` | `boolean` | `false` | false | When true, wraps the content in a dashed-bordered surface card; otherwise renders on a transparent background. |
| `severity` | `EmptyStateSeverity` | `'neutral'` | false | Tone: neutral for an empty result, danger for a failed load, which marks the icon and title and is announced as an alert. |
| `headingLevel` | `EmptyStateHeadingLevel` | `2` | false | Heading level of the title: 2 under the page heading, 3 inside a section or card with its own h2. |

## Slots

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
- `data-severity` mirrors the `severity` prop. `neutral` (default) is an empty result, `role="status"`. `danger` is a failed load (decision R1-L7-3, roadmap 1.11): the icon takes `--danger-mark`, the title `--text-danger`, the description stays muted, and the block is `role="alert"`, so a failed load is never read or seen as an empty one. Tables, lists and code views use it for their failed state, with a Try again action in the `actions` slot; `EmptyStateSeverity` is `Extract<Severity, 'neutral' | 'danger'>`.
- Responsive: the actions keep their own width and stay centred at every box width, as the design sample draws them (a phone included); the action column is capped at `max-w-full`, so a long label wraps inside the box instead of overflowing it.

## Accessibility

- Visible focus: `focus-visible:ring-2 focus-visible:ring-(--ring-color) focus-visible:ring-offset-2 focus-visible:ring-offset-(--bg-canvas)`
- Keyboard map: `Tab` focuses the consumer-supplied controls in the `actions` slot in DOM order; the region itself is non-interactive.
- ARIA: root uses `role="status"` so assistive tech announces the empty-data message; the `icon` slot container is `aria-hidden="true"`.
- Heading (owner decision OD-1129-3): the title renders as an `h1`–`h6` element at `headingLevel` (default `2`, exported as `EmptyStateHeadingLevel`), so a reader jumping by heading finds it; set it one level below the heading of the section or card the empty state sits in (`3` under an `h2`). The visual size stays on the `size` ramp whatever the level.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons), including the disabled state.
- `motion-reduce:transition-none motion-reduce:transform-none` on animated states.
- Touch target ≥40×40 px where the control is interactive.

## Examples

### Default

```vue
<script setup>
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'
  import Link from '@aziontech/ui/link'
</script>

<template>
  <EmptyState
    title="No applications yet"
    description="Create an application to start serving your site from Azion."
    icon="az az-inbox"
  >
    <template #actions>
      <div class="flex flex-wrap justify-center gap-(--spacing-xs)">
        <Button
          variant="primary"
          label="Create application"
        />
        <Button
          variant="outline"
          label="Import from GitHub"
        />
      </div>
      <Link
        label="Docs"
        icon="az az-arrow-right"
        size="medium"
        href="https://example.com/docs"
      />
    </template>
  </EmptyState>
</template>
```

### Sizes

```vue
<script setup>
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'
  import Link from '@aziontech/ui/link'
</script>

<template>
  <div class="flex w-full flex-col gap-(--spacing-xl)">
    <EmptyState
      v-for="size in ['small', 'medium']"
      :key="size"
      :size="size"
      title="No applications yet"
      description="Create an application to start serving your site from Azion."
      icon="az az-inbox"
    >
      <template #actions>
        <div class="flex flex-wrap justify-center gap-(--spacing-xs)">
          <Button
            variant="primary"
            label="Create application"
          />
          <Button
            variant="outline"
            label="Import from GitHub"
          />
        </div>
        <Link
          label="Docs"
          icon="az az-arrow-right"
          size="medium"
          href="https://example.com/docs"
        />
      </template>
    </EmptyState>
  </div>
</template>
```

### Icon

```vue
<script setup>
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'
  import Link from '@aziontech/ui/link'
</script>

<template>
  <EmptyState
    title="No applications yet"
    description="Create an application to start serving your site from Azion."
    icon="az az-inbox"
  >
    <template #actions>
      <div class="flex flex-wrap justify-center gap-(--spacing-xs)">
        <Button
          variant="primary"
          label="Create application"
        />
        <Button
          variant="outline"
          label="Import from GitHub"
        />
      </div>
      <Link
        label="Docs"
        icon="az az-arrow-right"
        size="medium"
        href="https://example.com/docs"
      />
    </template>
  </EmptyState>
</template>
```
