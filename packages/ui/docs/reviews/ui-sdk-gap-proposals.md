# Proposals for the gaps found in UI SDK's list (roadmap 1.16)

Written 2026-12-05 in run R4. The map of UI SDK's 55 components against the Azion UI catalog is
`ui-sdk-components.md`. It found six gaps; five are not needed (reasons in that page). This page
holds one section for each gap an Azion product, the Console or the site would use. Nothing here is
built: each component waits for the owner's approval, then goes through `/component-new` (spec,
second-agent review, test, examples, `ui-craft`) in its own lane.

Benchmarks were read, never copied: Cloudscape
(`https://cloudscape.design/components/<x>/index.html.md`), shadcn
(`https://ui.shadcn.com/docs/components/<x>`) and UI SDK (`github.com/vercel-labs/ui` at `ae79760`,
the docs page and `packages/core/src/components/<x>/`).

| Gap     | Proposed name | Status                        | Decision row |
| ------- | ------------- | ----------------------------- | ------------ |
| `meter` | `meter`       | approved 2026-12-07 (R4-OD-5) | UI-18        |

## Meter

**Status:** approved 2026-12-07 (DECISIONS R4-OD-5); built in its own lane.

### What it is

A horizontal bar that shows one measurement inside a known range: storage used against a limit,
requests this month against the plan, a goal against its target. It is not the progress of a task.
It never finishes, it has no indeterminate state, and it can go over its limit. Screen readers
announce it with the `meter` role (`aria-valuenow`, `aria-valuemin`, `aria-valuemax` and a value text
such as "7.2 GB of 10 GB"). It is not focusable and has no keys.

### Where Azion needs it

- **Console, Storage:** the space a bucket uses against the account limit, in the bucket list and on
  the bucket page.
- **Console, account and billing:** the usage of the current plan (requests, data transfer, function
  invocations) against what the plan includes. The billing block's guidelines send "usage charts and
  quotas" to a dashboard block today (`blocks/account/account-billing/guidelines.md`).
- **Console, AI Inference and SQL Database:** tokens used against a monthly quota; database size
  against its limit.
- **Blocks in this repo that already show a reading with `progress`:**
  `blocks/dashboard/dashboard-executive-summary/parts/goals-card.vue` (a goal against its target,
  coloured by status) and `blocks/dashboard/dashboard-breakdown/parts/contributors-table.vue` (a share
  of the total in a table cell). Both are announced as "progress bar" today.
- **Site:** not needed. Pricing pages show plan limits as text.

### Benchmarks side by side

|              | Cloudscape                                                                                                               | shadcn                                                                                                              | UI SDK                                                                                                                                            |
| ------------ | ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Has it?      | No. Only `ProgressBar`, written for operations with a known end; the page says nothing about usage or quotas             | No. Only `Progress`, "an indicator showing the completion progress of a task"; `/docs/components/meter` answers 404 | Yes: `Meter`, next to a separate `Progress`. Its page says to use `Progress` for a task that is working toward completion                         |
| Name         | `progress-bar`                                                                                                           | `progress`                                                                                                          | `meter`                                                                                                                                           |
| Anatomy      | Label, description, bar, percent, additional information, result text, result button                                     | `Progress` › `ProgressLabel`, `ProgressValue`, `ProgressTrack` › `ProgressIndicator`                                | `Meter` › `MeterLabel`, `MeterValue`, `MeterTrack` › `MeterIndicator`                                                                             |
| Key props    | Value, status, label, description, additional information, result text (prop names are in its API file, not on the page) | `value` (the rest from Base UI)                                                                                     | `value`, `min` (0), `max` (100), `format` (`Intl.NumberFormat` options or a function), `locale`, `getValueLabel` (the text a screen reader hears) |
| Out of range | Not covered                                                                                                              | Not covered                                                                                                         | The fill, the percent and `aria-valuenow` are clamped; the shown value keeps the real number                                                      |
| Role         | Not stated; result states go to an `aria-live` region                                                                    | Not stated on the page                                                                                              | `meter`, named by `MeterLabel` or `aria-label`; the visible value is hidden from screen readers so it is not read twice                           |
| Keyboard map | None (not interactive)                                                                                                   | None                                                                                                                | None (not interactive, not focusable)                                                                                                             |
| Styling hook | `ProgressBar.root`, `ProgressBar.valueLabel`                                                                             | Classes on the parts                                                                                                | `--meter-value` on the root; the indicator width is an inline percent                                                                             |

