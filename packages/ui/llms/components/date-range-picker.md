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

On this page: [Usage](#usage) · [When to use](#when-to-use) · [When not to use](#when-not-to-use) · [Do](#do) · [Related](#related) · [API](#api) · [v-model](#v-model) · [States](#states) · [Accessibility](#accessibility) · [Right-to-left](#right-to-left) · [Responsive](#responsive) · [Internationalization](#internationalization) · [Examples](#examples)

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

- Any start–end range, relative ('last 24 hours') or absolute: filtering events, logs, traces or metrics by time, where "the last N minutes" must stay relative.
- Any range that needs times of day and a time zone, not only dates.
- Investigations that page through time window by window (`show-step`).
- Whole-day ranges for a report or a billing period: `range-selector-mode="absolute-only"` with `:show-time="false"`.
- Dashboards and live logs that re-run their query on a timer (`v-model:refresh-interval`, `@refresh`). Auto refresh is **on by default** (every 5 minutes), so every page must handle `@refresh` by re-running its query, or the offered refresh does nothing; a page that cannot re-run it passes `:show-refresh="false"` (or binds `v-model:refresh-interval` to `0` to start with it off).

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
- Always handle `@refresh` (see When to use).

## Related

- [date-picker](date-picker.md): its internal parts give the trigger, the panel, the month grid and the date and time fields (the searchable time zone selector is DateRangePicker's own), so both look and behave the same. DatePicker picks one date (optionally with a time); DateRangePicker owns every range.
- [timestamp](timestamp.md): displays a moment in time; both read the `ConfigProvider` `timeZone`.
- [config-provider](config-provider.md): its `timeZone` is the zone the picker formats in while `v-model:time-zone` is unbound.
- [field](field.md): inside a `Field`, the trigger takes the field's label (`for` points at it), description (after its own range and refresh interval), `invalid` and `disabled`.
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
| `v-model:refreshInterval` | `number` | `300` | `update:refreshInterval` | Auto-refresh interval in seconds; `0` is off. Set on Apply from the panel's Refresh every select (Off is 0; a bound value outside the list is kept as its own entry). While above 0 and Refresh every is offered (`showRefresh`, not `absolute-only`) the picker fires `refresh` on every tick. |
| `v-model:open` | `boolean` | `undefined` | `update:open` | Open state of the panel via `defineModel('open')`: the trigger, Apply, Cancel, `Esc` and an outside click update it. Unbound, the picker keeps it itself and starts at `defaultOpen`. |

## States

- Visual states: `default`, `hover`, `focus-visible`, `open`, `disabled`; the panel shows an inline error after an Apply that the draft cannot satisfy, and at once (without waiting for Apply) when both ends of an absolute range are set and the end is not after the start.
- `data-state="open|closed"` on the root and the panel; `data-size`; `data-disabled`; `data-invalid` on the root and the trigger shell (own `invalid` or the enclosing `Field`'s, with `aria-invalid` on the trigger and the danger border); `data-empty` on the trigger with no value; `data-selected` on the chosen quick range.
- The Next button is disabled while the range ends now (relative or `since`) or when the step would pass `max` (or now); Previous is disabled when the step would pass `min`.
- `data-view="quick|custom"` on the Relative tab body: `quick` lists the quick ranges and the Custom range row, `custom` shows the Duration (a `number-input` with no stepper buttons) and Unit fields in their place. `data-selected` on the Custom range row and on the custom duration group when the draft is a custom duration (no quick range picked); the row then also shows that duration (`Last 2 days`).
- With `showTime` off, Apply always emits whole days in the zone (the start at 00:00, the end at 23:59; a `since` value starts at 00:00), whatever times the bound value or End at now left in the draft.
- A relative range of months or years stays inside the month it lands on (March 31 minus one month is February 28), and a snapped range starts at the unit's start in the zone.
- Limits: days, months and years outside `min`/`max` are disabled in the calendar; while a start day is picked and the end is not, the days further than `maxDuration` from it are disabled too; quick ranges that start before `min` or run longer than `maxDuration` are not listed.
- With an auto-refresh interval above 0 the trigger's accessible name ends with the interval (`…, refreshes every 30 seconds`); the trigger draws no refresh glyph.
- `data-view="calendar|fields"` on the Absolute tab body; `data-inline-labels` on its date fields.
- `data-side` (`bottom` | `top`) and `data-align` (`start`) on the calendar panel mirror where it landed after flipping; `start` follows the text direction, so under `rtl` the panel lines up with the field's right edge

## Accessibility

- Keyboard map: `Enter`/`Space` on the trigger opens the panel and the focus trap moves into it; `Tab` cycles inside the panel; the range type is a `ToggleGroup` (arrow keys; Relative before Absolute); the quick ranges are native radios (`ArrowUp`/`ArrowDown` move and select, down the first column and then the second, the order they are read in); Custom range is a button row after them (`Enter`/`Space` shows the Duration and Unit fields and moves focus to Duration), and Back to quick ranges is the first button of that view (it returns to the list and focuses Custom range); on the Absolute tab the order is the grid (or the Start and End fields), End at now, then the view button: **Enter dates** (`Enter`/`Space` shows the fields and moves focus to the Start date) and **Show calendar** (`Enter`/`Space` shows the grid and moves focus to its focusable day); the End at now checkbox toggles with `Space`; then Refresh every, Cancel and Apply in the footer; Unit, Refresh every and the calendar's Month and Year are Azion UI `Select`s (`Enter`/`Space`/`ArrowDown` open the list, the arrows move, typing jumps to an option, `Escape` closes only the list); the time zone selector is a `Select` whose list opens with focus in its search field (typing filters, `ArrowUp`/`ArrowDown`/`Home`/`End` move the highlighted zone and keep it in view, `Enter` picks it and returns focus to the selector, `Escape` closes only the list); the grid keeps the `date-picker` keyboard map, with its range preview (after a start is picked the band follows the focused day) and `Escape` first dropping an unfinished range (a start without an end) and restoring the previous one; a time field keeps the `combobox` keyboard map (focus or `ArrowDown` opens the 30-minute list, `Enter` takes the highlighted time or the typed one, `Escape` closes only the list); `Escape` closes without committing and returns focus to the trigger. On a phone a tap on the backdrop closes the sheet like Cancel.
- ARIA: the trigger has `aria-haspopup="dialog"`, `aria-expanded` and a name that starts with the picker's label and contains the visible range and the auto-refresh interval; the panel is a named `dialog`; the custom duration is a `group` named "Custom range" whose duration and unit have visible labels; the quick ranges are a `fieldset` with a `legend`; End at now is a `checkbox` named by its visible `label`; the view switch is a native `button` named by its visible text; Unit is a `combobox` button (Azion UI `Select`) labelled by its visible text through `aria-labelledby`, and Refresh every is a `combobox` button named "Refresh every" by `aria-label` (it shows only the glyph and the short interval); the calendar's Month and Year selects are named `Month` and `Year`; the error is `role="alert"` and described from the duration field; Previous and Next are named buttons; the sheet backdrop is `aria-hidden`.
- Targets: options are 32 px high (44 px on `pointer: coarse`); the selects are 44 px high and the step buttons 44 px wide on `pointer: coarse`.
- The custom duration is one two-column grid (a third for the duration, two thirds for the Unit select); the footer layout is in Responsive.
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
- Desktop (from 640 px): an anchored popover (the shared `useAnchoredPopover`: top layer and CSS anchor positioning where supported) of one fluid width on both tabs, `min(--container-xs, 100vw − 2 × --spacing-sm)` (348 px) at `small` and `medium` and `--container-sm` (408 px) at `large`, wide enough for two columns of quick ranges in en, pt-BR and es with every label on one line, the row inset `--spacing-xs` and the check; it shrinks with the viewport and the month grid fills it inside the `--spacing-md` inset the switch, the quick ranges and the footer share (its seven columns split the width, each day cell keeping its 36 / 40 px height, and the caption's arrows sit on the grid's edges). The Absolute/Relative switch and the footer (Refresh every, Cancel, Apply, and the zone selector with `showTimeZone`) stay fixed; only the tab body between them scrolls when the panel is taller than the viewport; the Absolute tab shows either the calendar or the fields, never both, so every view of both tabs, Apply included, fits without scrolling on a 1280 × 720 laptop and a 390 × 664 phone. The time list opens under its field as a `Combobox` list and never widens the panel (both checked).
- Phone (below 640 px, `max-sm:`): a sheet, full width, attached to the bottom of the screen, at most 85 % of the viewport high, scrolling inside, padded for the home indicator (`safe-area-inset-bottom`), over a `--bg-backdrop` layer. Footer: below 640 px it stacks Refresh every (at the start edge), then Apply and Cancel, each the full width, Cancel last; from 640 px they share one row, Refresh every at the start edge and Cancel and Apply at the end edge, in both directions (checked at 320, 390 and 1280 px, and right-to-left at 390 px). While the on-screen keyboard is up, the sheet rests on its top edge and its 85 % is of the visible area (the visual viewport, written to `--date-picker-keyboard-inset` and `--date-picker-viewport-height`), and the focused field scrolls into view, so the field being typed in and the footer stay visible.
- Touch: beside the Accessibility targets, the trigger and the step buttons each carry an invisible `aria-hidden` child (`data-slot="touch-target"`) shown only under `pointer-coarse:` that extends the hit area to 44 px tall; nothing depends on hover.
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `dateRangePicker.label` | Time range | `ariaLabel` |
| `dateRangePicker.placeholder` | Select a time range | `placeholder` |
| `dateRangePicker.dialog` | Choose a time range | — |
| `dateRangePicker.rangeType` | Range type | — |
| `dateRangePicker.relative` / `absolute` | Relative / Absolute | — |
| `datePicker.month` / `year` | Month / Year (names of the calendar caption selects) | — |
| `dateRangePicker.quickRanges` | Quick ranges | — |
| `dateRangePicker.custom` | Custom range | — |
| `dateRangePicker.showQuickRanges` | Back to quick ranges | — |
| `dateRangePicker.amount` / `unit` | Duration / Unit | — |
| `dateRangePicker.second` … `year` | Last second / Last {count} seconds … (plural) | `RelativeOption.label` |
| `dateRangePicker.unitSecond` … `unitYear` | Seconds … Years | — |
| `dateRangePicker.today` / `thisWeek` / `thisMonth` / `thisYear` | Today / This week / This month / This year | `RelativeOption.label` |
| `dateRangePicker.now` | now | — |
| `dateRangePicker.untilNow` | End at now | — |
| `dateRangePicker.enterDates` | Enter dates | — |
| `dateRangePicker.showCalendar` | Show calendar | — |
| `dateRangePicker.refreshEvery` | Refresh every | — |
| `dateRangePicker.refreshOff` | Off | — |
| `dateRangePicker.refreshSecond` … `refreshHour` | refreshes every second / every {count} seconds … (plural) | — |
| `dateRangePicker.apply` / `cancel` | Apply / Cancel | — |
| `dateRangePicker.previous` / `next` | Previous range / Next range | — |
| `dateRangePicker.incomplete` | Choose a start and an end. | — |
| `dateRangePicker.order` | The end must be after the start. | — |
| `dateRangePicker.outOfBounds` | Choose a range inside the allowed dates. | — |
| `dateRangePicker.tooLong` | Choose a range of {duration} or less. | — |
| `dateRangePicker.invalidAmount` | Enter a whole number greater than 0. | — |

- Active locale: the nearest `ConfigProvider`'s `locale`, else the device locale (`navigator.language`); the server render and the hydrating client use `en-US`, and the device locale applies right after mount.
- What the person sends stays unambiguous: an absolute `v-model` carries `start` and `end` as ISO 8601 instants (`2026-11-15T00:00:00.000Z`), a `since` one its `start` the same way, and a relative one carries `amount`, `unit` and `snap`, whatever the display format; `refreshInterval` is a number of seconds.
- The tab labels (`Relative` / `Absolute` and their translations) fit the toggle at 320 px; they and the trigger wrap, so a longer translation reads in full. The quick ranges, the custom duration and the Unit and Refresh every values never wrap: the quick ranges drop to one column when a translation does not fit two (checked in en, pt-BR and es at 390 and 1280 px).
- Formatting: the absolute range goes through `Intl.DateTimeFormat` in the active locale; the Refresh every intervals (`10 seconds`, `1 minute`) and the `maxDuration` in the too-long message (`90 days`) through `Intl.NumberFormat` with a long unit; the relative labels through the plural rules of the active locale; the grid, the date and time fields and the time zone label use the `datePicker` keys; the zone search placeholder and its no-match text are `dateRangePicker.timeZoneSearch` and `dateRangePicker.timeZoneNoMatch`; the zone names come from `Intl.DateTimeFormat` `timeZoneName` in the active locale.

## Examples

11 examples: Default, Sizes, Disabled, Absolute, Relative only, Time zone, With step, Until now, Auto refresh, Limits, Future dates. Each one with its summary and code: [date-range-picker/examples.md](date-range-picker/examples.md).
