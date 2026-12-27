# Settings rows

Approach A: cards and item rows for grouped, settings-style or list-like forms (an account settings
page, a resource's config or create page, a create drawer). It is a reference file of
[Forms](../SKILL.md). Labels and required fields in general are [Fields and labels](fields.md); the
message and the save are [Validation, submit and saving](submit.md).

## The row

Each section is a `SettingsGroup` (`@aziontech/ui/settings-group`) over a flush `Card`
(`:padded="false"`) whose body is an `Item.List`. `Item.List` draws the dividers between rows, so every
field reads as a divided row inside one box. Each row is a `SettingsRow`
(`@aziontech/ui/settings-row`): the field's name and guidance on the left, the control on the right.
Sections stack at the section gap; the first one takes no top margin.

**In a SettingsRow, `title` IS the label.** Do **not** use `<Field.Label>` inside a row: the field name is
`title`, its guidance is `description`, and the control carries an `aria-label` with the same text for
its accessible name. `<Field.Label>` is reserved for **Fields separated** (Approach B) and composed `Select`
fields, where there is a real `<label for>` wired to a control `id`.

**A language setting is `LanguageSelect`** (`@aziontech/ui/language-select`), the full field
(the default `variant="outline"`: round flag and the language named in itself) in a `field` row, with
`aria-label="Language"`; never a `Select` of language names you list yourself.

**`variant` places the control by what it needs.** `field` (the default) for `Input` and `Select`: a right
cell capped at `--container-3xs`, so every field on the card ends at the same edge. `compact` for a
`Switch` or a `Button`, hard right at its natural width. `stacked` for a `Textarea`, a radio group or an
editor, under the copy at the full measure. A setting that only applies while the row above it is on
renders with `v-if` on that state and `:depth="1"` (or `2`), indented under a rule.

**The row stacks on a phone and aligns to the top.** The copy and the control align to the top of the
row (a title stays level with the first of three stacked inputs), and the description always wraps in
full, never truncated. In a narrow row (a phone) a `field` control moves under the copy at full width; a
`compact` switch stays at the end side. Set `stackable` on one row only when its field needs
the full measure in a drawer-width box (a long URL in a side drawer), and on a `compact` row whose
control is a labelled button (a danger-zone Delete, a Manage): on a phone the button drops under the
copy at its natural width instead of squeezing the description. A switch row never sets it. Never
wrap a row in your own flex box to restack or re-centre it.

```vue application-settings.vue
<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import SettingsRow from '@aziontech/ui/settings-row'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import Switch from '@aziontech/ui/switch'
  import { reactive } from 'vue'

  const form = reactive({ name: '', active: true })
  const errors = reactive({ name: '' })
</script>

<template>
  <SettingsGroup
    label="General"
    hint="How this application is identified, and whether it is serving traffic."
    anchor="general"
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            title="Name"
            required
            description="A unique, descriptive name for the application."
          >
            <!-- The Field holds the control and its message in the row's control column:
                 `required` is static from the first render; a failed submit sets the Field's
                 `invalid`, and Field.Error renders UNDER the control, tied to it by the Field. -->
            <Field :invalid="!!errors.name">
              <Input
                v-model="form.name"
                size="large"
                class="w-full"
                aria-label="Name"
                required
                @update:model-value="errors.name = ''"
              />
              <Field.Error v-if="errors.name">{{ errors.name }}</Field.Error>
            </Field>
          </SettingsRow>
          <SettingsRow
            title="Active"
            description="When off, the application stops serving traffic."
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
  </SettingsGroup>
</template>
```

Rules:

- **`SettingsGroup` + `Card :padded="false"` + `Item.List`**: one box per band, dividers from the
  list, no box-in-box. The card is header-less (only its default slot); the band's title is the section's.
- **Every row is a `SettingsRow`.** Do not hand-write the `Item` / `Item.Content` / `Item.Actions`
  markup of a settings row; the row owns its density (`Item size="small"`) and the control placement.
- **`title` is the label; the control takes an `aria-label`** with the same text.
- **`required` goes on the row and on the control.** On `SettingsRow` it draws the `*` after the title;
  on the control it sets `aria-required`. Both are there from the first render and draw no colour.
- **A validated control sits in a `Field` inside the row, and its message is a `Field.Error`** under
  the control, shown only after a failed submit. The `Field` (no `Field.Label`: the row title is the
  label) gives the message its id and points the control's `aria-describedby` and `aria-invalid` at it,
  so nothing is wired by hand. `Select` and `MultiSelect` read the `Field` like `Input` does: put
  the trigger's `aria-label` on the trigger and nothing else. This is still the field saying what it needs, on the field: **not** a summary
  block or a `Alert` callout. `description` stays as the always-on guidance on the left.
- **Richer controls that don't fit a one-line row** (a radio group, a block of `Field` choice cards,
  a list editor) use `variant="stacked"`, not a squeezed right column.

## A default the user overrides: disabled field and Override switch

