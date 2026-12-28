---
name: avatar-group
category: content
structure: monolithic
status: implemented
spec_version: 3
template: 2
checksum: 2a92ad476ca566df729606cc646579adf419592876928aaa99fe0c30dd526786
created: 2026-11-14
last_updated: 2026-12-28
---

# AvatarGroup — Component Spec

## Purpose

Shows the people behind one thing as a row of overlapping avatars: the members of a team, the owners of a resource, who is viewing a page now. It shows up to `max` avatars, each named by its person, and counts the rest in a `+N` button that opens a list of their names. It draws its avatars with the same tokens as `avatar` but without importing it, and opens the list with the native popover.

## When to use

- A table cell, card or header that names the people on something: team members, owners, reviewers, collaborators.
- A presence bar showing who else has the page open.

## When NOT to use

- One person: use `avatar` beside their name.
- The people are the content of the page (a members list you edit): use a `table` or an `item` list.
- A count with no people behind it: use `badge`.
- A long list of things that are not people: use `overflow-count`.

## Related

- `avatar`: one person; the group draws each entry with the same shape, sizes and tokens.
- `overflow-count`: a `+N` chip for any list, with search and paging; the group's own `+N` list is lighter and names people only.
- `tooltip`: a styled hint; the group names each avatar with the native `title` instead, so it carries no overlay code.

## Best practices

- Pass the full name in `name` ("Jane Doe"): it is the accessible name, the pointer hint and the source of the initials ("JD"). Pass `label` only to override the initials, and `src` for a photo.
- Keep `max` small (3 to 5): the group is a glance, not a list. The `+N` button opens the full list of the rest.
- Order `items` by relevance (owner first, or most recent viewer first); the first `max` are the ones shown.
- Use `size="small"` in table cells, `medium` in cards and headers.
- Use `orientation="vertical"` only in a narrow side rail; the horizontal row is the default.
- Give the group an `aria-label` when "5 people" says less than the context ("Owners", "Viewing now").

## Usage

```vue
<script setup>
  import AvatarGroup from '@aziontech/ui/avatar-group'

  const team = [
    { name: 'Jane Doe', src: 'https://example.com/avatars/jane.jpg' },
    { name: 'John Smith' },
    { name: 'Alex Morgan' },
    { name: 'Sam Lee' },
    { name: 'Priya Patel' }
  ]
</script>

<template>
  <AvatarGroup
    :items="team"
    :max="3"
    aria-label="Team members"
  />
</template>
```

## Props

| Prop          | Type                             | Default        | Required | JSDoc                                                                                                             |
| ------------- | -------------------------------- | -------------- | -------- | ----------------------------------------------------------------------------------------------------------------- |
| `items`       | `AvatarGroupItem[]`              | `() => []`     | false    | The people, in display order: `{ name, src?, label? }`; `name` is the accessible name, the hint and the initials. |
| `max`         | `number`                         | `4`            | false    | Avatars shown before the rest collapse into the `+N` button; `0` shows every avatar.                              |
| `size`        | `'small' \| 'medium' \| 'large'` | `'medium'`     | false    | Size of each avatar (24 / 32 / 48 px), the same steps as `Avatar`.                                                |
| `orientation` | `'horizontal' \| 'vertical'`     | `'horizontal'` | false    | Direction the avatars stack and overlap in.                                                                       |
| `ariaLabel`   | `string`                         | `''`           | false    | Accessible name of the group; empty uses the catalog count (`5 people`).                                          |

## Events

_none_

## Slots

_No slots._

## States

- Visual states: `default`; each avatar `hover` (raised above its neighbours, `z-1`); the `+N` button `hover`, `focus-visible`, and `data-state="open|closed"` while its list is shown.
- `data-orientation` on the root mirrors `orientation`: horizontal overlaps each avatar onto the previous one's end edge, vertical onto its bottom edge.
- `data-size` on the root mirrors `size` and sets the overlap: `var(--spacing-2xs)` for `medium`, `var(--spacing-xs)` for `large`; at `small` the circles sit edge to edge and only the next avatar's 2 px ring overlaps, because a 24 px circle has no room for a deeper overlap without the ring cutting the end of its initials.
- Each avatar (`__avatar`) and the `+N` button carry a 2 px ring in `--avatar-group-ring` (default `var(--bg-canvas)`) so the overlap reads as separate circles; a group on a card or a panel sets that variable to the surface behind it (`[--avatar-group-ring:var(--bg-surface)]`) on the group or an ancestor, so the gap matches the surface. It shows the photo when `src` loads, else the initials from `label` or the first letters of the first and last words of `name` (two letters at every size; at `small` they step down to `.text-tag-sm`, so "JD" fits the 24px circle and Jane Doe never reads the same as John Smith); a photo that fails to load falls back to the initials. The `+N` button carries a hidden hit area (`data-slot="touch-target"`) that grows its target to 44px on a coarse pointer without changing its drawn size.
- Overflow: when `max` is above 0 and `items` holds more than `max` people, the first `max` render and a `+N` button (`__overflow`) closes the stack. It toggles a native popover (`__list`) anchored below it that lists the names of the rest, scrolling past `var(--container-3xs)` of height. With `max` 0 or few enough items, no button renders.
- Empty: with no `items` the group renders nothing but its empty `group` root.

