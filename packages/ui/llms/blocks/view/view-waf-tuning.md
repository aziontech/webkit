# ViewWafTuning (`view/view-waf-tuning`)

> The Tuning tab of a WAF rule set: the requests it matched, grouped by rule, so the user can allow the legitimate ones. A `PageHeader` with Download CSV and an allow action that reads Allow selected, then Allow n selected once rows are checked; threshold settings above the table (a bordered Time range `Select` and a Minimum hits `NumberInput`), then a filter row: a `PropertyFilter` over free text, rule, threat, hits, IP address, country and path, with a Refresh `IconButton`; and a flush `Card` with a data-driven `DataTable` with row selection and sorting (Rule ID, Threat, Hits sorted high to low, and the top IP addresses, countries and paths, as `TableCellTags` whose `+N` popover lists the rest). Rows below the minimum hits drop out, and a table with none left shows a `ListState` saying how to widen it; a filter that matches nothing shows No matching rules with Clear filters, and a load failure shows a danger `Alert` with Retry. Allowing opens a `Dialog` form listing the selected rules and how many allowed rules will be created (one per rule and path), with a required Reason `Textarea` whose error shows only after Allow rules is pressed; success closes it, clears the selection and raises a success toast, failure keeps it open with a danger `Alert` and Try again. Built from `PageHeader`, `Button`, `Field`, `Select`, `NumberInput`, `PropertyFilter`, `IconButton`, `Tooltip`, `Card`, `DataTable`, `TableCellTags`, `ListState`, `Dialog` and its parts, `PanelHeader`, `PanelBody`, `PanelFooter`, `Alert`, `Textarea`; its toasts go through `toast` into the app's one toast region (ToastPlugin, or one Toaster at the app root), never a Toaster in the page body. A page body: render it in the default slot of ConsoleLayout, which owns the rail, the header and the main.

