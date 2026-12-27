---
title: "Doc Card"
description: "One cell of the grid a documentation page scans across: a leading glyph, an optional eyebrow, the title, the copy, and an optional call-to-action row at the foot."
import: "@aziontech/ui/doc-card"
structure: monolithic
stability: ga
url: https://design.azion.run/components/doc-card
md_url: https://design.azion.run/components/doc-card.md
json_url: https://design.azion.run/components/doc-card.json
---

# Doc Card

> One cell of the grid a documentation page scans across: a leading glyph, an optional eyebrow, the title, the copy, and an optional call-to-action row at the foot. It renders as an anchor when it has an `href` and as a plain block when it does not, so a card is either a destination or a statement: never a dead link. With the `actions` slot filled the root is a block whose title is the link, stretched over the card, so the controls sit inside the card and never inside an anchor.

- Import: `import DocCard from '@aziontech/ui/doc-card'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, docs pages (MDX)
- API as JSON: [doc-card.json](doc-card.json)

## Usage

```vue
<script setup>
  import DocCard from '@aziontech/ui/doc-card'
</script>

<template>
  <DocCard
    title="Applications"
    icon="az az-server"
    href="/docs/applications"
    link-label="Read the guide"
  >
    Serve and cache your application at the edge, close to the people using it.
  </DocCard>
</template>
```

## When to use

- Use DocCard only inside DocCardGroup on documentation pages; product UI uses Card.
- A grid of peer destinations: "what you can build", the product tiles a landing section opens with.
- A set of short, scannable entries whose titles carry most of the meaning.

## When not to use

- When each entry needs a sentence to be understood: use `DocItem` rows, one column, so every description is read at the page's own measure instead of squeezed into a cell.
- For a single call to action at the end of a page: that is a button, not a card.
- For an application surface: use `Card`, which is the console's carded surface.

## Do

- Keep the title to a noun phrase and let the copy carry the verb.
- Use `eyebrow` only when the title alone does not say who or when; it is not a category label.
- Set `link-label` when the card should close on an explicit call to action; otherwise the whole tile being the link is enough.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `overline` is now `eyebrow`.
- `link` is now `linkLabel`.

## Related

- `DocCardGroup`: the frame and grid this is a cell of; a card outside one has no cell ring.
- `DocItem`: the row counterpart. A card claims a whole tile; a row claims one line.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `''` | Card heading. |
| `eyebrow` | `string` | `''` | Small muted line above the title — who makes the thing, when the title does not say. |
| `icon` | `string` | `''` | Azion icon class for the leading glyph. Ignored when the `icon` slot is filled. |
| `href` | `string` | `''` | Destination; when set the whole card becomes the link. |
| `target` | `'_self' \| '_blank'` | `'_self'` | Where the link opens. |
| `label` | `string` | `''` | Fallback copy when the default slot is empty. |
| `linkLabel` | `string` | `''` | Call-to-action text; when set the card closes on a link row. A linked card without it shows the link glyph alone in its top-end corner. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | Card copy. |
| `icon` | — | The leading mark, when a font glyph will not do. Replaces `icon`. |
| `actions` | — | Controls at the foot of the card, such as a `CopyPromptButton`. With them the card is a block and its title is the link, stretched over the rest of the card. |

## Assets

- Icons: every valid name is in [icons.md](../foundations/icons.md) (MCP `list_assets({ kind: "icons" })`). An unknown class renders nothing.

## States

- Visual states: `default`, `hover` and `focus-visible`, the last two only when the card is a link
- The root element switches on data, not on an `as` prop: an anchor when `href` is set and the `actions` slot is empty, a plain block otherwise
- `data-stretched` marks the title link that covers the card while `actions` is filled; the actions sit above it
- `data-doc-chrome` is the `DocProse` contract (prose rules stop at the card's edge)

## Accessibility

- With `actions`, the title is the link (its name is the title alone) and each control is its own stop after it; focus on the title outlines the whole card in `--ring-color`.
- Keyboard map: `Tab` reaches a linked card; `Enter` follows it. A card with no `href` is not focusable and not announced as interactive.
- ARIA: the accessible name is the card's own title text, the anchor wraps the content, so nothing is duplicated into an `aria-label`. The glyph is decorative (`aria-hidden`).
- A card that leaves the documentation (absolute URL, `mailto:`, or explicit `target="_blank"`) carries `rel="noopener noreferrer"` and swaps the chevron for a diagonal arrow, so the destination change is visible and not colour-only. The arrow mirrors in right-to-left, so it points up and toward the inline end and its hover nudge moves the way it points.
- A link that opens a new tab (`target="_blank"`) carries a visually hidden ` (opens in a new tab)` (`common.newTab`) inside its accessible name, the same words `DocMarkdown` adds to external prose links.

## Right-to-left

- Icons: the chevron mirrors; the external-link arrow mirrors too (`rtl:-scale-x-100`), and its hover nudge moves toward the end edge (`rtl:group-hover:-translate-x-0.5`).

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use a linked card to send the reader to another page of the docs: a glyph, a title, copy, and the call-to-action row it closes on.

File: `examples/doc-card/default.vue`

### Content

#### With eyebrow

Use `eyebrow` when the title does not say who makes the thing or when: the overline sits above the title.

File: `examples/doc-card/with-eyebrow.vue`

#### With actions

Use the `actions` slot when the card also offers something to do, such as copying a prompt: the controls sit inside the card, and the title becomes the link that covers the rest of it.

File: `examples/doc-card/with-actions.vue`

### Behavior

#### External

Use `target="_blank"` for a card that leaves the documentation: it trades the chevron for a diagonal arrow and says it opens in a new tab.

File: `examples/doc-card/external.vue`

#### Without link

Leave `href` out when the card is not a destination: the root element is a block rather than an anchor, so it is neither focusable nor announced as a link.

File: `examples/doc-card/without-link.vue`
