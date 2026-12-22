---
title: Item
description: "Use Item rows for a short list of mixed rows (title, description, actions) that do not share columns; read-only label/value facts about one resource are KeyValueList, records compared across columns are a Table, and w…"
import: "@aziontech/ui/item"
structure: composition
stability: ga
url: https://design.azion.run/components/item
md_url: https://design.azion.run/components/item.md
json_url: https://design.azion.run/components/item.json
---

# Item

> Use Item rows for a short list of mixed rows (title, description, actions) that do not share columns; read-only label/value facts about one resource are KeyValueList, records compared across columns are a Table, and what a plan includes is a PlanFeatureList. Versatile flex row for title, description, media, and actions. Mirrors the shadcn-vue Item anatomy so consumers can reorder or omit regions. Compose with `ItemGroup` for gapped off-card lists, `ItemList` for divided in-card lists (inside a `Card`), and `ItemSeparator` between rows. Reference: https://www.shadcn-vue.com/docs/components/item (adapted to Azion UI tokens and naming).

- Import (dot notation): `import Item from '@aziontech/ui/item'`
- Root only (tree-shakeable): `import ItemRoot from '@aziontech/ui/item-root'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [item.json](item.json)

On this page: [Usage](#usage) · [When to use](#when-to-use) · [When not to use](#when-not-to-use) · [Do](#do) · [Common mistakes](#common-mistakes) · [Related](#related) · [API](#api) · [States](#states) · [Accessibility](#accessibility) · [Examples](#examples)

## Usage

```vue
<script setup>
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
</script>

<template>
  <Item.Group>
    <Item>
      <Item.Header>Updated 2 hours ago</Item.Header>
      <Item.Media type="icon">
        <i
          class="az az-firewall"
          aria-hidden="true"
        />
      </Item.Media>
      <Item.Content>
        <Item.Title>Firewall</Item.Title>
        <Item.Description>Blocks requests that match your rules.</Item.Description>
      </Item.Content>
      <Item.Actions>
        <Button
          label="Edit"
          variant="outline"
          size="small"
        />
      </Item.Actions>
      <Item.Footer>3 rules active</Item.Footer>
    </Item>
    <Item.Separator />
    <Item>
      <Item.Content>
        <Item.Title>Cache</Item.Title>
        <Item.Description>Serves content from the edge.</Item.Description>
      </Item.Content>
    </Item>
  </Item.Group>

  <Card :padded="false">
    <template #default>
      <Item.List>
        <Item>
          <Item.Content>
            <Item.Title>Domains</Item.Title>
            <Item.Description>Link custom domains to Azion.</Item.Description>
          </Item.Content>
        </Item>
      </Item.List>
    </template>
  </Card>
