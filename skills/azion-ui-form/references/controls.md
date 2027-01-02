# Controls by kind of value

What each control binds, what it replaces, and how to set its limits. It is a reference file of
[Forms](../SKILL.md), whose table names the control for each kind of value; read this one while you
write the fields. A schema from an API goes through [API schema to controls](api-schema.md) first, and
a field that holds another resource's ID through [Resource pickers](resource-pickers.md).

## What each control binds, and what not to use

| The field holds | Bind | Not |
| --- | --- | --- |
| One date | `Date \| null` | an `Input` that asks for `YYYY-MM-DD` |
| One date and time | `Date \| null` | an `Input` that asks for ISO 8601 text, two loose text fields |
| A period | a `DateRangeValue` (relative, absolute or since) | two `DatePicker`s, two text fields |
| A duration or a count | `number` | `Input`, a date picker for a number of days, `1h30m` typed by hand |
| An approximate value in a range | `number` | a `NumberInput` when the exact digit does not matter |
| Money | `number` in major units; convert minor units at the edge | a string with a currency sign the API must parse |
| A percentage | `number` from 0 to 100 | a fraction (`0.15`) the person has to convert |
| A phone number | national digits + `v-model:country`; send the E.164 number | `Input` with a mask or a `+1` placeholder |
| A payment card | `PaymentCardFormValue`; send it to the payment partner, then reset it | five loose `Input`s, a hand-made card mask or Luhn check |
| A password or a secret | `string` | `Input` with dots, a hand-made reveal button |
| A one-time code | `string` | six `Input`s |
| One choice of two to seven | the option's value | a `Select` for three options |
| One choice from a longer list | the option's value | a typed id or name |
| The ID of another resource | the ID, or an array of IDs | an `Input` that asks for the ID, a label that says `Organization ID` |
| A value the list only suggests | `string` | an `Input` beside a list of examples |
| Several choices from a list | an array of values | a comma-separated `Input` |
| On or off, saved with the form | `boolean` | a `Select` with Yes and No |
| On or off, applied at once | `boolean` | a checkbox that saves on click |
| A list of same-shaped rows | an array of rows | a `Textarea` of `KEY=value` lines |
| Key and value tags | `key` / `value` pairs | a comma-separated `Input` |
| Files to upload | the `File` list your form keeps | a native file input left unstyled |
| Code, a query, JSON or YAML | `string` | a `Textarea` |
| Several lines of free text | `string` | an `Input` |
| Text with a fixed part | `string` | the fixed part typed into the value |
| The interface language | a BCP 47 tag | a hand-made `Select` of languages |
| The colour theme | the mode (`system`, `light`, `dark`) | a `Select` or three buttons |
| The appearance on a settings page | the mode (`system`, `light`, `dark`), in `ThemePicker` | a `RadioGroup` of hand-made preview cards |
| One colour from a fixed set | the swatch's value, `undefined` while none is chosen | a `Select` of colour names, a typed hex code |
| A schema known only at run time | the value object | a resource's create page, settings tab or rule drawer |
| A score on a fixed scale | `number` | a `RadioGroup` of numbers |
| A formatted reply or note | a Markdown `string` | a `Textarea` with hand-made toolbar buttons |
| One line of free text | `string` | nothing else: this is the one job of `Input` |

What some of them take:

- **A period** of whole days sets `:show-time="false"` on `DateRangePicker`.
- **A duration or a count** takes `NumberInput` with `min` / `max` / `step` and the unit in the label
  (`TTL in seconds`) or an `InputGroup`; a `Select` or `RadioGroup` of presets (`1 hour`, `7 days`)
  when the API takes a few.
- **Money** takes the currency in the label (`Monthly limit in USD`) or an `InputGroup.Addon`, and
  `min`; **a percentage** takes `:min="0"` `:max="100"` and `%` in an `InputGroup.Addon`.
- **A payment card** (number, expiration date, security code, name, country) is `PaymentCardForm`
  inside your form, with `validate()` on submit.
- **A new password** takes `PasswordRequirements` under it.
- **Another resource** is a `Select` with a `#search` field and Load more, a `Combobox` with server
  search, or a `MultiSelect` with `searchable` for several.
- **Files** take a Browse files `Button` beside the `FileDropzone`.
- **`MarkdownEditor`** has its toolbar under the text.

## Rules

- **The model is the typed value, not its text.** A date field binds a `Date` (or `null` while empty)
  and the picker prints it for the person's locale and time zone. Convert at the edge: send
  `value.toISOString()` (or the ISO date) to the server and build the `Date` from the server's string
  when the form loads. The person never reads or types ISO 8601.
- **Bound what can be picked** with the control's own props (`min` / `max` on `DatePicker`,
  `DateRangePicker` and `NumberInput`) instead of refusing the value after submit. A date that must
  be in the future (a token expiry, a schedule) sets `:min` to today, a stored period sets
  `:max-duration`, a percentage stops at 100; still validate on submit.
- **Every one of these sits in a `Field`** and takes its label, description, `required`, `invalid`
  and `disabled` from it, like an `Input` does.
- **Label the thing, not its storage.** The label is `Organization`, `Assignee`, `Expires`; the API
  field name (`organization_id`, `expires_at`) never reaches the screen. The description says what
  the value is for, with a concrete example.
