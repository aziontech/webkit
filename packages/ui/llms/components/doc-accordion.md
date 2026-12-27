---
title: "Doc Accordion"
description: "One collapsible entry inside a `DocAccordionGroup`."
import: "@aziontech/ui/doc-accordion"
structure: monolithic
stability: ga
url: https://design.azion.run/components/doc-accordion
md_url: https://design.azion.run/components/doc-accordion.md
json_url: https://design.azion.run/components/doc-accordion.json
---

# Doc Accordion

> One collapsible entry inside a `DocAccordionGroup`. Inside a group it renders its own `Accordion` entry (the trigger with its title and the panel with its body) and, with `defaultOpen`, opens itself through the Accordion context; the group owns the open-state model. Rendered on its own it is a `display: contents` wrapper around its body.

- Import: `import DocAccordion from '@aziontech/ui/doc-accordion'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, docs pages (MDX)
- API as JSON: [doc-accordion.json](doc-accordion.json)

## Usage

```vue
<script setup>
  import DocAccordionGroup from '@aziontech/ui/doc-accordion-group'
  import DocAccordion from '@aziontech/ui/doc-accordion'
</script>

<template>
  <DocAccordionGroup>
    <DocAccordion
      title="Can I purge one path?"
      default-open
    >
      Yes. Purge by URL or by wildcard.
    </DocAccordion>
  </DocAccordionGroup>
</template>
```

## When to use

- As a direct child of `DocAccordionGroup`.

## When not to use

- Outside a `DocAccordionGroup`: it renders no trigger of its own.

## Do

- Keep the title a question; keep the body prose.

## Related

- `DocAccordionGroup`: the group it renders an entry of.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `''` | The question the trigger shows inside a `DocAccordionGroup`. |
| `defaultOpen` | `boolean` | `false` | Opens this entry on first render. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The answer shown when the entry is open. |

## States

- Visual states: `default` (the group owns open and closed).

## Accessibility

- No role of its own; the group renders the heading, the button and the region.

## Right-to-left

- Icons: none mirrored.
- Keyboard: unchanged (the underlying component handles arrow direction).

## Responsive

- Inherits the group.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use one entry per question inside a DocAccordionGroup; it has no appearance of its own outside one. `default-open` opens it on first render.

File: `examples/doc-accordion/default.vue`
