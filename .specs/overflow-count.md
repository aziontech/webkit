---
name: overflow-count
category: content
structure: monolithic
status: implemented
spec_version: 8
template: 2
checksum: 0efa9d55751c274ef080a3d57aaf6be0cc3644aea532f140f8810453666f6df9
created: 2026-11-11
last_updated: 2026-12-28
---

# OverflowCount — Component Spec

## Purpose

Use OverflowCount for the '+N' that opens the hidden items of a truncated list; a plain number attached to something else is a Badge.

A small `+N` chip that stands for the items a slot cannot show, and opens a popover with the whole list. The popover follows the overflow rule of `azion-ui-ux-heuristics`: a summary line (`12 domains`, `10 of 34 domains` while paged), a search box once the list holds more than 7 items, a scrolling list, a **Load N more** footer while items remain, a no-match line quoting the query, and the summary announced through `useAnnouncer` after a search or Load more. Closing it clears the query and the paging.

## When to use

- A table cell or a detail row shows the first value of a list and the rest hide behind a count: the domains of a workload, the tags of a row, the workloads a rule applies to.
- A card or a header names one item of many and the reader may want the full list without leaving the screen.

## When NOT to use

- The list is the content of the page: render it as a `Table` or an `Item` list.
- The reader picks from the list: use `Select`, `Combobox` or `MultiSelect`.
- A single count without a list behind it: use `Badge`.

## Related

- `table`: `TableCellTags` and `TableCellLink` put this chip after the values they fit.
- `tag`: the chip is a small secondary `Tag`.
- `popover`: the list opens in a `Popover`.

## Best practices

- Show the first item (or as many as fit) beside the chip; the chip counts only the hidden ones, and `items` passes only those.
- Name the items with `noun` (`{ one: 'domain', other: 'domains' }`) so the summary reads `12 domains`, not `12 items`.
- Give an item an `href` only when it opens something; an item without one, or whose `href` is not a safe web link (`javascript:`, `host:port`), renders as plain text.
- Use the `item` slot for a router link or a richer entry; keep every entry to one truncating line.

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

## Props

| Prop    | Type                                                | Default | Required | JSDoc                                                                                                  |
| ------- | --------------------------------------------------- | ------- | -------- | ------------------------------------------------------------------------------------------------------ |
| `items` | `Array<string \| { label: string; href?: string }>` | `[]`    | false    | The hidden items. The chip reads a plus sign and the count; an item with `href` opens in a new tab.    |
| `noun`  | `string \| { one: string; other: string }`          | `''`    | false    | What the items are, for the summary and the trigger's name. Empty uses the catalog (`item` / `items`). |

## Events

_none_

## Slots

| Slot   | Props                                                       | Notes                                               |
| ------ | ----------------------------------------------------------- | --------------------------------------------------- |
| `item` | `{ item: { label: string; href?: string }, index: number }` | One list entry; replaces the built-in text or link. |

## States

- `data-state` on the trigger: `open` | `closed` (from `Popover`).
- Search shows when `items` holds more than 7 entries; Load more shows while entries beyond the loaded batches (10 per batch) match.
- Empty `items` renders nothing.

## Motion & Animations

| Trigger              | Animation / Transition                                                 | Token                              | Reduced-motion fallback                  |
| -------------------- | ---------------------------------------------------------------------- | ---------------------------------- | ---------------------------------------- |
| popover open / close | inherited from `Popover` (its scale-in and scale-out popup animations) | `primitives/animations/animate.js` | inherited (`motion-reduce` on the panel) |
| entry hover          | `transition-colors duration-fast-02`                                   | `duration-fast-02`                 | `motion-reduce:transition-none`          |

## Tokens

| Region      | Token                                   |
| ----------- | --------------------------------------- |
| summary     | `.text-label-sm` · `var(--text-muted)`  |
| entry       | `.text-body-sm` · `var(--text-default)` |
| entry hover | `var(--bg-hover)`                       |
| dividers    | `var(--border-default)`                 |
| list height | `var(--container-xs)`                   |
| ring        | `var(--ring-color)`                     |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| —              | —                   | —         |

## Accessibility (WCAG 2.2 AA)

- The trigger is a button named `Show all <count> <noun>`, or `Show 1 <noun>` when one item is hidden (the visible `+N` alone does not say what it counts); `aria-expanded` and `aria-controls` come from `Popover`.
- On a coarse pointer the trigger answers a tap across 44px (an invisible `data-slot="touch-target"` layer, as `Button` has), while the chip keeps its drawn size.
- Keyboard: `Enter`/`Space` opens, `Esc` closes and returns focus to the chip, `Tab` moves through the search box, the links and Load more. The last Load more removes its own button, so focus moves to the first link it loaded, or to the panel when that entry has nothing to focus.
- The summary is announced through `useAnnouncer` (the page's one polite live region) after a search or Load more; the popover renders no live region of its own.
- A link that opens a new tab carries a visually hidden `(opens in a new tab)`.
- The trigger stops its click from bubbling, so opening the list inside a clickable table row does not fire the row's `row-click`; the wrapper itself is not interactive and lets other clicks through.
- Contrast: the secondary `Tag` and the muted summary meet 4.5:1 in both themes.

## Internationalization

| Key                      | English source                                             | Override prop |
| ------------------------ | ---------------------------------------------------------- | ------------- |
| `overflowCount.noun`     | `item` / `items` (plural)                                  | `noun`        |
| `overflowCount.summary`  | `{count} {noun}`                                           | —             |
| `overflowCount.paged`    | `{shown} of {count} {noun}`                                | —             |
| `overflowCount.showAll`  | `Show {count} {noun}` / `Show all {count} {noun}` (plural) | —             |
| `overflowCount.search`   | `Search`                                                   | —             |
| `overflowCount.noMatch`  | `Nothing matches “{query}”`                                | —             |
| `overflowCount.loadMore` | `Load {count} more`                                        | —             |
| `common.newTab`          | `(opens in a new tab)`                                     | —             |

- Formatting: counts go through the locale's number format.

## Right-to-left

- Layout: logical utilities only; the external-link glyph sits at the inline end.
- Icons: `az-external-link` and `az-search` are not mirrored.
- Keyboard: unchanged.
- User data: each entry is wrapped in `dir="auto"` so a domain keeps its order inside right-to-left text.

## Responsive

- Container queries: none; the popover is `width="small"` (`--container-xs`).
- Narrow: the popover keeps its width and flips to fit (from `Popover`).
- Touch: the chip sits in a 24 px row, and a hidden hit area (`data-slot="touch-target"`) grows its target to 44 px on a coarse pointer without changing its drawn size; the popover entries are 28 px tall with their own padding. A touch that opens the popover moves focus to the panel, not the search box, so the on-screen keyboard does not rise over the list; a keyboard or mouse open still focuses the search box.
- Reflow: no horizontal scroll at 320 px.

## Performance

- Bundle budget: the `overflow-count` entry in `.size-limit.json` (Popover, Tag, Input and Button included).
- Runtime budget: renders at most one batch per Load more; search filters in memory.
- Heavy parts: none.

## Examples

- Default: a domain cell: the first domain, then `+3` with links.
- LongList: 34 tags: search past 7, Load more in batches of 10, the no-match line.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
