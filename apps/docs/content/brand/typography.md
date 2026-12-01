---
title: Typography
description: The brand typefaces, how a page or a slide sets its type, and how that maps to the product type roles.
page: /brand/typography
source: Azion Brand Book v3 (2026-03-17), pages 52 and 53; Azion UI 6.0 theme
---

# Typography

Azion sets words in two families: a clean sans for everything you read, and a monospaced face for the technical voice of claims, labels and numbers. These are the 6.0 typefaces; they replace Sora, the sans of the Brand Book.

| Family      | Role                                                            | Where it comes from                                                                          |
| ----------- | --------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Rubik       | Headlines, body text, labels: everything you read               | `@aziontech/theme/fonts.css` (open licence, ships with the theme)                            |
| Proto Mono  | Eyebrows, claims, big numbers: the technical accent             | The first face of the theme's display stack; a commercial font each app or designer licenses |
| Roboto Mono | Code, and the display stack wherever Proto Mono is not licensed | `@aziontech/theme/fonts.css` (open licence, ships with the theme)                            |

In a slide or a document without Proto Mono, use Roboto Mono: it is the face every product screen falls back to, so the piece still matches the product.

## Building a hierarchy

| Level          | How it looks                                                           | Product type role                                                |
| -------------- | ---------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Headline       | Large, regular weight, in the strongest text colour                    | `text-heading-3xl` to `text-heading-lg`                          |
| Subtitle       | Smaller than the headline, still regular                               | `text-heading-md` to `text-heading-xs`                           |
| Eyebrow, claim | Mono, upper case, wide letter spacing, above the headline              | `text-overline-md`, `text-overline-sm` (the `Eyebrow` component) |
| Lead and body  | Smaller and lighter: the muted text colour keeps focus on the headline | `text-body-lg` to `text-body-sm`, colour `--text-muted`          |
| Big number     | Mono, very large, one figure per stat                                  | `text-big-number-lg` to `text-big-number-sm`                     |
| Link           | Underlined inside a sentence, in the link colour                       | `Link inline`, `--text-link`                                     |

Headings stay at regular weight: large display type keeps the brand's light look. Running text carries no bold; the headline and the eyebrow do the emphasis.

## Do

- Set every headline and paragraph in Rubik, and every eyebrow and big number in the mono display face.
- Use sentence case for headlines, slide titles and buttons.
- Underline every link that sits inside a sentence.
- Keep body text in the muted text colour so the headline leads.

## Don't

- Don't use Sora, Titillium Web or any other family in new work.
- Don't use the "shadow" or outline styles of Proto Mono.
- Don't set long paragraphs in a mono face.
- Don't make headlines bold to make them stand out; size and colour do that.
- Don't set text in orange; mark it with an orange bar or underline instead.
