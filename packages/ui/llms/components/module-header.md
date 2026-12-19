---
title: "Module Header"
description: "The framed header row that opens a page section: an optional overline, the section's `h2`, an optional description and an optional row of actions, held inside a registration frame whose bottom rule is what divides the…"
import: "@aziontech/ui/module-header"
structure: monolithic
stability: ga
url: https://design.azion.run/components/module-header
md_url: https://design.azion.run/components/module-header.md
json_url: https://design.azion.run/components/module-header.json
---

# Module Header

> The framed header row that opens a page section: an optional overline, the section's `h2`, an optional description and an optional row of actions, held inside a registration frame whose bottom rule is what divides the header from the section body. `variant` picks the layout: `center` for a symmetric opener, `start` for a reading-order one, and `split` for a wide row that sets the headline against its description.

- Import: `import ModuleHeader from '@aziontech/ui/module-header'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [module-header.json](module-header.json)

## Usage

```vue
<script setup>
  import ModuleHeader from '@aziontech/ui/module-header'
  import Button from '@aziontech/ui/button'
</script>

<template>
  <ModuleHeader
    eyebrow="Platform"
    title="Everything runs at the edge"
    description="One platform for applications, security and observability."
  >
    <template #actions>
      <Button label="Start building" />
    </template>
  </ModuleHeader>
</template>
```

## When to use

- Use ModuleHeader as the header row of a marketing band; console pages use Subheader.
- Opening a marketing or landing page section that needs a framed header.
- Whenever the header itself should carry the rule that separates it from the content below, with no extra margin.
- For a wide band whose headline and supporting sentence should sit side by side rather than stacked: `align="split"`.

## When not to use

- For the page's leading band and its `h1`: use `hero` instead.
- For the top bar of an application shell: use `app-header` instead.
- For a plain framed container with arbitrary content: use `registration-frame` instead.

## Do

- Leave `framed` on when the header is a brick of its own in a page column; turn it off when a band composes the header inside a frame it already draws, so the rule and the padding are not drawn twice.
- `framed` defaults to `true` here, unlike `call-to-action`, `faq` and `media-split`, where it defaults to `false`: a section title most often opens a page section as its own brick, while those components are most often composed inside a band's frame. The default stays as it is because flipping it would change every existing page; pass `framed` explicitly when composing.
- Keep one `module-header` per section, and let it own the section's `h2` so the page keeps one document outline. `size` changes the headline's step on the type scale, never its heading level: a page with a `large` and a `small` header still reads as two `h2`s.
- Leave `size` at `medium` for an ordinary section opener. Reach for `large` only where the headline is the band's whole statement, and for `small` where the header opens a subsection inside a band that already has one.
- Write the eyebrow as one or two words: it is set uppercase and prefixed with `//`, so a sentence in it reads as noise.
- Reach for `split` when the description is long enough to earn its own column. The three columns start at `lg` (1024px); on a phone or a tablet it stacks back under the headline, because a third of a 768px band is too narrow for a headline or a sentence.
- In `split`, set `--module-header-headline-span` to `2` from the consumer's class to run the headline across the middle column too, when it would otherwise wrap to three lines; the description keeps the third column, and the default `1` leaves that column as air. `--module-header-headline-max` caps the headline's width inside its span (`none` by default), so a headline that would fit on one line across two columns still breaks into two.
- In `split`, set `descriptionWidth="wide"` when the description runs to a paragraph and would stack six or more lines in the third column alone; it then spans the middle and third columns, capped at `--container-xl` and aligned to the right edge so it ends where the narrow description ends. It takes the column a `--module-header-headline-span` of `2` would claim, so use one or the other. Outside `split` the prop has no effect.
- Put the section's CTAs in the `actions` slot rather than in the body; the slot already stacks them fluid below `sm` and aligns them with the chosen `align` above it.
- The vertical rhythm around the header belongs to the `spacer` frames on either side, not to this component.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `kind` is now `align`; values: `centered` → `center`, `left` → `start`, `horizontal` → `split`.
- `variant` is now `align`.

