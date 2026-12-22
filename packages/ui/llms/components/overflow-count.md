---
title: "Overflow Count"
description: "Use OverflowCount for the '+N' that opens the hidden items of a truncated list; a plain number attached to something else is a Badge."
import: "@aziontech/ui/overflow-count"
structure: monolithic
stability: ga
url: https://design.azion.run/components/overflow-count
md_url: https://design.azion.run/components/overflow-count.md
json_url: https://design.azion.run/components/overflow-count.json
---

# Overflow Count

> Use OverflowCount for the '+N' that opens the hidden items of a truncated list; a plain number attached to something else is a Badge. A small `+N` chip that stands for the items a slot cannot show, and opens a popover with the whole list. It replaces the design sample's `DomainOverflowPopover`, the overflow badge of `TagListCell` and `WorkloadCell`, and the Console Kit's `OverflowCountButton`. The popover follows the overflow rule of `azion-ui-ux-heuristics`: a summary line (`12 domains`, `10 of 34 domains` while paged), a search box once the list holds more than 7 items, a scrolling list, a **Load N more** footer while items remain, a no-match line quoting the query, and the summary announced through `useAnnouncer` after a search or Load more. Closing it clears the query and the paging.

- Import: `import OverflowCount from '@aziontech/ui/overflow-count'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [overflow-count.json](overflow-count.json)

## Usage

```vue
<script setup>
  import OverflowCount from '@aziontech/ui/overflow-count'

  const domains = ['api.example.com', 'cdn.example.com', 'img.example.com']
</script>

<template>
  <OverflowCount
    :items="domains.map((label) => ({ label, href: `https://${label}` }))"
    :noun="{ one: 'domain', other: 'domains' }"
  />
</template>
```

## When to use

- A table cell or a detail row shows the first value of a list and the rest hide behind a count: the domains of a workload, the tags of a row, the workloads a rule applies to.
- A card or a header names one item of many and the reader may want the full list without leaving the screen.

## When not to use

- The list is the content of the page: render it as a `Table` or an `Item` list.
- The reader picks from the list: use `Select`, `Combobox` or `MultiSelect`.
- A single count without a list behind it: use `Badge`.

## Do

- Show the first item (or as many as fit) beside the chip; the chip counts only the hidden ones, and `items` passes only those.
- Name the items with `noun` (`{ one: 'domain', other: 'domains' }`) so the summary reads `12 domains`, not `12 items`.
- Give an item an `href` only when it opens something; an item without one, or whose `href` is not a safe web link (`javascript:`, `host:port`), renders as plain text.
- Use the `item` slot for a router link or a richer entry; keep every entry to one truncating line.

## Related

- [table](table.md): `TableCellTags` and `TableCellLink` put this chip after the values they fit.
- [tag](tag.md): the chip is a small secondary `Tag`.
- [popover](popover.md): the list opens in a `Popover`.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `Array<string \| { label: string; href?: string }>` | `[]` | The hidden items. The chip reads a plus sign and the count; an item with `href` opens in a new tab. |
| `noun` | `string \| { one: string; other: string }` | `''` | What the items are, for the summary and the trigger's name. Empty uses the catalog (`item` / `items`). |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `item` |  | One list entry; replaces the built-in text or link. |

## States

- `data-state` on the trigger: `open` | `closed` (from `Popover`).
- Search shows when `items` holds more than 7 entries; Load more shows while entries beyond the loaded batches (10 per batch) match.
- Empty `items` renders nothing.

## Accessibility

- The trigger is a button named `Show all <count> <noun>`, or `Show 1 <noun>` when one item is hidden (the visible `+N` alone does not say what it counts); `aria-expanded` and `aria-controls` come from `Popover`.
- On a coarse pointer the trigger answers a tap across 44px (an invisible `data-slot="touch-target"` layer, as `Button` has), while the chip keeps its drawn size.
- Keyboard: `Enter`/`Space` opens, `Esc` closes and returns focus to the chip, `Tab` moves through the search box, the links and Load more. The last Load more removes its own button, so focus moves to the first link it loaded, or to the panel when that entry has nothing to focus.
- The summary is announced through `useAnnouncer` (the page's one polite live region) after a search or Load more; the popover renders no live region of its own.
- A link that opens a new tab carries a visually hidden `(opens in a new tab)`.
- The trigger stops its click from bubbling, so opening the list inside a clickable table row does not fire the row's `row-click`; the wrapper itself is not interactive and lets other clicks through.

## Right-to-left

- Icons: `az-external-link` and `az-search` are not mirrored.
- Keyboard: unchanged.
- User data: each entry is wrapped in `dir="auto"` so a domain keeps its order inside right-to-left text.

## Responsive

- Container queries: none; the popover is `width="small"` (`--container-xs`).
- Narrow: the popover keeps its width and flips to fit (from `Popover`).
- Touch: the chip sits in a 24 px row, and a hidden hit area (`data-slot="touch-target"`) grows its target to 44 px on a coarse pointer without changing its drawn size; the popover entries are 28 px tall with their own padding. A touch that opens the popover moves focus to the panel, not the search box, so the on-screen keyboard does not rise over the list; a keyboard or mouse open still focuses the search box.
- Reflow: no horizontal scroll at 320 px.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `overflowCount.noun` | `item` / `items` (plural) | `noun` |
| `overflowCount.summary` | `{count} {noun}` | — |
| `overflowCount.paged` | `{shown} of {count} {noun}` | — |
| `overflowCount.showAll` | `Show {count} {noun}` / `Show all {count} {noun}` (plural) | — |
| `overflowCount.search` | `Search` | — |
| `overflowCount.noMatch` | `Nothing matches “{query}”` | — |
| `overflowCount.loadMore` | `Load {count} more` | — |
| `common.newTab` | `(opens in a new tab)` | — |

- Formatting: counts go through the locale's number format.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it when a cell or a line has room for one item, such as the first domain of a workload: `+3` opens a popover with the other three, each a link that opens in a new tab. The chip's name says what it counts.

File: `examples/overflow-count/default.vue`

### Long list

Use it for a long list, such as 34 tags: past 7 items the popover adds a search box, it loads 10 at a time with Load more, the summary says how many show, and a search with no match quotes the query.

File: `examples/overflow-count/long-list.vue`