- Surface: app
- Source: `blocks/view/view-waf-tuning/view-waf-tuning.vue` in `@aziontech/ui`
- MCP: `get_block("view/view-waf-tuning")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [DataTable](../../components/data-table.md), `DialogContent`, `DialogDescription`, [Dialog](../../components/dialog.md), `DialogTitle`, [Field](../../components/field.md), [IconButton](../../components/icon-button.md), [Kbd](../../components/kbd.md), [ListState](../../components/list-state.md), [NumberInput](../../components/number-input.md), [PageHeader](../../components/page-header.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PropertyFilter](../../components/property-filter.md), [Select](../../components/select.md), `TableCellTags`, [Textarea](../../components/textarea.md), [Toast](../../components/toast.md), [Tooltip](../../components/tooltip.md), `use-collection`, `use-locale`, `use-shortcuts`
- Skills: `azion-ui-tables`, `azion-ui-lists`, `azion-ui-form`, `azion-ui-errors`

## Asked as

waf tuning; web application firewall; allow rules; false positives; attacks table; matched requests; waf allowed rules; threshold; ajuste do waf; falsos positivos; permitir regras; ajuste de waf; falsos positivos waf

The Tuning tab of a WAF rule set. It shows the requests the rule set matched, grouped by the rule that matched them, with enough context (hits, top addresses, countries and paths) for the user to tell an attack from a false positive, and turns the legitimate ones into allowed rules with a recorded reason.

This block is a page body: render it in the default slot of `ConsoleLayout` (`shell/shell-console`), which owns the rail, the header and the `main`.

## When to use

- A security rule set blocks or flags traffic, and users need to review what it caught and allow what is legitimate.
- Each finding is a rule that matched many requests, summarized by its sources and targets.
- Allowing changes what the rule set lets through, so it needs a reason that stays with the change.

## When not to use

- A plain list of records to browse and act on one at a time: use `view/view-table`.
- Charts of attack volume over time: use `dashboard/dashboard-security`.
- Editing the allowed rules once created: an `edit-resource` form on the Allowed rules tab.

## Building blocks

### A. Header — `PageHeader`, `Button` (required)

`PageHeader` at `size="small"` titled Tuning, with a description that says what the list is and what to do with it. Actions: outlined Download CSV (disabled while loading or empty) and the allow action, which reads Allow selected and is disabled until rows are checked, then reads "Allow 2 selected".

### B. Threshold settings and filter — `Field`, `Select`, `NumberInput`, `PropertyFilter`, `IconButton`, `Tooltip` (required)

A wrapping settings row above the table: a bordered Time range `Select` (Last hour, Last 24 hours, Last 7 days) and a Minimum hits `NumberInput` (whole numbers from 0), each a `Field` with a visible label. Under it, the filter row: a `PropertyFilter` named "Filter matched requests" that grows to fill the row (free text, or Rule ID, Threat, Hits, IP address, Country and Path tokens; `/` focuses it), then an outlined Refresh `IconButton` with its `Tooltip`. Settings and filters apply as they change, with no Apply button. Both rows stay when the rule set has no match in the range, so the range can be widened from the empty state; the filter and Minimum hits are disabled then, with nothing to filter.

### C. Matches table — `Card`, `DataTable`, `TableCellTags`, `ListState`, `Alert` (required)

A flush `Card` with a data-driven `DataTable`: row selection, sorting (Hits high to low by default), `row-key` the rule id. Columns: Rule ID (principal, code font), Hits (tabular, grouped thousands, end-aligned so the digits line up; second, so a phone shows it without scrolling), Threat, Top IP addresses and Top paths (code font), Top countries; list cells are `TableCellTags`: as many values as fit, and a `+N` that opens the rest in a popover named by its noun (IP addresses, countries, paths). The list columns, Hits and Rule ID take a measured `minWidth` that also fits the header and its sort button, so a cell always holds one whole value (a full IPv4 address, country or path), no header is cut while the table loads, and the columns keep their width when the rows arrive; Threat is the one column that grows. The table is `stackable`: while it is narrower than `--container-lg` (a tablet or a phone) each rule becomes a card that lists its threat, top IP addresses, countries and paths, so the evidence an allow rests on is on screen before Allow selected, with no sideways scroll to find it. The `empty` slot is a `ListState` (`size="medium"`): with a filter set, No matching rules with a secondary Clear filters; otherwise it names the minimum and the range and says how to widen them. A rule set with no match in the range shows the same `ListState` in the card's place, with Show the last 7 days while a shorter range is set. When the matches fail to load, a danger `Alert` with Retry takes the card's place.

### D. Allow dialog — `Dialog`, `DialogContent`, `DialogTitle`, `DialogDescription`, `PanelHeader`, `PanelBody`, `PanelFooter`, `Alert`, `Field`, `Textarea`, `Button` (required)

A medium `Dialog` holding a `form` titled "Allow 2 rules": the description says requests these rules matched on their paths will no longer be blocked and how many allowed rules will be created (one per rule and path); a list of the selected rules with their threat and path count; and a required Reason `Textarea` with a description saying it is kept with the allowed rules. "Enter why these requests are legitimate." shows under it only after Allow rules is pressed with it empty, and focus moves to it. Footer: Cancel and primary Allow rules, which shows its loading state; the dialog cannot be dismissed while it runs.

### E. Outcome — `Alert` (required)

Allow rules emits `allow`; the page sets `allowing` while the request runs. Success (`allowing` turns off with no `allowError`) closes the dialog, clears the selection, moves focus to the matched-requests region and raises a success toast: "6 allowed rules created." with "Requests that match them are no longer blocked by this rule set." Failure (`allowError` set) keeps the dialog and its input, puts a danger `Alert` at the top ("The allowed rules weren't created. Nothing changed in the rule set; try again.") and renames the submit button Try again (see `state/state-form-validation` (SectionRejected)). This page body only calls `toast` from `@aziontech/ui/toast`; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root, as `shell/shell-console` does), so the page never renders a `Toaster`.

## Data

The block takes its matches through props and emits every action; it fetches nothing. `WafTuningMatch`, `WafTuningAllowPayload` and `WafTuningProps` are exported from `view-waf-tuning.vue`, and `sample.ts` holds the sample matches the block renders when `matches` is left out (and never while `loading` or `error` is set). The allow dialog is the private part `parts/allow-dialog.vue`; it keeps the reason and its validation, and the page keeps the outcome.

| Prop                  | Type                    | What it does                                                                                                                                                   |
| --------------------- | ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `matches`             | `WafTuningMatch[]`      | The matched rules for the range; the minimum hits and the filter narrow them in the browser. Pass `[]` for a rule set with no match in the range.              |
| `v-model:range`       | `'1h' \| '24h' \| '7d'` | The time range; refetch the matches when it changes. Defaults to `24h`.                                                                                        |
| `loading`             | `boolean`               | The matches are loading: the settings and actions disable and the table shows skeleton rows.                                                                   |
| `error`               | `string`                | Why the matches failed to load, shown in the danger `Alert` with Retry that replaces the table.                                                                |
| `defaultSelectedKeys` | `string[]`              | Rule ids checked when the block opens.                                                                                                                         |
| `defaultOpen`         | `boolean`               | Opens the allow dialog on the checked rules.                                                                                                                   |
| `defaultReason`       | `string`                | The reason the allow dialog opens with, as a failed submit keeps it.                                                                                           |
| `allowing`            | `boolean`               | The allow request is in flight: the dialog locks and Allow rules spins. When it turns off with no `allowError`, the dialog closes and the success toast shows. |
| `allowError`          | `string`                | Why the allowed rules were not created, shown at the top of the dialog; the submit reads Try again.                                                            |
| `defaultSearch`       | `string`                | The free-text filter the table opens with.                                                                                                                     |

| Event          | Payload                        | When                               |
| -------------- | ------------------------------ | ---------------------------------- |
| `refresh`      | `(event)`                      | Refresh.                           |
| `retry`        | `(event)`                      | Retry in the load error alert.     |
| `allow`        | `(event, { matches, reason })` | Allow rules with a reason entered. |
| `update:range` | `(range)`                      | A new time range was picked.       |

To go live, render the block from a page that owns the requests and pass what they return:

```vue
<script setup lang="ts">
  import ViewWafTuning, { type WafTuningAllowPayload } from './view-waf-tuning.vue'

  const range = ref<'1h' | '24h' | '7d'>('24h')
  const { data, pending, error, refresh } = useWafMatches(range)
  const { run: createAllowed, pending: allowing, error: allowFailed } = useCreateAllowedRules()
  const allow = (_event: Event, payload: WafTuningAllowPayload) => createAllowed(payload)