A setting the platform fills on its own (a build command, an install command, an output directory, a
development command) is not an empty field the user must fill. The row shows the default and asks the
user to take it over on purpose:

```vue build-configuration.vue
<SettingsRow
  title="Build command"
  hint="The command that builds the application."
  variant="stacked"
>
  <div class="flex w-full min-w-0 items-center gap-(--spacing-sm)">
    <Input
      :model-value="form.buildCommandOverride ? form.buildCommand : ''"
      size="large"
      class="min-w-0 flex-1"
      aria-label="Build command"
      placeholder="platform build"
      :disabled="!form.buildCommandOverride"
      :spellcheck="false"
      autocomplete="off"
      @update:model-value="form.buildCommand = $event"
    />
    <label class="flex shrink-0 cursor-pointer items-center gap-(--spacing-xs) text-label-sm text-(--text-default)">
      Override
      <Switch
        v-model="form.buildCommandOverride"
        aria-label="Override build command"
      />
    </label>
  </div>
</SettingsRow>
```

- **Off, the field is `disabled` and empty, and the default is its `placeholder`.** The default is
  what runs, so it reads as the field's hint, never as a value the user seems to have typed. This is
  the dependency case of `disabled` (the Override switch is the lock), not `readonly`.
- **On, the field is enabled; left empty, the default still runs.** Save the override flag and the
  value apart, so turning Override off restores the default without losing what was typed.
- **The switch follows the field, with the visible word `Override`.** Wrap both in one `label`; the
  `Switch` takes `aria-label="Override <setting>"`, which starts with the visible word.
- **What the setting does goes in `hint`**, the help glyph beside the title, and the row is
  `variant="stacked"` so the field takes the full measure. Every overridable row of the band looks
  the same.
- **The field takes the sans face.** A command the user types here is an editable value; `monospace` is
  for values to read and copy (an ID, a token, a generated command in a `readonly` field).

## A value with a comparison: InputGroup with a Select

When a value is matched rather than equal (pushes to the branches that _start with_ `release/`), the
comparison is part of the field: one `InputGroup` with a glyph in an `InputGroup.Addon`, a `Select`
for the comparison and the value after it.

```vue production-branch.vue
<SettingsRow
  title="Production branch"
  hint="Pushes to the matching branches build and deploy to Production."
  variant="stacked"
>
  <InputGroup
    size="large"
    class="w-full"
  >
    <InputGroup.Addon aria-hidden="true">
      <i class="az az-git-branch" />
    </InputGroup.Addon>
    <Select
      v-model="form.productionBranchMatch"
      :options="[
        { value: 'is', label: 'Branch is' },
        { value: 'starts-with', label: 'Branch starts with' },
        { value: 'matches', label: 'Branch matches' }
      ]"
      size="large"
      aria-label="Production branch match"
      class="max-w-44 shrink-0"
    >
      <Select.Trigger />
      <Select.Content />
    </Select>
    <Input
      v-model="form.productionBranch"
      size="large"
      class="min-w-0 flex-1"
      aria-label="Production branch"
      monospace
      :spellcheck="false"
      autocomplete="off"
    />
  </InputGroup>
</SettingsRow>
```

- **The option labels read as the start of a sentence** (`Branch is`, `Branch starts with`), so the
  group reads left to right as one rule. The exact match is the default.
- **One group, one border.** Never a `Select` and an `Input` side by side as two fields: the
  `InputGroup` draws one frame and the seams between its parts.
- **A name typed exactly as the system stores it** (a branch, a path) takes `monospace` and
  `:spellcheck="false"`.

## Section title: the SettingsGroup heading

When a settings surface is split into topic bands (the Account Settings pattern), **each band is a
`SettingsGroup`**: an h2 titled in one or two words, its one-sentence guidance in `hint` (rendered as
a `Hint` glyph beside the title), and `anchor` when people link to it (the h2 takes the id and a
copy-link appears in the gutter on hover or focus). An Advanced band whose defaults suit most people is
`collapsible` with `icon="az az-settings"`; it starts closed, and its body is `inert` while folded.

Rules:

- **Do not also set a `Card` `title`** on the card inside a band: the band's title would double it.
- **A help button beside the title goes in the `info` slot** (`SettingsGroup` and `Subheader` both
  have one): an `IconButton` `az az-circle-help`, `variant="ghost"`, `size="small"`, named after the
  topic (`Help: Advanced`), that opens the page's `HelpPanel`. The slot sits outside the h2 and, on a
  collapsible band, outside the disclosure, so pressing it never folds the band. A one-sentence note
  stays in `hint`; never put a button in the `label` slot, which renders inside the h2 and the toggle.
- **A band with a description line and its own actions** (Billing's Payment methods with Add payment
  method) is a `Subheader` (`@aziontech/ui/subheader`) over its card, not a
  `SettingsGroup`.
- **`SettingsGroup` vs `Card` title: pick by role.** A `SettingsGroup` titles a _band of a larger
  page_. A **`Card` `title`** (in the card header) names a _self-contained card that is the form_: the
  "Card with its own save" / Contained form. Never use both on one card.
