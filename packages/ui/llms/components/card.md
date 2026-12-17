# Card

> Use Card for one bordered box of related content in product UI; for a collection of records shown as cards use CardList, for a catalog tile use IntegrationCard, and for the frame of a dashboard chart use ChartCard. A bordered surface that groups related content under a title, with a header, a body and an optional footer the consumer composes. It holds a settings block, a summary or a form section.

- Import: `import Card from '@aziontech/ui/card'`
- Category: content · Surface: app · Structure: monolithic
- API as JSON: [card.json](card.json)

## When to use

- Group related console content into one bordered surface with a title header, a body and an optional footer, such as a settings block, a summary or a form section.
- Host a divided list edge to edge: set `:padded="false"` and put an `Item` list in the body.
- A centered single-card screen (sign-up, onboarding, a success page) that needs header, body and footer regions.

## Do

- Put the body in the default slot.
- Use `title` for a plain heading (rendered as an `h2`; set `heading-level` to `3` or deeper when the card sits under a section's `h2` or inside another card, so the page outline stays in order). Use the `header` slot only when the header needs another layout: it replaces both the title and `header-actions`.
- `header-actions` content stays hidden until the header is hovered or focused, so keep it to secondary actions and never make it the only way to reach a control.
- Set `:padded="false"` only when the content draws its own inset or needs flush dividers.
- The footer renders only when the `footer` slot has content; don't pass an empty template to reserve space.
- To make the whole card one link (a template or a destination tile), set `href` instead of wrapping the card in an anchor or stretching a hand-made link over it. Keep buttons and other links out of a linked card: its content is the link's name.

## Don’t

- The surface sits above the page as a modal or a side sheet: use `dialog` or `drawer`.
- It is one tier of a pricing comparison: use `pricing-card`.
- It is a framed cell or band of a marketing page: use `registration-frame` or `card-grid`.
- It is a single row of title, description, media and actions: use `item`.
- It is one record of a resource list shown as cards, with selection and fields: use `card-list` (with `useCollection`).
- It is a catalog tile for an integration, an extension or a plugin (logo, vendor, badges, installed state): use `integration-card`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [item](item.md): rows inside the card; with `padded` set to false, an `Item` list runs its dividers to the card edges.
- [integration-card](integration-card.md): the catalog tile, split out of Card in 6.0.
- [pricing-card](pricing-card.md): pricing tier card with its own price hierarchy and action.
- [card-grid](card-grid.md): responsive grid of cells for marketing pages.
- [panel](panel.md): the layered shell behind overlays, not an in-page card.
- [empty-state](empty-state.md): goes in the default slot when the card has no data yet.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `title` | `string` | `''` | false | Heading rendered in the header when the `header` slot is empty. |
| `headingLevel` | `2 \| 3 \| 4 \| 5 \| 6` | `2` | false | Heading level of the title, so a card under a section heading keeps the page outline. |
| `padded` | `boolean` | `true` | false | Pads the content region. Set `false` for flush, edge-to-edge content such as an `ItemList` with full-width dividers. |
| `href` | `string` | `''` | false | When set, the whole card is one link to this URL: the root renders as an anchor. Keep other interactive content out of a linked card. |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `header` | — | Replaces the default header layout (title + header-actions). |
| `header-actions` | — | Actions aligned to the end of the default header; visible on header hover. |
| `default` | — | Main card body: children passed without a slot name. |
| `footer` | — | Footer actions or metadata, at the inline end; omitted when empty. |

## States

- Visual states: `default`, `hover`, `focus-visible`, `active`, `disabled`
- Responsive: the content region is the `@container/card`, so `KeyValueList`, `Field orientation="responsive"` and any `@sm:`/`@md:` utility inside follow the card, not the window. A card used as a shrink-to-fit flex item must get an explicit width (`flex-1`, `w-full`, a grid track): inline-size containment gives the content no intrinsic width.
- Hover-free devices: the `header-actions` slot stays visible where the pointer cannot hover (`@media (hover: none)`).
- Link: with `href` (a safe URL) the root is an `a` with `data-link`, the text stays `--text-default` with no underline, and `focus-visible` draws the `--ring-color` ring offset against `--bg-canvas`; an empty or unsafe `href` keeps the `section`.
- Footer: the footer row sets its content at the inline end (`justify-end`), the same as `PanelFooter` in a dialog or drawer; a footer that needs another layout fills the row with one `w-full` element of its own.
- Header only: with `padded` off and nothing in the default slot, the empty content region collapses and the header draws no bottom rule, so the card's own frame is the only line under it.

## Accessibility

- Visible focus: `focus-visible:ring-2 focus-visible:ring-(--ring-color) focus-visible:ring-offset-2 focus-visible:ring-offset-(--bg-canvas)`
- Keyboard map: `Tab` focuses; `Enter`/`Space` activates; `Escape` closes overlays where applicable.
- ARIA: the root is a `section`; with `href` it is a native anchor whose name is the card's text, so the title comes first in the content.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons), including disabled state.
- `motion-reduce:transition-none motion-reduce:transform-none` on animated states.
- Touch target ≥40×40 px where the control is interactive.

## Right-to-left

- Layout: logical utilities only; the header actions sit at the end.
- Icons: none of its own.
- Keyboard: no arrow-key navigation of its own.
- User data: the title and the slots are consumer content.

## Internationalization

- Strings: none; every text is consumer content (`title` and the slots).
- Formatting: none.

## Responsive

- Container queries: the content region is `@container/card`, so content inside follows the card's width.
- Narrow (≤ 640 px or a narrow container): the header keeps the title and the actions on one row; the content reflows.
- Touch: the `header-actions` slot stays visible on hover-free devices.
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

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