## Motion & Animations

| Trigger                    | Animation / Transition                                            | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback         |
| -------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------- |
| `+N` button hover or focus | `transition-colors duration-moderate-01 ease-productive-entrance` | inline (matches catalog)                               | `motion-reduce:transition-none` |

## Tokens

| Region                     | Token (TOKENS.md)                                                                               |
| -------------------------- | ----------------------------------------------------------------------------------------------- |
| avatar and button surface  | `var(--bg-surface-raised)`                                                                      |
| initials and button text   | `.text-label-sm`, `.text-tag-sm` (small), `.text-label-md` (large), `var(--text-default)`       |
| initials and button border | `var(--border-default)`                                                                         |
| separator ring             | `var(--avatar-group-ring, var(--bg-canvas))`, 2 px                                              |
| overlap (medium)           | `var(--spacing-2xs)` negative inline-start / block-start margin                                 |
| overlap (small)            | none: the circles touch and the 2 px ring overlaps                                              |
| overlap (large)            | `var(--spacing-xs)` negative inline-start / block-start margin                                  |
| button hover               | `var(--bg-hover)`                                                                               |
| focus ring                 | `var(--ring-color)`, offset `var(--bg-canvas)`                                                  |
| list surface               | `var(--bg-surface-raised)`, `var(--border-default)`, `var(--shape-control)`, `var(--shadow-sm)` |
| list spacing and text      | `var(--spacing-2xs)` gap, `var(--spacing-xs)` padding, `.text-body-sm`                          |
| list height                | `var(--container-3xs)` max                                                                      |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.2 AA)

- Visible focus: the avatars are not focusable; the `+N` button shows `focus-ring-offset`.
- Keyboard map: `Tab` reaches the `+N` button; `Enter` / `Space` opens and closes the list; `Tab` from the button moves into the list when it scrolls; `Esc` closes it and returns focus to the button; a click outside closes it.
- ARIA: the root is `role="group"` named by `ariaLabel` or the catalog count. Each avatar is named by `name` (the image `alt`, or `role="img"` with `aria-label`), so a screen reader hears every visible name; the `title` repeats it for pointer users. The `+N` button is named `2 more people`, carries `aria-expanded` and `aria-controls`, and the list is a `ul` named the same.
- Contrast ≥4.5:1 for the initials, the button and the names (`--text-default` on `--bg-surface-raised`); the separator ring is decorative.
- Touch target: the `+N` button is the size of an avatar (24 px at `small`, the floor); avatars are not interactive.

## Internationalization

| Key                  | English source                                | Override prop |
| -------------------- | --------------------------------------------- | ------------- |
| `avatarGroup.people` | `{count} person` / `{count} people` (plural)  | `ariaLabel`   |
| `avatarGroup.more`   | `{count} more person` / `{count} more people` | —             |

- Formatting: the plural form is chosen with `Intl.PluralRules` and the counts in the names are formatted with `Intl.NumberFormat`, in the provider's locale; the visible `+N` is the bare count; names come from the consumer.

## Right-to-left

- Layout: logical utilities only (`-ms-`, `ms-`), so under `dir="rtl"` the first avatar sits at the right and each next one overlaps onto its left edge; the list opens below the button, aligned to its inline start.
- Icons: none.
- Keyboard: no horizontal arrow-key logic.
- User data: names are text in the accessible name, the hint and the list; no wrapper needed.
- Overflow count: the `+N` sits in a `dir="ltr"` span, so it never reads `N+`.

## Responsive

- Container queries: none: the group is as wide as `max` avatars plus the button.
- Narrow (≤ 640 px or a narrow container): nothing changes; lower `max` for a narrow cell. The list sits in the top layer, so a clipping cell does not cut it, and it flips above or to the other side when it would leave the viewport.
- Touch: avatars are not interactive, so their hint is a pointer convenience (the names stay in the accessible name); the `+N` button is the touch target and lists the hidden names.
- Reflow: no horizontal scroll at 320 px and 200 % zoom for `max` ≤ 5 at `medium`.

## Performance

- Bundle budget: the `avatar-group` entry in `.size-limit.json`; it imports neither `avatar` (whose class merging carries `tailwind-merge`) nor an overlay component.
- Runtime budget: 1,000 people render `max` avatars, one button and, only while the list is open, one list item per hidden name.
- Heavy parts: none.

## Examples

- Default: five people, three shown and a `+2` button.
- Sizes: every `size` side by side.
- Overflow: a 40-person team: four avatars and a `+36` button whose list scrolls; justified because the list is the group's second half and only shows at scale.
- Vertical: `orientation="vertical"` in a narrow rail; justified because the vertical stack is a distinct layout of the same prop.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
