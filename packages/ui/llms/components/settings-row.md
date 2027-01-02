---
title: "Settings Row"
description: "One setting inside a flush `Card`: an `Item` whose content carries the title and description, with the control placed by what it needs."
import: "@aziontech/ui/settings-row"
structure: monolithic
stability: ga
url: https://design.azion.run/components/settings-row
md_url: https://design.azion.run/components/settings-row.md
json_url: https://design.azion.run/components/settings-row.json
---

# Settings Row

> One setting inside a flush `Card`: an `Item` whose content carries the title and description, with the control placed by what it needs. A typed or picked field sits in a right cell capped at the 3xs container so every field on the card ends at the same edge (`field`); a switch or a button sits hard right at its natural width (`compact`); a textarea, list, radio group or editor drops under the copy at the full measure (`stacked`).

- Import: `import SettingsRow from '@aziontech/ui/settings-row'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [settings-row.json](settings-row.json)

A child setting indents one or two levels under a rule (`depth`); the whole setting indents, so a `stacked` control sits inside the rule with its copy and a `field` control that stacks on a phone starts at the copy's indent. The copy top-aligns with the control, and the description always wraps in full, never truncated. In a narrow row (below `@md` of the row, a phone) a `field` control stacks under the copy at full width; a `compact` switch or button stays at the end side beside the wrapped copy. `stackable` moves the stacking point up to `@lg` for a field that needs the full measure in a drawer-width box; on a `compact` row whose control is a button (a danger-zone Delete, a Manage), it moves the button under the copy below `@md`, at its natural width, so a wide label does not squeeze the description on a phone.

On this page: [Usage](#usage) · [When to use](#when-to-use) · [When not to use](#when-not-to-use) · [Do](#do) · [Common mistakes](#common-mistakes) · [Related](#related) · [API](#api) · [States](#states) · [Accessibility](#accessibility) · [Examples](#examples)

## Usage

```vue
<script setup>
  import Card from '@aziontech/ui/card'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import { reactive } from 'vue'

  const form = reactive({ name: '', active: true })
</script>

<template>
  <Card :padded="false">
    <template #default>
      <Item.List>
        <SettingsRow
          title="Name"
          description="Give a unique and descriptive name to identify the resource."
        >
          <Input
            v-model="form.name"
            size="large"
            class="w-full"
            aria-label="Name"
          />
        </SettingsRow>
        <SettingsRow
          title="Active"
          description="When disabled, the resource stops serving traffic."
          variant="compact"
        >
          <Switch
            v-model="form.active"
            aria-label="Active"
          />
        </SettingsRow>
      </Item.List>
    </template>
  </Card>
</template>
```

## When to use

- Every row of a settings card: account settings, build settings, create pages, resource settings.
- A field with a validation message under it (put a `Field` holding the control and its `Field.Error` in the default slot; the row title stays the label).

## When not to use

- A stand-alone form field with a visible label above it: use `field` around the control (`Field`, `FieldLabel`, `FieldDescription`).
- A read-only list of label and value pairs: use `key-value-list`.
- A navigable list row: use `item` directly.

## Do

- The title is the label: give the control the same text as `aria-label`.
- Pick `variant` by the control: `field` for Input and Select, `compact` for Switch and Button, `stacked` for Textarea, radio groups and editors.
- Show a validation message only after Save was pressed.
- Use `depth` only for a setting that applies when the row above it is on, and render it with `v-if` on that state.
- Let the row stack on a phone: the title and the full description on top, a `field` control under them at full width. A `compact` switch keeps the end side, beside the wrapped copy; a `compact` button does too unless the row sets `stackable`.
- Set `stackable` only when the field needs the full measure in a drawer-width box (a long URL or a code value in a side drawer), where a default row would still sit beside its copy; never to fix a centred or cramped look.
- Let a tall control (an input group of three nameservers, a textarea) sit beside the copy: the title stays at the top of the row.
- Do not wrap the row or its copy in your own flex box to change the alignment or to stack it; use `variant` and `stackable`.
- Set `stackable` on a `compact` row whose control is a button with a label (a danger-zone Delete, a Manage, a Disconnect): on a phone the button drops under the copy, at its natural width, instead of squeezing the description beside it.
- Do not set `stackable` on a `compact` row whose control is a switch: a switch is narrow and always stays at the end side, level with the title.
- Keep the description to the one sentence that says what the setting does, and put the rest of a longer explanation in `hint`: the description is never truncated, so a long one makes a tall row, and the Hint glyph beside the title keeps the extra text out of the way until the reader clicks it.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `level` is now `depth`.
- `kind` is now `variant`.

## Related

- [settings-group](settings-group.md): the band the card of rows sits in.
- [item](item.md): the row primitive it renders; place rows in an `Item.List` inside the card.
- [field](field.md): wraps a validated control and its `Field.Error` message under it.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` |  | **Required.** The setting name; the control takes the same text as its aria-label. |
| `description` | `string` | `''` | One sentence under the title that says what the setting does. |
| `variant` | `'field' \| 'compact' \| 'stacked'` | `'field'` | Where the control sits relative to the copy. |
| `depth` | `0 \| 1 \| 2` | `0` | Indent depth under a rule, for a setting that only applies when its parent is on. |
| `stackable` | `boolean` | `false` | Stack a field control under the copy below the lg container of the row instead of md, for a value that needs the full measure; on a compact row whose control is a button, stack the button under the copy below the md container (a phone). |
| `hint` | `string` | `''` | Extra guidance, one to three sentences, in a click-open Hint note beside the title; empty renders no glyph. |
| `required` | `boolean` | `false` | Marks the setting as required after its title, as a required field label does. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The control, plus the FieldDescription message under it when there is one. |
| `title` | — | Rich title content (a Tag); replaces the `title` prop. The `hint` glyph still renders after it. |
| `description` | — | Rich description content (links, inline code); replaces the `description` prop. |

