# ViewWafTuning (`view/view-waf-tuning`)

> The Tuning tab of a WAF rule set: the requests it matched, grouped by rule, so the user can allow the legitimate ones. A `PageHeader` with Export to CSV and an allow action that reads Allow selected, then Allow n selected once rows are checked; threshold settings above the table (a bordered Time range `Select` and a Minimum hits `NumberInput`), then a filter row: a `PropertyFilter` over free text, rule, threat, hits, IP address, country and path, with a Refresh `IconButton`; and a flush `Card` with a data-driven `DataTable` with row selection and sorting (Rule ID, Threat, Hits sorted high to low, and the top IP addresses, countries and paths, as `TableCellTags` whose `+N` popover lists the rest). Rows below the minimum hits drop out, and a table with none left shows a small `EmptyState` saying how to widen it; a filter that matches nothing shows No matching rules with Clear filters, and a load failure shows a danger `Alert` with Retry. Allowing opens a `Dialog` form listing the selected rules and how many allowed rules will be created (one per rule and path), with a required Reason `Textarea` whose error shows only after Allow rules is pressed; success closes it, clears the selection and raises a success toast, failure keeps it open with a danger `Alert` and Try again. Built from `PageHeader`, `Button`, `Field`, `Select`, `NumberInput`, `PropertyFilter`, `IconButton`, `Tooltip`, `Card`, `DataTable`, `TableCellTags`, `EmptyState`, `Dialog` and its parts, `PanelHeader`, `PanelBody`, `PanelFooter`, `Alert`, `Textarea`; its toasts go through `toast` into the app's one toast region (ToastPlugin, or one Toaster at the app root), never a Toaster in the page body. A page body: render it in the default slot of ConsoleLayout, which owns the rail, the header and the main.

