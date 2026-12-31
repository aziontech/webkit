---
name: azion-ui-form
description: Accessible forms on @aziontech/ui, and which control each kind of value takes (a date or date and time is DatePicker, a range DateRangePicker, a number NumberInput, a phone PhoneInput, a secret PasswordInput, another resource a searchable picker; never a text Input that asks for a format or an ID). Use for any field, even one, and for any create, edit or settings form. Covers the control table, an API schema turned into controls, the Field wrapper and labels, fieldset and legend, settings rows, the form types (drawer, create-in-place drawer, dialog, settings, cards with their own save) with one spacing scale, validation on submit only with the error on the field, the save bar, server rejections and unsaved changes. Long detail is in references/, one file per task. The companion to /azion-ui-ux-heuristics (states) and /azion-ui-states (locking and toasts).
status: active
last_updated: 2026-12-31
scope: general
enforced_by: [azion-ui-accessibility, azion-ui-component-states, ui-verify]
---

# Skill: azion-ui-form

## Purpose

Forms are where a product is most keyboard- and screen-reader-tested and most often fails: a label
that is really a placeholder, a select whose `<label for>` points at nothing, a validation error shown
only in colour, a field that never says it was required. This pattern makes a form built on
`@aziontech/ui` operable by keyboard, understandable by a screen reader, and recoverable when it
rejects input. It owns **layout, labels, grouping, validation semantics, and submit**;
`/azion-ui-ux-heuristics` establishes the states, and
[Loading, empty and error states](../azion-ui-states/SKILL.md) locks the scope and toasts request errors.

This page holds what every form needs: the control table, the two layouts and the rules. Open one
reference from "Read next" for the part you are building.

## When to invoke

- Building or reviewing any create or edit page, settings panel, drawer form, or multi-field form.
- The user asks "is this form accessible", "wire up the labels", "the screen reader skips this",
  "where do errors go", "which layout for this form".
- After `/azion-ui-ux-heuristics` establishes the states and before
  [Loading, empty and error states](../azion-ui-states/SKILL.md) locks the async submit.

`/azion-ui-form` applies the pattern to any form you build in this conversation. `/azion-ui-form
<file>` reviews the file's form: per gap, the exact line or element (quoted), the pattern it breaks in
one short sentence, and the concrete fix, naming the Azion UI component to use ("Review output" below).

## Read next

| You are about to | Open |
| --- | --- |
| Bind a control, set its limits, handle dates, times and time zones | [Controls by kind of value](references/controls.md) |
| Turn an OpenAPI schema into fields, or decide on `SchemaForm` | [API schema to controls](references/api-schema.md) |
| Reference another resource, or let the reader create the missing one | [Resource pickers](references/resource-pickers.md) |
| Choose the form's container, its save model and its spacing | [Form types and spacing](references/form-types.md) |
| Build a settings page, a resource form or a create drawer from cards and rows | [Settings rows](references/settings-rows.md) |
| Wire labels, required, groups, autofill, read-only and disabled fields | [Fields and labels](references/fields.md) |
| Validate, submit, place the save bar, handle a server rejection or unsaved changes | [Validation, submit and saving](references/submit.md) |

## Pick the control from the kind of value

Before you write a field, name the **kind of value** it holds and take the control Azion UI ships for
it. A plain `Input` is for free text only. A typed value in a text box (a date as
`2026-12-31T00:00:00Z`, a phone as digits, a port as text) makes the person learn a format, fails
only at submit and loses the keyboard, locale and time zone handling the real control already has.
What each control binds and what it replaces is in [Controls by kind of value](references/controls.md).

| The field holds | Use |
| --- | --- |
| One date (due date, expiry, birthday) | `DatePicker` |
| One date **and** time (a schedule, a start, an expiry instant) | `DatePicker` with `show-time` |
| A start and an end, or "the last N" (a period, a window, a log) | `DateRangePicker` |
| A duration or a count (TTL, retention days, port, replicas) | `NumberInput`, the unit in the label; presets: `Select` |
| An approximate value inside a bounded range | `Slider` |
| Money, a percentage | `NumberInput` with the currency or `%` |
| A phone number | `PhoneInput` |
| A payment card | `PaymentCardForm` inside your form |
| A password or another secret (token, client secret) | `PasswordInput` |
| A one-time code | `OtpInput` |
| One choice of two to seven, all visible | `RadioGroup` (`variant="card"` for cards) |
| One choice from a longer list | `Select` (a search box past 7 options) |
| The ID of another resource (`organization_id`, `team_ids`) | A picker searched by name: `Select`, `Combobox`, `MultiSelect` |
| A value the list only suggests (a new one is valid) | `Combobox` |
| Several choices from a list | `MultiSelect`; a `Checkbox` per option for two to five |
| On or off, saved with the form | `Checkbox` |
| On or off, applied at once | `Switch` |
| A list of same-shaped rows (variables, headers, criteria) | `AttributeEditor` |
| Key and value tags of a resource | `TagEditor` |
| Files to upload | `FileDropzone`, the picked files in `FileTokenGroup` |
| Code, a query, JSON or YAML the person edits | `CodeEditor` |
| Several lines of free text | `Textarea` |
| Text with a fixed part in the same box (`https://`, `.com`) | `InputGroup` with `InputGroup.Addon` |
| The interface language | `LanguageSelect` |
| The colour theme (system, light, dark) | `ThemeSwitcher`; `ThemePicker` on a settings page |
| One colour from a short, fixed set (an accent, a label) | `ColorSwatchPicker` |
| A schema known only at run time (function, template arguments) | `SchemaForm`, never a resource's own form |
| A score on a fixed scale (satisfaction, 1 to 5 stars) | `Rating` |
| A reply or note with formatting and @mentions | `MarkdownEditor` |
| One line of free text, an e-mail, a name, a slug | `Input` |