What Azion UI already has:

|            | `progress`                                    | `gauge-chart`                                                                  |
| ---------- | --------------------------------------------- | ------------------------------------------------------------------------------ |
| Role       | `progressbar`; indeterminate sets `aria-busy` | `meter`                                                                        |
| Shape      | Horizontal bar                                | Half-circle dial, 160 to 288 px wide                                           |
| Range      | `value`, `max` (no `min`)                     | `value`, `min`, `max`                                                          |
| Colour     | `severity` set by hand                        | `thresholds` (`ChartThreshold[]`): the band the value falls in sets the colour |
| Value text | None                                          | `formatValue`, band name in `aria-valuetext`, over-limit value kept            |
| Weight     | Small, fits a table cell                      | Chart family: `ChartCard`, loading, empty and error states                     |

### Proposed Azion component

- **Name:** `meter`. One plain noun, the WAI-ARIA and HTML word, the same as UI SDK. It follows
  `contributing/rules/naming.md` (English, singular, whole word; no synonym of an existing export:
  `progress` is a task, `gauge-chart` is a chart).
- **Category:** `chart`, next to `bar-list`, `stat-tile` and `gauge-chart`, which also show readings.
  `feedback` (where `progress` lives) is for the state of work, not for a reading.
- **Shape, for the spec to settle:** a label, the formatted value, a track and its fill, an optional
  description under it. Props to start from: `value`, `min`, `max`, `thresholds` (the same
  `ChartThreshold` model `gauge-chart` and `Chart.Reference` use, so one quota reads the same in a
  bar and a dial), `formatValue`, `size` (`small | medium | large`). A value over `max` fills the
  track, keeps its real text ("12 GB of 10 GB") and takes the top band's colour.
- **Out of scope:** no loading or error state of its own (the card or table around it owns that), no
  animation loop, no interaction.

### Why it is not a prop of an existing component

- **Not a `progress` prop.** `progress` is the state of a task: role `progressbar`, an indeterminate
  mode with `aria-busy`, a fill that animates as work moves. A `meter` mode would turn off half of
  its props (`indeterminate` means nothing for a quota) and add props that mean nothing for a task
  (`min`, `thresholds`, the over-limit text). One component would announce two different roles
  depending on a prop. HTML (`<progress>` and `<meter>`), WAI-ARIA and UI SDK all keep them apart.
- **Not a `gauge-chart` size.** `gauge-chart` is a dial in the chart family, with `ChartCard`,
  loading, empty and error states. A row in a bucket list or a table cell needs a thin bar with no
  chart frame.
- **`check:look-alikes`.** The check compares props, behaviour, classes and purpose. `meter` will
  share `value`, `max` and `size` with `progress`, and the track looks alike. The first draft of
  this page had the two share one private track part. The owner dropped it on 2026-12-16
  (F13-CA-3): `meter` draws its own track and fill (4, 8 and 12px, no animation) and `progress`
  keeps its own (8, 12 and 16px, animated fill), so neither component's heights or motion change.
  `check:look-alikes` scores the pair 19%, under its threshold, so no baseline entry is needed.
- **The other choice for the owner.** If two exports for one bar is too many, the smaller change is
  to keep `progress` and document that a reading uses `gauge-chart`, and to accept that a bar for a
  quota is announced as a progress bar. This page recommends `meter`.

### After approval

1. Build `meter` through `/component-new` in its own lane.
2. Move `goals-card.vue` and `contributors-table.vue` from `progress` to `meter`.
3. Point `progress`, `gauge-chart` and `bar-list` "When NOT to use" lines at `meter` for a reading
   against a limit (`bar-list` sends that case to `progress` today).
