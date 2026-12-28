---
name: card
category: content
structure: monolithic
status: implemented
spec_version: 17
template: 2
figma:
  url: https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=562-6473
  node_id: 562:6473
checksum: 8316534b9713adae29bf603fe83afb251fd749214432b576235a696b53e5319f
created: 2026-05-22
last_updated: 2026-12-28
---

# Card — Component Spec

## Purpose

Use Card for one bordered box of related content in product UI; for a collection of records shown as cards use CardList, for a catalog tile use IntegrationCard, and for the frame of a dashboard chart use ChartCard.

A bordered surface that groups related content under a title, with a header, a body and an optional footer the consumer composes. It holds a settings block, a summary or a form section.

## When to use

- Group related console content into one bordered surface with a title header, a body and an optional footer, such as a settings block, a summary or a form section.
- Host a divided list edge to edge: set `:padded="false"` and put an `Item` list in the body.
- A centered single-card screen (sign-up, onboarding, a success page) that needs header, body and footer regions.

## When NOT to use

- The surface sits above the page as a modal or a side sheet: use `dialog` or `drawer`.
- It is one tier of a pricing comparison: use `pricing-card`.
- It is a framed cell or band of a marketing page: use `registration-frame` or `card-grid`.
- It is a single row of title, description, media and actions: use `item`.
- It is one record of a resource list shown as cards, with selection and fields: use `card-list` (with `useCollection`).
- It is a catalog tile for an integration, an extension or a plugin (logo, vendor, badges, installed state): use `integration-card`.

## Related

- `item`: rows inside the card; with `padded` set to false, an `Item` list runs its dividers to the card edges.
- `integration-card`: the catalog tile, split out of Card in 6.0.
- `pricing-card`: pricing tier card with its own price hierarchy and action.
- `card-grid`: responsive grid of cells for marketing pages.
- `panel`: the layered shell behind overlays, not an in-page card.
- `empty-state`: goes in the default slot when the card has no data yet.

## Best practices

