---
title: Card
description: "Use Card for one bordered box of related content in product UI; for a collection of records shown as cards use CardList, for a catalog tile use IntegrationCard, and for the frame of a dashboard chart use ChartCard."
import: "@aziontech/ui/card"
structure: monolithic
stability: ga
url: https://design.azion.run/components/card
md_url: https://design.azion.run/components/card.md
json_url: https://design.azion.run/components/card.json
---

# Card

> Use Card for one bordered box of related content in product UI; for a collection of records shown as cards use CardList, for a catalog tile use IntegrationCard, and for the frame of a dashboard chart use ChartCard. A bordered surface that groups related content under a title, with a header, a body and an optional footer the consumer composes. It holds a settings block, a summary or a form section.

- Import: `import Card from '@aziontech/ui/card'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, Generative UI, site pages (page JSON)
- API as JSON: [card.json](card.json)

## Usage

```vue
<script setup>
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
</script>

<template>
  <Card title="Domains">
    <template #header-actions>
      <Button
        label="Edit"
        variant="ghost"
        size="small"
      />
    </template>
    <p>Associate a custom domain to handle user access.</p>
    <template #footer>
      <Button
        label="Save"
        variant="primary"
        size="medium"
      />
    </template>
  </Card>
</template>
```

**Docs tag and page JSON** (rule `azion-ui-content-channels`). Markdown writes `<Card>`, which renders `DocCard` (a docs piece). From the site's page JSON it is the `Card` scene a band draws by name (a `console-showcase-section` with `variant: "diagram"` and `texture: "none"`, so no texture sits behind it); the body is a text child, and the `header`, `header-actions` and `footer` slots stay Vue.

## When to use

- Group related console content into one bordered surface with a title header, a body and an optional footer, such as a settings block, a summary or a form section.
- Host a divided list edge to edge: set `:padded="false"` and put an `Item` list in the body.
- A centered single-card screen (sign-up, onboarding, a success page) that needs header, body and footer regions.

## When not to use

- The surface sits above the page as a modal or a side sheet: use `dialog` or `drawer`.
- It is one tier of a pricing comparison: use `pricing-card`.
- It is a framed cell or band of a marketing page: use `registration-frame` or `card-grid`.
- It is a single row of title, description, media and actions: use `item`.
- It is one record of a resource list shown as cards, with selection and fields: use `card-list` (with `useCollection`).
- It is a catalog tile for an integration, an extension or a plugin (logo, vendor, badges, installed state): use `integration-card`.

## Do

- Put the body in the default slot.
- Use `title` for a plain heading (rendered as an `h2`; set `heading-level` to `3` or deeper when the card sits under a section's `h2` or inside another card, so the page outline stays in order). Use the `header` slot only when the header needs another layout: it replaces both the title and `header-actions`.
- `header-actions` content stays hidden until the header is hovered or focused, so keep it to secondary actions and never make it the only way to reach a control.
- Set `:padded="false"` only when the content draws its own inset or needs flush dividers.
- The footer renders only when the `footer` slot has content; don't pass an empty template to reserve space.
- To make the whole card one link (a template or a destination tile), set `href` instead of wrapping the card in an anchor or stretching a hand-made link over it. Keep buttons and other links out of a linked card: its content is the link's name.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- Slot `#header-action` is now `#header-actions`.
- Slot `#action` was removed: Card has one layout in 6.0; a catalog tile is IntegrationCard from @aziontech/ui/integration-card, with the same props, the select event and the logo and actions slots.
- Slot `#content` is now `#default`.
- `kind` was removed: Card has one layout in 6.0; a catalog tile is IntegrationCard from @aziontech/ui/integration-card, with the same props, the select event and the logo and actions slots.
- `variant` was removed: Card has one layout in 6.0; a catalog tile is IntegrationCard from @aziontech/ui/integration-card, with the same props, the select event and the logo and actions slots.
- `logo` was removed: Card has one layout in 6.0; a catalog tile is IntegrationCard from @aziontech/ui/integration-card, with the same props, the select event and the logo and actions slots.
- `vendor` was removed: Card has one layout in 6.0; a catalog tile is IntegrationCard from @aziontech/ui/integration-card, with the same props, the select event and the logo and actions slots.
- `description` was removed: Card has one layout in 6.0; a catalog tile is IntegrationCard from @aziontech/ui/integration-card, with the same props, the select event and the logo and actions slots.

