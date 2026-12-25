---
title: "Link Directory"
description: "A directory of destinations laid out in columns on one set of shared hairlines: each column carries an overline heading over a rule, then its rows, a glyph, the destination's name, and one line of what it is."
import: "@aziontech/ui/link-directory"
structure: composition
stability: ga
url: https://design.azion.run/components/link-directory
md_url: https://design.azion.run/components/link-directory.md
json_url: https://design.azion.run/components/link-directory.json
---

# Link Directory

> A directory of destinations laid out in columns on one set of shared hairlines: each column carries an overline heading over a rule, then its rows, a glyph, the destination's name, and one line of what it is. It is the page-level navigation band a marketing page closes a section with, so a reader who got that far can leave for anything the platform holds without going back to the bar.

- Import (dot notation): `import LinkDirectory from '@aziontech/ui/link-directory'`
- Root only (tree-shakeable): `import LinkDirectoryRoot from '@aziontech/ui/link-directory-root'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [link-directory.json](link-directory.json)

## Usage

```vue
<script setup>
  import LinkDirectory from '@aziontech/ui/link-directory'
</script>

<template>
  <LinkDirectory
    aria-label="Platform"
    :columns="4"
    :mobile-columns="2"
  >
    <LinkDirectory.Column title="Build">
      <LinkDirectory.Item
        icon="az az-workloads"
        title="Workloads"
        description="Put an application on a hostname, everywhere"
        href="/workloads"
      />
      <LinkDirectory.Item
        icon="az az-functions"
        title="Functions"
        description="Run serverless code at the edge"
        href="/functions"
      />
    </LinkDirectory.Column>
    <LinkDirectory.Column title="Store">
      <LinkDirectory.Item
        icon="az az-sql-database"
        title="SQL Database"
        description="A distributed SQL database"
        href="/sql-database"
      />
    </LinkDirectory.Column>
  </LinkDirectory>
