---
title: "Integration Card"
description: "Use IntegrationCard for one tile of a catalog of integrations, extensions or plugins; for a bordered box of related content use Card, and for a collection of resource records shown as cards use CardList."
import: "@aziontech/ui/integration-card"
structure: monolithic
stability: ga
url: https://design.azion.run/components/integration-card
md_url: https://design.azion.run/components/integration-card.md
json_url: https://design.azion.run/components/integration-card.json
---

# Integration Card

> Use IntegrationCard for one tile of a catalog of integrations, extensions or plugins; for a bordered box of related content use Card, and for a collection of resource records shown as cards use CardList. A catalog tile laid out from props: a logo mark, the item name, its vendor, a short description, badges, the installed state and one action. The name is the tile's single target: a link when `href` is set, otherwise a button that emits `select`, stretched over the whole tile. `featured` gives the centred, raised layout used for a short row of picks above the full catalog. It was the `integration` variant of `Card` until 6.0, split out because a tile shares neither the header nor the footer of a content card.

- Import: `import IntegrationCard from '@aziontech/ui/integration-card'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [integration-card.json](integration-card.json)

## Usage

```vue
<script setup>
  import Button from '@aziontech/ui/button'
  import IntegrationCard from '@aziontech/ui/integration-card'
</script>

<template>
  <IntegrationCard
    title="Request Signer"
    vendor="Acme Inc."
    logo="az az-key"
    description="Sign every request at the edge with a rotating key."
    :badges="[{ label: 'Firewall' }]"
    @select="openDetail"
  >
    <template #actions>
      <Button
        label="Install"
        variant="outline"
        size="small"
      />
    </template>
  </IntegrationCard>