- **A new password** takes `PasswordRequirements` under its `PasswordInput`.
- **The model is the typed value, not its text.** Convert to and from the server's string at the edge.
- **Label the thing, not its storage**: `Organization`, never `organization_id` or `Organization ID`.
- **A closed set shows a human label per value**, never the raw value (`read_only`).
- **Not sure a control exists?** Ask the Azion UI MCP `suggest_component` with the kind of value ("date
  and time", "phone number") before you reach for `Input`; `Input` is the answer only for free text.

### From an API schema to controls

- **An OpenAPI schema is not a form design.** Read it for the limits (`required`, `maximum`,
  `maxLength`, `enum`) and take the form itself from the screen's block.
- **Pick each control from the kind of value**, never from the schema's JSON type. An enum is a
  `RadioGroup` or `Select` with a label per value, a key ending in `_id` a searchable picker, an
  array of objects an `AttributeEditor`.
- **A JSON textarea is never the fallback**, an API description is never help text, and an API key is
  never a label.
- **`SchemaForm` is only for a schema the app receives while it runs**, never for a create page, a
  settings tab or a rule drawer.

The full mapping, row by row, and the limits of `SchemaForm` are in
[API schema to controls](references/api-schema.md).

## Pick the layout and the form type

There are **two ways to lay out a form**, and both are first-class:

- **Approach A: Cards + ItemGroups.** Sections are a `SettingsGroup` over a flush `Card` wrapping
  an `Item.List`; every field is one `SettingsRow` (name and guidance on the left, control on the
  right). See [Settings rows](references/settings-rows.md).
- **Approach B: Fields separated.** Standalone `Field` triads (label, control, description) stacked in
  a column. See [Fields and labels](references/fields.md).

Pick one per form; don't mix row-fields and stacked-fields in the same section.

| Situation | Approach |
| --- | --- |
| Settings page, resource config or create page, a create drawer | **A**: `Item.List` of `SettingsRow`s |
| Login, a rename drawer, a typed delete confirmation, one wizard step | **B**: `Field`s stacked |
| A section mixes a couple of simple rows with a radio block | **A**, with the radio block in a `SettingsRow variant="stacked"` |
| A field needs a resource or an item not created yet | **Create-in-place drawer**: that resource's own create form, selected back |
| The missing resource creates in several steps (repository import) | Its create page in a new tab, and a `Refresh` option on the field |
| A delete or another confirmation | `ConfirmDialog`; a dialog never creates and never edits |

Where a create lives (page, drawer) is [Create flows](../azion-ui-create-surface/SKILL.md): a
first-level resource creates on its page (`/<module>/new`), an item inside a resource in a drawer.
**Save model follows partitioning**: one save per logical unit, one save per card only when the cards
commit independently ([Form types and spacing](references/form-types.md)).

Start from the block, not from an empty file:

| Form | Block (`get_block`, `npx @aziontech/ui view`) |
| --- | --- |
| Create page | `create/create-page` |
| Drawer form; the drawer stacked over it | `create/create-drawer`; variant `NestedDrawer` |
| Dialog form (a delete); the typed confirmation in a row | `edit/edit-delete-dialog`; variant `SettingsRow` |
| Settings with one save; split saves | `settings/settings-form`; variants `SavePerGroup`, `SavePerCard` |
| A resource's own settings tab | `edit/edit-resource` |
| Every submit state; a rejection one section owns | `state/state-form-validation`; variant `SectionRejected` |
| A save that starts a long run (build, deploy) | `state/state-async-submit` |

## Rules on every form

Each rule is explained once, in the reference its group names.

**Fields and labels** ([detail](references/fields.md))

- Wrap every control in a `Field`; a bare control is the fallback, only when its label lives elsewhere.
- Every control has a programmatic name: `Field.Label`, or the row's `title` plus an `aria-label` on
  the control. A placeholder is never the label.
- The label sits above its control, never beside it.
- Outside a `Field`, a `Select` is labelled on `Select.Trigger`, not on its wrapper.
- `required` is static from the first render and draws no colour; never write "(optional)" or
  "(required)" into a label.
- Each section is a `<fieldset>` with a `<legend>`, `sr-only` when a visible title already names it.
- Set `type`, `name`, `autocomplete` and `:spellcheck="false"` as the field's content asks; never
  block paste.
- A value the user cannot change is `readonly` with a reason, never `disabled`; a `disabled` field is
  temporarily unavailable, and never `invalid` too.

**Layout** ([rows](references/settings-rows.md), [types and spacing](references/form-types.md))

- `--spacing-xs` inside a field, `--spacing-lg` between fields and sections, `--spacing-md` only in a
  compact modal body. No one-off gaps.
- Every settings row is a `SettingsRow` in an `Item.List` in a `Card :padded="false"`; its `title` is
  the label, so no `Field.Label` inside it.
- A band takes its title from `SettingsGroup`, a self-contained card from `Card title`, never both.
- The hierarchy never inverts: title, description, section title, field label, control, helper.

**References** ([detail](references/resource-pickers.md))

- The person picks a resource by name and never types its ID.
- A field that needs a resource which may not exist yet offers `Create <noun>` through the
  `action-label` of `Select.Content`; a drawer creates it and selects it back. Never send the reader
  away.
- Parent and child drawer are two forms: each its own `submitting` flag, `<fieldset>` and save.

**Validation and submit** ([detail](references/submit.md))

- Validate on submit only; the first failed submit sets `invalid`, and editing the field clears it.
- The message is a `Field.Error` on the field and says what to enter: no error summary, no `Alert`
  for field validation, no toast for a field error.
- A failed submit moves focus with `focusFirstInvalid(formEl.value)` from
  `@aziontech/ui/utils/focus-invalid`; never pre-disable the submit button.
- `<form novalidate @submit.prevent>` with one `Button type="submit"`: Enter submits, and the save
  never also runs from `@click`.
- One flag locks the scope: `<fieldset :disabled>`, `:disabled` on every `Field` or bare control and
  `:loading` on Save, released on success and on failure.
- A request result is a toast; a server rejection one section owns is an `Alert` in that section plus
  the `invalid` field.
- Leaving with unsaved edits asks first (`useLeaveGuard`), or the edits survive the navigation.

Compose only Azion UI components and theme tokens: no external UI libraries, no hex or rgb colours, no
component-local CSS.

## Review output

List gaps grouped by pattern. Each:

```
✗ some-form.vue:NN  <Field.Label for="runtime" /> but no element has id="runtime"
  pattern: composed Select labels its trigger — for points at nothing; the combobox has no accessible name.
  fix: add id="runtime" to <Select.Trigger>, matching the Field.Label's for.

✗ some-form.vue:NN  <Item> with a hand-written title and control
  pattern: Cards + ItemGroups — every settings row is a SettingsRow, which owns its density and control placement.
  fix: <SettingsRow title="…" description="…"> with the control in its default slot.

✗ some-form.vue:NN  <Input v-model="form.expiresAt" placeholder="2026-12-31T00:00:00Z" />
  pattern: pick the control from the kind of value — a date and time typed as text.
  fix: <DatePicker v-model="form.expiresAt" show-time /> bound to a Date; send toISOString() in the request.
```

End with: `form is accessible` or `N gaps — fix before polish`.

## How to check it works

- Walk "Rules on every form" from top to bottom: each line is one check.
- Read every field against the control table: no `Input` asks for a format (ISO 8601, `YYYY-MM-DD`,
  E.164) or an ID, and the model holds the typed value (`Date`, `number`).
- Press the submit button on the untouched form: every required field turns `invalid` with a message
  that says what to enter, and focus lands on the first one.
- Use the keyboard only: Tab reaches every control, Enter submits, and nothing is reachable while the
  form saves.
- Edit a field and leave the page: the form asks before the edit is lost.

## References

- Import paths for `Field` and its parts, `Item`, `Card`, `Select` and `Button`: ask the Azion UI MCP
  `suggest_component`, or read `node_modules/@aziontech/ui/catalog.json` (`imports`): every key is a
  real subpath. The MCP also lists the theme tokens (spacing, colour, shape, typography).
- [Showing API data](../azion-ui-api-data/SKILL.md): a `Select` or `MultiSelect` whose options come
  from an API: server search, selected values that are not in the loaded page, names instead of IDs,
  revalidated options.
- [Errors](../azion-ui-errors/SKILL.md): where every failure goes (the field, a section `Alert`, a
  toast, the auth card), including the signed-out screens, which never toast.
- [Create flows](../azion-ui-create-surface/SKILL.md): page or drawer, the Advanced band, the commit bar.
