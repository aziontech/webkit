# UI SDK components against the Azion UI catalog (roadmap 1.16)

Written 2026-12-05 in run R4. Every component Vercel Labs' UI SDK lists was mapped to the Azion UI
catalog once. UI SDK is a reference only: Azion UI takes no dependency on it (decision UI-01) and
copies no code (`contributing/rules/migration.md`). The behaviour comparison of the components both
libraries share is `ui-sdk-behavior.md` (roadmap 1.13).

**Source read:** `github.com/vercel-labs/ui` at `ae79760` (2026-12-05, `@ui-sdk/core`
`0.1.0-beta.24`). The list is the 51 folders of `packages/core/src/components/` plus the four
component pages that exist only in the Vue docs (`apps/docs/content/docs/vue/components/`):
`alert-dialog`, `textarea`, `time-input` and `preferences`. That is 55 entries. The roadmap counted 49
on 2026-11-22; the library has grown since. The purpose of each entry was read from the first
lines of its docs page (`https://ui-sdk.dev/docs/vue/components/<x>`).

**Azion UI read:** branch `run/r4-ai-small` at `d3dd45282`: `packages/ui/catalog.json` (names and
`aliases`), `packages/ui/package.json#exports`, `packages/ui/src/components/**` and the specs in
`.specs/`.

**How to read the table.** One row per UI SDK entry. The verdict is one of:

- **same**: Azion UI exports the same component; the export is named.
- **same job, other name**: Azion UI does the same job under another export, a prop or a part.
- **gap**: nothing in Azion UI does the job. Each gap says whether an Azion product, the Azion
  Console or the marketing site would use it. A gap nothing needs is **not needed**, with its
  reason. A gap Azion would use has a proposal in `ui-sdk-gap-proposals.md`.

## Counts

| Verdict              | Count  |
| -------------------- | ------ |
| same                 | 33     |
| same job, other name | 16     |
| gap, proposed        | 1      |
| gap, not needed      | 5      |
| **Total**            | **55** |

## The map