</template>
```

**Three ways in**. From a docs page it is the `<IntegrationCard />` tag `DocMarkdown` mounts (braced attribute values are JSON). From the site's page JSON it is the `IntegrationCard` scene a band draws by name (a `console-showcase-section` with `variant: "diagram"` and `texture: "none"`, so no texture sits behind it); the `logo`, `actions` and default slots and the `select` event stay Vue.

## When to use

- A catalog tile for an integration, an extension or a plugin: the logo, the name, the vendor, a short description, badges, the installed state and one action.
- A short row of highlighted integrations above the full catalog (Featured): add `featured` for the centred, raised layout with the badges in the corner.
- A starter template or next-step tile that carries a mark, a name and a short description and links somewhere.

## When not to use

- A bordered box of related content with a title, a body and a footer: use `card`.
- One record of a resource list shown as cards, with selection and fields: use `card-list` (with `useCollection`).
- One tier of a pricing comparison: use `pricing-card`.
- A single row of title, description, media and actions: use `item`.

## Do

- The tile is laid out from props: `title`, `logo` (or the `logo` slot), `vendor`, `description`, `badges` and `installed`. The title becomes a link when `href` is set, otherwise a button that emits `select`, and it stretches over the whole tile so the tile is one target. Put a single action (Install, Configure) in the `actions` slot; it sits above the stretched target and stays reachable on its own.
- Keep the description to one or two sentences; the tile clamps it to three lines.
- Show at most two badges (category, context, plan). The installed state is a prop, not a badge, so it reads the same everywhere.
- Tiles sit under a section heading, so their title is an `h3`.
- `featured` centres the mark, the name, the vendor and the description on a raised surface with a primary glow at the top, and moves the badges to the top end corner, and a badge without `severity` or `variant` stays `info`, as on the plain tile. Use it for a row of at most three or four picks above the full catalog, never for every tile; the full catalog keeps the plain tile.

## Related

- [card](card.md): the content box this tile was split from; shares its surface tokens.
- [tag](tag.md): renders the badges and the Installed state.
- [third-party-logo](third-party-logo.md): draws the vendor logo when `logoName` is set, loaded as an async chunk only then.
- [card-list](card-list.md): the resource list in card form, with selection.
- `view/view-marketplace`: the block that lays these tiles out in a filtered grid.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `''` | The item name; the tile's single target. |
| `logo` | `string` | `''` | Icon class for the logo mark. The `logo` slot takes an image instead. |
| `logoName` | `string` | `''` | Registered name of a vendor logo, drawn by `ThirdPartyLogo` (`small`, decorative) in the logo mark in place of the `logo` icon, such as `GitHub`; the mark widens to fit a wordmark (`data-wordmark`). The `logo` slot still wins. |
| `vendor` | `string` | `''` | Who publishes the item, shown as "by {vendor}". |
| `description` | `string` | `''` | One or two sentences on what the item does. |
| `badges` | `IntegrationCardBadge[]` | `[]` | Small tags such as the category or the context (`{ label, variant?, severity? }`, `variant` a `TagVariant` and `severity` a `TagSeverity` (`IntegrationCardBadgeVariant` and `IntegrationCardBadgeSeverity`); a badge with neither is `info`, in the plain and the featured layout). |
| `installed` | `boolean` | `false` | Shows the Installed tag. |
| `href` | `string` | `''` | The title links here; without it the title is a button that emits `select`. |
| `featured` | `boolean` | `false` | The featured layout, centred on a raised surface with a primary glow at the top and the badges in the top end corner. |

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `select` | `event: MouseEvent` | Without `href`: the title (the whole tile) was activated. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | Extra content under the description. |
| `logo` | — | Replaces the logo mark, for an `img` with an empty `alt`. |
| `actions` | — | One action at the end of the tile, above the stretched title target. |

## States

- Visual states: `default`, `hover`, `focus-visible`
- `hover` shades the surface, `focus-visible` rings the whole tile with a 2px `--ring-color` outline 2px outside its edge, like `Button`, so focus never reads as the hover border (the tile draws it while its stretched title target holds focus), `installed` adds the success Installed tag.
- Featured (`featured`): the surface is raised; `hover` strengthens the border and brightens the top glow instead of shading the surface; the layout is centred and the badges sit in the top end corner. `data-featured` on the root drives the styles.
- Test ids: `integration-card` on the root, with `__logo` (and `__vendor-logo` inside it when `logoName` is set), `__title`, `__vendor`, `__installed`, `__actions`, and `__glow` and `__badges` when featured.

## Accessibility

- Keyboard map: `Tab` reaches the title (a link or a button) and then the action; `Enter` activates the title (`Space` too when it is a button).
- ARIA: the root is a `section`; the title is an `h3` holding the link or the button; the logo mark is `aria-hidden`; the featured glow is `aria-hidden`.

## Right-to-left

- Icons: the logo is not mirrored.
- User data: the vendor and the title render in `<bdi>`.

## Responsive

- The layout does not change with width; the description wraps and clamps to three lines.
- Narrow (≤ 640 px or a narrow grid track): the badges wrap under the title row; the action stays at the end of its own row. Featured: the corner badges keep their place and the centred block reserves the top inset for them.
- Touch: the whole tile is the target; the action is a regular `Button`.
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `integrationCard.byVendor` | by {vendor} | — |
| `integrationCard.installed` | Installed | — |

- Formatting: none.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use for a tile in an integrations catalog: the logo, the name, the vendor, a short description and a badge. The whole tile opens the detail through `select`, and the Install action in the `actions` slot stays its own target.

File: `examples/integration-card/default.vue`

### States

#### Installed

Use for an integration the account already has. `installed` shows the Installed tag, and the `actions` slot swaps Install for Configure.

File: `examples/integration-card/installed.vue`

### Icons

#### Vendor logo

Use when the vendor has a registered mark. `logoName` draws it through `ThirdPartyLogo` in place of the icon, and the mark widens to fit the wordmark. A generated view uses it, since it takes no slot.

File: `examples/integration-card/vendor-logo.vue`

### Layout

#### Featured

Use for a short row of highlights above the catalog. `featured` centres the mark, the name, the vendor and the description on a raised surface with a primary glow at the top, and puts the context badge in the corner.

File: `examples/integration-card/featured.vue`

### Behavior

#### Link

Use when each integration has its own page. With `href` the tile is a link to that page instead of emitting `select`.

File: `examples/integration-card/link.vue`

### Compositions

#### Markdown

Use to put the same tile in a docs page: `DocMarkdown` turns a `<IntegrationCard>` tag into a real `IntegrationCard`. Braced attribute values are JSON, so a docs author copies them from the props or a page entry and never imports the component. The `actions` slot and the `select` event stay Vue.

File: `examples/integration-card/markdown.vue`

#### Page JSON

Use to put the same tile in the marketing site's page JSON: `IntegrationCard` is a scene, so a band places it by name in its `scene` slot (here `console-showcase-section` with `variant: "diagram"` and `texture: "none"`, so nothing is painted behind it) and `SitePage` renders the entry with no code.

File: `examples/integration-card/page-entry.vue`
