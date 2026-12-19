---
title: "Date Range Picker"
description: "A time range for queries over time: logs, events, traces and metrics."
import: "@aziontech/ui/date-range-picker"
structure: monolithic
stability: ga
url: https://design.azion.run/components/date-range-picker
md_url: https://design.azion.run/components/date-range-picker.md
json_url: https://design.azion.run/components/date-range-picker.json
---

# Date Range Picker

> A time range for queries over time: logs, events, traces and metrics. After the Console Kit date-time range (quick ranges, a custom duration, absolute range with times, a range that ends now, previous and next, auto refresh, the time zone) and Cloudscape's date range picker. The value is one of three shapes: - **relative**: `{ type: 'relative', amount: 15, unit: 'minute' }`, read as "the last 15 minutes" and re-resolved against the clock on every query, so a live view keeps moving.

- Import: `import DateRangePicker from '@aziontech/ui/date-range-picker'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [date-range-picker.json](date-range-picker.json)

How it works, in full: [date-range-picker/api.md](date-range-picker/api.md#overview).

## Usage

```vue
<script setup>
  import DateRangePicker from '@aziontech/ui/date-range-picker'
  import { ref } from 'vue'

  const range = ref({ type: 'relative', amount: 15, unit: 'minute', key: 'last-15-minutes' })
  const timeZone = ref('UTC')
  const refreshInterval = ref(300)
  const runQuery = () => {}
</script>

<template>
  <DateRangePicker
    v-model="range"
    v-model:time-zone="timeZone"
    v-model:refresh-interval="refreshInterval"
    show-step
    aria-label="Events time range"
    @refresh="runQuery"
  />
