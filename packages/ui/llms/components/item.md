# Item

> Use Item rows for a short list of mixed rows (title, description, actions) that do not share columns; read-only label/value facts about one resource are KeyValueList, records compared across columns are a Table, and what a plan includes is a PlanFeatureList. Versatile flex row for title, description, media, and actions. Mirrors the shadcn-vue Item anatomy so consumers can reorder or omit regions. Compose with `ItemGroup` for gapped off-card lists, `ItemList` for divided in-card lists (inside a `Card`), and `ItemSeparator` between rows. Reference: https://www.shadcn-vue.com/docs/components/item (adapted to Azion UI tokens and naming).

- Import: `import ItemRoot from '@aziontech/ui/item-root'`
- Compound import (dot notation, not tree-shakeable): `import Item from '@aziontech/ui/item'`
- Category: content · Surface: app · Structure: composition
- API as JSON: [item.json](item.json)

## When to use

- A row that pairs a title and description with leading media (icon, avatar, image) and trailing actions: settings entries, team members, next steps, notifications.
- A list of such rows: `Item.Group` for gapped rows off a card, `Item.List` for divided rows inside a `card`.
- A whole row that is one link or button: set `href` and the row renders as an anchor, or set `clickable` and bind `@click` and it renders as a native button.
- A compact option in a chooser list (a workload, a host, an application picked under a search field): `variant="option"` with `clickable`, so the row is a native button. The row is 40 px, the height of a `large` field: `--spacing-xs` block padding, `--spacing-sm` inline padding and gap, the title at `text-body-md`, inside a 1 px transparent edge that keeps the fills of two stacked rows 2 px apart (so the painted fill is 38 px). It paints `var(--bg-selected)` when the row is `aria-pressed="true"` or `aria-selected="true"`.

## Do

- Use `Item.Group` off-card and `Item.List` inside a `card` with `:padded="false"`; both force their child items' `variant` (`inline` in a group, `default` in a list), so do not set `variant` on rows inside them.
- `Item.List` draws its own dividers: do not add `Item.Separator` inside it.
- With `href` or `clickable` the whole row is one focusable control with the row's hover, active and focus ring, so do not also put buttons or links inside that row.
- Set `Item.Media` `type="icon"` for a glyph and `type="image"` for a picture; the frame sizes and clips the content.
- Use `size="small"` for dense lists; `medium` is the default.
- For the rows of a picker under a search field use `variant="option"` (not `size="small"` plus your own padding): it sets its own density and the selected fill from `aria-pressed` / `aria-selected`, so `size` does not change it. Keep option rows in a plain column, not in `Item.List` or `Item.Group`, which force their own variant.

## Don’t

- Records that share columns and need sorting, selection or paging: use `table`.
- Hierarchical navigation rows in a sidebar: use `sidebar-menu`.
- A grid of selectable option cards: use `radio-group` with `variant="card"`.
- A single surface that frames arbitrary content: use `card`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [card](card.md): the surface an `Item.List` sits in (with `:padded="false"`).
- [table](table.md): columnar data; below `sm`, `listing-table-section` swaps its table rows for `item` rows.
- [sidebar-menu](sidebar-menu.md): navigation rows with nesting and drill levels.
- [avatar](avatar.md): the usual leading media for people rows inside `Item.Media`.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `variant` | `'default' \| 'outline' \| 'muted' \| 'inline' \| 'option'` | `'default'` | false | Item root surface variant. `inline` removes the row's outer padding (transparent surface) for inline placement and divided in-card lists. `option` is a compact chooser row (40 px with its transparent edge, title at body-md) that fills when its element is pressed or selected. |
| `size` | `'small' \| 'medium'` | `'medium'` | false | Item root density (padding and gap). |
| `href` | `string` | `''` | false | When set, the whole row renders as an anchor link to this URL. |
| `clickable` | `boolean` | `false` | false | Renders the whole row as a button; bind the click handler on the Item. Ignored when href is set. |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | Every sub-component exposes `default` for its region. |

## Sub-component imports

- `@aziontech/ui/item-group`
- `@aziontech/ui/item-list`
- `@aziontech/ui/item-separator`
- `@aziontech/ui/item-media`
- `@aziontech/ui/item-content`
- `@aziontech/ui/item-title`
- `@aziontech/ui/item-description`
- `@aziontech/ui/item-actions`
- `@aziontech/ui/item-header`
- `@aziontech/ui/item-footer`