- Put the body in the default slot.
- Use `title` for a plain heading (rendered as an `h2`; set `heading-level` to `3` or deeper when the card sits under a section's `h2` or inside another card, so the page outline stays in order). Use the `header` slot only when the header needs another layout: it replaces both the title and `header-actions`.
- `header-actions` content stays hidden until the header is hovered or focused, so keep it to secondary actions and never make it the only way to reach a control.
- Set `:padded="false"` only when the content draws its own inset or needs flush dividers.
- The footer renders only when the `footer` slot has content; don't pass an empty template to reserve space.
- To make the whole card one link (a template or a destination tile), set `href` instead of wrapping the card in an anchor or stretching a hand-made link over it. Keep buttons and other links out of a linked card: its content is the link's name.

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

## Props

| Prop           | Type                    | Default | Required | JSDoc                                                                                                                                 |
| -------------- | ----------------------- | ------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `title`        | `string`                | `''`    | false    | Heading rendered in the header when the `header` slot is empty.                                                                       |
| `headingLevel` | `2 \| 3 \| 4 \| 5 \| 6` | `2`     | false    | Heading level of the title, so a card under a section heading keeps the page outline.                                                 |
| `padded`       | `boolean`               | `true`  | false    | Pads the content region. Set `false` for flush, edge-to-edge content such as an `ItemList` with full-width dividers.                  |
| `href`         | `string`                | `''`    | false    | When set, the whole card is one link to this URL: the root renders as an anchor. Keep other interactive content out of a linked card. |

## Events

| _none_ | — | — |

## Slots

| Slot             | Scope | Notes                                                                      |
| ---------------- | ----- | -------------------------------------------------------------------------- |
| `header`         | —     | Replaces the default header layout (title + header-actions).               |
| `header-actions` | —     | Actions aligned to the end of the default header; visible on header hover. |
| `default`        | —     | Main card body: children passed without a slot name.                       |
| `footer`         | —     | Footer actions or metadata, at the inline end; omitted when empty.         |

> The body is the `default` slot (shadcn, Radix).

## States

- Visual states: `default`; with `href`, `focus-visible`. A static card takes no focus and has no pressed or disabled state; hovering or focusing inside it reveals the `header-actions` slot.
- Responsive: the content region is the `@container/card`, so `KeyValueList`, `Field orientation="responsive"` and any `@sm:`/`@md:` utility inside follow the card, not the window. A card used as a shrink-to-fit flex item must get an explicit width (`flex-1`, `w-full`, a grid track): inline-size containment gives the content no intrinsic width.
- Hover-free devices: the `header-actions` slot stays visible where the pointer cannot hover (`@media (hover: none)`).
- Link: with `href` (a safe URL) the root is an `a` with `data-link`, the text stays `--text-default` with no underline, and `focus-visible` draws the `--ring-color` ring offset against `--bg-canvas`; an empty or unsafe `href` keeps the `section`.
- Footer: the footer row sets its content at the inline end (`justify-end`), the same as `PanelFooter` in a dialog or drawer; a footer that needs another layout fills the row with one `w-full` element of its own.
- Header only: with `padded` off and nothing in the default slot, the empty content region collapses and the header draws no bottom rule, so the card's own frame is the only line under it.

## Motion & Animations

| Trigger              | Animation / Transition | Token  | Reduced-motion fallback         |
| -------------------- | ---------------------- | ------ | ------------------------------- |
| header action reveal | `transition-opacity`   | inline | `motion-reduce:transition-none` |

## Tokens

| Region     | Token (TOKENS.md)      |
| ---------- | ---------------------- |
| typography | .text-body-sm          |
| title      | .text-title-sm         |
| surface    | `var(--bg-surface)`    |
| text       | `var(--text-default)`  |
| spacing | `var(--spacing-md)` (region padding), `var(--spacing-sm)` (footer gap), `var(--spacing-xs)` (header gap) |
| shape | `var(--shape-card)` |
| border | `var(--border-default)` |
| ring       | `var(--ring-color)`    |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.2 AA)

- Visible focus: `focus-ring-offset` with `href`
- Keyboard map: with `href`, `Tab` focuses the card and `Enter` follows the link; without it the card is not focusable and only its own controls take `Tab`.
- ARIA: the root is a `section`; with `href` it is a native anchor whose name is the card's text, so the title comes first in the content.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons), including disabled state.
- `motion-reduce:transition-none motion-reduce:transform-none` on animated states.
- Touch target: with `href` the whole card is the hit area; otherwise the card has no control of its own.

## Internationalization

- Strings: none; every text is consumer content (`title` and the slots).
- Formatting: none.

## Right-to-left

- Layout: logical utilities only; the header actions sit at the end.
- Icons: none of its own.
- Keyboard: no arrow-key navigation of its own.
- User data: the title and the slots are consumer content.

## Responsive

- Container queries: the content region is `@container/card`, so content inside follows the card's width.
- Narrow (≤ 640 px or a narrow container): the header keeps the title and the actions on one row; the content reflows.
- Touch: the `header-actions` slot stays visible on hover-free devices.
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Performance

- Bundle budget: `./card` in `.size-limit.json` (`cn` carries `tailwind-merge`).
- Runtime budget: none: static.
- Heavy parts: none.

## Examples

- Default: title header + default slot body
- Header: an action rendered in the `header` slot, aligned to the end (justified: demonstrates the full-control header path)
- Footer: `footer` region with actions (justified: the footer bar only renders when the slot is filled)
- Flush: `padded=false` edge-to-edge content (mutually-exclusive boolean state of the `padded` prop)
- Link: `href` set: the whole card is one link (justified: the anchor root is its own state, with its own focus ring)
- Page JSON: a `Card` scene with a title and a text child in a `console-showcase-section` entry with `texture: "none"`, rendered by `SitePage`, with the JSON shown. Justified: the site channel.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