| UI SDK              | Verdict              | Azion UI                                                                                                                                                               |
| ------------------- | -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `accordion`         | same                 | `accordion`                                                                                                                                                            |
| `alert-dialog`      | same job, other name | `confirm-dialog` (catalog alias `alert-dialog`)                                                                                                                        |
| `autocomplete`      | same job, other name | `combobox`: a text field with suggestions that accepts free text (`allowCustom` is `true` by default)                                                                  |
| `avatar`            | same                 | `avatar`                                                                                                                                                               |
| `button`            | same                 | `button`                                                                                                                                                               |
| `calendar`          | same job, other name | `date-picker` (6.0 renamed `Calendar` to `DatePicker`; the month grid is an internal part, shared with `date-range-picker`)                                            |
| `carousel`          | same                 | `carousel`                                                                                                                                                             |
| `checkbox`          | same                 | `checkbox`                                                                                                                                                             |
| `collapsible`       | same job, other name | `accordion` with one item and `collapsible`; `settings-group` with `collapsible` for an Advanced band                                                                  |
| `color-picker`      | gap, not needed      | See "Not needed" below                                                                                                                                                 |
| `combobox`          | same                 | `combobox` with `allow-custom="false"` (the value must be an option); also `select` with a `#search` slot                                                              |
| `command`           | same                 | `command` (catalog alias `command-palette`)                                                                                                                            |
| `date-input`        | same job, other name | `date-picker`: its panel holds a typed date field. There is no stand-alone segmented field; see the note below                                                         |
| `date-picker`       | same                 | `date-picker`; ranges are `date-range-picker`                                                                                                                          |
| `dialog`            | same                 | `dialog`                                                                                                                                                               |
| `drawer`            | same                 | `drawer`                                                                                                                                                               |
| `field`             | same                 | `field` (`field-label`, `field-description`, `field-error` and the grouping parts)                                                                                     |
| `file-input`        | same job, other name | `file-dropzone` (drop target), `use-file-picker` (the system picker), `file-token-group` (the chosen files) and `upload-progress`                                      |
| `hover-card`        | same                 | `hover-card`                                                                                                                                                           |
| `image-cropper`     | gap, not needed      | See "Not needed" below                                                                                                                                                 |
| `input`             | same                 | `input` (catalog alias `text-field`)                                                                                                                                   |
| `label`             | same job, other name | `field-label` (`Field.Label`): points `for` at the control and shows the Required mark                                                                                 |
| `listbox`           | gap, not needed      | See "Not needed" below                                                                                                                                                 |
| `menu`              | same job, other name | `dropdown-menu` (catalog alias `kebab`) and `context-menu`                                                                                                             |
| `menubar`           | gap, not needed      | See "Not needed" below                                                                                                                                                 |
| `meter`             | gap, proposed        | Closest today: `progress` (announced as `progressbar`) and `gauge-chart` (a `meter` drawn as a dial, in the chart family). Proposal: `ui-sdk-gap-proposals.md` § Meter |
| `navigation-menu`   | same                 | `navigation-menu`                                                                                                                                                      |
| `number-input`      | same                 | `number-input` (catalog alias `number-field`)                                                                                                                          |
| `otp-input`         | same                 | `otp-input` (catalog alias `input-otp`)                                                                                                                                |
| `pagination`        | same                 | `pagination`                                                                                                                                                           |
| `password-input`    | same                 | `password-input`                                                                                                                                                       |
| `popover`           | same                 | `popover`                                                                                                                                                              |
| `preferences`       | same job, other name | `config-provider` (language, direction, time zone, keyboard-shortcuts preference) and `use-color-mode` (theme)                                                         |
| `progress`          | same                 | `progress`                                                                                                                                                             |
| `radio`             | same job, other name | `radio-group` (`radio-group-item`)                                                                                                                                     |
| `rating`            | same                 | `rating` (built 2026-11-23, after the roadmap's list was taken)                                                                                                        |
| `resizable`         | same                 | `resizable`                                                                                                                                                            |
| `scroll-area`       | same                 | `scroll-area`                                                                                                                                                          |
| `segmented-control` | same job, other name | `toggle-group` (catalog alias `segmented-control`): single choice, one tab stop                                                                                        |
| `select`            | same                 | `select`; several values are `multi-select`                                                                                                                            |
| `separator`         | same                 | `separator`                                                                                                                                                            |
| `slider`            | same                 | `slider`                                                                                                                                                               |
| `switch`            | same                 | `switch`                                                                                                                                                               |
| `tabs`              | same                 | `tabs`                                                                                                                                                                 |
| `textarea`          | same                 | `textarea`                                                                                                                                                             |
| `time-input`        | same job, other name | `date-picker` with `showTime`: its time field is a `combobox` that takes a typed time or a pick from a 30-minute list                                                  |
| `timeline`          | same                 | `timeline` (built 2026-11-23, after the roadmap's list was taken)                                                                                                      |
| `toast`             | same                 | `toast`                                                                                                                                                                |
| `toggle`            | same job, other name | A single pressed button: `chip` with `selectable` (`aria-pressed`) and the toggle items of `button-group`. A group with one value is `toggle-group`                    |
| `token-input`       | gap, not needed      | See "Not needed" below                                                                                                                                                 |
| `toolbar`           | same job, other name | `button-group`: one tab stop with roving focus over icon actions, toggles and an overflow menu. A table's action row is `table-toolbar`                                |
| `tooltip`           | same                 | `tooltip`                                                                                                                                                              |
| `tree`              | same                 | `tree`                                                                                                                                                                 |
| `trigger-menu`      | same job, other name | Built into its two users: `prompt-input` `menus` (`/` for commands, `@` for references) and `markdown-editor` `mentions` (`@` for people). Not a stand-alone export    |
| `waterfall`         | same job, other name | `trace`: a span waterfall as a tree grid on the run's own clock                                                                                                        |

## The roadmap's list, checked again

The roadmap listed 14 names Azion UI did not export on 2026-11-22. Checked on 2026-12-05:

| Name                | Now                                                                          |
| ------------------- | ---------------------------------------------------------------------------- |
| `color-picker`      | gap, not needed                                                              |
| `image-cropper`     | gap, not needed                                                              |
| `rating`            | same: `rating` exists (spec created 2026-11-23)                              |
| `token-input`       | gap, not needed                                                              |
| `waterfall`         | same job, other name: `trace`                                                |
| `timeline`          | same: `timeline` exists (spec created 2026-11-23)                            |
| `date-input`        | same job, other name: the typed field of `date-picker`                       |
| `file-input`        | same job, other name: `file-dropzone`, `use-file-picker`, `file-token-group` |
| `segmented-control` | same job, other name: `toggle-group`                                         |
| `meter`             | gap, proposed                                                                |
| `menubar`           | gap, not needed                                                              |
| `toolbar`           | same job, other name: `button-group`                                         |
| `autocomplete`      | same job, other name: `combobox`                                             |
| `trigger-menu`      | same job, other name: `prompt-input` `menus`, `markdown-editor` `mentions`   |

## Not needed

| UI SDK          | Who would use it                     | Reason                                                                                                                                                                                                                                                                                                                                                                           |
| --------------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `color-picker`  | No product, Console screen or page   | No Azion screen asks a person for a free colour. Colours come from the theme tokens, and charts take the chart palette. Look again if the Console adds branding for customer-facing pages (custom error pages with a brand colour).                                                                                                                                              |
| `image-cropper` | No product, Console screen or page   | No Azion screen in the catalog's blocks uploads a photo to trim: `avatar` takes an image URL the app already has (`src`) or falls back to initials. Look again if account or team settings add a profile picture upload.                                                                                                                                                         |
| `listbox`       | Already covered inside other exports | A list that stays open already exists where it is needed: inside `select`, `combobox`, `multi-select` and `transfer-list` (`use-listbox-content`). A visible single choice is `radio-group`; a visible multiple choice is checkboxes or a table with row selection. No screen needs the bare list on its own.                                                                    |
| `menubar`       | No product, Console screen or page   | A menubar is the File / Edit / View row of a desktop-style editor. The Console navigates with `sidebar-menu` and `app-header`, the site with `navigation-menu`, and the editors in the package (`code-editor`, `flow-diagram`, `markdown-editor`) put their actions in their own toolbar or a `dropdown-menu`.                                                                   |
| `token-input`   | Covered by `prompt-input`            | The only place Azion mixes references with text is the AI chat composer. `prompt-input` inserts the reference as text and lists it as removable `chip`s under the field (`references`). Tokens inside the text need a `contenteditable` editor; the package keeps its text fields plain text (decision SUP-02 chose plain Markdown over a rich-text editor for the same reason). |

## Notes

- **`date-input` and `time-input`.** UI SDK types a date one segment at a time (month, day, year).
  Azion UI types it as one text field inside the `date-picker` panel and parses it. No Azion screen
  asks for a date known by heart, such as a birthday; dates in the Console are filters and
  schedules, which `date-picker` and `date-range-picker` cover. Not a gap today.
- **`trigger-menu`.** The `@` and `/` menu is written twice, once in `prompt-input` and once in
  `markdown-editor`. A shared internal composable would remove the copy. That is a code-quality
  item, not a missing component, and is not part of this row.
- **`toolbar`.** `button-group` holds icon actions, toggles and a menu, not text fields or links.
  The places that mix fields with actions (`table-toolbar`, the `prompt-input` tools row) have their
  own parts, so no screen needs a general toolbar.
- **`meter` and `progress`.** Two blocks use `progress` for a reading today, not for a task:
  `blocks/dashboard/dashboard-executive-summary/parts/goals-card.vue` (a goal against its target) and
  `blocks/dashboard/dashboard-breakdown/parts/contributors-table.vue` (a share of the total). A
  screen reader announces both as a progress bar. The proposal covers this.