</template>
```

## When to use

- A row that pairs a title and description with leading media (icon, avatar, image) and trailing actions: settings entries, team members, next steps, notifications.
- A list of such rows: `Item.Group` for gapped rows off a card, `Item.List` for divided rows inside a `card`.
- A whole row that is one link or button: set `href` and the row renders as an anchor, or set `clickable` and bind `@click` and it renders as a native button.
- A compact option in a chooser list (a workload, a host, an application picked under a search field): `variant="option"` with `clickable`, so the row is a native button. The row is 40 px, the height of a `large` field: `--spacing-xs` block padding, `--spacing-sm` inline padding and gap, the title at `text-body-md`, inside a 1 px transparent edge that keeps the fills of two stacked rows 2 px apart (so the painted fill is 38 px). It paints `var(--bg-selected)` when the row is `aria-pressed="true"` or `aria-selected="true"`.

## When not to use

- Records that share columns and need sorting, selection or paging: use `table`.
- Hierarchical navigation rows in a sidebar: use `sidebar-menu`.
- A grid of selectable option cards: use `radio-group` with `variant="card"`.
- A single surface that frames arbitrary content: use `card`.

## Do

- Use `Item.Group` off-card and `Item.List` inside a `card` with `:padded="false"`; both force their child items' `variant` (`inline` in a group, `default` in a list), so do not set `variant` on rows inside them.
- `Item.List` draws its own dividers: do not add `Item.Separator` inside it.
- With `href` or `clickable` the whole row is one focusable control with the row's hover, active and focus ring, so do not also put buttons or links inside that row.
- Set `Item.Media` `type="icon"` for a glyph and `type="image"` for a picture; the frame sizes and clips the content.
- Use `size="small"` for dense lists; `medium` is the default.
- For the rows of a picker under a search field use `variant="option"` (not `size="small"` plus your own padding): it sets its own density and the selected fill from `aria-pressed` / `aria-selected`, so `size` does not change it. Keep option rows in a plain column, not in `Item.List` or `Item.Group`, which force their own variant.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `kind` is now `variant`; values: `outlined` → `outline`, `transparent` → `ghost`.
- `asChild` was removed: set href to render the row as a link or clickable to render it as a button, move the child's attributes and listeners onto the Item, and drop the inner element.
- On `Item.Media`: `kind` is now `type`.

## Related

- [card](card.md): the surface an `Item.List` sits in (with `:padded="false"`).
- [table](table.md): columnar data; below `sm`, `listing-table-section` swaps its table rows for `item` rows.
- [sidebar-menu](sidebar-menu.md): navigation rows with nesting and drill levels.
- [avatar](avatar.md): the usual leading media for people rows inside `Item.Media`.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `'default' \| 'outline' \| 'muted' \| 'inline' \| 'option'` | `'default'` | Item root surface variant. `inline` removes the row's outer padding (transparent surface) for inline placement and divided in-card lists. `option` is a compact chooser row (40 px with its transparent edge, title at body-md) that fills when its element is pressed or selected. |
| `size` | `'small' \| 'medium'` | `'medium'` | Item root density (padding and gap). |
| `href` | `string` | `''` | When set, the whole row renders as an anchor link to this URL. |
| `clickable` | `boolean` | `false` | Renders the whole row as a button; bind the click handler on the Item. Ignored when href is set. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | Every sub-component exposes `default` for its region. |

- `item.vue`: Root row container (`variant`, `size`). In a row with a description that a taller neighbour stretches, the text stays at the top beside its media.

### Item.Group

Import: `import ItemGroup from '@aziontech/ui/item-group'`

Vertical list (`ul`) with a gap between rows; for off-card lists. Forces its descendant Items to render inline (no per-item surface or padding) to avoid a box-in-box effect.

### Item.List

Import: `import ItemList from '@aziontech/ui/item-list'`

Vertical list (`ul`) that draws full-width dividers between rows and no gap; for in-card lists (inside a `Card` with `padded=false`). Forces its descendant Items to the `default` variant (padded rows, transparent surface, no per-item border) to avoid a box-in-box effect.

### Item.Separator

Import: `import ItemSeparator from '@aziontech/ui/item-separator'`

Horizontal divider between rows in a group.

### Item.Media

Import: `import ItemMedia from '@aziontech/ui/item-media'`

Leading media slot (`type` for icon/image frames).

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `type` | `'default' \| 'icon' \| 'image'` | `'default'` | ItemMedia region variant (icon frame, image frame). |

### Item.Content

Import: `import ItemContent from '@aziontech/ui/item-content'`

Main text column (title + description).

### Item.Title

Import: `import ItemTitle from '@aziontech/ui/item-title'`

Primary label line.

### Item.Description

Import: `import ItemDescription from '@aziontech/ui/item-description'`

Secondary muted text. It wraps in full and never clamps to an ellipsis: the description is often the one fact that tells two rows apart, so on a phone it takes the lines it needs (a consumer that wants a clamp adds `line-clamp-2` through `class`).

### Item.Actions

Import: `import ItemActions from '@aziontech/ui/item-actions'`

Trailing actions cluster.

### Item.Header

Import: `import ItemHeader from '@aziontech/ui/item-header'`

Optional top band (e.g. cover image).

### Item.Footer

Import: `import ItemFooter from '@aziontech/ui/item-footer'`

Optional bottom band.

## States

- Visual states on Item shell: `default` only, **except with `href` or `clickable`**, where the root is the whole-row anchor or button and gains row-level `hover`, `active`, and `focus-visible`
- Without `href` or `clickable`, the root is a `div` and slotted controls (`Button`, `a`, etc.) own hover, active, and `focus-visible`
- `data-variant` on Item root: `default` | `outline` | `muted` | `inline` | `option` (an Item inside `ItemGroup` is forced to `inline`; inside `ItemList` to `default`)
- `data-size` on Item root: `small` | `medium`
- `data-type` on ItemMedia: `default` | `icon` | `image`

## Accessibility

- An unsafe `href` (`javascript:`, `data:`, any non-web scheme, `//host`) never makes a link: the row renders as if `href` were empty.
- Keyboard map: slotted links and buttons supply Tab order; with `href` the row is one link (`Enter` follows it), with `clickable` one native button (`Enter` and `Space` activate it).
- ARIA: `ItemGroup` and `ItemList` render a native `ul` and tell their direct Items, through context, that they are list members; the consumer wires nothing. A member Item renders an `li` root. A member Item with `href` or `clickable` renders an `li` wrapper (`data-slot="item-listitem"`) around its anchor or button root, so a link row stays a link. An Item outside a list, or nested inside another Item, renders a `div` with no list role. `ItemSeparator` uses `role="separator"`, and is an `li` with `role="none"` when it sits directly inside a list, where a separator is not an allowed child. Every child an app places directly in `ItemList` or `ItemGroup` must render an `li` (an Item, a SettingsRow); a wrapper `div` between the list and its rows breaks the list.
- Context: the compound `./item` exports `useItemContext` and the `ItemContext` type; the composable throws outside an Item. `ItemContext` holds computed refs (`testId`, `variant`, `size`), so a custom part follows the Item when its props change.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Variants