</template>
```

## When to use

- Use LinkDirectory for a columned directory of destinations inside a marketing band.
- As the "everything on the platform" band of a product, solutions or pricing page, under a `module-header` and inside the page's frame.
- When a set of destinations is grouped and the group's name carries as much as the destinations under it.
- When each destination needs a glyph and one line of what it is, not just a label.
- When the same directory appears on several pages and has to read identically on every one.

## When not to use

- For the header's mega-menu: use `navigation-menu`, which owns the trigger, the panel, and the open/closed state this block deliberately has none of.
- For a set of claims rather than destinations: use `card-grid` with `feature-item`, or `bento-grid` when the claims are unequal.
- For the site-wide link directory at the foot of the page: use `footer`, which already lays its columns out.
- For a trail back up the current hierarchy: use `breadcrumb`.
- For the headings of the page currently being read: use `doc-table-of-contents`.

## Do

- Name the block with `aria-label`. It is a `nav` landmark, and a page carrying more than one needs every one of them named.
- Let the grid draw the rules: a column paints the page canvas and the 1px gaps between columns are the hairlines, so a border added inside a column doubles them.
- Keep the column count and the number of groups in step: four groups in a three-column block wrap the fourth onto a row of its own, beside two tracks of bare canvas.
- Give every row in a column a `description`, or give none of them one; a single row without its line reads as a mistake rather than as brevity.
- Leave `href` empty for a destination that does not exist yet. The row still renders and still reads, and it does not answer the pointer or take focus.
- Inside a framed page column, set the surrounding `registration-frame` to `flush` so the column's rules stay one hairline each.

## Related

- [card-grid](card-grid.md): the equal-cell grid whose `divider` register draws its rules the same way; reach for it when the cells are cards rather than columns of links.
- [bento-grid](bento-grid.md): unequal cells on the same shared rules.
- [navigation-menu](navigation-menu.md): the same anatomy inside an overlay, with a trigger and a panel.
- [footer](footer.md): the other place a directory of links is laid out in columns.
- [module](module.md) / `registration-frame`: the frame this block is normally dropped into.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `ariaLabel` | `string` | `''` | Accessible name for the navigation landmark; a page carrying more than one needs each of them named. |
| `columns` | `2 \| 3 \| 4` | `4` | How many columns the directory fans out to at the large breakpoint. |
| `mobileColumns` | `1 \| 2` | `1` | How many columns the directory holds below the small breakpoint. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The columns, composed as `LinkDirectory.Column` elements in reading order. |

Column props: `title` (`string`, default `''`), the column's overline heading, which also names its list for a screen reader. Column slot: `default`, the column's rows, composed as `LinkDirectory.Item` elements.

Item props: `icon` (`string`, default `''`), icon-font class for the glyph, e.g. `az az-workloads`; `title` (`string`, default `''`): the destination's name, the row's first line; `description` (`string`, default `''`): one line of what the destination is, omitted when empty; `href` (`string`, default `''`): the destination, where empty renders a row that is not a link and not focusable. Item event: `click`, `(event: MouseEvent, item: LinkDirectoryItemTarget)`, fired only by a row that has an `href`, with `item` carrying `{ title, href }` so a consuming app can `preventDefault()` and route the destination itself instead of reloading.

The compound `index.ts` annotates the `Object.assign` result with an explicit `typeof LinkDirectory & { Column: typeof LinkDirectoryColumn; Item: typeof LinkDirectoryItem }` type. Without it, declaration emit expands the root's private `Props` interface and `vue-tsc` fails with TS4082 ("default export of the module has or is using private name"). Do not simplify it back to a bare `Object.assign`.

### LinkDirectory.Column

Import: `import LinkDirectoryColumn from '@aziontech/ui/link-directory-column'`

one column of the directory: its overline heading over a rule, then the rows it holds, as a list that heading names.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `''` | The column's overline heading, which also names its list of rows. |

### LinkDirectory.Item

Import: `import LinkDirectoryItem from '@aziontech/ui/link-directory-item'`

one destination row: a glyph, the destination's name, and one line of what it is.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `icon` | `string` | `''` | Icon-font class for the destination's glyph. |
| `title` | `string` | `''` | The destination's name, the row's first line. |
| `description` | `string` | `''` | One line of what the destination is. |
| `href` | `string` | `''` | The destination; empty renders a row that is not a link. |

## States

- Visual states: `default`, `hover`, `focus-visible`
- `data-columns` and `data-mobile-columns` on the block mirror the track counts it lays out at each breakpoint
- `data-linked` on a row mirrors a non-empty `href`; it is what gates the row's hover and focus plate (inset 1px from each edge, so two lit rows never touch) and its brand glyph, so a row with nowhere to go never answers the pointer
- Below the small breakpoint the block holds `mobileColumns` tracks and every column claims one of them
- While the grid holds two tracks (a three- or four-column block between the small and large breakpoints, or `mobileColumns` `2`), a last column left alone on its row spans both tracks, so no empty cell shows the divider fill
- At the large breakpoint, a three- or four-column block whose last row is not full keeps its columns one track wide and fills the free tracks with one canvas cell
- Empty: a block with no columns draws no rules, so an unfilled block leaves no hairline on the page

## Accessibility

- Keyboard map: `Tab` moves through the rows in DOM order and `Enter` follows one. The block is a set of links, not a composite widget, so it declares no arrow-key model and traps nothing.
- ARIA: the block is a `nav` landmark named by `ariaLabel`; each column's rows are a list named by that column's heading through `aria-labelledby` (id from `useId`), so the group and its length are announced before the rows; the glyph is `aria-hidden`.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it to list every destination of a product area in one band: one column per group, each headed by its title over a rule, then its destinations. The rules between the columns are the grid's own 1px gaps, so four adjacent columns draw three hairlines, not six. Below the small breakpoint the block folds to a single column, so each row keeps the full width on a phone.

File: `examples/link-directory/default.vue`

### States

#### Unlinked

Use it to list a destination that does not exist yet beside the ones that do. A row with no `href` is not a link: it renders and reads, but it answers neither the pointer nor `Tab`, so it never pretends to be clickable.

File: `examples/link-directory/unlinked.vue`

### Content

#### Without description

Use it when the titles say enough on their own. A row with no `description` is one line and keeps the column's rhythm.

File: `examples/link-directory/without-description.vue`

### Layout

#### Columns

Use it to pick the column count, the block's only layout axis: it has no `variant` and no `size`. Two, three and four tracks side by side, with the same rows in each: the columns share one rhythm, and the grid draws one hairline per seam however many columns there are.

File: `examples/link-directory/columns.vue`
