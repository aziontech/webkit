---
title: "Doc Call To Action"
description: "The closing offer of a documentation page, parked at the foot of the \"On this page\" rail after the outline."
import: "@aziontech/ui/doc-call-to-action"
structure: monolithic
stability: ga
url: https://design.azion.run/components/doc-call-to-action
md_url: https://design.azion.run/components/doc-call-to-action.md
json_url: https://design.azion.run/components/doc-call-to-action.json
---

# Doc Call To Action

> The closing offer of a documentation page, parked at the foot of the "On this page" rail after the outline. It is a docs card built like every other card on the page: a `RegistrationFrame` with corner marks, a flat `--bg-surface` face, the wordmark at its small size, a headline, a subtitle and full-width stacked actions. Set on the rail scale (14 px headline, 12 px copy) so it never out-shouts the page outline. Every string is content passed by the page. Its actions are `{ label, href }` objects, the same shape as the marketing bands' `primaryAction` / `secondaryAction`.

- Import: `import DocCallToAction from '@aziontech/ui/doc-call-to-action'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [doc-call-to-action.json](doc-call-to-action.json)

## Usage

```vue
<script setup>
  import DocCallToAction from '@aziontech/ui/doc-call-to-action'
</script>

<template>
  <DocCallToAction
    title="Ready to build?"
    :primary-action="{ label: 'Start for free', href: '/signup' }"
  >
    Deploy your first application in minutes.
  </DocCallToAction>
</template>
```

**Three ways in**. The same data renders from a docs page as the `<CallToAction>` tag `DocMarkdown` mounts (braced attribute values are JSON); the text between the tags is the offer copy. It is a docs piece, so the site has no entry.

## When to use

- Use DocCallToAction only in the docs 'On this page' rail; marketing bands use CallToAction.
- Once per documentation page, last in the right rail.

## When not to use

- In the prose column: use `CallToAction` on marketing pages or a `DocCard` link in docs.
- More than once per page.

## Do

- One primary action; a secondary only when it is a real alternative (talk to sales).
- A one-line headline and a one-line subtitle.

## Related

- `DocTableOfContents`: the rail it closes.
- `RegistrationFrame`: the frame.
- `CallToAction`: the marketing closing band.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `''` | The offer's headline; names the complementary landmark. |
| `label` | `string` | `''` | Fallback copy when the default slot is empty. |
| `primaryAction` | `ModuleHeaderAction` | `undefined` | The primary action, `{ label, href }`; unset or an empty label renders none. |
| `secondaryAction` | `ModuleHeaderAction` | `undefined` | The outlined secondary action, `{ label, href }`; unset renders none. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The offer's copy, set as the headline's subtitle. |

## States

- Visual states: `default`.

## Accessibility

- `role="complementary"` named by the visible headline (`aria-labelledby`).
- The wordmark is the `Brand` image with its own accessible name.
- Buttons come from `Button` with visible focus.

## Right-to-left

- Icons: none.
- Keyboard: unchanged.

## Responsive

- Fills the rail (about 225 px) and stops at `--container-3xs` anywhere wider, such as a Markdown content column, so it keeps the rail scale; actions stack full width.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it for the closing offer at the foot of the page rail: wordmark, headline, one line of copy and one action, at the rail's width.

File: `examples/doc-call-to-action/default.vue`

### Content

#### Two actions

Add a secondary outlined action when there is a real alternative to the primary one; it stacks under the primary.

File: `examples/doc-call-to-action/two-actions.vue`

### Compositions

#### Markdown

Use the `<CallToAction>` tag in a docs page: `DocMarkdown` turns it into a real `DocCallToAction`. Braced attribute values are JSON, so a docs author copies them from the props or a page entry and never imports the component. The text between the tags is the offer copy.

File: `examples/doc-call-to-action/markdown.vue`
