---
title: Faq
description: "The frequently-asked-questions band of a marketing page: a two-column panel with the section's heading on the left and the answers as a disclosure list on the right."
import: "@aziontech/ui/faq"
structure: monolithic
stability: ga
url: https://design.azion.run/components/faq
md_url: https://design.azion.run/components/faq.md
json_url: https://design.azion.run/components/faq.json
---

# Faq

> The frequently-asked-questions band of a marketing page: a two-column panel with the section's heading on the left and the answers as a disclosure list on the right. It is the page-level band, not the disclosure primitive: it composes `accordion`, which remains the right choice anywhere a bare expandable list is wanted. The band is drawn in the hairline register: the two columns and every row are separated by a one-pixel gap over a rule fill, so the seams are the grid's own gaps rather than borders on the cells. The rule under a row is held at the item's edge and drawn only while that item is open, which keeps exactly one rule per row in either state; the last row draws none, because it sits on the band's own floor. A single `--accordion-inset` hook, re-declared per breakpoint, puts the heading, every question and every answer on one content column.

- Import: `import Faq from '@aziontech/ui/faq'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, docs pages (MDX), site pages (page JSON)
- API as JSON: [faq.json](faq.json)

## Usage

```vue
<script setup>
  import Faq from '@aziontech/ui/faq'
</script>

<template>
  <Faq
    title="Frequently asked questions"
    :items="[
      {
        value: 'edge',
        question: 'What is edge computing?',
        answer: 'Running your code in the locations closest to your users, instead of one region.'
      },
      {
        value: 'pricing',
        question: 'How does pricing work?',
        answer: 'You pay for what you use, with no upfront commitment.'
      },
      {
        value: 'trial',
        question: 'Is there a free tier?',
        answer: 'Yes — every core feature is available on the free tier.'
      }
    ]"
  />
</template>
```

**Docs tag and page JSON** (rule `azion-ui-content-channels`). The same data renders from a docs page as the `<Faq>` tag `DocMarkdown` mounts (braced attribute values are JSON). The site places it through `faq-section`; the scoped `answer` slot stays Vue.

## When to use

- Use Faq in a hand-built SFC that needs rich answers in the `#answer` slot.
- Rendering page JSON, or you need a whole band with no custom content: the section (`faq-section`). Building an SFC by hand, needing slots, or nesting inside another band: the primitive (`faq`).
- As the FAQ band near the end of a marketing or pricing page.
- Whenever a page must answer a known set of objections without sending the reader to docs.
- When the answers are short enough to read in place rather than link out to.

## When not to use

- For a bare expandable list anywhere else: use `accordion` directly.
- For long-form reference content that belongs in documentation: use `doc-prose` and link to it.
- For a single expandable aside inside a section: use `accordion` with one item.

## Do

- `framed` decides who draws the rule. On, the band draws its own registration frame: its bottom rule and the two corner marks on it. Its top edge is `flush`, the bottom rule of the band above it (a `spacer` or a framed section), so the junction keeps one rule and one mark per corner. Off, the rule and the corner marks belong to the `module` or `registration-frame` the page assembles it into, so a band placed in an already-framed column never lands a second hairline on the column's own.
- Keep the band to the questions a reader actually asks before buying; a FAQ is objection handling, not a manual.
- Write each `question` as the reader would ask it, in their words rather than the product's.
- Keep answers to a couple of sentences and link out for the rest: use the `answer` slot when an answer needs a link or richer content.
- Give every item a stable `value`. It is the accordion's open-state key, so a reordered or re-keyed list loses whatever the reader had open.
- Leave the first item closed. An open answer on load pushes the rest of the list down and hides the range of questions.

## Related

- [accordion](accordion.md): the disclosure primitive this band renders its answers through.
- [module-header](module-header.md): the header for a section whose body is not a question list.
- [registration-frame](registration-frame.md): the frame the band is drawn with, applied by whatever assembles the page; the band draws none of its own unless `framed` is on.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `''` | Headline of the band, rendered as its `h2` in the left column. |
| `items` | `FaqItem[]` | `[]` | The questions and their answers, in order; each item is `{ value, question, answer }` where `value` is the item's stable key. |
| `framed` | `boolean` | `false` | Draw the band's own registration frame. Turn it off when the page already wraps the band in a frame. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `answer` | { item: FaqItem } | Replaces the rendered answer for every item, so an answer can carry a link or richer content; it renders in a padded block, so paragraphs, lists and code stay on the answer column, spaced `var(--spacing-xs)` apart. |

## States

- Each answer is closed on load; open state is owned by the composed `accordion`
- Empty: when `items` is empty the band renders no answer list and no frame

## Accessibility

- Keyboard map: delegated to `accordion`, `Tab` moves between questions, `Enter` / `Space` opens and closes the focused one.
- ARIA: the headline is a real `h2` and the band is a `<section>` labelled by it; the disclosure semantics (`aria-expanded`, the trigger/panel association) belong to `accordion` and are not re-declared here.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it to answer the objections a buyer raises before signing, here five, each written the way the reader would ask it. Every answer starts closed, so the band opens as a scannable list of questions rather than a wall of prose. A band with no items renders no frame at all.

File: `examples/faq/default.vue`

### Content

#### Rich answer

Use the `answer` slot when an answer needs more than text, such as a link: it replaces each rendered answer, and here every answer ends on a link to the page that settles it.

File: `examples/faq/rich-answer.vue`

### Layout

#### Framed

Set `framed` when nothing on the page frames the band: it draws its own registration frame, the bottom rule and its two corner marks. The top edge is the rule of the band above it on the page, so a junction keeps one hairline and one mark per corner.

File: `examples/faq/framed.vue`

### Compositions

#### Markdown

Use it to put the same questions in a docs page: `DocMarkdown` turns a `<Faq>` tag into a real `Faq`. Braced attribute values are JSON, so a docs author copies them from the props or a page entry and never imports the component.

File: `examples/faq/markdown.vue`
