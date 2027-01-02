# Field examples

> Every example of [Field](../field.md).

Each example ships in `@aziontech/ui`: open its file for the code.

## Default

Use it around every labelled control: `Field` + `Field.Label` + `Input` + `Field.Description`. The label targets the input and the input is described by the description, with no ids to wire.

File: `examples/field/default.vue`

## States

### Required

Use it for a field the form cannot be sent without. `required` on the `Field` shows the label's Required marker from the first render and sets `required` on the input. The label's `hint` adds a glyph that opens a short note.

File: `examples/field/required.vue`

### Disabled

Use it for a field that cannot be changed now. `disabled` on the `Field` disables the input it wraps; the description says why.

File: `examples/field/disabled.vue`

### Invalid

Use it when a value fails validation. State lives on the `Field`: `invalid` sets `aria-invalid` on the input, and `Field.Error` is announced through `aria-describedby` next to the description.

File: `examples/field/invalid.vue`

### Readonly

Use it for a value that can never be edited here, such as an account ID. `readonly` on the `Field` puts the lock glyph on `Field.Description`; set `readonly` on the control as well.

File: `examples/field/readonly.vue`

## Layout

### Horizontal

Use it for a `Checkbox` or `Switch` with its label beside it. `orientation="horizontal"` puts the control beside a `Field.Content` that stacks its label and description.

File: `examples/field/horizontal.vue`

### Responsive

Use it for settings rows. `orientation="responsive"` stacks the label above the control in a narrow container and puts them side by side once the nearest container (here the `Field.Group`) is wide enough.

File: `examples/field/responsive.vue`

## Compositions

### Choice card

Use it for an option a person turns on with a title and a description. A `Field.Label` wrapping a horizontal `Field` becomes a selectable card: the whole card toggles the control and takes the selected tokens while it is checked. Replaces the v5 `field-checkbox-block`, `field-radio-block` and `field-switch-block`.

File: `examples/field/choice-card.vue`

### Fieldset

Use it to group related fields under one caption. `Field.Set` + `Field.Legend` group the fields; a nested set with `type="label"` groups a radio choice. `Field.Group` stacks the fields and `Field.Separator` divides them.

File: `examples/field/fieldset.vue`

### Collapsible field set

Use it to fold rarely changed settings under Advanced settings. `<Field.Set collapsible v-model:open>` turns the `Field.Legend` into the disclosure button (a chevron that turns 90°, `aria-expanded` and `aria-controls`), and the `Field.Group` grows from a `0fr` grid row. The `Field.Description` under the legend stays visible and states the values in effect, so a reader who never opens it still knows what will happen.

File: `examples/field/collapsible-field-set.vue`

### Input group

Use it for a value with a fixed prefix or suffix, such as a domain. An `InputGroup` inside a `Field`: `InputGroup.Input` picks up the field's id, description and state like any other control.

File: `examples/field/input-group.vue`

### Validation

Use it for a form validated on submit from one `errors` object; each `Field` reads its own entry. Required fields show the Required tag; the optional phone is unmarked. A failed submit moves focus to the first invalid field, the same rule `SchemaForm` applies.

File: `examples/field/validation.vue`
