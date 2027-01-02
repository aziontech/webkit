---
name: doc-accordion-group
category: docs
structure: monolithic
status: implemented
spec_version: 6
template: 2
checksum: 1b0bd77a80525d2b21b65bb4f67d3209fc7c1df7c477f290b00c81d59e1b05ef
created: 2026-11-11
last_updated: 2026-12-28
---

# DocAccordionGroup — Component Spec

## Purpose

The FAQ and "expand for detail" block of a documentation page. Each `DocAccordion` child renders its own trigger from its `title` and its body in the panel, inside the group's `Accordion`, so an author writes only titles and prose; the group never reads its slot (`CODE_QUALITY.md` § 3.6). It always ships as a card (surface, outer rule, radius) so a run of rows reads as one closed group in an open prose column. Built on `Accordion` at `size="large"`.

## When to use

- Use DocAccordionGroup only inside documentation pages (Markdown AccordionGroup); product UI uses Accordion.
- A list of questions with answers at the end of a guide.
- Optional detail that would interrupt the main path of a page (edge cases, troubleshooting).

## When NOT to use

- For steps the reader must follow in order: use `DocSteps`.
- For alternative paths through the same instruction: use `Tabs`.
- Inside an application screen: use `Accordion` directly.

## Related

- `DocAccordion`: the entry it holds.
- `Accordion`: the design-system surface it renders on.
- `Faq`: the marketing FAQ band.

## Best practices

- Write each title as the full question the reader would ask.
- Keep answers short; link out for anything longer than a few paragraphs.
- Open at most one entry by default.

## Usage

```vue
<script setup>
  import DocAccordionGroup from '@aziontech/ui/doc-accordion-group'
  import DocAccordion from '@aziontech/ui/doc-accordion'
</script>

<template>
  <DocAccordionGroup>
    <DocAccordion title="Why does my first request miss the cache?">
      Each location warms up on its own first request.
    </DocAccordion>
  </DocAccordionGroup>
</template>
```

## Props

| Prop   | Type                     | Default    | Required | JSDoc                                               |
| ------ | ------------------------ | ---------- | -------- | --------------------------------------------------- |
| `type` | `'single' \| 'multiple'` | `'single'` | false    | Whether one or several entries can be open at once. |

## Events

| _none_ | — | — |

## Slots

| Slot      | Scope | Notes                                                                                                       |
| --------- | ----- | ----------------------------------------------------------------------------------------------------------- |
| `default` | —     | The `DocAccordion` children, in order. Each child renders its own entry from its `title` and `defaultOpen`. |

## States

- Each row mirrors `Accordion` `data-state=open|closed`.
- The last row drops its own bottom rule while closed so it does not double the card edge.
- `data-doc-block` puts the group on the block rung of `DocProse`.

## Motion & Animations

The panel height transition comes from `Accordion` and is off under reduced motion.

## Tokens

| Region        | Token (TOKENS.md)                         |
| ------------- | ----------------------------------------- |
| surface       | `var(--bg-surface)`                       |
| border        | `var(--border-default)`                   |
| shape         | `var(--shape-card)`                       |
| trigger type  | `.text-heading-xs`                        |
| panel padding | `var(--spacing-sm)` / `var(--spacing-md)` |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.2 AA)

- Each trigger is a button inside an `h3`, with `aria-expanded` and `aria-controls` from `Accordion`.
- Keyboard: `Tab` between triggers, `Enter`/`Space` toggles (from `Accordion`).
- The focus ring is drawn inside the button (`ring-inset`) so the card clipping does not cut it.
- Contrast: `--text-default` on `--bg-surface` in both themes.

## Internationalization

- Built-in strings: none. Every visible string is content and arrives through props or slots, so the page supplies it in its own language.

## Right-to-left

- Layout: logical utilities only.
- Icons: none mirrored.
- Keyboard: unchanged (the underlying component handles arrow direction).

## Responsive

- Fills its column; triggers wrap with `text-wrap-style: pretty` so a wrapped question keeps its chevron at the inline end.
- Reflow: no horizontal scroll at 320 px.

## Performance

- Bundle budget: the `doc-accordion-group` entry in `.size-limit.json`.
- Heavy parts: none.

## Examples

- Default: three questions, the first open.
- Multiple: `type="multiple"` with two entries open.
- Markdown: the same group authored as `<AccordionGroup>` / `<Accordion title>` in a Markdown page and rendered by `DocMarkdown`.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
