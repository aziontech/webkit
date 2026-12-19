---
title: "Date Picker"
description: "DatePicker picks **one date**, optionally with a time, in a form field."
import: "@aziontech/ui/date-picker"
structure: composition
stability: ga
url: https://design.azion.run/components/date-picker
md_url: https://design.azion.run/components/date-picker.md
json_url: https://design.azion.run/components/date-picker.json
---

# Date Picker

> DatePicker picks **one date**, optionally with a time, in a form field. A trigger button opens a popover that holds a month grid, a typed date field (and a time field with `showTime`), an optional footer and a Cancel / Apply pair. The selection is staged in a draft inside the popover and committed to `v-model` only on Apply (or immediately when `show-apply` is false); Cancel closes, drops the draft and refocuses the trigger, as in `date-range-picker`.

- Import (dot notation): `import DatePicker from '@aziontech/ui/date-picker'`
- Root only (tree-shakeable): `import DatePickerRoot from '@aziontech/ui/date-picker-root'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [date-picker.json](date-picker.json)

Date math uses the native `Date` API only: no date library; the trigger formats the value with `Intl` in `v-model:time-zone` (the local zone when empty), and the panel shows and edits it in that zone too: the grid, the date and time fields and the `min` / `max` bounds are wall-clock time there, and `v-model` stays the instant. Before 6.0 this component was `Calendar` and also picked ranges, periods and presets; every range (relative or absolute, with or without times) now belongs to `date-range-picker`, which reuses this component's month grid and fields as internal parts. The name follows Cloudscape DatePicker and the shadcn "Date Picker".

On this page: [Usage](#usage) · [When to use](#when-to-use) · [When not to use](#when-not-to-use) · [Do](#do) · [Common mistakes](#common-mistakes) · [Related](#related) · [API](#api) · [v-model](#v-model) · [States](#states) · [Accessibility](#accessibility) · [Right-to-left](#right-to-left) · [Responsive](#responsive) · [Examples](#examples)

## Usage

```vue
<script setup>
  import { ref } from 'vue'

  import DatePicker from '@aziontech/ui/date-picker'

  const due = ref(null)
</script>

<template>
  <DatePicker
    v-model="due"
    aria-label="Due date"
    clearable
  />
</template>
```

The root renders the complete picker from props. Compose `<DatePicker.Clear>` in the `footer` slot to clear the draft inside the panel:

```vue
<template>
  <DatePicker v-model="due">
    <template #footer>
      <DatePicker.Clear>Clear</DatePicker.Clear>
    </template>
  </DatePicker>
</template>
```

Tree-shaking alternative: the standalone root + the sub-component from its own entry (no `Object.assign` compound pulled in):

```vue
<script setup>
  import DatePicker from '@aziontech/ui/date-picker-root'
  import DatePickerClear from '@aziontech/ui/date-picker-clear'