</template>
```

## When to use

- Use DateRangePicker for any start–end range: relative ('last 24 hours') or absolute, with or without times; turn times off for whole-day reports and billing periods. For one date use DatePicker; to display a moment in time use Timestamp.
- Filtering events, logs, traces or metrics by time, where "the last N minutes" must stay relative.
- Any range that needs times of day and a time zone, not only dates.
- Investigations that page through time window by window (`show-step`).
- Whole-day ranges for a report or a billing period: `range-selector-mode="absolute-only"` with `:show-time="false"`.
- Dashboards and live logs that re-run their query on a timer (`v-model:refresh-interval`, `@refresh`). Auto refresh is **on by default** (every 5 minutes), so every page must handle `@refresh` by re-running its query; a page that cannot re-run it passes `:show-refresh="false"` (or binds `v-model:refresh-interval` to `0` to start with it off).

## When not to use

- A single date or a date and time: use `date-picker`.
- A fixed list of named intervals and nothing custom: use `select` or `toggle-group`.

## Do

- Keep relative and `since` values relative: resolve them to instants when the query runs (`now - amount × unit` to `now`, or `start` to `now`), never when the user picks them. `useTimeRange(value, { timeZone })` from `@aziontech/ui/use-time-range` returns `from` and `to`, rounds `snap` ranges in the zone, and holds the window until `refresh()`; call that `refresh()` from `@refresh`. Its `TIME_RANGE_PRESETS` (last hour, 24 hours, 7 days, 30 days) go in `relative-options`.
- Fix the reference clock in tests, demos and server-rendered pages so labels and step limits are deterministic: `now` on the app's `ConfigProvider` covers every picker below it; the `now` prop overrides it for one picker.
- Bind `v-model:time-zone` to the user's saved preference, and show times elsewhere on the page in the same zone.
- Set `min` to the retention limit and `maxDuration` to the longest window the query can answer, instead of validating after Apply. The defaults (five years back to the end of today) suit logs and metrics; pass a later `max` only where a future range makes sense (a maintenance window, an alert schedule).
- State the time zone on the page, beside the picker and always visible (`Times in UTC`, or a Time zone `Select` when the person can change it), on every page that shows metrics and logs; the picker panel does not repeat it.
- Name the picker after what it filters (`aria-label="Events time range"`).
- Always handle `@refresh`: the picker refreshes every 5 minutes unless the page turns it off, so a page that ignores the event offers a refresh that does nothing.

## Related

- [date-picker](date-picker.md): the trigger control, the panel, the month grid, the date and time fields come from its internal parts (the searchable time zone selector is DateRangePicker's own), so both pickers look and behave the same. Split: DatePicker picks one date (optionally with a time); DateRangePicker owns every range and keeps a relative window relative.
- [timestamp](timestamp.md): displays a moment in time; both read the `ConfigProvider` `timeZone`.
- [config-provider](config-provider.md): its `timeZone` is the zone the picker formats in while `v-model:time-zone` is unbound.
- [field](field.md): inside a `Field`, the trigger takes the field's label (`for` points at it), description, `invalid` and `disabled`.
- [property-filter](property-filter.md): the query bar it sits next to in an events toolbar.
- [chart](chart.md): the histogram whose brush usually writes an absolute range back into this picker.

## API

Props, events and slots, with their types and defaults: [date-range-picker/api.md](date-range-picker/api.md).

- Props: `relativeOptions`, `timeZones`, `showTimeZone`, `showTime`, `showStep`, `showRefresh`, `rangeSelectorMode`, `min`, `max`, `maxDuration`, `now`, `placeholder`, `ariaLabel`, `disabled`, `invalid`, `defaultOpen`, `size`, `modelValue`, `timeZone`, `open`, `refreshInterval`
- Events: `refresh`

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model` | `DateRangeValue \| null` | `null` | `update:modelValue` | The committed range: relative (last N units, re-resolved against now) or absolute (ISO instants). Set on Apply with a valid draft, or by Previous / Next (always an absolute range). |
| `v-model:timeZone` | `string` | `''` | `update:timeZone` | IANA time zone the absolute range is typed and shown in; empty uses the local zone. Set on Apply after the zone changed in the panel. |
| `v-model:refreshInterval` | `number` | `300` | `update:refreshInterval` | Auto-refresh interval in seconds; `0` is off. Set on Apply from the panel's Refresh every select (Off is 0; a bound value outside the list is kept as its own entry). While above 0 and Refresh every is offered (`showRefresh`, not `absolute-only`) the picker fires `refresh` on every tick; the default is 5 minutes, so handle `@refresh`. |
| `v-model:open` | `boolean` | `undefined` | `update:open` | Open state of the panel via `defineModel('open')`: the trigger, Apply, Cancel, `Esc` and an outside click update it. Unbound, the picker keeps it itself and starts at `defaultOpen`. |

## States

