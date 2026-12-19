# Date Range Picker examples

> Every example of [Date Range Picker](../date-range-picker.md).

Each example ships in `@aziontech/ui`: open its file for the code.

## Default

Use for the time range of a page that queries recent data, such as an events or logs explorer: a relative range (`Last 15 minutes`) that stays relative. The value is `{ type: 'relative', amount, unit }`, re-resolved against the clock on every query. The panel has two tabs, Relative and Absolute, and opens on Relative here because the value is relative (an absolute or `since` value opens Absolute). Relative lists the quick ranges and, under a divider, a **Custom range** row that opens a duration and unit form in their place (the Back to quick ranges row returns). Absolute opens on the month grid, only as many weeks as the month needs, with Month and Year selects between the arrows to jump far back; the **Enter dates** button swaps the grid for the Start and End date and time fields (typed, or picked from a 30-minute list), and **Show calendar** swaps back. **End at now** works in both views. Refresh every sits in the footer beside Cancel and Apply (`↻ 5 min`, on by default; on a phone the three stack, Cancel last), so the page handles `@refresh` by re-running its query. The panel is as thin as the calendar and commits nothing until Apply; the page states the time zone next to the picker. Unset, `min` is five years ago and `max` the end of today. On a phone it opens as a full-width sheet from the bottom of the screen.

File: `examples/date-range-picker/default.vue`

## Sizes

### Sizes

The whole trigger scale side by side: `size` sets the trigger and the panel controls at `small`, `medium` (the default) and `large`. Match the controls of the toolbar it sits in.

File: `examples/date-range-picker/sizes.vue`

## States

### Disabled

Use when the range cannot change right now: a disabled picker keeps its range visible; the trigger and the step buttons do not respond.

File: `examples/date-range-picker/disabled.vue`

## Content

### Absolute

Use for a fixed window, such as a billing period: `range-selector-mode="absolute-only"` with a `max` shows the month grid first, and **Enter dates** for the typed date and time fields. The trigger prints the range in the zone with its UTC offset, and Apply refuses an end before the start or past the limit with an inline message.

File: `examples/date-range-picker/absolute.vue`

### Relative only

Use for a metrics interval that is always measured back from now: `range-selector-mode="relative-only"` with the default quick ranges (Today to Last year) and the Custom range row under them.

File: `examples/date-range-picker/relative-only.vue`

### Time zone

Use when people read the range in their own zone: `v-model:time-zone` and `show-time-zone` show the zone selector with every zone `Intl` supports, your own zone first and the rest ordered by offset, each labelled offset first (`(UTC−05:00) New York`). A search field at the top of the list filters by city, zone name (`Eastern`), abbreviation (`EST`) or offset (`-5`), and only a listed zone can be picked; the current zone is scrolled into view when the list opens. Pass `time-zones` to offer a shorter list. The absolute range is typed and shown in the chosen zone, and the stored `v-model` value stays the same ISO instants (`{ type: 'absolute', start: '2026-11-10T11:00:00.000Z', end: … }`). Without `show-time-zone` the panel says nothing about the zone; the page shows it beside the picker.

File: `examples/date-range-picker/time-zone.vue`

## Behavior

### With step

Use when people page through time one window at a time, such as a trace window: `show-step` adds Previous and Next around the trigger; each moves the range by its own length (an hour back, an hour forward) and Next stops at the present. A range inside one day prints its date once (`Nov 10, 13:00 – 14:00`), and the trigger text wraps instead of being cut off when the space is narrow.

File: `examples/date-range-picker/with-step.vue`

### Until now

Use for a range that starts at a fixed moment and runs to now, such as an incident: tick **End at now** on the Absolute tab, under the calendar or under the typed fields, and the value becomes `{ type: 'since', start }` (the calendar then picks only the start day). The trigger reads `Nov 10, 2026, 9:30 – now`, the end moves with the clock on every query, and Next stays disabled.

File: `examples/date-range-picker/until-now.vue`

### Auto refresh

Use on a live page that re-runs its query on a timer: Refresh every sits in the panel footer beside Cancel and Apply (`↻ 1 min`) and is on by default at 5 minutes (Off, 10 sec … 1 hr); this page starts it at 1 minute. Bind `v-model:refresh-interval` (seconds, 0 is off) and run the query on `@refresh`, which fires on each tick while the page is visible; the trigger draws no refresh icon and says the interval to screen readers. A page that cannot re-run its query passes `:show-refresh="false"`. The quick ranges start with **Today** and **This week**: options with `snap: true` begin at the start of the day or week in the time zone.

File: `examples/date-range-picker/auto-refresh.vue`

### Limits

Use when the backend caps how long a range may be: `:max-duration="{ amount: 90, unit: 'day' }"` caps the range at 90 days with the default bounds (five years back to the end of today). Last year leaves the quick ranges, a longer custom duration or calendar range is refused with `Choose a range of 90 days or less.`, and once a start day is picked the days more than 90 days away are disabled.

File: `examples/date-range-picker/limits.vue`

## Compositions

### Future dates

Use to schedule a maintenance window in the future: `max` a year ahead lifts the default end-of-today limit, `min` stops the past, and `max-duration` of one day keeps the window short. Use the same `max` for token expiry or an alert schedule.

File: `examples/date-range-picker/future-dates.vue`
