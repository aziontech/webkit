<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import DataTable, { type TableColumn, type TableExposed } from '@aziontech/ui/data-table'
  import Field from '@aziontech/ui/field'
  import IconButton from '@aziontech/ui/icon-button'
  import ListState from '@aziontech/ui/list-state'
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

  import { sampleMatches } from './view-waf-tuning.sample'
  import { WAF_TUNING_COPY, type WafTuningCopy } from './view-waf-tuning.waf-tuning-copy'
  import AllowDialog from './view-waf-tuning-allow-dialog.vue'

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

  /** The page's copy; any key replaces the English default. */
  export type WafTuningLabels = Partial<WafTuningCopy>

  export interface WafTuningProps {
    /** The matched rules for the range. Pass an empty list for a rule set with no match yet. Left out, the sample renders. */
    matches?: WafTuningMatch[]
    /** The matches are loading: the settings and actions disable and the table shows skeleton rows. */
    loading?: boolean
    /** Why the matches could not load; a danger alert with Try again takes the table's place. */
    error?: string
    /** Rule ids checked when the block opens. */
    defaultSelectedKeys?: string[]
    /** Opens the allow dialog on the checked rules when the block opens. */
    defaultOpen?: boolean
    /** The reason the allow dialog opens with, as a failed submit keeps it. */
    defaultReason?: string
    /** The free-text filter the table opens with. */
    defaultSearch?: string
    /** The allow request is in flight: the dialog locks and Allow rules spins. */
    allowing?: boolean
    /** Why the allowed rules were not created, shown at the top of the dialog. */
    allowError?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: WafTuningLabels
  }

  const props = withDefaults(defineProps<WafTuningProps>(), {
    matches: undefined,
    loading: false,
    error: '',
    defaultSelectedKeys: () => [],
    defaultOpen: false,
    defaultReason: '',
    defaultSearch: '',
    allowing: false,
    allowError: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
    allow: [event: Event, payload: WafTuningAllowPayload]
  }>()

  const range = defineModel<WafTuningRange>('range', { default: '24h' })

  const copy = computed<WafTuningCopy>(() => ({ ...WAF_TUNING_COPY, ...props.labels }))

  const ranges = computed<{ value: WafTuningRange; label: string; noun: string }[]>(() => [
    { value: '1h', label: copy.value.rangeLastHour, noun: copy.value.rangeLastHourNoun },
    { value: '24h', label: copy.value.rangeLast24Hours, noun: copy.value.rangeLast24HoursNoun },
    { value: '7d', label: copy.value.rangeLast7Days, noun: copy.value.rangeLast7DaysNoun }
  ])
  const WIDEST_RANGE: WafTuningRange = '7d'
  const canWiden = computed(() => range.value !== WIDEST_RANGE)

  const columns = computed<TableColumn[]>(() => [
    {
      accessorKey: 'ruleId',
      header: copy.value.columnRuleId,
      sortable: true,
      principal: true,
      hideable: false,
      minWidth: 64
    },
    {
      accessorKey: 'hits',
      header: copy.value.columnHits,
      sortable: true,
      align: 'end',
      minWidth: 96
    },
    { accessorKey: 'threat', header: copy.value.columnThreat, grow: 2 },
    { accessorKey: 'ips', header: copy.value.columnIps, minWidth: 176 },
    { accessorKey: 'countries', header: copy.value.columnCountries, minWidth: 176 },
    { accessorKey: 'paths', header: copy.value.columnPaths, minWidth: 176 }
  ])

  const source = computed<WafTuningMatch[]>(
    () => props.matches ?? (props.loading || props.error ? [] : sampleMatches)
  )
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

  const rangeLabel = (value: string) =>
    ranges.value.find((item) => item.value === value)?.label ?? ''
  const rangeNoun = (value: string) => ranges.value.find((item) => item.value === value)?.noun ?? ''

  const rows = computed(() => source.value.filter((row) => row.hits >= threshold.value))
  const selected = computed(() =>
    source.value.filter((row) => selectedKeys.value.includes(row.ruleId))
  )
  const pathCount = computed(() => selected.value.reduce((sum, row) => sum + row.paths.length, 0))
  const { formatNumber } = useLocale()

  const tuningTableEl = ref<TableExposed<WafTuningMatch> | null>(null)
  const resultsEl = ref<HTMLElement | null>(null)
  const exportCsv = () => tuningTableEl.value?.exportCsv({ filename: 'waf-tuning.csv' })

  const allowOpen = ref(props.defaultOpen)

  const requestedPaths = ref(0)

  const allow = (event: Event, reason: string) => {
    requestedPaths.value = pathCount.value
    emit('allow', event, { matches: [...selected.value], reason })
  }

  watch(
    () => props.allowing,
    (now, before) => {
      if (!before || now || props.allowError) return
      const created = requestedPaths.value || pathCount.value
      requestedPaths.value = 0
      allowOpen.value = false
      selectedKeys.value = []
      setTimeout(() => resultsEl.value?.focus(), 0)
      toast.success(copy.value.allowedToast(created), {
        description: copy.value.allowedToastDescription
      })
    }
  )
  const distinct = (values: string[]) =>
    [...new Set(values)]
      .sort((a, b) => a.localeCompare(b))
      .map((value) => ({ value, label: value }))
  const filterProperties = computed<FilteringProperty[]>(() => [
    { key: 'ruleId', label: copy.value.columnRuleId },
    {
      key: 'threat',
      label: copy.value.columnThreat,
      options: distinct(source.value.map((row) => row.threat))
    },
    { key: 'hits', label: copy.value.columnHits, type: 'number' },
    { key: 'ips', label: copy.value.filterIp },
    {
      key: 'countries',
      label: copy.value.filterCountry,
      options: distinct(source.value.flatMap((row) => row.countries))
    },
    { key: 'paths', label: copy.value.filterPath }
  ])
  const matchingRows = computed(() =>
    rows.value.filter((row) =>
      matchesQuery(
        row,
        query.value,
        filterProperties.value,
        columns.value.flatMap((column) => column.accessorKey ?? [])
      )
    )
  )
  const empty = computed<boolean>(
    () => noMatches.value || (!props.loading && !matchingRows.value.length)
  )
</script>

<template>
  <div
    data-block="view/view-waf-tuning"
    class="layout-boundary flex flex-1 flex-col"
  >
    <div class="layout-column flex min-h-full flex-1 flex-col">
      <PageHeader
        :title="copy.title"
        :description="copy.description"
        size="small"
      >
        <template #actions>
          <Button
            :label="copy.downloadCsv"
            icon="az az-download"
            variant="outline"
            size="medium"
            :disabled="!matchingRows.length || loading || loadFailed"
            @click="exportCsv"
          />
          <Button
            :label="selected.length ? copy.allowSelectedCount(selected.length) : copy.allowSelected"
            icon="az az-check"
            variant="outline"
            size="medium"
            :disabled="!selected.length || loading || loadFailed"
            @click="allowOpen = true"
          />
        </template>
      </PageHeader>

      <section
        ref="resultsEl"
        tabindex="-1"
        class="layout-section-start flex min-w-0 flex-1 flex-col gap-(--layout-group-gap) pb-(--layout-boundary-end) outline-none"
        :aria-label="copy.resultsAriaLabel"
      >
        <div class="flex min-w-0 flex-wrap items-end gap-(--spacing-sm)">
          <div class="w-full sm:w-48">
            <Field>
              <Field.Label>{{ copy.timeRange }}</Field.Label>
              <Select
                :options="ranges"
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
              <Field.Label>{{ copy.minimumHits }}</Field.Label>
              <NumberInput
                v-model="threshold"
                size="medium"
                :min="0"
                :disabled="loading || loadFailed || noMatches"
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
              :disabled="loading || loadFailed || noMatches"
              :placeholder="copy.searchPlaceholder"
              :aria-label="copy.searchAriaLabel"
              class="w-full"
            />
          </div>
          <div class="flex shrink-0 items-center gap-(--spacing-xs)">
            <Tooltip :content="copy.refresh">
              <IconButton
                icon="az az-refresh"
                variant="outline"
                size="medium"
                :aria-label="copy.refreshAriaLabel"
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
          :action-label="copy.retry"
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
              <div
                v-if="noMatches"
                class="flex flex-1 flex-col justify-center"
              >
                <ListState
                  size="medium"
                  :count="0"
                  filtered
                  :no-match="copy.noMatchesTitle(rangeNoun(range))"
                  :no-match-description="copy.noMatchesDescription(rangeNoun(range), canWiden)"
                >
                  <template
                    v-if="canWiden"
                    #no-match-actions
                  >
                    <Button
                      :label="copy.showRange(rangeNoun(WIDEST_RANGE))"
                      variant="secondary"
                      size="small"
                      @click="range = WIDEST_RANGE"
                    />
                  </template>
                </ListState>
              </div>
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
                  <span class="min-w-0 truncate tabular-nums"><bdi>{{ value }}</bdi></span>
                </template>
                <template #cell-hits="{ value }">
                  <span class="tabular-nums"><bdi>{{ formatNumber(value) }}</bdi></span>
                </template>
                <template #cell-ips="{ value }">
                  <TableCellTags
                    :items="value"
                    :noun="copy.ipNoun"
                  />
                </template>
                <template #cell-countries="{ value }">
                  <TableCellTags
                    :items="value"
                    :noun="copy.countryNoun"
                  />
                </template>
                <template #cell-paths="{ value }">
                  <TableCellTags
                    :items="value"
                    :noun="copy.pathNoun"
                  />
                </template>
                <template #empty>
                  <ListState
                    size="medium"
                    :count="matchingRows.length"
                    filtered
                    :no-match="filtered ? copy.noMatchingRulesTitle : copy.belowMinimumTitle"
                    :no-match-description="
                      filtered
                        ? copy.noMatchingRulesDescription
                        : copy.belowMinimumDescription(
                            formatNumber(threshold),
                            rangeNoun(range),
                            canWiden
                          )
                    "
                  >
                    <template
                      v-if="filtered"
                      #no-match-actions
                    >
                      <Button
                        :label="copy.clearFilters"
                        variant="secondary"
                        size="small"
                        @click="clearFilters"
                      />
                    </template>
                  </ListState>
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
      :labels="labels"
      @allow="allow"
    />
  </div>
</template>