## States

- Visual states: `default`, `hinted` (a `Hint` glyph after the title when `hint` is set), `required` (after the title, the same marker a required `Field.Label` renders: a lone `*`, `--spacing-2xs` after the title, hidden from assistive tech)
- `data-row-variant` mirrors `variant` and `data-depth` mirrors `depth` on the root; `data-stackable` is set when `stackable` is on
- Alignment: the copy and the control align to the top of the row, so a title stays level with the first line of a tall control.
- Responsive: the row is the `@container/settings-row`. The description wraps in full at every width, filling the measure it has (`text-wrap: wrap`, not the balanced wrap of `Item.Description`, which broke a two-line description near half the row on a phone; not `pretty` either, which Safari also draws as short lines and Firefox does not support); it is never clamped or cut with an ellipsis. From `@md` of the row up, a `field` control keeps the end cell, capped at the 3xs container; below `@md` (a phone) it moves under the copy at full width. With `stackable` the move happens below `@lg` instead. A `compact` control stays at the end side at every width, except a `compact` row with `stackable`, whose button moves under the copy below `@md` at its natural width, starting at the copy's indent; a `stacked` control is always under the copy. Whenever the control is under the copy, the `depth` rule runs beside both without a break; while it sits at the end side, the rule marks the copy.

## Accessibility

- Keyboard map: `Tab` reaches the control; the row is not interactive.
- ARIA: the row is an `Item` (a `listitem` inside `Item.List`); the control carries `aria-label` equal to the title, and a message is linked with `aria-describedby`.
- No truncation: the description shows its full text to every user at every width (WCAG 1.4.10 Reflow). `hint` holds the longer explanation: its glyph is a focusable button described by the hint text (read on focus), reachable with `Tab`, that opens the note on click, `Enter` or `Space`.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Variants

#### Default

Use for a typed field on a settings page, inside a flush Card: `variant="field"`, the default, puts the field in a right cell capped at the 3xs container.

File: `examples/settings-row/default.vue`

#### Compact rows

Use `variant="compact"` for a switch or a button, such as login settings: each control sits at its natural width against the right edge. The button row sets `stackable`, so on a phone the button drops under the copy while the switches stay at the end side.

File: `examples/settings-row/compact-rows.vue`

#### Stacked

Use `variant="stacked"` for a value that needs the full measure, such as a textarea of billing emails: the control drops under the copy at the full width of the row.

File: `examples/settings-row/stacked.vue`

### States

#### With message

Use when a required setting fails validation, such as a Name row (marked `*` by `required`) after Save was pressed with it empty: the input and its Field.Error message sit in a Field in the control column, which ties the message to the input.

File: `examples/settings-row/with-message.vue`

### Content

#### With hint

Use `hint` when a setting needs more than one sentence, such as cache rows: the description stays one sentence while `hint` carries the longer explanation in a Hint glyph beside the title, reachable on hover or focus.

File: `examples/settings-row/with-hint.vue`

### Layout

#### Nested

Use `depth` for settings that only apply when a switch above them is on, such as protocol rows: HTTPS rows indent one level (`depth` 1) and HTTP/3 ports a second level (`depth` 2), each behind a rule.

File: `examples/settings-row/nested.vue`

#### Stackable

Use `stackable` on a field row with a long value in a narrow card, such as a drawer: the Name row keeps its field beside the copy, while the Address row drops its long URL field under the copy at full width. On a phone both rows stack.

File: `examples/settings-row/stackable.vue`