</script>
```

## When to use

- Use DatePicker to pick one date (optionally with a time) in a form field. For any start–end range use DateRangePicker; to display a moment in time use Timestamp.
- A due date, a start date, an expiry date, a birthday.
- A date and a time of day together (`show-time`): a scheduled maintenance window start, a release time.

## When not to use

- A start and an end, whole days or with times, relative or absolute: use `date-range-picker`.
- Displaying a date the person does not edit: use `timestamp`.
- A duration or count (retention days, TTL) rather than a date: use `number-input`.

## Do

- `modelValue` is committed only on Apply; read the final value from `update:modelValue` or the second argument of `apply`, and set `:show-apply="false"` when every edit should commit at once.
- Bind a `Date` or `null`.
- Bound the selectable days with `min` and `max` instead of validating after commit. Unlike `date-range-picker` (five years back to the end of today by default), DatePicker is unbounded by default: a single date is often in the future (a token expiry, an alert schedule), so a page sets `min` to today there, and sets `max` only when the date must be in the past.
- Send `toISOString()` (or the ISO date `2026-11-15`) to the server, never the printed label.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `mode` was removed: DatePicker picks one date; for a range (relative or absolute, with or without times) use DateRangePicker.
- `period` was removed: use DateRangePicker, whose Relative tab lists the quick ranges.
- `presets` was removed: use DateRangePicker with relative-options for preset ranges.
- `showTimeZone` was removed: the time zone selector is DateRangePicker's; set ConfigProvider time-zone for the app's zone.
- `showTimezone` was removed: the time zone selector is DateRangePicker's; set ConfigProvider time-zone for the app's zone.
- `timeZones` was removed: the time zone selector is DateRangePicker's.
- `timezones` was removed: the time zone selector is DateRangePicker's.
- `timezone` is now `timeZone`.

## Related

- [date-range-picker](date-range-picker.md): every range: relative windows (`last 15 minutes`) kept relative, absolute ranges down to the minute, and whole days with `:show-time="false"`. It is built on this component's grid, fields and time zone selector.
- [timestamp](timestamp.md): shows a moment in time in the app's time zone.
- [field](field.md): inside a `Field`, the trigger takes the field's label (`for` points at it), description, `invalid` and `disabled`.
- [select](select.md): the Month and Year selects in the calendar caption (`variant="ghost"`, `size="small"`).
- [combobox](combobox.md): the time field: a typed time or a pick from the 30-minute list, which opens under the field so the panel stays as thin as the grid.
- [input](input.md): the trigger and the date field share its heights, hover, and disabled treatment, so they align side by side.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | Size token; affects the trigger, day-cell hit-area, and typography. |
| `min` | `Date \| undefined` | `undefined` | Earliest selectable date; earlier days render disabled. |
| `max` | `Date \| undefined` | `undefined` | Latest selectable date; later days render disabled. |
| `disabled` | `boolean` | `false` | Disables the trigger, grid, and all controls, applying disabled tokens. |
| `invalid` | `boolean` | `false` | Marks the trigger invalid: sets `aria-invalid` and the danger border. An enclosing `Field`'s `invalid` sets it too. |
| `defaultOpen` | `boolean` | `false` | Initial open state when uncontrolled (`v-model:open` unbound). |
| `placeholder` | `string` | `''` | Trigger text shown when there is no selection. Empty uses the locale catalog (`Select a date`). |
| `showFields` | `boolean` | `true` | Shows the date field (and the time field with `showTime`) in the panel. Set false when the grid is the whole interaction and typing a date is not offered. |
| `showTime` | `boolean` | `false` | Shows a time field beside the date field, so the value carries a time of day. |
| `orientation` | `'vertical' \| 'horizontal'` | `'vertical'` | Places the fields and Apply column below the calendar (vertical) or beside it (horizontal). |
| `ariaLabel` | `string` | `''` | Accessible name of the trigger; the current value is appended (`Due date: Nov 15, 2026`). Empty leaves the name to the Field label or the trigger text. |
| `clearable` | `boolean` | `false` | Shows a clear control on the trigger that empties the committed selection. |
| `showApply` | `boolean` | `true` | Stages edits in a draft and shows Cancel and Apply; when false, every edit commits immediately and neither button renders. |
| `split` | `boolean` | `false` | Renders the trigger as a split control with a separate chevron affordance. |

Two-way values (`v-model`, `v-model:open`, `v-model:timeZone`) are in [v-model](#v-model).

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `month-change` | `DatePickerMonth` | Emitted when the first visible month changes via navigation or keyboard paging. Payload is `{ year, month }` (month is 0-indexed). |
| `apply` | `(event: Event, value: Date \| null)` | Emitted when the draft selection is committed via Apply; `event` is the activating click or key event, `value` the committed date. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `trigger` | { open, value, displayValue } | Replaces the default trigger button; scope exposes the open state, raw value, and formatted label. |
| `footer` | — | Custom footer content (e.g. `<DatePicker.Clear>`), on the date field's row at its trailing end, bottom-aligned with the field; it wraps below when the row has no room (with `showTime`). |

Internal parts, not exported, shared with `date-range-picker`, in `parts/`: `parts/date-picker-grid.vue` (the month grid; its caption reads `‹ Month ⌄ Year ⌄ ›`: the previous and next month arrows, and between them two ghost `Select`s, Month (the twelve month names, a month fully outside `min`/`max` disabled) and Year (from `min`'s year to `max`'s year, or ten years either side of today when unbounded, always including the shown year); picking a month or a year moves the grid there and emits `month-change`, a year that would land outside `min`/`max` keeps the month inside them), `parts/date-picker-fields.vue` (the date and time fields, a Start/End pair for a range; each time field is a `Combobox` with `allow-custom` that lists the day in 30-minute steps under the field (plus the current time when it is between two steps, so the list opens on it) shows a clock icon and takes any typed time), and the trigger shell both pickers render: `parts/date-picker-control.vue` (the bordered control box), `parts/date-picker-trigger.vue` (the trigger button: icon, value, chevron), `parts/date-picker-control-button.vue` (a button inside the control box, such as the clear and split buttons here and the Previous and Next buttons of `date-range-picker`) and `parts/date-picker-popover.vue` (the panel: placement, backdrop on small screens, focus trap, Escape and outside click close it). No part renders a native `select`. A private part lives in `parts/`, so it is not mistaken for a public `date-picker-<part>`.

**Context export.** `./date-picker` also exports `useDatePickerContext` and the `DatePickerContext` type, so an app can write its own context-aware part without a fork; the composable throws a clear error outside `<DatePicker>`.

### DatePicker.Clear

Import: `import DatePickerClear from '@aziontech/ui/date-picker-clear'`

context-aware ghost button, at the picker's `size`, that clears the draft selection through injected context; disabled when there is no selection. Placed in the `footer` slot, which sits on the date field's row, bottom-aligned with the field, so Clear has the field's height and lines up with Apply below it.

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model` | `Date \| null` | `null` | `update:modelValue` | The committed date via `defineModel`; `null` on clear. Only updated on Apply (or immediately when `showApply` is false). Uncontrolled when unbound. |
| `v-model:open` | `boolean` | `undefined` | `update:open` | Open state of the popover via `defineModel`. Fires when the popover opens or closes. Unbound, the popover keeps its own state and starts at `defaultOpen`. |
| `v-model:time-zone` | `string` | `''` | `update:timeZone` | IANA time zone the value is shown and picked in, via `defineModel('timeZone')`: the trigger formats in it, and the grid, the fields and `min` / `max` are its wall-clock time, so picking 16:00 commits 16:00 there. Empty resolves to the local zone. Same name as on `date-range-picker`. |