- Visual states: `default`, `hover`, `focus-visible`, `open`, `disabled`; the panel shows an inline error after an Apply that the draft cannot satisfy, and at once (without waiting for Apply) when both ends of an absolute range are set and the end is not after the start.
- `data-state="open|closed"` on the root and the panel; `data-size`; `data-disabled`; `data-invalid` on the root and the trigger shell (own `invalid` or the enclosing `Field`'s, with `aria-invalid` on the trigger and the danger border); `data-empty` on the trigger with no value; `data-selected` on the chosen quick range.
- The Next button is disabled while the range ends now (relative or `since`) or when the step would pass `max` (or now); Previous is disabled when the step would pass `min`.
- `data-view="quick|custom"` on the Relative tab body: `quick` lists the quick ranges and the Custom range row, `custom` shows the Duration (a `number-input` with no stepper buttons) and Unit fields in their place. `data-selected` on the Custom range row and on the custom duration group when the draft is a custom duration (no quick range picked); the row then also shows that duration (`Last 2 days`).
- Limits: days, months and years outside `min`/`max` are disabled in the calendar; while a start day is picked and the end is not, the days further than `maxDuration` from it are disabled too; quick ranges that start before `min` or run longer than `maxDuration` are not listed.
- With an auto-refresh interval above 0 the trigger's accessible name ends with the interval (`…, refreshes every 30 seconds`); the trigger draws no refresh glyph.
- `data-view="calendar|fields"` on the Absolute tab body; `data-inline-labels` on its date fields.
- `data-side` (`bottom` | `top`) and `data-align` (`start`) on the calendar panel mirror where it landed after flipping; `start` follows the text direction, so under `rtl` the panel lines up with the field's right edge

## Accessibility

- Keyboard map: `Enter`/`Space` on the trigger opens the panel and the focus trap moves into it; `Tab` cycles inside the panel; the range type is a `ToggleGroup` (arrow keys); the quick ranges are native radios (`ArrowUp`/`ArrowDown` move and select, down the first column and then the second, the order they are read in); Custom range is a button row after them (`Enter`/`Space` shows the Duration and Unit fields and moves focus to Duration), and Back to quick ranges is the first button of that view (it returns to the list and focuses Custom range); on the Absolute tab the order is the grid (or the Start and End fields), End at now, then the view button: **Enter dates** (`Enter`/`Space` shows the fields and moves focus to the Start date) and **Show calendar** (`Enter`/`Space` shows the grid and moves focus to its focusable day); the End at now checkbox toggles with `Space`; then Refresh every, Cancel and Apply in the footer; Unit, Refresh every and the calendar's Month and Year are Azion UI `Select`s (`Enter`/`Space`/`ArrowDown` open the list, the arrows move, typing jumps to an option, `Escape` closes only the list); the time zone selector is a `Select` whose list opens with focus in its search field (typing filters, `ArrowUp`/`ArrowDown`/`Home`/`End` move the highlighted zone and keep it in view, `Enter` picks it and returns focus to the selector, `Escape` closes only the list); the range type lists Relative before Absolute; the grid keeps the `date-picker` keyboard map, with its range preview (after a start is picked the band follows the focused day) and `Escape` first dropping an unfinished range (a start without an end) and restoring the previous one; a time field keeps the `combobox` keyboard map (focus or `ArrowDown` opens the 30-minute list, `Enter` takes the highlighted time or the typed one, `Escape` closes only the list); `Escape` closes without committing and returns focus to the trigger. On a phone a tap on the backdrop closes the sheet like Cancel.
- ARIA: the trigger has `aria-haspopup="dialog"`, `aria-expanded` and a name that starts with the picker's label and contains the visible range and, with auto refresh on, the interval (inside a `Field` with no `ariaLabel`, the Field label names it and the trigger also carries the Field's `aria-describedby` and `aria-invalid`, plus `requiredTextId` when required and a `Field.Label` renders the hidden "Required" text); the panel is a named `dialog`; the custom duration is a `group` named "Custom range" whose duration and unit have visible labels; the quick ranges are a `fieldset` with a `legend`; End at now is a `checkbox` named by its visible `label`; the view switch is a native `button` named by its visible text; Unit is a `combobox` button (Azion UI `Select`) labelled by its visible text through `aria-labelledby`, and Refresh every is a `combobox` button named "Refresh every" by `aria-label` (it shows only the glyph and the short interval); the calendar's Month and Year selects are named `Month` and `Year`; the error is `role="alert"` and described from the duration field; Previous and Next are named buttons; the sheet backdrop is `aria-hidden`.
- Targets: options are 32 px high (44 px on `pointer: coarse`); the selects are 44 px high and the step buttons 44 px wide on `pointer: coarse`.
- The custom duration is one two-column grid (a third for the duration, two thirds for the Unit select); from 640 px Refresh every, Cancel and Apply share the footer row, Refresh every at the start edge and the buttons at the end edge, in both directions; below 640 px they stack: Refresh every at the start edge, then Apply and Cancel, each the full width, Cancel last (checked at 320, 390 and 1280 px, and right-to-left at 390 px).
- Quick ranges layout: the `legend` and every option are padded `var(--spacing-xs)` inline, so the heading and the option labels start on one inline edge in both directions (checked left-to-right and right-to-left).
- Initial focus: with `rangeSelectorMode="relative-only"` (no range-type toggle) the focus trap lands on the checked quick range, the one the trigger shows, or on Custom range when the value is a custom duration.
- WAI-ARIA patterns: `grid`. Each is checked by its shared pattern check from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Right-to-left