- **A closed set shows a human label per value**, never the raw value (`read_only`) as the label.
  A code, key or slug the person creates is an `Input` with its rule in `Field.Description`
  (`Lowercase letters, digits and _, 3 to 40 characters`), filled from the name until edited.
- **To show a value the person does not edit**, use `Timestamp` for a moment in time and a readonly
  `Input` for text, never a disabled picker.

```vue create-token.vue
<!-- ❌ Wrong: the person must know and type ISO 8601, and the model is text -->
<Field>
  <Field.Label>Expires at</Field.Label>
  <Input v-model="form.expiresAt" placeholder="2026-12-31T00:00:00Z" />
</Field>
```

```vue create-token.vue
<script setup lang="ts">
  import DatePickerRoot from '@aziontech/ui/date-picker-root'
  import Field from '@aziontech/ui/field'
  import { reactive } from 'vue'

  const props = defineProps<{ today: Date }>()

  const form = reactive<{ expiresAt: Date | null }>({ expiresAt: null })
  const errors = reactive({ expiresAt: '' })

  function payload() {
    return { expires_at: form.expiresAt ? form.expiresAt.toISOString() : null }
  }
</script>

<template>
  <Field
    required
    :invalid="!!errors.expiresAt"
  >
    <Field.Label>Expires at</Field.Label>
    <DatePickerRoot
      v-model="form.expiresAt"
      show-time
      :min="props.today"
      clearable
      @update:model-value="errors.expiresAt = ''"
    />
    <Field.Description>The token stops working at this time.</Field.Description>
    <Field.Error v-if="errors.expiresAt">{{ errors.expiresAt }}</Field.Error>
  </Field>
</template>
```

## Dates and times

With `show-time` the value is an instant: send it with `toISOString()` (RFC 3339, UTC), as above. A
date with no time is a calendar day: send its local parts, never `toISOString()`, which moves the day
across zones. To pick in a zone that is not the browser's (the person's saved zone, the zone a
schedule runs in), bind `v-model:time-zone`: the trigger, the grid, the time field and `min` / `max`
all read in that zone while `v-model` stays the same instant. Name the zone beside the field (an
`abbr` with the zone id as its `title`, or a Time zone `Select`), as `DateRangePicker` asks of the page.

```vue create-task.vue
<script setup lang="ts">
  import DatePickerRoot from '@aziontech/ui/date-picker-root'
  import Field from '@aziontech/ui/field'
  import { ref } from 'vue'

  const due = ref<Date | null>(null)

  const calendarDay = (value: Date | null) =>
    value
      ? [
          value.getFullYear(),
          String(value.getMonth() + 1).padStart(2, '0'),
          String(value.getDate()).padStart(2, '0')
        ].join('-')
      : null
  // body: { due_date: calendarDay(due.value) }
</script>

<template>
  <Field>
    <Field.Label>Due date</Field.Label>
    <DatePickerRoot v-model="due" />
  </Field>
</template>
```

A period is one `DateRangePicker` (`@aziontech/ui/date-range-picker`). In a form, offer absolute
ranges only; its value is `{ type: 'absolute', start, end }` with ISO strings, ready to send.
Relative ranges (`Last 24 hours`) belong to filters and dashboards, not to a stored period.

```vue billing-page.vue
<script setup lang="ts">
  import DateRangePicker, { type DateRangeValue } from '@aziontech/ui/date-range-picker'
  import Field from '@aziontech/ui/field'
  import { ref } from 'vue'

  const period = ref<DateRangeValue | null>(null)
</script>

<template>
  <Field required>
    <Field.Label>Billing period</Field.Label>
    <DateRangePicker
      v-model="period"
      range-selector-mode="absolute-only"
      :show-time="false"
      :show-refresh="false"
      :max-duration="{ amount: 1, unit: 'year' }"
    />
  </Field>
</template>
```

## Do

- Pick the control from the type of the value before you write the field.
- Name the thing in the label and keep the API field name off the screen.
- Send instants as RFC 3339 UTC and calendar days as `YYYY-MM-DD` from their local parts.

## Don't

- Ask a person to type a date, a time, an enum value or another resource's ID.
- Put a format in the placeholder (`YYYY-MM-DD`, `org_…`) as the only guidance; the right control
  makes the format disappear.
- Put a `Field.Label` beside its control (a side-label grid), in `SchemaForm` or in a form built by
  hand. The label sits above the control, the one form layout: it is the fastest to complete, it
  survives a narrow drawer and a long translation (pt-BR), and GOV.UK, Material, Cloudscape and
  Polaris use it. `SchemaForm` builds no side layout; its `rows` put whole fields side by side,
  each with its label on top.

## What the lint checks

- `azion-ui/prefer-value-control` fails an `Input` with a native `type` of `number`, `date`,
  `datetime-local`, `time`, `tel` or `password`, or with a date format in its placeholder.
- `azion-ui/prefer-date-picker` warns on a text field that holds a date or time by its key (`*_at` /
  `*At` / `*date` / `*time`) or label (`Start date`), or a `Textarea` or native input with a date
  format.
- `azion-ui/no-raw-id-input` warns on one that asks for an ID (key `*_id` / `*Id`, a label ending in
  `ID`, an opaque identifier as placeholder). An identifier from another system that people copy in
  (a tax ID, an OAuth client ID, an engine rule number such as a WAF `Rule ID` or a signature ID) is
  the one legitimate text field for an ID; the rule skips those names, and a `readonly` field that
  only shows an ID.
