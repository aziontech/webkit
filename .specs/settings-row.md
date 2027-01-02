---
name: settings-row
category: layout
structure: monolithic
status: implemented
checksum: 5906d562f02b93998a65ce1f0169bf4bdd3080059369062e11b05d0a6d404cf2
spec_version: 13
created: 2026-11-10
last_updated: 2026-12-28
---

# SettingsRow — Component Spec

## Purpose

One setting inside a flush `Card`: an `Item` whose content carries the title and description, with the control placed by what it needs. A typed or picked field sits in a right cell capped at the 3xs container so every field on the card ends at the same edge (`field`); a switch or a button sits hard right at its natural width (`compact`); a textarea, list, radio group or editor drops under the copy at the full measure (`stacked`). A child setting indents one or two levels under a rule (`depth`); the whole setting indents, so a `stacked` control sits inside the rule with its copy and a `field` control that stacks on a phone starts at the copy's indent. The copy top-aligns with the control, and the description always wraps in full, never truncated. In a narrow row (below `@md` of the row, a phone) a `field` control stacks under the copy at full width; a `compact` switch or button stays at the end side beside the wrapped copy. `stackable` moves the stacking point up to `@lg` for a field that needs the full measure in a drawer-width box; on a `compact` row whose control is a button (a danger-zone Delete, a Manage), it moves the button under the copy below `@md`, at its natural width, so a wide label does not squeeze the description on a phone.

## When to use

- Every row of a settings card: account settings, build settings, create pages, resource settings.
- A field with a validation message under it (put a `Field` holding the control and its `Field.Error` in the default slot; the row title stays the label).

## When NOT to use

- A stand-alone form field with a visible label above it: use `field` around the control (`Field`, `FieldLabel`, `FieldDescription`).
- A read-only list of label and value pairs: use `key-value-list`.
- A navigable list row: use `item` directly.

## Related

- `settings-group`: the band the card of rows sits in.
- `item`: the row primitive it renders; place rows in an `Item.List` inside the card.
- `field`: wraps a validated control and its `Field.Error` message under it.

## Best practices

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

## Props

| Prop          | Type                                | Default   | Required | JSDoc                                                                                                                                                                                                                                        |
| ------------- | ----------------------------------- | --------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title`       | `string`                            | `—`       | true     | The setting name; the control takes the same text as its aria-label.                                                                                                                                                                         |
| `description` | `string`                            | `''`      | false    | One sentence under the title that says what the setting does.                                                                                                                                                                                |
| `variant`     | `'field' \| 'compact' \| 'stacked'` | `'field'` | false    | Where the control sits relative to the copy.                                                                                                                                                                                                 |
| `depth`       | `0 \| 1 \| 2`                       | `0`       | false    | Indent depth under a rule, for a setting that only applies when its parent is on.                                                                                                                                                            |
| `stackable`   | `boolean`                           | `false`   | false    | Stack a field control under the copy below the lg container of the row instead of md, for a value that needs the full measure; on a compact row whose control is a button, stack the button under the copy below the md container (a phone). |
| `hint`        | `string`                            | `''`      | false    | Extra guidance, one to three sentences, in a click-open Hint note beside the title; empty renders no glyph.                                                                                                                                  |
| `required`    | `boolean`                           | `false`   | false    | Marks the setting as required after its title, as a required field label does.                                                                                                                                                               |

## Events

| _none_ | — | — |

## Slots

| Slot          | Scope | Notes                                                                                           |
| ------------- | ----- | ----------------------------------------------------------------------------------------------- |
| `default`     | —     | The control, plus the FieldDescription message under it when there is one.                      |
| `title`       | —     | Rich title content (a Tag); replaces the `title` prop. The `hint` glyph still renders after it. |
| `description` | —     | Rich description content (links, inline code); replaces the `description` prop.                 |

## States

- Visual states: `default`, `hinted` (a `Hint` glyph after the title when `hint` is set), `required` (after the title, the same marker a required `Field.Label` renders: a lone `*`, `--spacing-2xs` after the title, hidden from assistive tech)
- `data-row-variant` mirrors `variant` and `data-depth` mirrors `depth` on the root; `data-stackable` is set when `stackable` is on
- Alignment: the copy and the control align to the top of the row, so a title stays level with the first line of a tall control.
- Responsive: the row is the `@container/settings-row`. The description wraps in full at every width, filling the measure it has (`text-wrap: wrap`, not the balanced wrap of `Item.Description`, which broke a two-line description near half the row on a phone; not `pretty` either, which Safari also draws as short lines and Firefox does not support); it is never clamped or cut with an ellipsis. From `@md` of the row up, a `field` control keeps the end cell, capped at the 3xs container; below `@md` (a phone) it moves under the copy at full width. With `stackable` the move happens below `@lg` instead. A `compact` control stays at the end side at every width, except a `compact` row with `stackable`, whose button moves under the copy below `@md` at its natural width, starting at the copy's indent; a `stacked` control is always under the copy. Whenever the control is under the copy, the `depth` rule runs beside both without a break; while it sits at the end side, the rule marks the copy.

## Motion & Animations

_none_

## Tokens

| Region              | Token (TOKENS.md)       |
| ------------------- | ----------------------- |
| field cell width    | `var(--container-3xs)`  |
| stacked gap         | `var(--spacing-sm)`     |
| control-message gap | `var(--spacing-xs)`     |
| depth rule          | `var(--border-default)` |
| depth indent        | `var(--spacing-md)`     |

## Theme gaps

_none_

## Accessibility (WCAG 2.2 AA)

- Visible focus: owned by the control in the default slot.
- Keyboard map: `Tab` reaches the control; the row is not interactive.
- ARIA: the row is an `Item` (a `listitem` inside `Item.List`); the control carries `aria-label` equal to the title, and a message is linked with `aria-describedby`.
- No truncation: the description shows its full text to every user at every width (WCAG 1.4.10 Reflow). `hint` holds the longer explanation: its glyph is a focusable button described by the hint text (read on focus), reachable with `Tab`, that opens the note on click, `Enter` or `Space` (see `hint`).
- Contrast ≥4.5:1 for the title and the muted description. The required `*` is `var(--text-default)`, like the `Field.Label` asterisk (the logo orange is never a text colour); it is `aria-hidden`, so a screen reader learns it from the control in the slot, which sets its own `required`.

## Examples

- Default: field rows, `variant="field"`, the default.
- CompactRows: switches and a button; justified because `compact` changes where the control sits. The button row sets `stackable`, so on a phone the button drops under the copy while the switches stay at the end side.
- Stacked: a textarea row; justified because `stacked` puts the control under the copy at the full measure.
- WithMessage: a field with its required message; justified because the message placement is part of the contract.
- WithHint: a row whose one-sentence description is backed by a longer `hint` beside the title; justified because the Hint glyph is a distinct rendered state.
- Nested: `depth` 1 and 2; justified because the indent rule is a distinct rendered state.
- Stackable: a drawer-width card whose Address row sets `stackable` beside a default row; justified because the earlier stacking point is a distinct rendered state.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