- Icons: the Previous and Next chevrons and the Custom range and Back to quick ranges chevrons mirror (the stylesheet mirrors directional glyphs; the step buttons also carry `rtl:-scale-x-100`); the clock and calendar glyphs do not.
- Keyboard: the grid's arrow keys follow the reading direction (from `date-picker`).
- User data: the range text sits in `<bdi>`.
- Teleported content: the panel binds `dir` and `lang` from the nearest `ConfigProvider` (`usePortalLocale`).

## Responsive

- No truncation at any width: the trigger is inline and capped at its container (`max-w-full`); its value wraps (`overflow-wrap: anywhere`) and the trigger grows taller (its height is a minimum), with the UTC offset kept on one line. The panel's labels, quick ranges and field values are never cut off (checked at 320, 390 and 1280 px).
- Container query: the quick ranges are one column below 14 rem of list width and two columns from there (`@container` on the fieldset); the two columns fill top to bottom, half the ranges each (rounded up in the first).
- Desktop (from 640 px): an anchored popover (top layer and CSS anchor positioning where supported, through the shared `useAnchoredPopover`) of one fluid width on both tabs, `min(--container-xs, 100vw − 2 × --spacing-sm)` (348 px) at `small` and `medium` and `--container-sm` (408 px) at `large`, wide enough for two columns of quick ranges in en, pt-BR and es with every label on one line, the row inset `--spacing-xs` and the check; it shrinks with the viewport and the month grid fills it inside the `--spacing-md` inset the switch, the quick ranges and the footer share (its seven columns split the width, each day cell keeping its 36 / 40 px height, and the caption's arrows sit on the grid's edges), scrolling inside itself when taller than the viewport. The Absolute/Relative switch and the footer (Refresh every, Cancel, Apply, and the zone selector with `showTimeZone`) stay fixed and only the tab body between them scrolls; the Absolute tab shows either the calendar or the fields, never both, so every view of both tabs, Apply included, fits without scrolling on a 1280 × 720 laptop and a 390 × 664 phone. The time list opens under its field as a `Combobox` list, so it never widens the panel (checked).
- Phone (below 640 px, `max-sm:`): a sheet, full width, attached to the bottom of the screen, at most 85 % of the viewport high, scrolling inside, padded for the home indicator (`safe-area-inset-bottom`), over a `--bg-backdrop` layer; the footer stacks Refresh every (at the start edge), Apply and Cancel (each the full width, Cancel last; from 640 px they share one row, Refresh every at the start edge and Cancel and Apply at the end edge). While the on-screen keyboard is up, the sheet rests on its top edge and its 85 % is of the visible area (the visual viewport, written to `--date-picker-keyboard-inset` and `--date-picker-viewport-height`), and the focused field scrolls into view, so the field being typed in and the footer stay visible.
- Touch: options, selects and step buttons are 44 px on `pointer: coarse`; the trigger and the step buttons each carry an invisible `aria-hidden` child (`data-slot="touch-target"`) shown only under `pointer-coarse:` that extends the hit area to 44 px tall; nothing depends on hover.
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Internationalization

In full on the API page: [date-range-picker/api.md](date-range-picker/api.md#internationalization).

## Examples

11 examples: Default, Sizes, Disabled, Absolute, Relative only, Time zone, With step, Until now, Auto refresh, Limits, Future dates. Each one with its summary and code: [date-range-picker/examples.md](date-range-picker/examples.md).
