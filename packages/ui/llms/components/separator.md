---
title: Separator
description: "Thin separator line that visually splits content into groups."
import: "@aziontech/ui/separator"
structure: monolithic
stability: ga
url: https://design.azion.run/components/separator
md_url: https://design.azion.run/components/separator.md
json_url: https://design.azion.run/components/separator.json
---

# Separator

> Thin separator line that visually splits content into groups. Renders as a full-width hairline (`horizontal`) or full-height hairline (`vertical`), and can carry centered content (an "Or"-style label) when the default slot or `label` prop is set. Unlike `ScrollArea` it adds no scrolling behaviour; it is a purely decorative-yet-semantic boundary exposing `role="separator"`.

- Import: `import Separator from '@aziontech/ui/separator'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, Generative UI
- API as JSON: [separator.json](separator.json)

## Usage

```vue
<script setup>
  import Separator from '@aziontech/ui/separator'
</script>

<template>
  <Separator />
  <Separator orientation="vertical" />
  <Separator label="Or" />
</template>
```

## When to use

- Separate groups of content inside a card, form, panel or menu.
- An "Or" break between two alternative paths (social sign-in and email) with `label`.
- A vertical rule between inline items in a toolbar or meta line.

## When not to use

- The break between two page sections: use `spacer`.
- A bounded region that scrolls: use `scroll-area`.

## Do

- Size a vertical divider through its wrapper (`flex h-4 items-center`); its own `h-full` beats a height class passed to it, and in an `items-center` row it collapses to zero height.
- Keep `label` to a word or two; the default slot replaces it when you need inline markup.
- Use it to separate groups, not to add spacing; it renders `role="separator"` with `aria-orientation`.

## Related

- [spacer](spacer.md): the frame that divides page sections, with its own rules and vertical air.
- [scroll-area](scroll-area.md): scrolling container; Separator adds no scrolling.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | Layout axis of the separator line. |
| `label` | `string` | `''` | Fallback centered text shown when the default slot is empty. |
| `decorative` | `boolean` | `false` | Purely visual line: renders role none instead of separator when there is no label. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | Centered content; overrides `label` when provided. |

## States

- `data-orientation` mirrors the `orientation` prop: `horizontal` | `vertical`

## Accessibility

- Keyboard map: not applicable: no interactive controls.
- ARIA: root carries `role="separator"` and `aria-orientation="{orientation}"`. A labelled divider keeps the `separator` role and is named by its label through `aria-labelledby` (a separator's children are presentational, so the text alone would not reach assistive technology). `decorative` marks a line that only draws (between items that are already grouped): without a label it renders `role="none"` and no `aria-orientation`, so assistive technology skips it. A labelled divider ignores `decorative` and stays a named separator. It defaults to `false` so existing dividers keep the `separator` role.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use to divide two blocks of content in a column: a horizontal hairline (`orientation="horizontal"`, the default) spanning its container width.

File: `examples/separator/default.vue`

### Content

#### With label

Use a label to name the choice between two alternatives, such as "OR" between two sign-in methods: the hairline splits around the centred text. Provide the label via the `label` prop or the default slot.

File: `examples/separator/with-label.vue`

### Layout

#### Vertical

Use `orientation="vertical"` to divide items in a row, such as the facts of a resource summary: the hairline spans its container height, so the parent supplies it.

File: `examples/separator/vertical.vue`