## Related

- [item](item.md): rows inside the card; with `padded` set to false, an `Item` list runs its dividers to the card edges.
- [integration-card](integration-card.md): the catalog tile, split out of Card in 6.0.
- [pricing-card](pricing-card.md): pricing tier card with its own price hierarchy and action.
- [card-grid](card-grid.md): responsive grid of cells for marketing pages.
- [panel](panel.md): the layered shell behind overlays, not an in-page card.
- [empty-state](empty-state.md): goes in the default slot when the card has no data yet.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `''` | Heading rendered in the header when the `header` slot is empty. |
| `headingLevel` | `2 \| 3 \| 4 \| 5 \| 6` | `2` | Heading level of the title, so a card under a section heading keeps the page outline. |
| `padded` | `boolean` | `true` | Pads the content region. Set `false` for flush, edge-to-edge content such as an `ItemList` with full-width dividers. |
| `href` | `string` | `''` | When set, the whole card is one link to this URL: the root renders as an anchor. Keep other interactive content out of a linked card. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `header` | — | Replaces the default header layout (title + header-actions). |
| `header-actions` | — | Actions aligned to the end of the default header; visible on header hover. |
| `default` | — | Main card body: children passed without a slot name. |
| `footer` | — | Footer actions or metadata, at the inline end; omitted when empty. |

## States

- Visual states: `default`; with `href`, `focus-visible`. A static card takes no focus and has no pressed or disabled state; hovering or focusing inside it reveals the `header-actions` slot.
- Hover-free devices: the `header-actions` slot stays visible where the pointer cannot hover (`@media (hover: none)`).
- Footer: the footer row sets its content at the inline end (`justify-end`), the same as `PanelFooter` in a dialog or drawer; a footer that needs another layout fills the row with one `w-full` element of its own.
- Header only: with `padded` off and nothing in the default slot, the empty content region collapses and the header draws no bottom rule, so the card's own frame is the only line under it.

## Accessibility

- Keyboard map: with `href`, `Tab` focuses the card and `Enter` follows the link; without it the card is not focusable and only its own controls take `Tab`.
- ARIA: the root is a `section`; with `href` it is a native anchor whose name is the card's text, so the title comes first in the content.

## Right-to-left

- User data: the title and the slots are consumer content.

## Responsive

- Container queries: the content region is `@container/card`, so content inside follows the card's width.
- Narrow (≤ 640 px or a narrow container): the header keeps the title and the actions on one row; the content reflows.
- Touch: the `header-actions` slot stays visible on hover-free devices.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use to frame one short summary, such as the status of a workload: a title header and the body in the default slot.

File: `examples/card/default.vue`

### Content

#### Header

Use when the header needs its own layout, such as a title with an action that opens the record. An action rendered through the `header` slot stays visible, aligned to the end of the header; the custom title keeps the card title style (`text-title-sm`).

File: `examples/card/header.vue`

#### Footer

Use to give the card actions or metadata, such as Save and Cancel under a settings form. Filling the `footer` slot renders the footer bar.

File: `examples/card/footer.vue`

### Layout

#### Flush

Use for edge-to-edge content, such as a list of domains: set `padded=false`, so the rows of an `Item.List` bring their own padding and their dividers run to the card edges.

File: `examples/card/flush.vue`

### Behavior

#### Link

Use when the whole card opens one page, such as a template in a gallery. Set `href` and the root renders as an anchor with its own focus ring, and the card's text, title first, is the link's name. Keep buttons and other links out of a linked card.

File: `examples/card/link.vue`

### Compositions

#### Page JSON

Use to put a card on a marketing page with no code. `Card` is a scene, so a band places it by name in its `scene` slot (here `console-showcase-section` with `variant: "diagram"` and `texture: "none"`, so nothing is painted behind it) and `SitePage` renders the entry. The card body is a text child of the scene.

File: `examples/card/page-entry.vue`
