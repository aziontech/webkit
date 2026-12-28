---
name: faq-section
category: section
structure: monolithic
status: implemented
spec_version: 4
created: 2026-11-05
last_updated: 2026-12-28
checksum: de8e12772cc814db0bf1805eaa3684ee38e4c515ab6f773e8957ca207fced699
---

# FaqSection — Component Spec

## Purpose

The frequently asked questions band near the end of a landing page: the heading in the left column and the questions on the right, each answer closed until the reader opens it, one at a time. It is a page section: the site places it from a `{ _id: 'faq-section', props }` entry and binds `props` straight onto it, and it composes `module` and `faq`. An answer is a markdown string, so it can run to several paragraphs (split by a blank line) and `- ` bullet lists, and a sentence can carry a link, bold or italic text, all without a slot or `v-html`.

## When to use

- Use FaqSection for the questions band of a marketing page placed from page JSON (Markdown answers).
- Rendering page JSON, or you need a whole band with no custom content: the section (`faq-section`). Building an SFC by hand, needing slots, or nesting inside another band: the primitive (`faq`).
- To answer the handful of questions a reader still has before the closing call to action.

## When NOT to use

- For answers that need content beyond paragraphs, bullet lists and inline links (tables, images, code): compose `faq` with its `answer` slot.
- For a single highlighted question with an action: use `call-to-action`.

## Related

- `faq`: the framed accordion band this section renders.
- `closing-call-to-action-section`: the band that usually follows it.

## Best practices

- Use one FAQ section per page and give it `anchor: 'faq'` so a page can link straight to it.
- Keep an answer short; links use `[label](href)`, bold `**text**` and italic `*text*`.
- Separate paragraphs with a blank line; start each bullet with `- ` and keep the list in its own block.
- Absolute `https://` links open in a new tab; site-relative links stay in the tab.

## Usage

```vue
<script setup>
  import FaqSection from '@aziontech/ui/faq-section'
</script>

<template>
  <FaqSection
    anchor="faq"
    title="Frequently asked questions"
    :items="[
      { question: 'Are there cold starts?', answer: 'No. Each function runs in a V8 isolate.' },
      {
        question: 'Which frameworks are compatible?',
        answer: 'See the full [frameworks list](/en/documentation/).'
      }
    ]"
  />
</template>
```

## Props

| Prop     | Type               | Default | Required | JSDoc                                                                                                                                                     |
| -------- | ------------------ | ------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `anchor` | `string`           | `''`    | false    | In-page id set on the band so a `#hash` link can scroll to it.                                                                                            |
| `title`  | `string`           | `''`    | false    | Headline of the band, rendered by the FAQ as its `h2` in the left column.                                                                                 |
| `items`  | `FaqSectionItem[]` | `[]`    | false    | The questions in display order; each is `{ question, answer }` where `answer` is markdown carrying paragraphs, bullet lists, links, bold and italic text. |

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`, `open` (one answer at a time, owned by the composed accordion)
- Empty: when `items` is empty the band renders nothing but its root
- An answer renders `[label](href)` as a link, `**text**` as bold and `*text*` as italic; any other text is shown as written, an asterisk beside a space included (`*.example.com and *.example.org`)
- An answer with a blank line or `- ` lines renders as stacked paragraphs and an ARIA list (`role="list"` / `listitem`, inside the accordion's paragraph); a single-paragraph answer renders as inline text, as before

## Motion & Animations

_none_

## Tokens

| Region                         | Token (TOKENS.md)                                                |
| ------------------------------ | ---------------------------------------------------------------- |
| answer links                   | `.text-link`                                                     |
| answer block gap / list indent | `var(--spacing-sm)` / `var(--spacing-2xs)` / `var(--spacing-lg)` |
| anchor scroll offset           | `var(--spacing-2xl)`                                             |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.2 AA)

- Visible focus: owned by the composed accordion triggers and the answer links.
- Keyboard map: `Tab` moves between the questions and the links of an open answer; `Enter` / `Space` toggles a question.
- ARIA: the `faq` renders the band's `<section>` labelled by its `h2`; the root is a plain `div` so the band has one landmark. A link that opens a new tab carries `rel="noopener noreferrer"`.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): owned by `faq`.
- `motion-reduce:transition-none motion-reduce:transform-none`: the band adds no motion; the accordion carries its own fallback.
- Touch target: owned by the accordion triggers.
- Unsafe `href` (`javascript:`, `data:`, any non-web scheme, `//host`): shows the link label as plain text.

## Examples

- Default

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