## Related

- [hero](hero.md): the opening band; its `Hero.Title` renders the page's `h1` at hero scale.
- [registration-frame](registration-frame.md): the frame this component composes.
- [spacer](spacer.md): the empty frame that sets the air before and after a section header; this component holds no vertical air of its own beyond its padding.
- [eyebrow](eyebrow.md): the eyebrow treatment rendered above the headline.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` |  | **Required.** Headline of the section, rendered as the section's `h2`. |
| `description` | `string` | `''` | Supporting sentence under the headline; overridden by the default slot. |
| `eyebrow` | `string` | `''` | Short uppercase overline rendered above the headline. |
| `align` | `'start' \| 'center' \| 'split'` | `'center'` | Layout of the header: `center` stacks and centers the copy, `start` stacks it at the start edge, `split` sets the headline and its description in two columns. |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | Step of the headline on the heading scale: `small` for a subsection inside a band, `medium` for an ordinary section opener, `large` for a band whose headline is the statement. |
| `framed` | `boolean` | `true` | Draw the header's own frame and padding. Turn it off when the header is composed inside a band that already owns both. |
| `padding` | `'small' \| 'medium'` | `'medium'` | Vertical padding of the framed header: `medium` for a section opener, `small` for a header that sits tight over its band. |
| `descriptionWidth` | `'narrow' \| 'wide'` | `'narrow'` | Width of the description in the horizontal layout: `narrow` keeps it to the third column, `wide` runs it across the middle column too. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | Description body; replaces the `description` prop when provided. |
| `actions` | — | Call-to-action row under the copy, aligned with the chosen `align`. |

## States

- Visual states: `default`
- `data-align` mirrors the `align` prop: `start` | `center` | `split`
- `data-size` mirrors the `size` prop: `small` | `medium` | `large`
- `data-framed` present when the header draws its own frame and padding
- `data-padding` mirrors the `padding` prop: `small` | `medium`
- `data-description-width` mirrors the `descriptionWidth` prop: `narrow` | `wide`

## Accessibility

- Keyboard map: none of its own, `Tab` reaches only the controls placed in the `actions` slot, in DOM order.
- ARIA: the headline is a real `h2` (the page's `h1` belongs to `Hero.Title`), so no `role` or `aria-label` is added; the frame's rules and corner marks stay `aria-hidden="true"`. In `split` the headline precedes its description in DOM order, so the reading order matches the visual one.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use to open a section: eyebrow, headline and description, centered (`align="center"`, the default) inside the frame. The frame's bottom rule divides the header from the section body, so no margin is needed below it.

File: `examples/module-header/default.vue`

### Sizes

#### Sizes

Pick `size` by how loud the header should be: `small`, `medium` and `large` move the headline between `text-heading-lg`, `text-heading-xl` and `text-heading-2xl`. The description stays at reading size in all three, and the heading stays an `h2`, so the page outline is unaffected by how loud a header is.

File: `examples/module-header/sizes.vue`

### Content

#### With actions

Use the `actions` slot for the calls to action under the header. It owns its own responsive layout: the controls stack full-width below `sm` and return to a content-width row above it, centered only when the header is.

File: `examples/module-header/with-actions.vue`

### Layout

#### Start

Use `align="start"` for a header that reads with the content below it, such as a section of a docs or product page. It shares the centered layout's single column and differs only in alignment.

File: `examples/module-header/start.vue`

#### Split

Use `align="split"` for a wide section: the headline and its description sit in a three-column grid, which makes the header read as one row instead of a tall stack.

File: `examples/module-header/split.vue`

#### Description widths

Pick `descriptionWidth` for the split layout by comparing both: `narrow` keeps the description to the third column; `wide` runs it across the middle column too, for a description long enough to stack into a tall block on its own.

File: `examples/module-header/description-widths.vue`