#### Default

Use the default surface for a single row with a title, a description and a trailing action, such as a workload in a details panel.

File: `examples/item/default.vue`

#### Outline

Use `variant="outline"` when a row stands alone on the page and needs a visible border to read as one unit.

File: `examples/item/outline.vue`

#### Muted

Use `variant="muted"` for a secondary row, such as a paused workload, that should recede behind the active ones.

File: `examples/item/muted.vue`

#### Inline

Use `variant="inline"` when rows sit directly on the page with no card and no dividers: it removes the outer padding so items sit flush, here in a gapped `ItemGroup`.

File: `examples/item/inline.vue`

#### Option

Use `variant="option"` for the chooser rows under a search field in a create flow (a workload, a host): the 40 px row is as tall as the `large` search field above it. Each row is a `clickable` Item, so the row is a native button; the pressed one fills with the selected surface and shows a check. The variant sets its own density, so `size` does not change it.

File: `examples/item/option.vue`

### Types

#### With avatar

Use the default `ItemMedia` type with an `Avatar` for profile-style rows, such as a person to invite.

File: `examples/item/with-avatar.vue`

#### With icon media

Use `ItemMedia` with `type="icon"` to frame a leading icon before the title and the description, such as a security alert.

File: `examples/item/with-icon-media.vue`

#### With image media

Use `ItemMedia` with `type="image"` to crop a thumbnail at the start of the row; a second `ItemContent` column can show metadata such as a duration.

File: `examples/item/with-image-media.vue`

### Sizes

#### Sizes

The whole scale side by side: `medium` (the default) for a regular row, `small` for a compact row with reduced padding and gap, in a dense panel or list.

File: `examples/item/sizes.vue`

### Layout

#### Groups

Use `ItemGroup` for an off-card list: it stacks rows with a gap between them (no dividers) and forces its items inline (no per-item surface or padding) to avoid a box-in-box effect.

File: `examples/item/groups.vue`

#### With list

Use `ItemList` for an in-card list: placed inside a `Card` with `padded=false`, rows are separated by full-width dividers and sit flush to the card edges.

File: `examples/item/with-list.vue`

#### With list links

Use link rows inside an `ItemList` when each row opens a record: each whole row is an anchor set by `href` (`data-variant` forced to `default` by the list), separated by full-width dividers, with row-level hover and a focus-visible ring on Tab.

File: `examples/item/with-list-links.vue`

### Behavior

#### With link

Use `href` when the whole row navigates: the row renders as an anchor, the single focusable element of the row, with row-level hover and the focus-visible ring. Tab to a row to see it.

File: `examples/item/with-link.vue`
