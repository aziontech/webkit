---
name: doc-accordion
category: docs
structure: monolithic
status: implemented
spec_version: 5
template: 2
checksum: 9aa2c9a1c599a270b49a273ed8058ff362406e4ad2cb3b9b9b42c1f4d608efbb
created: 2026-11-11
last_updated: 2026-12-28
---

# DocAccordion — Component Spec

## Purpose

One collapsible entry inside a `DocAccordionGroup`. Inside a group it renders its own `Accordion` entry (the trigger with its title and the panel with its body) and, with `defaultOpen`, opens itself through the Accordion context; the group owns the open-state model. Rendered on its own it is a `display: contents` wrapper around its body.

## When to use

- As a direct child of `DocAccordionGroup`.

## When NOT to use

- Outside a `DocAccordionGroup`: it renders no trigger of its own.

## Related

- `DocAccordionGroup`: the group it renders an entry of.

## Best practices

- Keep the title a question; keep the body prose.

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

## Props

| Prop          | Type      | Default | Required | JSDoc                                                        |
| ------------- | --------- | ------- | -------- | ------------------------------------------------------------ |
| `title`       | `string`  | `''`    | false    | The question the trigger shows inside a `DocAccordionGroup`. |
| `defaultOpen` | `boolean` | `false` | false    | Opens this entry on first render.                            |

## Events

| _none_ | — | — |

## Slots

| Slot      | Scope | Notes                                    |
| --------- | ----- | ---------------------------------------- |
| `default` | —     | The answer shown when the entry is open. |

## States

- Visual states: `default` (the group owns open and closed).

## Motion & Animations

_none_

## Tokens

| Region | Token (TOKENS.md)         |
| ------ | ------------------------- |
| none   | Inherits the group panel. |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.2 AA)

- No role of its own; the group renders the heading, the button and the region.

## Internationalization

- Built-in strings: none. Every visible string is content and arrives through props or slots, so the page supplies it in its own language.

## Right-to-left

- Layout: logical utilities only.
- Icons: none mirrored.
- Keyboard: unchanged (the underlying component handles arrow direction).

## Responsive

- Inherits the group.

## Performance

- Bundle budget: the `doc-accordion` entry in `.size-limit.json`.

## Examples

- Default: rendered inside a `DocAccordionGroup` (it has no standalone appearance).

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
