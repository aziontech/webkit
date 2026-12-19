# Date Picker API

> The sections of [Date Picker](../date-picker.md) this page holds in full: the API of each part.

Internal parts, not exported, shared with `date-range-picker`, in `parts/`: `parts/date-picker-grid.vue` (the month grid; its caption reads `‹ Month ⌄ Year ⌄ ›`: the previous and next month arrows, and between them two ghost `Select`s, Month (the twelve month names, a month fully outside `min`/`max` disabled) and Year (from `min`'s year to `max`'s year, or ten years either side of today when unbounded, always including the shown year); picking a month or a year moves the grid there and emits `month-change`, a year that would land outside `min`/`max` keeps the month inside them), `parts/date-picker-fields.vue` (the date and time fields, a Start/End pair for a range; each time field is a `Combobox` with `allow-custom` that lists the day in 30-minute steps under the field (plus the current time when it is between two steps, so the list opens on it) shows a clock icon and takes any typed time), and the trigger shell both pickers render: `parts/date-picker-control.vue` (the bordered control box), `parts/date-picker-trigger.vue` (the trigger button: icon, value, chevron), `parts/date-picker-control-button.vue` (a button inside the control box, such as the clear and split buttons here and the Previous and Next buttons of `date-range-picker`) and `parts/date-picker-popover.vue` (the panel: placement, backdrop on small screens, focus trap, Escape and outside click close it). No part renders a native `select`. A private part lives in `parts/`, so it is not mistaken for a public `date-picker-<part>`.

**Context export.** `./date-picker` also exports `useDatePickerContext` and the `DatePickerContext` type, so an app can write its own context-aware part without a fork; the composable throws a clear error outside `<DatePicker>`.

## DatePicker.Clear

Import: `import DatePickerClear from '@aziontech/ui/date-picker-clear'`

context-aware ghost button, at the picker's `size`, that clears the draft selection through injected context; disabled when there is no selection. Placed in the `footer` slot, which sits on the date field's row, bottom-aligned with the field, so Clear has the field's height and lines up with Apply below it.