</script>

<template>
  <ViewWafTuning
    v-model:range="range"
    :matches="data ?? []"
    :loading="pending"
    :error="error ? 'Couldn\'t load the matched requests. Check your connection and retry.' : ''"
    :allowing="allowing"
    :allow-error="
      allowFailed
        ? 'The allowed rules weren\'t created. Nothing changed in the rule set; try again.'
        : ''
    "
    @refresh="refresh"
    @retry="refresh"
    @allow="allow"
  />
</template>
```

Then delete `sample.ts` and its import.

## Do

- Sort by hits so the noisiest rules come first, and keep the sort when settings change.
- Show sources and targets as samples with a count of the rest, not as full lists.
- Say how many allowed rules the action creates before the user confirms it.
- Require a reason, and validate it only after the user tries to allow.
- Keep the selection when settings change, so the user can narrow the list and still act on what they checked.

## Don't

- Don't allow from a single click on a row; allowing changes what the rule set blocks.
- Don't hide the threshold settings in a menu; they decide what the list shows.
- Don't put a free-text reason in a toast or a confirm without a field.
- Don't use real or customer addresses in examples; use documentation ranges (192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24).

## Copy

- **Translate or reword through `labels`:** every string lives in `waf-tuning-copy.ts`; pass `labels` with any key (`{ allowSelected: 'Permitir selecionadas' }`) to replace it.
- **Header action:** "Allow selected" (disabled), then "Allow 2 selected".
- **No match:** "No matching rules", "Nothing matches these filters.", "Clear filters".
- **Settings labels:** "Time range", "Minimum hits".
- **Empty after threshold:** "No rule reaches the minimum", "No rule matched 100 times or more in the last 24 hours. Lower the minimum hits or widen the time range."
- **No match in the range:** "No matches in the last 24 hours", "This rule set matched no request in the last 24 hours. Widen the time range, or come back as traffic arrives.", with a secondary "Show the last 7 days" while a shorter range is set.
- **Dialog:** title "Allow 2 rules", submit "Allow rules", reason error "Enter why these requests are legitimate."
- **Outcome:** "6 allowed rules created." and "The allowed rules weren't created. Nothing changed in the rule set; try again."
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no "please", no exclamation marks.

## Accessibility

- Time range and Minimum hits have visible labels; the filter and Refresh have accessible names.
- The selection checkboxes and sort buttons come from `DataTable` and are named per row and column.
- The dialog is a labelled `form`: its title names it, the reason is a required `Field` whose error is tied by `aria-describedby`, and Enter in a text field does not submit by accident because the reason is a `Textarea`.
- The failure `Alert` is read when it appears; focus stays in the dialog and returns to the allow action on close.
- Code-font values (rule ids, addresses, paths) are plain text; nothing depends on color.
- `⌘ Enter` (`Ctrl Enter` off Apple) submits the allow dialog from the Reason field, where a bare Enter adds a line, the same as Allow rules, and does nothing while it runs; Allow rules carries `aria-keyshortcuts` and a `Kbd` keycap.

## States

- Default: the matches passed in `matches` (the sample when it is left out), minimum 100 hits.
- Allow: `defaultSelectedKeys` checks two rules and `defaultOpen` opens the dialog.
- AllowError: the same dialog with `allowError` set and the submitted reason kept (`defaultReason`): the failure `Alert` and Try again.
- Empty: `matches` is `[]`: no match in the range; the settings row stays, the empty state names the range and offers Show the last 7 days.
- Loading: `loading`: settings disabled, skeleton rows.
- LoadError: `error` set: a danger `Alert` with Retry takes the table's place and Download CSV is disabled.
- NoMatch: `defaultSearch="kubernetes"`, a free-text filter that matches no rule, IP address, country or path; the settings and filter rows stay and the table says No matching rules with Clear filters.

## Related

- `view/view-rule-list`: the firewall's rules, where a WAF rule set is applied.
- `view/view-table`: the list recipe this table follows.
- `state/state-form-validation` (SectionRejected): the failure pattern in the dialog.
- `dashboard/dashboard-security`: attack volume over time.

## Variants

- `Default` — primary (the files below)
- `Allow` — Two rules checked and the Allow 2 rules dialog open: rule 1005 (SQL injection on 3 paths) and 1201 (Cross-site scripting on 3 paths), 6 allowed rules in all, and an empty Reason.
- `AllowError` — The same dialog after the allowed rules could not be created: a danger Alert says nothing changed in the rule set, and the submit button reads Try again.
- `Empty` — A rule set that has not matched any request: no threshold settings, and a ListState saying matches appear as traffic arrives.
- `NoMatch` — A free-text filter that matches no rule, IP address, country or path: the settings and the filter stay, and the table's empty slot says No matching rules with Clear filters.
- `LoadError` — The matched requests could not load: the heading and the settings stay, Download CSV is disabled, and a danger Alert with Retry takes the table's place.
- `Loading` — While the matches load: the settings and actions are disabled and the table shows skeleton rows.

Each variant is the same screen in another state: `get_block("view/view-waf-tuning", { variant })`, or the file under `blocks/view/view-waf-tuning/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add view/view-waf-tuning`.

- `blocks/view/view-waf-tuning/view-waf-tuning.vue` (`Default`)
- `blocks/view/view-waf-tuning/sample.ts`
- `blocks/view/view-waf-tuning/waf-tuning-copy.ts`
- `blocks/view/view-waf-tuning/parts/allow-dialog.vue`
