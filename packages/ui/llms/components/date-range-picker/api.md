# Date Range Picker API

> The sections of [Date Range Picker](../date-range-picker.md) this page holds in full: how it works, props, events and slots, Internationalization.

## Overview

With `snap: true` the start is rounded down to the start of the unit in the time zone: `{ amount: 1, unit: 'day', snap: true }` is **Today** (midnight to now), `unit: 'week'` is **This week** (from Sunday, like the month grid). - **absolute**: `{ type: 'absolute', start, end }`, two ISO 8601 instants. - **since**: `{ type: 'since', start }`, an ISO 8601 start and an end that is always now ("from the incident until now"). The trigger prints `Last 15 minutes`, `Today`, the absolute range in the selected time zone with its UTC offset (`Nov 10, 16:00 – 17:00 (UTC+00:00)`; the date is printed once when both ends are on the same day), or `Nov 10, 2026, 9:30 – now`. It never cuts the text off: a long value wraps onto a second line. The panel switches between Relative (first) and Absolute. Absolute has two views of one draft. It opens on the **calendar view**: the `DatePicker` month grid with only the weeks the month needs (five rows for most months; click a start day and an end day; its caption has Month and Year selects between the previous and next month arrows). A ghost button under it, **Enter dates** (pencil icon), swaps the grid for the **fields view**: the Start and End rows, each label before its date and time on one line, typed or picked (each time field a `Combobox` that takes a typed time or lists the day in 30-minute steps, plus the current time when it falls between two, opened under the field and scrolled to the current time; the times are hidden with `showTime` off); there the button reads **Show calendar** and swaps back. Days picked on the grid fill the fields and typed values show on the grid. When the picker also offers relative ranges, an **End at now** checkbox sits beside that button in both views and makes a `since` range. Relative shows the quick ranges first, two columns when every label fits on one line in them (read down the first column, then the second), otherwise one column; a quick range never wraps, and the selected one is marked by the selected fill and a trailing check (every row reserves the check's space, so picking a range never reflows the columns), then, below a divider, a **Custom range** row (sliders icon, the custom duration in use printed at its end in the short unit form, `15 min`, and a trailing chevron); choosing it replaces the quick ranges with a **Back to quick ranges** row and, below a divider, the Duration and Unit fields, so the form stays out of the way until someone asks for it. The default quick ranges are Today, This week, Last minute, Last 5, 15 and 30 minutes, Last hour, Last 24 hours, Last 7, 30 and 90 days and Last year; `relativeOptions` replaces them. The panel opens on Relative unless the committed value is absolute or `since` (then Absolute). The panel does not name the time zone: the page states it beside the picker, always visible (`Times in UTC` or a Time zone select in the toolbar, see `blocks/view/events-explorer`), and the trigger of an absolute range carries its UTC offset. With `showTimeZone` the panel shows the time zone selector above Apply, for a page that has no toolbar of its own to hold it: a `Select` with a search field at the top of its list (no free text, only a listed zone can be picked) restricted to the zones in `timeZones`, or, when it is empty, every zone `Intl` supports with the local zone first (tagged Local) and the rest ordered by their current offset. Each zone reads offset first, as Google Calendar, Outlook and Windows label them: `(UTC−05:00) New York`, with a real minus sign, the city from the IANA id and UTC named in the locale (`(UTC+00:00) Coordinated Universal Time`). The search matches the city, the IANA id, the zone's long name in the active locale (`Eastern`), its abbreviation (`EST`) and the offset; the selected zone is scrolled into view when the list opens. The footer starts with a compact **Refresh every** select, a ghost `Select` with a refresh glyph and a short label (`↻ 5 min`; Off, 10 sec … 1 hr; **5 minutes** by default), before Cancel and Apply on both tabs; it sets the auto-refresh interval whenever the panel offers relative ranges (`showRefresh` turns it off). Every select in the panel (Unit, Refresh every, the calendar's Month and Year) is the Azion UI `Select`, never a native `select`. The panel commits only on Apply; Cancel and Escape drop the draft. Absolute boundaries are typed as wall-clock time in the selected zone and stored as instants, so the same value reads correctly in every zone. With `showStep`, Previous and Next move the range by its own length. On a phone (below 640 px) the panel is a full-width sheet at the bottom of the screen. Every range stays inside limits the page can set: `min` (unset: the start of the day five years ago), `max` (unset: the end of today; a later date allows future dates, for a maintenance window or an alert schedule) and `maxDuration` (unset: any length). They disable the days, months and years outside them in the calendar, drop the quick ranges that do not fit, and refuse a typed range or a custom duration that does not fit with a message. Date math uses `Intl` and the native `Date` only.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `relativeOptions` | `RelativeOption[]` | `Today, This week, 1m, 5m, 15m, 30m, 1h, 24h, 7d, 30d, 90d, 1y` | Quick ranges listed on the Relative tab. |
| `timeZones` | `string[]` | `[]` | Zones offered by the selector. Empty falls back to the zones `Intl` supports. |
| `showTimeZone` | `boolean` | `false` | Shows the time zone selector in the panel. Off, the panel says nothing about the zone and the page states it. |
| `showTime` | `boolean` | `true` | Shows the start and end time fields of an absolute range. Off, a range covers whole days (a report or billing period). |
| `showStep` | `boolean` | `false` | Shows Previous and Next buttons that move the range back or forward by its own length. |
| `showRefresh` | `boolean` | `true` | Shows the Refresh every selector in the panel while it offers relative ranges; bind v-model:refresh-interval and run the query on refresh. |
| `rangeSelectorMode` | `'default' \| 'relative-only' \| 'absolute-only'` | `'default'` | Which kinds of range the panel offers. |
| `min` | `Date` | `undefined (the start of the day five years before today)` | Earliest selectable instant. Unset, the start of the day five years before today. |
| `max` | `Date` | `undefined (the end of today)` | Latest selectable instant. Unset, the end of today; pass a later date to allow future dates. |
| `maxDuration` | `DateRangeDuration` | `undefined` | Longest range a person may pick, for example 90 days. Unset, any length between min and max. |
| `now` | `Date` | `undefined` | Reference clock for relative ranges, stepping, the default limits and the calendar's today. Unset uses the nearest `ConfigProvider`'s `now`, then the real clock. |
| `placeholder` | `string` | `''` | Trigger text with no range. Empty uses the locale catalog. |
| `ariaLabel` | `string` | `''` | Accessible name of the trigger. Empty uses the Field label inside a `Field`, else the locale catalog. |
| `disabled` | `boolean` | `false` | Disables the trigger and the step buttons. |
| `invalid` | `boolean` | `false` | Marks the trigger invalid: sets `aria-invalid` and the danger border. An enclosing `Field`'s `invalid` sets it too. |
| `defaultOpen` | `boolean` | `false` | Initial open state when uncontrolled (`v-model:open` unbound). |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | Size token of the trigger and the panel controls. |

Two-way values (`v-model`, `v-model:timeZone`, `v-model:open`, `v-model:refreshInterval`) are in [v-model](#v-model).

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `refresh` | `()` | On every auto-refresh tick while `refreshInterval` is above 0 (5 minutes by default), Refresh every is offered, the picker is enabled and the page is visible. A timer signal, not a user action: it carries no DOM event. |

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
- The two-word tab labels (`Relative` / `Absolute` and their translations) fit the toggle at 320 px; the tab labels and the trigger wrap instead of being cut off, so a longer translation still reads in full. The quick ranges, the custom duration and the Unit and Refresh every values never wrap: the quick ranges drop to one column when a translation does not fit two (checked in en, pt-BR and es at 390 and 1280 px).
- Formatting: the absolute range goes through `Intl.DateTimeFormat` in the active locale; the Refresh every intervals (`10 seconds`, `1 minute`) and the `maxDuration` in the too-long message (`90 days`) through `Intl.NumberFormat` with a long unit; the relative labels through the plural rules of the active locale; the grid, the date and time fields and the time zone label use the `datePicker` keys; the zone search placeholder and its no-match text are `dateRangePicker.timeZoneSearch` and `dateRangePicker.timeZoneNoMatch`; the zone names come from `Intl.DateTimeFormat` `timeZoneName` in the active locale.