## Sub-components

- `item.vue`: Root row container (`variant`, `size`).
- `item-group.vue`: Vertical list (`ul`) with a gap between rows; for off-card lists. Forces its descendant Items to render inline (no per-item surface or padding) to avoid a box-in-box effect.
- `item-list.vue`: Vertical list (`ul`) that draws full-width dividers between rows and no gap; for in-card lists (inside a `Card` with `padded=false`). Forces its descendant Items to the `default` variant (padded rows, transparent surface, no per-item border) to avoid a box-in-box effect.
- `item-separator.vue`: Horizontal divider between rows in a group.
- `item-media.vue`: Leading media slot (`type` for icon/image frames).
- `item-content.vue`: Main text column (title + description).
- `item-title.vue`: Primary label line.
- `item-description.vue`: Secondary muted text. It wraps in full and never clamps to an ellipsis: the description is often the one fact that tells two rows apart, so on a phone it takes the lines it needs (a consumer that wants a clamp adds `line-clamp-2` through `class`).
- `item-actions.vue`: Trailing actions cluster.
- `item-header.vue`: Optional top band (e.g. cover image).
- `item-footer.vue`: Optional bottom band.

## States

- Visual states on Item shell: `default` only, **except with `href` or `clickable`**, where the root is the whole-row anchor or button and gains row-level `hover`, `active`, and `focus-visible`
- With `href` or `clickable`, the row paints `var(--bg-selected)` while it carries `aria-pressed="true"`, `aria-selected="true"` or `aria-checked="true"` (a row with `role="radio"` in a one-of-many pick list), whatever its `variant`: a pressed chooser row binds `:aria-pressed` on the Item and adds no fill class of its own
- Without `href` or `clickable`, the root is a `div` and slotted controls (`Button`, `a`, etc.) own hover, active, and `focus-visible`
- `data-variant` on Item root: `default` | `outline` | `muted` | `inline` | `option` (an Item inside `ItemGroup` is forced to `inline`; inside `ItemList` to `default`)
- `variant="option"`: `--spacing-xs` block padding, `--spacing-sm` inline padding and gap whatever the `size`, `Item.Title` at `text-body-md`, and `var(--bg-selected)` on the row while it carries `aria-pressed="true"`, `aria-selected="true"` or `aria-checked="true"`
- `data-size` on Item root: `small` | `medium`
- `data-type` on ItemMedia: `default` | `icon` | `image`

## Accessibility

- Visible focus: on slotted links and buttons. The Item shell draws no focus ring on its own, except with `href` or `clickable`, where the row itself (an anchor or a native button) receives the `focus-visible` ring (`focus-visible:ring-2 focus-visible:ring-(--ring-color)`) and hover/active feedback.
- Keyboard map: slotted links and buttons supply Tab order; with `href` the row is one link (`Enter` follows it), with `clickable` one native button (`Enter` and `Space` activate it).
- ARIA: `ItemGroup` and `ItemList` render a native `ul` (`CODE_QUALITY.md` § 3.10) and tell their direct Items, through context, that they are list members; the consumer wires nothing. A member Item renders an `li` root. A member Item with `href` or `clickable` renders an `li` wrapper (`data-slot="item-listitem"`) around its anchor or button root, so a link row stays a link. An Item outside a list, or nested inside another Item, renders a `div` with no list role. `ItemSeparator` uses `role="separator"`, and is an `li` with `role="none"` when it sits directly inside a list, where a separator is not an allowed child. Every child an app places directly in `ItemList` or `ItemGroup` must render an `li` (an Item, a SettingsRow); a wrapper `div` between the list and its rows breaks the list.
- Context: the compound `./item` exports `useItemContext` and the `ItemContext` type (`CODE_QUALITY.md` § 3.5); the composable throws outside an Item. `ItemContext` holds computed refs (`testId`, `variant`, `size`), so a custom part follows the Item when its props change.
- Contrast ≥4.5:1 for title and description text.
- `motion-reduce:transition-none` on color transitions.
- Touch target ≥40×40 px on slotted actions (owned by children).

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
