---
title: "Priority Tag"
description: "Use PriorityTag only for the priority of a ticket, task or request on the urgent: low scale, or for \"no priority\"; the severity of a finding or alert is a SeverityTag, and the state of a ticket is a StatusIndicator or…"
import: "@aziontech/ui/priority-tag"
structure: monolithic
stability: preview
url: https://design.azion.run/components/priority-tag
md_url: https://design.azion.run/components/priority-tag.md
json_url: https://design.azion.run/components/priority-tag.json
---

# Priority Tag

> Use PriorityTag only for the priority of a ticket, task or request on the urgent: low scale, or for "no priority"; the severity of a finding or alert is a SeverityTag, and the state of a ticket is a StatusIndicator or a Tag. PriorityTag labels a work item with how soon it should be handled: urgent, high, medium, low or none. The level reads from a three-bar signal glyph (the filled bars count the level), from a distinct alert mark for urgent, from three flat dots for none, and from the label, so no level depends on colour alone. Its accessible name always says the axis ("Priority: High"), which is why it is its own component and not a SeverityTag.

- Import: `import PriorityTag from '@aziontech/ui/priority-tag'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- API as JSON: [priority-tag.json](priority-tag.json)

## Usage

```vue
<script setup>
  import PriorityTag from '@aziontech/ui/priority-tag'
</script>

<template>
  <PriorityTag
    priority="high"
    size="medium"
  />
</template>
```

## When to use

- Show how urgent a support ticket, task, issue or request is, in a ticket list row, a table cell, a board card or a ticket detail header.
- Rank work on the fixed urgent, high, medium, low scale used by help desks and issue trackers, with "no priority" for items nobody has triaged yet.

## When not to use

- The value is how severe a finding, alert, incident or vulnerability is: use `severity-tag`.
- The value is the state of the ticket (open, pending, solved): use `status-indicator` or `tag`.
- The user picks or changes the priority (a priority field or filter): use `select` or `chip`; show the chosen value with this tag elsewhere.
- The value is a count on an icon or avatar: use `badge`.

## Do

- Keep the default label (the level name from the locale catalog, translated under `ConfigProvider`); override `label` only when the product glossary names a level differently (`Normal` for medium).
- Show `none` for an untriaged item instead of leaving the cell empty, so the column reads the same on every row.
- Use one PriorityTag per row, in its own column, so the glyphs line up and the scale reads down the column.
- Do not add a toned `tag` beside it for the same level; the glyph and the label already carry it.

## Related

- [severity-tag](severity-tag.md): the same frame and bar glyph for the critical: info findings scale; its accessible name is the level alone.
- [tag](tag.md): a toned status or category label with no order between values.
- [status-indicator](status-indicator.md): the live state of a resource or ticket.
- [chip](chip.md): an interactive or removable token, for priority filters.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `priority` | `'urgent' \| 'high' \| 'medium' \| 'low' \| 'none'` | `'none'` | Priority level (exported as `PriorityTagPriority`); sets the glyph (alert mark, filled bars or dots) and the default label. |
| `label` | `string` | `''` | Text of the tag. Empty uses the locale catalog (`Urgent`, `High`, `Medium`, `Low`, `No priority`). |
| `size` | `'small' \| 'medium'` | `'medium'` | Size token; `medium` is 24px tall, `small` is 20px. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | Replaces the visible label text; the hidden `Priority:` prefix remains. |

## States

- Visual states: `default` (static, non-interactive)
- `data-priority` mirrors the `priority` prop: `urgent` | `high` | `medium` | `low` | `none`
- `data-size` mirrors the `size` prop: `small` | `medium`
- Glyph per level: urgent the `az-circle-alert` mark; high 3 filled bars of 3; medium 2; low 1; none three flat dots
- `none` ("No priority", three dots) is the empty, untriaged value: the tag never renders blank
- Loading, error, disabled, readonly and invalid do not apply: the tag is static and non-interactive (a loading row shows a `skeleton` in its place)

## Accessibility

- Keyboard map: none; the tag has no interaction.
- ARIA: the glyph is `aria-hidden="true"`; a visually hidden prefix (`sr-only`, locale key `priorityTag.prefix`, `Priority:`) sits before the label, so the text a screen reader reads is "Priority: High". No `role` or `aria-label` on the root (a generic element takes no name); the hidden prefix stays when the default slot replaces the label.
- Never colour only: every level differs by glyph shape and by text.
- No motion, so no `motion-reduce:*` fallback is needed.

## Right-to-left

- Icons: the bars are a flex row in the inline direction, so they rise from the inline start and mirror under `dir="rtl"` (rising right to left), the same as SeverityTag; nothing extra is set. `az-circle-alert` is not directional and is not in `DIRECTIONAL_ICONS`.
- Keyboard: none.

## Responsive

- Container queries: none: fixed size.
- Narrow (≤ 640 px or a narrow container): the tag never wraps (`whitespace-nowrap`); the cell around it truncates or wraps rows.
- Touch: not interactive, no target.
- Reflow: no horizontal scroll at 320 px and 200 % zoom; the tag is at most about 110 px wide in English.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `priorityTag.prefix` | `Priority:` | — |
| `priorityTag.urgent` | `Urgent` | `label` / default slot |
| `priorityTag.high` | `High` | `label` / default slot |
| `priorityTag.medium` | `Medium` | `label` / default slot |
| `priorityTag.low` | `Low` | `label` / default slot |
| `priorityTag.none` | `No priority` | `label` / default slot |

- Formatting: none
- The accessible name is the prefix followed by the label (`Priority: High`). Translators get the prefix alone, with its colon (`Prioridade:`, `Prioridad:`); a language whose order is "level then axis" is a follow-up that would move to one placeholder key.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Variants

#### Default

Use for a ticket or task that should be handled soon, ahead of routine work: `priority="high"` at `size="medium"`. The three bars fill to count the level, and the accessible name says the axis, Priority: High.

File: `examples/priority-tag/default.vue`

#### Urgent

Use for the item that needs handling now, such as an outage ticket. Urgent draws its own alert mark instead of the bars.

File: `examples/priority-tag/urgent.vue`

#### Medium

Use for the normal level of a triaged item. When the product glossary calls it something else, keep the level and set `label` (`Normal`).

File: `examples/priority-tag/medium.vue`

#### Low

Use for an item that can wait behind the rest of the queue.

File: `examples/priority-tag/low.vue`

#### None

Use for an item nobody has triaged yet, the last step of the scale from urgent to no priority. It draws three flat dots; show it instead of an empty cell, so the column reads the same on every row.

File: `examples/priority-tag/none.vue`

### Sizes

#### Sizes

Both sizes side by side at one level: `small` (20px) for a dense table cell or a board card, `medium` (24px, the default) for a list row or a ticket header.

File: `examples/priority-tag/sizes.vue`
