# Date Picker examples

> Every example of [Date Picker](../date-picker.md).

Each example ships in `@aziontech/ui`: open its file for the code.

## Default

Use to pick one date in a form field: the trigger shows the picked day, the panel holds the month grid (Month and Year selects between its arrows jump straight to any month), a typed date field and Apply.

File: `examples/date-picker/default.vue`

## Sizes

### Sizes

The whole trigger scale side by side: `small` (28px), `medium` (32px, the default) and `large` (40px), the heights of the text fields beside it.

File: `examples/date-picker/sizes.vue`

## States

### Disabled

Use when the date cannot change right now: `disabled` locks the trigger and keeps the committed date visible.

File: `examples/date-picker/disabled.vue`

### Invalid

Use when a required date is missing or wrong: the enclosing `Field`'s `invalid` sets `aria-invalid` and the danger border on the trigger, and `Field.Error` says how to fix it.

File: `examples/date-picker/invalid.vue`

## Content

### With time

Use when the value needs a time of day, such as a scheduled deploy: `show-time` adds a time field (type a time or pick one from the 30-minute list), and the trigger shows the time after the date.

File: `examples/date-picker/with-time.vue`

### Clear part

Use when the panel itself needs a way to empty the draft: `DatePicker.Clear` in the `footer` slot empties the draft date inside the panel. The slot sits on the date field's row, so Clear has the field's height and lines up with Apply below it.

File: `examples/date-picker/clear-part.vue`

## Layout

### Horizontal

Use when the panel has room to grow sideways, such as a date with a time: `orientation="horizontal"` places the date and time fields and Apply beside the month grid, with a full-height divider.

File: `examples/date-picker/horizontal.vue`

## Behavior

### Min max

Use when only a window of dates is valid: `min` and `max` disable the days outside a window two months either side of the reference day.

File: `examples/date-picker/min-max.vue`

### Clearable

Use when the date is optional: `clearable` adds a clear control on the trigger that empties the committed date.

File: `examples/date-picker/clearable.vue`
