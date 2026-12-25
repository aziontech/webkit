<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import BarList, { type BarListItem } from '@aziontech/ui/bar-list'
  import Button from '@aziontech/ui/button'
  import type { ChartLabel, ChartSeries } from '@aziontech/ui/chart'
  import EmptyState from '@aziontech/ui/empty-state'
  import Hint from '@aziontech/ui/hint'
  import PageHeader from '@aziontech/ui/page-header'
  import Select from '@aziontech/ui/select'
  import StatTile from '@aziontech/ui/stat-tile'
  import type { TagSeverity } from '@aziontech/ui/tag'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, ref } from 'vue'

  import {
    sampleAttention,
    sampleCardChanges,
    sampleCategories,
    sampleCountries,
    sampleMatchedRequests,
    samplePeriodRange,
    sampleSourceIps,
    sampleSummary
  } from './dashboard-security.sample'
  import { runSecurityOption, securityCards, securityQuery } from './dashboard-security.security-cards'
  import { SECURITY_COPY, type SecurityCopy } from './dashboard-security.security-copy'
  import AttentionCard from './dashboard-security-attention-card.vue'
  import MatchedChart from './dashboard-security-matched-chart.vue'
  import SecurityCard from './dashboard-security-security-card.vue'
  import SecurityDialog from './dashboard-security-security-dialog.vue'
  import SourceIpSearch from './dashboard-security-source-ip-search.vue'

  /** The period every region reads. */
  export type SecurityPeriod = '1h' | '24h' | '7d' | '30d'
  /** The cards with a menu and an expanded view. */
  export type SecurityCardId = 'matched' | 'categories' | 'countries' | 'ips'

  /** One summary figure with its comparison. */
  export interface SecurityMetric {
    /** The figure; null shows a dash. */
    value: number | null
    /** Change against the previous period, in percent; null hides it. */
    delta: number | null
    /** The figure over the period, for the sparkline, null for an interval with no data. */
    trend: (number | null)[]
  }

  /** The three summary tiles. */
  export interface SecuritySummary {
    /** Requests blocked as attacks. */
    blocked: SecurityMetric
    /** Requests checked against the rules. */
    inspected: SecurityMetric
    /** Share of inspected requests blocked, in percent. */
    blockRate: SecurityMetric
  }

  /** The Matched requests chart over the period. */
  export interface SecurityMatchedRequests {
    /** One label per point of the x axis. */
    labels: ChartLabel[]
    /** The Blocked and Logged series. */
    series: ChartSeries[]
  }

  /** One row of the Top source IPs table. */
  export interface SecuritySourceIp {
    /** Stable key. */
    id: string
    /** The address. */
    remoteAddress: string
    /** Its network, with the AS number. */
    asn: string
    /** The country it came from. */
    country: string
    /** The attack category it matched most. */
    category: string
    /** Blocked requests from it in the period. */
    requests: number
  }

  /** One entry of the Needs attention list. */
  export interface SecurityAttentionEntry {
    /** Stable key. */
    id: string
    /** Icon class. */
    icon: string
    /** What needs a decision. */
    title: string
    /** The detail. */
    description: string
    /** Color of the tag. */
    severity: TagSeverity
    /** Short tag text. */
    tag: string
    /** The link that resolves it. */
    action: { label: string; href: string }
  }

  /** Change of each card's sum against the previous period, in percent. */
  export type SecurityCardChanges = Record<SecurityCardId, number>

  /** The start and end of the period, as ISO dates, used in the copied query. */
  export interface SecurityPeriodRange {
    /** Start of the period. */
    begin: string
    /** End of the period. */
    end: string
  }

  /** Copy that replaces the English defaults, key by key. */
  export type SecurityDashboardLabels = Partial<SecurityCopy>

  export interface SecurityDashboardProps {
    /** The three summary tiles. Left out, the sample renders. */
    summary?: SecuritySummary
    /** The Matched requests chart. Left out, the sample renders. */
    matchedRequests?: SecurityMatchedRequests
    /** Blocked requests by attack category. Left out, the sample renders. */
    categories?: BarListItem[]
    /** Blocked requests by country. Left out, the sample renders. */
    countries?: BarListItem[]
    /** The Top source IPs rows. Left out, the sample renders. */
    sourceIps?: SecuritySourceIp[]
    /** The Needs attention list. Left out, the sample renders. */
    attention?: SecurityAttentionEntry[]
    /** Change of each card's sum against the previous period. Left out, the sample renders. */
    changes?: SecurityCardChanges
    /** The start and end of the period. Left out, the sample renders. */
    range?: SecurityPeriodRange
    /** The period is loading. */
    loading?: boolean
    /** Why the period could not load; one danger alert under the heading shows it with Try again and every card shows a quiet band. */
    error?: string
    /** The Source IP search the dashboard opens with. */
    defaultSearch?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: SecurityDashboardLabels
  }

  const props = withDefaults(defineProps<SecurityDashboardProps>(), {
    summary: undefined,
    matchedRequests: undefined,
    categories: undefined,
    countries: undefined,
    sourceIps: undefined,
    attention: undefined,
    changes: undefined,
    range: undefined,
    loading: false,
    error: '',
    defaultSearch: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    retry: [event: MouseEvent]
  }>()

  const period = defineModel<SecurityPeriod>('period', { default: '24h' })

  const copy = computed<SecurityCopy>(() => ({ ...SECURITY_COPY, ...props.labels }))
  const cards = computed(() => securityCards(copy.value))

  const PLACEHOLDER_TREND: (number | null)[] = [null]
  const tileTrend = (trend?: (number | null)[]) => (trend?.length ? trend : PLACEHOLDER_TREND)
  const noMetric: SecurityMetric = { value: null, delta: null, trend: [] }
  const blocked = computed(() => props.loading || props.error !== '')
  const summary = computed<SecuritySummary>(
    () =>
      props.summary ??
      (blocked.value
        ? { blocked: noMetric, inspected: noMetric, blockRate: noMetric }
        : sampleSummary)
  )
  const matched = computed<SecurityMatchedRequests>(
    () =>
      props.matchedRequests ?? (blocked.value ? { labels: [], series: [] } : sampleMatchedRequests)
  )
  const categories = computed(() => props.categories ?? (blocked.value ? [] : sampleCategories))
  const countries = computed(() => props.countries ?? (blocked.value ? [] : sampleCountries))
  const sourceIps = computed(() => props.sourceIps ?? (blocked.value ? [] : sampleSourceIps))
  const attention = computed(() => props.attention ?? (blocked.value ? [] : sampleAttention))
  const changes = computed(() => props.changes ?? (blocked.value ? null : sampleCardChanges))
  const range = computed(() => props.range ?? samplePeriodRange)
  const empty = computed(
    () =>
      !blocked.value &&
      matched.value.series.length === 0 &&
      categories.value.length === 0 &&
      countries.value.length === 0 &&
      sourceIps.value.length === 0 &&
      attention.value.length === 0
  )

  const changeTag = (id: SecurityCardId) => {
    const change = changes.value?.[id]
    if (change === undefined) return null
    const rising = change > 0
    return {
      label: `${rising ? '+' : ''}${fixed(change, 2)}%`,
      severity: (rising ? 'danger' : 'success') as TagSeverity,
      icon: rising ? 'az az-arrow-up-right rtl:-scale-x-100' : 'az az-arrow-down-right'
    }
  }

  const periods = computed(() => [
    { value: '1h', label: copy.value.lastHour, comparison: copy.value.lastHourComparison },
    { value: '24h', label: copy.value.last24Hours, comparison: copy.value.last24HoursComparison },
    { value: '7d', label: copy.value.last7Days, comparison: copy.value.last7DaysComparison },
    { value: '30d', label: copy.value.last30Days, comparison: copy.value.last30DaysComparison }
  ])
  const periodLabel = (value: string) =>
    periods.value.find((entry) => entry.value === value)?.label ?? ''
  const currentPeriod = computed(
    () =>
      periods.value.find((entry) => entry.value === period.value) ?? {
        value: '24h',
        label: copy.value.last24Hours,
        comparison: copy.value.last24HoursComparison
      }
  )
  const periodComparison = computed(() => currentPeriod.value.comparison)
  const periodSlug = computed(() => currentPeriod.value.label.toLowerCase().replaceAll(' ', '-'))

  const { formatNumber } = useLocale()
  const fixed = (value: number, digits: number) =>
    formatNumber(value, { minimumFractionDigits: digits, maximumFractionDigits: digits })

  const formatCount = (value: number) =>
    formatNumber(value, { notation: 'compact', maximumFractionDigits: 1 })
  const formatPercent = (value: number) => `${fixed(value, value >= 10 ? 0 : 1)}%`

  const forms = computed(() => [
    { label: copy.value.formLine, value: 'line' },
    { label: copy.value.formBar, value: 'bar' }
  ])

  const form = ref('line')
  const activeIndex = ref<number | null>(null)
  const search = ref(props.defaultSearch)

  const seriesRows = (series: readonly ChartSeries[], axis: readonly ChartLabel[]) =>
    axis.map((label, index) => ({
      ts: label instanceof Date ? label.toISOString() : String(label),
      ...Object.fromEntries(series.map((entry) => [entry.id, entry.values[index] ?? '']))
    }))

  const cardRows: Record<SecurityCardId, () => object[]> = {
    matched: () => seriesRows(matched.value.series, matched.value.labels),
    categories: () => categories.value,
    countries: () => countries.value,
    ips: () => sourceIps.value
  }

  const expanded = ref(false)
  const expandedId = ref<SecurityCardId>('matched')

  const openExpanded = (id: SecurityCardId) => {
    expandedId.value = id
    expanded.value = true
  }

  const card = (id: SecurityCardId) => ({
    title: cards.value[id].label,
    hint: cards.value[id].description,
    change: changeTag(id),
    blocked: blocked.value,
    error: props.error
  })

  const onCardOption = (id: SecurityCardId, value: string | number) =>
    runSecurityOption(
      value,
      {
        query: securityQuery(cards.value[id], range.value),
        filename: `${id}-${periodSlug.value}.csv`,
        columns: cards.value[id].columns,
        rows: cardRows[id]
      },
      copy.value
    )

  const barCards = ['categories', 'countries'] as const
</script>

<template>
  <div
    data-block="dashboard/dashboard-security"
    class="@container/dashboard layout-boundary flex flex-1 flex-col"
  >
    <div class="layout-column flex min-h-full min-w-0 flex-1 flex-col gap-(--layout-group-gap)">
      <PageHeader
        :title="copy.title"
        :description="copy.description"
      >
        <template #actions>
          <Select
            :options="periods"
            v-model="period"
            size="medium"
            :display-value="periodLabel"
          >
            <Select.Trigger :aria-label="copy.period" />
            <Select.Content />
          </Select>
        </template>
      </PageHeader>
      <Alert
        v-if="error"
        severity="danger"
        :label="copy.loadError(error)"
        :action-label="copy.retry"
        data-testid="dashboard-security__error"
        @action="(event: MouseEvent) => emit('retry', event)"
      />
      <ul class="grid grid-cols-1 gap-(--spacing-md) @min-[40rem]/dashboard:grid-cols-3">
        <li class="flex min-w-0 flex-col">
          <StatTile
            :label="copy.requestsBlocked"
            :value="summary.blocked.value"
            :format-value="formatCount"
            :delta="summary.blocked.delta"
            :delta-label="periodComparison"
            inverse
            :trend="tileTrend(summary.blocked.trend)"
            :loading="loading"
            :error="error"
          >
            <template #aside>
              <Hint :content="copy.requestsBlockedHint" />
            </template>
          </StatTile>
        </li>
        <li class="flex min-w-0 flex-col">
          <StatTile
            :label="copy.requestsInspected"
            :value="summary.inspected.value"
            :format-value="formatCount"
            :delta="summary.inspected.delta"
            :delta-label="periodComparison"
            :trend="tileTrend(summary.inspected.trend)"
            :loading="loading"
            :error="error"
          >
            <template #aside>
              <Hint :content="copy.requestsInspectedHint" />
            </template>
          </StatTile>
        </li>
        <li class="flex min-w-0 flex-col">
          <StatTile
            :label="copy.blockRate"
            :value="summary.blockRate.value"
            :format-value="formatPercent"
            :delta="summary.blockRate.delta"
            :delta-label="periodComparison"
            inverse
            :trend="tileTrend(summary.blockRate.trend)"
            :loading="loading"
            :error="error"
          >
            <template #aside>
              <Hint :content="copy.blockRateHint" />
            </template>
          </StatTile>
        </li>
      </ul>
      <EmptyState
        v-if="empty"
        class="flex-1"
        :title="copy.emptyTitle"
        :description="copy.emptyDescription"
        icon="az az-shield"
        bordered
      >
        <template #actions>
          <Button
            :label="copy.addRuleSet"
            variant="primary"
            size="medium"
            icon="az az-plus"
            href="/security/rules"
          />
        </template>
      </EmptyState>
      <div
        v-else
        class="grid grid-cols-1 gap-(--spacing-md) [--chart-grid-columns:1] @min-[64rem]/dashboard:grid-cols-12 @min-[64rem]/dashboard:[--chart-grid-columns:12]"
      >
        <SecurityCard
          v-model:form="form"
          :span="8"
          v-bind="card('matched')"
          :forms="forms"
          :labels="labels"
          @expand="openExpanded('matched')"
          @select="(_event, value) => onCardOption('matched', value)"
        >
          <MatchedChart
            v-model:active-index="activeIndex"
            :matched="matched"
            :format-value="formatCount"
            :bar="form === 'bar'"
            :loading="loading"
            :labels="labels"
          />
        </SecurityCard>
        <AttentionCard
          :attention="attention"
          :blocked="blocked"
          :loading="loading"
          :error="error"
          :labels="labels"
        />
        <SecurityCard
          v-for="id in barCards"
          :key="id"
          :span="6"
          v-bind="card(id)"
          :labels="labels"
          @expand="openExpanded(id)"
          @select="(_event, value) => onCardOption(id, value)"
        >
          <BarList
            :items="id === 'categories' ? categories : countries"
            :format-value="formatCount"
            :empty-title="copy.noBlockedRequests"
            :loading="loading"
            :aria-label="cards[id].label"
          />
        </SecurityCard>
        <SecurityCard
          :span="12"
          v-bind="card('ips')"
          wide
          :labels="labels"
          @expand="openExpanded('ips')"
          @select="(_event, value) => onCardOption('ips', value)"
        >
          <SourceIpSearch
            v-model:search="search"
            :rows="sourceIps"
            :format-count="formatCount"
            :loading="loading"
            :labels="labels"
          />
        </SecurityCard>
      </div>
    </div>
    <SecurityDialog
      v-model:open="expanded"
      v-model:form="form"
      :card-id="expandedId"
      :matched="matched"
      :categories="categories"
      :countries="countries"
      :source-ips="sourceIps"
      :forms="forms"
      :format-count="formatCount"
      :labels="labels"
    />
  </div>
</template>