- Surface: app
- Source: `blocks/view/view-waf-tuning/view-waf-tuning.vue` in `@aziontech/ui`
- MCP: `get_block("view/view-waf-tuning")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [DataTable](../../components/data-table.md), `DialogContent`, `DialogDescription`, [Dialog](../../components/dialog.md), `DialogTitle`, [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), [IconButton](../../components/icon-button.md), [Kbd](../../components/kbd.md), [NumberInput](../../components/number-input.md), [PageHeader](../../components/page-header.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PropertyFilter](../../components/property-filter.md), [Select](../../components/select.md), `TableCellTags`, [Textarea](../../components/textarea.md), [Toast](../../components/toast.md), [Tooltip](../../components/tooltip.md), `use-collection`, `use-locale`, `use-shortcuts`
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

`PageHeader` at `size="small"` titled Tuning, with a description that says what the list is and what to do with it. Actions: outlined Export to CSV (disabled while loading or empty) and the allow action, which reads Allow selected and is disabled until rows are checked, then reads "Allow 2 selected".

### B. Threshold settings and filter — `Field`, `Select`, `NumberInput`, `PropertyFilter`, `IconButton`, `Tooltip` (required)

A wrapping settings row above the table: a bordered Time range `Select` (Last hour, Last 24 hours, Last 7 days) and a Minimum hits `NumberInput` (whole numbers from 0), each a `Field` with a visible label. Under it, the filter row: a `PropertyFilter` named "Filter matched requests" that grows to fill the row (free text, or Rule ID, Threat, Hits, IP address, Country and Path tokens; `/` focuses it), then an outlined Refresh `IconButton` with its `Tooltip`. Settings and filters apply as they change, with no Apply button. Both rows stay when the rule set has no match in the range, so the range can be widened from the empty state; the filter and Minimum hits are disabled then, with nothing to filter.

### C. Matches table — `Card`, `DataTable`, `TableCellTags`, `EmptyState`, `Alert` (required)

A flush `Card` with a data-driven `DataTable`: row selection, sorting (Hits high to low by default), `row-key` the rule id. Columns: Rule ID (principal, code font), Hits (tabular, grouped thousands; second, so a phone shows it without scrolling), Threat, Top IP addresses and Top paths (code font), Top countries; list cells are `TableCellTags`: as many values as fit, and a `+N` that opens the rest in a popover named by its noun (IP addresses, countries, paths). The list columns and Rule ID take a measured `minWidth`, so a cell always holds one whole value (a full IPv4 address, country or path); Threat is the one column that grows. The table is `stackable`: while it is narrower than `--container-lg` (a tablet or a phone) each rule becomes a card that lists its threat, top IP addresses, countries and paths, so the evidence an allow rests on is on screen before Allow selected, with no sideways scroll to find it. The `empty` slot is a small `EmptyState`: with a filter set, No matching rules with an outlined Clear filters; otherwise it names the minimum and the range and says how to widen them. When the matches fail to load, a danger `Alert` with Retry takes the card's place.

### D. Allow dialog — `Dialog`, `DialogContent`, `DialogTitle`, `DialogDescription`, `PanelHeader`, `PanelBody`, `PanelFooter`, `Alert`, `Field`, `Textarea`, `Button` (required)

A medium `Dialog` holding a `form` titled "Allow 2 rules": the description says requests these rules matched on their paths will no longer be blocked and how many allowed rules will be created (one per rule and path); a list of the selected rules with their threat and path count; and a required Reason `Textarea` with a description saying it is kept with the allowed rules. "Enter why these requests are legitimate." shows under it only after Allow rules is pressed with it empty, and focus moves to it. Footer: Cancel and primary Allow rules, which shows its loading state; the dialog cannot be dismissed while it runs.

### E. Outcome — `Alert` (required)

Allow rules emits `allow`; the page sets `allowing` while the request runs. Success (`allowing` turns off with no `allowError`) closes the dialog, clears the selection, moves focus to the matched-requests region and raises a success toast: "6 allowed rules created." with "Requests that match them are no longer blocked by this rule set." Failure (`allowError` set) keeps the dialog and its input, puts a danger `Alert` at the top ("The allowed rules weren't created. Nothing changed in the rule set; try again.") and renames the submit button Try again (see `state/state-form-validation` (SectionRejected)). This page body only calls `toast` from `@aziontech/ui/toast`; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root, as `shell/shell-console` does), so the page never renders a `Toaster`.

## Data

The block takes its matches through props and emits every action; it fetches nothing. `WafTuningMatch`, `WafTuningAllowPayload` and `WafTuningProps` are exported from `view-waf-tuning.vue`, and `sample.ts` holds the sample matches the variants pass. The primary imports no sample: `matches` defaults to `[]`, so an app whose data has not arrived (`undefined`) shows the empty state, never fake rows. The allow dialog is the private part `parts/allow-dialog.vue`; it keeps the reason and its validation, and the page keeps the outcome.

| Prop                  | Type                    | What it does                                                                                                                                                   |
| --------------------- | ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `matches`             | `WafTuningMatch[]`      | The matched rules for the range; the minimum hits and the filter narrow them in the browser. `[]` by default: a rule set with no match in the range.           |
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

Then delete `sample.ts` and the variants that import it.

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

- **Header action:** "Allow selected" (disabled), then "Allow 2 selected".
- **No match:** "No matching rules", "Nothing matches these filters.", "Clear filters".
- **Settings labels:** "Time range", "Minimum hits".
- **Empty after threshold:** "No rule reaches the minimum", "No rule matched 100 times or more in the last 24 hours. Lower the minimum hits or widen the time range."
- **No match in the range:** "No matches in the last 24 hours", "This rule set matched no request in the last 24 hours. Widen the time range, or come back as traffic arrives.", with an outlined "Show the last 7 days" while a shorter range is set.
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

- Default: no `matches` passed: the empty state for the range, the same screen as Empty.
- Matches: the sample matches passed in `matches`, minimum 100 hits.
- Allow: the sample matches, `defaultSelectedKeys` checks two rules and `defaultOpen` opens the dialog.
- AllowError: the same dialog with `allowError` set and the submitted reason kept (`defaultReason`): the failure `Alert` and Try again.
- Empty: `matches` is `[]`: no match in the range; the settings row stays, the empty state names the range and offers Show the last 7 days.
- Loading: `loading`: settings disabled, skeleton rows.
- LoadError: `error` set: a danger `Alert` with Retry takes the table's place and Export to CSV is disabled.
- NoMatch: `defaultSearch="kubernetes"`, a free-text filter that matches no rule, IP address, country or path; the settings and filter rows stay and the table says No matching rules with Clear filters.

## Related

- `view/view-rule-list`: the firewall's rules, where a WAF rule set is applied.
- `view/view-table`: the list recipe this table follows.
- `state/state-form-validation` (SectionRejected): the failure pattern in the dialog.
- `dashboard/dashboard-security`: attack volume over time.

## Variants

- `Default` — primary (the code below)
- `Matches` — The rule set with matched requests: the sample rules sorted by hits, minimum 100 hits, ready to check and allow.
- `Allow` — Two rules checked and the Allow 2 rules dialog open: rule 1005 (SQL injection on 3 paths) and 1201 (Cross-site scripting on 3 paths), 6 allowed rules in all, and an empty Reason.
- `AllowError` — The same dialog after the allowed rules could not be created: a danger Alert says nothing changed in the rule set, and the submit button reads Try again.
- `Empty` — A rule set that has not matched any request: no threshold settings, and an EmptyState saying matches appear as traffic arrives.
- `NoMatch` — A free-text filter that matches no rule, IP address, country or path: the settings and the filter stay, and the table's empty slot says No matching rules with Clear filters.
- `LoadError` — The matched requests could not load: the heading and the settings stay, Export to CSV is disabled, and a danger Alert with Retry takes the table's place.
- `Loading` — While the matches load: the settings and actions are disabled and the table shows skeleton rows.

Each variant is the same screen in another state: `get_block("view/view-waf-tuning", { variant })`, or the file under `blocks/view/view-waf-tuning/variants/`.

## Code (`Default`)

```vue
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import DataTable, { type TableColumn, type TableExposed } from '@aziontech/ui/data-table'
  import EmptyState from '@aziontech/ui/empty-state'
  import Field from '@aziontech/ui/field'
  import IconButton from '@aziontech/ui/icon-button'
  import NumberInput from '@aziontech/ui/number-input'
  import PageHeader from '@aziontech/ui/page-header'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import Select from '@aziontech/ui/select'
  import TableCellTags from '@aziontech/ui/table-cell-tags'
  import { toast } from '@aziontech/ui/toast'
  import Tooltip from '@aziontech/ui/tooltip'
  import {
    type FilteringProperty,
    matchesQuery,
    type PropertyFilterQuery
  } from '@aziontech/ui/use-collection'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, ref, watch } from 'vue'

  import AllowDialog from './parts/allow-dialog.vue'

  /** A time range the matches are counted over. */
  export type WafTuningRange = '1h' | '24h' | '7d'

  /** One rule of the rule set and the requests it matched. */
  export interface WafTuningMatch {
    /** The rule id, the row key. */
    ruleId: string
    /** The threat the rule detects. */
    threat: string
    /** How many requests it matched in the range. */
    hits: number
    /** The addresses it matched most. */
    ips: string[]
    /** The countries it matched most. */
    countries: string[]
    /** The paths it matched on; one allowed rule is created per path. */
    paths: string[]
  }

  /** What Allow rules sends. */
  export interface WafTuningAllowPayload {
    /** The checked rules. */
    matches: WafTuningMatch[]
    /** Why their requests are legitimate. */
    reason: string
  }

  export interface WafTuningProps {
    /** The matched rules for the range; empty (the default) shows the no-match state, so data that has not arrived never renders fake rows. */
    matches?: WafTuningMatch[]
    /** The matches are loading: the settings and actions disable and the table shows skeleton rows. */
    loading?: boolean
    /** Why the matches could not load; a danger alert with Retry takes the table's place. */
    error?: string
    /** Rule ids checked when the block opens. */
    defaultSelectedKeys?: string[]
    /** Opens the allow dialog on the checked rules when the block opens. */
    defaultOpen?: boolean
    /** The reason the allow dialog opens with, as a failed submit keeps it. */
    defaultReason?: string
    /** The search the table opens with. */
    defaultSearch?: string
    /** The allow request is in flight: the dialog locks and Allow rules spins. */
    allowing?: boolean
    /** Why the allowed rules were not created, shown at the top of the dialog. */
    allowError?: string
  }

  const props = withDefaults(defineProps<WafTuningProps>(), {
    matches: () => [],
    loading: false,
    error: '',
    defaultSelectedKeys: () => [],
    defaultOpen: false,
    defaultReason: '',
    defaultSearch: '',
    allowing: false,
    allowError: ''
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
    allow: [event: Event, payload: WafTuningAllowPayload]
  }>()

  const range = defineModel<WafTuningRange>('range', { default: '24h' })

  const RANGES: { value: WafTuningRange; label: string }[] = [
    { value: '1h', label: 'Last hour' },
    { value: '24h', label: 'Last 24 hours' },
    { value: '7d', label: 'Last 7 days' }
  ]
  const WIDEST_RANGE: WafTuningRange = '7d'

  const columns: TableColumn[] = [
    {
      accessorKey: 'ruleId',
      header: 'Rule ID',
      sortable: true,
      principal: true,
      hideable: false,
      minWidth: 64
    },
    { accessorKey: 'hits', header: 'Hits', sortable: true, minWidth: 80 },
    { accessorKey: 'threat', header: 'Threat', grow: 2 },
    { accessorKey: 'ips', header: 'Top IP addresses', minWidth: 120 },
    { accessorKey: 'countries', header: 'Top countries', minWidth: 120 },
    { accessorKey: 'paths', header: 'Top paths', minWidth: 120 }
  ]

  const source = computed<WafTuningMatch[]>(() =>
    props.loading || props.error ? [] : props.matches
  )
  const loading = computed(() => props.loading)
  const loadFailed = computed(() => props.error !== '')
  const noMatches = computed(() => !props.loading && !loadFailed.value && !source.value.length)

  const threshold = ref(100)
  const emptyFilter = (text = ''): PropertyFilterQuery => ({
    tokens: text.trim() ? [{ operator: ':', value: text.trim() }] : [],
    operation: 'and'
  })
  const query = ref<PropertyFilterQuery>(emptyFilter(props.defaultSearch))
  const filtered = computed(
    () =>
      query.value.tokens.length > 0 ||
      (query.value.groups ?? []).some((group) => group.tokens.length)
  )
  const clearFilters = () => {
    query.value = emptyFilter()
  }
  const selectedKeys = ref<string[]>([...props.defaultSelectedKeys])
  const sorting = ref([{ id: 'hits', desc: true }])

  const rangeLabel = (value: string) => RANGES.find((item) => item.value === value)?.label ?? ''
  const minimumHits = computed(() => threshold.value)

  const rows = computed(() => source.value.filter((row) => row.hits >= minimumHits.value))
  const selected = computed(() =>
    rows.value.filter((row) => selectedKeys.value.includes(row.ruleId))
  )
  const pathCount = computed(() => selected.value.reduce((sum, row) => sum + row.paths.length, 0))
  const { formatNumber } = useLocale()

  const formatHits = (value: number) => formatNumber(value)

  const tuningTableEl = ref<TableExposed<WafTuningMatch> | null>(null)
  const resultsEl = ref<HTMLElement | null>(null)
  const exportCsv = () => tuningTableEl.value?.exportCsv({ filename: 'waf-tuning.csv' })

  const allowOpen = ref(props.defaultOpen)
  const allowing = computed(() => props.allowing)

  const openAllow = () => {
    allowOpen.value = true
  }

  const allow = (event: Event, reason: string) => {
    emit('allow', event, { matches: [...selected.value], reason })
  }

  watch(
    () => props.allowing,
    (now, before) => {
      if (!before || now) return
      if (props.allowError) return
      const created = pathCount.value
      allowOpen.value = false
      selectedKeys.value = []
      setTimeout(() => resultsEl.value?.focus(), 0)
      toast.success(`${created} allowed ${created === 1 ? 'rule' : 'rules'} created.`, {
        description: 'Requests that match them are no longer blocked by this rule set.'
      })
    }
  )
  const distinct = (values: string[]) =>
    [...new Set(values)]
      .sort((a, b) => a.localeCompare(b))
      .map((value) => ({ value, label: value }))
  const filterProperties = computed<FilteringProperty[]>(() => [
    { key: 'ruleId', label: 'Rule ID' },
    { key: 'threat', label: 'Threat', options: distinct(source.value.map((row) => row.threat)) },
    { key: 'hits', label: 'Hits', type: 'number' },
    { key: 'ips', label: 'IP address' },
    {
      key: 'countries',
      label: 'Country',
      options: distinct(source.value.flatMap((row) => row.countries))
    },
    { key: 'paths', label: 'Path' }
  ])
  const matchingRows = computed(() =>
    rows.value.filter((row) =>
      matchesQuery(
        row,
        query.value,
        filterProperties.value,
        columns.flatMap((column) => column.accessorKey ?? [])
      )
    )
  )
  const empty = computed<boolean>(
    () => noMatches.value || (!props.loading && !matchingRows.value.length)
  )
</script>

<template>
  <div class="layout-boundary flex flex-1 flex-col">
    <div class="layout-column flex min-h-full flex-1 flex-col">
      <PageHeader
        title="Tuning"
        description="Requests this rule set matched, grouped by rule. Review them, then allow the ones that are legitimate."
        size="small"
      >
        <template #actions>
          <Button
            label="Export to CSV"
            icon="az az-download"
            variant="outline"
            size="medium"
            :disabled="!rows.length || loading || loadFailed"
            @click="exportCsv"
          />
          <Button
            :label="selected.length ? `Allow ${selected.length} selected` : 'Allow selected'"
            icon="az az-check"
            variant="outline"
            size="medium"
            :disabled="!selected.length || loading"
            @click="openAllow"
          />
        </template>
      </PageHeader>

      <section
        ref="resultsEl"
        tabindex="-1"
        class="layout-section-start flex min-w-0 flex-1 flex-col gap-(--layout-group-gap) pb-(--layout-boundary-end) outline-none"
        aria-label="Matched requests"
      >
        <div class="flex min-w-0 flex-wrap items-end gap-(--spacing-sm)">
          <div class="w-full sm:w-48">
            <Field>
              <Field.Label>Time range</Field.Label>
              <Select
                :options="RANGES"
                v-model="range"
                size="medium"
                :display-value="rangeLabel"
                :disabled="loading"
              >
                <Select.Trigger />
                <Select.Content />
              </Select>
            </Field>
          </div>
          <div class="w-full sm:w-40">
            <Field>
              <Field.Label>Minimum hits</Field.Label>
              <NumberInput
                v-model="threshold"
                size="medium"
                :min="0"
                :disabled="loading || noMatches"
              />
            </Field>
          </div>
        </div>
        <div class="flex min-w-0 items-start gap-(--layout-group-gap)">
          <div class="flex min-w-0 grow">
            <PropertyFilter
              v-model:query="query"
              :properties="filterProperties"
              :show-clear="false"
              :disabled="loading || noMatches"
              placeholder="Filter by rule, threat, IP address, country or path"
              aria-label="Filter matched requests"
              class="w-full"
            />
          </div>
          <div class="flex shrink-0 items-center gap-(--spacing-xs)">
            <Tooltip content="Refresh">
              <IconButton
                icon="az az-refresh"
                variant="outline"
                size="medium"
                aria-label="Refresh matched requests"
                :disabled="loading"
                @click="(event: MouseEvent) => emit('refresh', event)"
              />
            </Tooltip>
          </div>
        </div>

        <Alert
          v-if="loadFailed"
          severity="danger"
          :label="error"
          action-label="Retry"
          @action="(event: MouseEvent) => emit('retry', event)"
        />
        <div
          v-else
          :data-empty="empty || undefined"
          class="flex min-h-0 flex-col data-[empty]:flex-1"
        >
          <Card
            :padded="false"
            class="flex-1"
          >
            <template #default>
              <EmptyState
                v-if="noMatches"
                class="flex-1"
                icon="az az-shield"
                :title="`No matches in the ${rangeLabel(range).toLowerCase()}`"
                :description="`This rule set matched no request in the ${rangeLabel(range).toLowerCase()}. Widen the time range, or come back as traffic arrives.`"
              >
                <template
                  v-if="range !== WIDEST_RANGE"
                  #actions
                >
                  <Button
                    :label="`Show the ${rangeLabel(WIDEST_RANGE).toLowerCase()}`"
                    variant="outline"
                    size="small"
                    @click="range = WIDEST_RANGE"
                  />
                </template>
              </EmptyState>
              <DataTable
                v-else
                ref="tuningTableEl"
                v-model:selected-keys="selectedKeys"
                v-model:sorting="sorting"
                :data="matchingRows"
                :columns="columns"
                row-key="ruleId"
                selectable
                sortable
                stackable
                :bordered="false"
                :loading="loading"
              >
                <template #cell-ruleId="{ value }">
                  <span class="min-w-0 truncate tabular-nums">{{ value }}</span>
                </template>
                <template #cell-hits="{ value }">
                  <span class="tabular-nums">{{ formatHits(value) }}</span>
                </template>
                <template #cell-ips="{ value }">
                  <TableCellTags
                    :items="value"
                    :noun="{ one: 'IP address', other: 'IP addresses' }"
                  />
                </template>
                <template #cell-countries="{ value }">
                  <TableCellTags
                    :items="value"
                    :noun="{ one: 'country', other: 'countries' }"
                  />
                </template>
                <template #cell-paths="{ value }">
                  <TableCellTags
                    :items="value"
                    :noun="{ one: 'path', other: 'paths' }"
                  />
                </template>
                <template #empty>
                  <EmptyState
                    key="empty-state-1"
                    v-if="filtered"
                    size="small"
                    icon="az az-filter-off"
                    title="No matching rules"
                    description="Nothing matches these filters."
                  >
                    <template #actions>
                      <Button
                        label="Clear filters"
                        variant="outline"
                        size="small"
                        @click="clearFilters"
                      />
                    </template>
                  </EmptyState>
                  <EmptyState
                    key="empty-state-2"
                    v-else
                    size="small"
                    title="No rule reaches the minimum"
                    :description="`No rule matched ${formatHits(minimumHits)} times or more in the ${rangeLabel(range).toLowerCase()}. Lower the minimum hits or widen the time range.`"
                  />
                </template>
              </DataTable>
            </template>
          </Card>
        </div>
      </section>
    </div>

    <AllowDialog
      v-model:open="allowOpen"
      :selected="selected"
      :path-count="pathCount"
      :allowing="allowing"
      :allow-error="allowError"
      :default-reason="defaultReason"
      @allow="allow"
    />
  </div>
</template>
```

## `sample.ts`

```ts
import type { WafTuningMatch } from './view-waf-tuning.vue'

export const sampleMatches: WafTuningMatch[] = [
  {
    ruleId: '1005',
    threat: 'SQL injection',
    hits: 18432,
    ips: ['203.0.113.41', '198.51.100.7', '203.0.113.90', '192.0.2.15'],
    countries: ['United States', 'Brazil', 'Germany'],
    paths: ['/api/v1/search', '/api/v1/login', '/checkout']
  },
  {
    ruleId: '1015',
    threat: 'Unwanted access',
    hits: 6210,
    ips: ['198.51.100.22', '203.0.113.8'],
    countries: ['United States', 'Netherlands'],
    paths: ['/admin', '/wp-login.php']
  },
  {
    ruleId: '1201',
    threat: 'Cross-site scripting',
    hits: 2288,
    ips: ['192.0.2.31', '198.51.100.12', '203.0.113.77'],
    countries: ['Singapore', 'India'],
    paths: ['/v2/comments', '/v2/profile', '/search']
  },
  {
    ruleId: '1302',
    threat: 'File upload',
    hits: 934,
    ips: ['192.0.2.77'],
    countries: ['Ireland'],
    paths: ['/api/v1/upload']
  },
  {
    ruleId: '1402',
    threat: 'Evading tricks',
    hits: 120,
    ips: ['203.0.113.5', '198.51.100.61'],
    countries: ['Chile'],
    paths: ['/v2/graphql']
  }
]
```

## `parts/allow-dialog.vue`

```ts
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import DialogContent from '@aziontech/ui/dialog-content'
  import DialogDescription from '@aziontech/ui/dialog-description'
  import Dialog from '@aziontech/ui/dialog-root'
  import DialogTitle from '@aziontech/ui/dialog-title'
  import Field from '@aziontech/ui/field'
  import Kbd from '@aziontech/ui/kbd'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import Textarea from '@aziontech/ui/textarea'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { computed, nextTick, ref, watch } from 'vue'

  import type { WafTuningMatch } from '../view-waf-tuning.vue'

  const props = defineProps<{
    selected: WafTuningMatch[]
    pathCount: number
    allowing: boolean
    allowError: string
    defaultReason: string
  }>()

  const emit = defineEmits<{
    allow: [event: Event, reason: string]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  const allowFailed = ref(props.allowError !== '')
  const reason = ref(props.defaultReason)
  const submitted = ref(false)
  const reasonMissing = computed(() => submitted.value && !reason.value.trim())
  const reasonFieldEl = ref<HTMLElement | null>(null)
  const formEl = ref<HTMLFormElement | null>(null)
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const allowLabel = computed(() => (allowFailed.value ? 'Try again' : 'Allow rules'))

  const allow = (event: Event) => {
    submitted.value = true
    if (props.allowing) return
    if (!reason.value.trim()) {
      nextTick(() => reasonFieldEl.value?.querySelector('textarea')?.focus())
      return
    }
    allowFailed.value = false
    emit('allow', event, reason.value.trim())
  }

  useShortcuts({
    keys: 'meta+enter',
    label: 'Allow rules',
    group: 'Dialog',
    element: formEl,
    when: () => open.value && !props.allowing,
    handler: () => formEl.value?.requestSubmit()
  })

  watch(open, (now) => {
    if (!now) return
    reason.value = ''
    submitted.value = false
    allowFailed.value = false
  })

  watch(
    () => props.allowError,
    (next) => {
      allowFailed.value = next !== ''
    }
  )

  watch(
    () => props.allowing,
    (now, before) => {
      if (before && !now && props.allowError) allowFailed.value = true
    }
  )
</script>

<template>
  <Dialog
    v-model:open="open"
    :dismissible="!allowing"
    :closable="!allowing"
    size="medium"
  >
    <DialogContent>
      <form
        ref="formEl"
        class="flex min-h-0 flex-1 flex-col"
        novalidate
        aria-labelledby="waf-allow-title"
        @submit.prevent="allow"
      >
        <PanelHeader class="w-full">
          <DialogTitle id="waf-allow-title">
            Allow {{ selected.length }} {{ selected.length === 1 ? 'rule' : 'rules' }}
          </DialogTitle>
        </PanelHeader>
        <PanelBody>
          <div class="flex min-w-0 flex-col gap-(--spacing-lg)">
            <Alert
              v-if="allowFailed"
              severity="danger"
              :label="allowError"
            />
            <DialogDescription>
              Requests these rules matched on their paths will no longer be blocked. One allowed
              rule is created for each rule and path:
              {{ pathCount }} in all.
            </DialogDescription>
            <ul class="m-0 flex list-none flex-col gap-(--spacing-2xs) p-0">
              <li
                v-for="row in selected"
                :key="row.ruleId"
                class="flex min-w-0 items-center gap-(--spacing-xs) text-body-sm text-(--text-muted)"
              >
                <span class="shrink-0 text-(--text-default)">{{ row.ruleId }}</span>
                <span class="min-w-0 truncate"
                  >{{ row.threat }} on {{ row.paths.length }}
                  {{ row.paths.length === 1 ? 'path' : 'paths' }}</span
                >
              </li>
            </ul>
            <div ref="reasonFieldEl">
              <Field
                required
                :invalid="reasonMissing"
                :disabled="allowing"
              >
                <Field.Label>Reason</Field.Label>
                <Textarea
                  v-model="reason"
                  :rows="4"
                />
                <Field.Description
                  >Kept with the allowed rules, so the next person knows why.</Field.Description
                >
                <Field.Error v-if="reasonMissing"
                  >Enter why these requests are legitimate.</Field.Error
                >
              </Field>
            </div>
          </div>
        </PanelBody>
        <PanelFooter
          ><div class="flex w-full flex-col gap-(--spacing-sm) md:flex-row md:justify-end">
            <div class="w-full md:w-fit">
              <Button
                class="w-full"
                type="button"
                label="Cancel"
                variant="outline"
                :disabled="allowing"
                @click="open = false"
              />
            </div>
            <div class="w-full md:w-fit">
              <Button
                class="w-full"
                type="submit"
                variant="primary"
                :loading="allowing"
                :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
              >
                {{ allowLabel }}
                <Kbd
                  meta
                  key-name="enter"
                  size="small"
                  aria-hidden="true"
                />
              </Button>
            </div></div
        ></PanelFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
```