**Booleans that default to true.** `showFields` and `showApply` default to `true`: they switch off parts of the default panel. Inverting them (`hideFields`, `instant`) would break every consumer, so they are recorded here as the exceptions to props.md's default-false rule.

## States

- Visual states: `default`, `hover`, `focus-visible`, `selected`, `disabled`, `today`, `outside` (adjacent-month), popover `open` / `closed`
- `data-state` on the root and trigger mirrors the popover open state (`open` | `closed`)
- `data-size` mirrors the `size` prop on the root, trigger, and each day cell (`small` | `medium` | `large`)
- `data-selected` mirrors the selected day cell
- `data-band` on each day cell is `single` on the selected day and `none` elsewhere (the `start` / `middle` / `end` bands are `date-range-picker`'s)
- `data-today` marks the current date, taken from the nearest `ConfigProvider` `now` when set (so a server render and the hydrating client agree), else the current time; the grid also opens on that month when there is no value; `data-outside` marks an adjacent-month day cell
- `data-disabled` mirrors the `disabled` prop on the root, unselectable day cells, and the clear control when there is no selection
- `data-invalid` mirrors `invalid` (own prop or the enclosing `Field`'s) on the root and the trigger shell, with `aria-invalid` on the trigger and the danger border
- Reflow: the root is capped at the width of its container (`max-w-full`), so the trigger never overflows a 320 px box.
- `data-side` (`bottom` | `top`) and `data-align` (`start`) on the calendar panel mirror where it landed after flipping; `start` follows the text direction, so under `rtl` the panel lines up with the field's right edge

## Accessibility

- Field labels: the visible Date label is a `<label for>` bound to its date field through `useId()`; the time field beside it carries its own `aria-label` (`Time`), so every field has a programmatic accessible name.
- Keyboard map: the trigger toggles the popover with `Enter`/`Space` and exposes `aria-haspopup`/`aria-expanded`; `Escape` and click-outside close it and return focus to the trigger; focus is trapped in the open popover. Opening focuses the selected day (else today, else the first enabled day); `Shift+Tab` reaches the month controls. In the grid, `Tab` enters at the focused day, `Arrow` keys move focus (paging the visible month when crossing its first/last day), `Enter`/`Space` selects, `Home`/`End` move to the first/last day of the week (the grid starts on Sunday; logical, so the same under `dir="rtl"`), `PageUp`/`PageDown` change month, `Shift+PageUp`/`Shift+PageDown` change year, keeping the day of the month (clamped to the last day of a shorter month); a move that would land before `min` or after `max` leaves focus and the shown month where they are. The previous and next month arrows are disabled when that month lies wholly outside `min`/`max`, so the grid never shows a month with no day to focus. When the arrow that was pressed becomes disabled at the bound, focus moves to the grid's focused day instead of dropping to `body`. A date typed in the date field outside `min`/`max` is refused: the field returns to the staged date and nothing reaches `v-model`. The weekday column headers show the narrow letter and give screen readers the full weekday name (`Intl` `weekday: 'long'`). Every part of the grid, the fields and the time zone selector derives its test id from the root's (`${testId}__day`, `${testId}__grid`), so a consumer `data-testid` reaches them. A day outside `min`/`max` is unavailable but stays a focusable button marked `aria-disabled="true"` (never native `disabled`, which would drop focus to `body` if a bound moved under it); pressing it does nothing. In range mode (`date-range-picker`), once a start is picked the arrow keys preview the range: the band runs from the start to the focused day until `Enter`/`Space` sets the end, and `Escape` first drops that unfinished range and restores the one it replaced, closing the popover only on the next press. PageUp at min and the next arrow at max keep the month and focus; moves focus to the grid when the arrow it pressed reaches the bound; refuses a typed date outside min and max; Picking a day that closes the calendar, and `Apply`, return focus to the trigger; so does the trigger's clear control (`clearable`), which unmounts once the value is empty. The caption's Month and Year selects keep the `select` keyboard map (`Enter`/`Space`/`ArrowDown` open the list, the arrows move, typing jumps to an option, `Escape` closes only the list and leaves the popover open). jumps to the month and year picked in the caption selects; bounds the year list by min and max. Cancel, Apply, Clear and the fields are all reachable by `Tab`.
- ARIA: the month grid uses `role="grid"` with `role="row"` and `role="gridcell"` descendants; the selected cell sets `aria-selected="true"`; the current date sets `aria-current="date"`; navigation buttons carry `aria-label`; the caption's Month and Year selects are `combobox` buttons named `Month` and `Year` from the catalog, showing the visible month and year; the popover is a `dialog` named by the catalog (`Choose date`); decorative icons are `aria-hidden="true"`.
- In a required `Field`, the trigger's `aria-describedby` adds the Field's `requiredTextId` (the hidden "Required" text, only while a `Field.Label` renders it).
- WAI-ARIA patterns: `grid`. Each is checked by its shared pattern check from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Right-to-left

- Icons: the previous/next month chevrons mirror (`rtl:-scale-x-100`); the calendar trigger icon does not.
- Motion: the month strip slide mirrors (`rtl:` swaps `translate-x-full` and `-translate-x-full`), so under `dir="rtl"` the next month enters from the left, the side its chevron points to.
- Keyboard: in the day grid `ArrowRight`/`ArrowLeft` move one day later/earlier, swapped under `dir="rtl"` (`logicalArrowKey`): `ArrowLeft` moves to the next day. `ArrowUp`/`ArrowDown`, `PageUp`/`PageDown` and `Home`/`End` are unchanged.
- User data: dates and times are printed by `Intl` in the active locale; the typed field value uses the `Input` `dir="auto"`.
- Teleported content: the teleported date popover binds `dir` and `lang` from the nearest `ConfigProvider` (`usePortalLocale`), so it keeps the provider's direction and language although it renders under `body`. With no provider nothing is set and the document's own `dir` and `lang` apply.

## Responsive

- The root is capped at its container (`max-w-full`), so the trigger never overflows a 320 px box. The trigger never cuts its value off: a value longer than the trigger wraps to a second line and the trigger grows (its height is a minimum, not a fixed size).
- Narrow (below 640 px, `max-sm:`): the panel opens as a sheet, full width, attached to the bottom of the screen, at most 85 % of the viewport high, scrolling inside, over a `--bg-backdrop` layer that closes it on tap; the calendar and the footer fill the sheet's width inside the panel's `--spacing-sm` inset, the day cells widening to fill it. Apply and Cancel stack, each the full width, Cancel last. While the on-screen keyboard is up, the sheet rests on its top edge and its 85 % is of the visible area (the visual viewport, written to `--date-picker-keyboard-inset` and `--date-picker-viewport-height`), and the focused field scrolls into view, so the field being typed in and the footer stay visible. From 640 px it is the anchored popover (the shared `useAnchoredPopover`: in a browser with the Popover API and CSS anchor positioning the panel is shown in the top layer (`popover="manual"`, so no `z-index` is needed) and placed by CSS (`position-anchor`, `position-area`, `position-try-fallbacks`), with the script placement of `usePlacement` as the fallback; below 640 px the sheet drops the anchor placement), capped at `min(100vw − 2 × --spacing-sm, 44rem)`.
- `orientation="horizontal"` needs room for the grid and the fields side by side; on narrow screens keep the default vertical layout.
- Touch: day cells are 32 / 36 / 40 px tall by `size` and at least as wide; the month grid fills its container, so in DatePicker's own panel (sized to the calendar) they stay square, and in a wider host such as the DateRangePicker panel they widen to fill it; use `size="large"` on touch-first surfaces. The trigger, clear and split buttons each carry an invisible `aria-hidden` child (`data-slot="touch-target"`) shown only under `pointer-coarse:` that extends the hit area to at least 44 px tall.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use to pick one date in a form field: the trigger shows the picked day, the panel holds the month grid (Month and Year selects between its arrows jump straight to any month), a typed date field and Apply.

File: `examples/date-picker/default.vue`

### Sizes

#### Sizes

The whole trigger scale side by side: `small` (28px), `medium` (32px, the default) and `large` (40px), the heights of the text fields beside it.

File: `examples/date-picker/sizes.vue`

### States

#### Disabled

Use when the date cannot change right now: `disabled` locks the trigger and keeps the committed date visible.

File: `examples/date-picker/disabled.vue`

#### Invalid

Use when a required date is missing or wrong: the enclosing `Field`'s `invalid` sets `aria-invalid` and the danger border on the trigger, and `Field.Error` says how to fix it.

File: `examples/date-picker/invalid.vue`

### Content

#### With time

Use when the value needs a time of day, such as a scheduled deploy: `show-time` adds a time field (type a time or pick one from the 30-minute list), and the trigger shows the time after the date.

File: `examples/date-picker/with-time.vue`

#### Clear part

Use when the panel itself needs a way to empty the draft: `DatePicker.Clear` in the `footer` slot empties the draft date inside the panel. The slot sits on the date field's row, so Clear has the field's height and lines up with Apply below it.

File: `examples/date-picker/clear-part.vue`

### Layout

#### Horizontal

Use when the panel has room to grow sideways, such as a date with a time: `orientation="horizontal"` places the date and time fields and Apply beside the month grid, with a full-height divider.

File: `examples/date-picker/horizontal.vue`

### Behavior

#### Min max

Use when only a window of dates is valid: `min` and `max` disable the days outside a window two months either side of the reference day.

File: `examples/date-picker/min-max.vue`

#### Clearable

Use when the date is optional: `clearable` adds a clear control on the trigger that empties the committed date.

File: `examples/date-picker/clearable.vue`
