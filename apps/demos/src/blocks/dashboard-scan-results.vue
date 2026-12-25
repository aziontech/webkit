<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import BarList, { type BarListItem } from '@aziontech/ui/bar-list'
  import type { ChartSeries } from '@aziontech/ui/chart'
  import ChartCard from '@aziontech/ui/chart-card'
  import DonutChart from '@aziontech/ui/donut-chart'
  import EmptyState from '@aziontech/ui/empty-state'
  import Hint from '@aziontech/ui/hint'
  import IconButton from '@aziontech/ui/icon-button'
  import PageHeader from '@aziontech/ui/page-header'
  import type { PropertyFilterQuery } from '@aziontech/ui/property-filter'
  import StatTile from '@aziontech/ui/stat-tile'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import { sampleSources, sampleSubmissions, sampleSummary, sampleVerdictSplit } from './dashboard-scan-results.sample'
  import { scanFigures, scanQuery } from './dashboard-scan-results.scan-results-config'
  import { SCAN_RESULTS_COPY, type ScanResultsCopy } from './dashboard-scan-results.scan-results-copy'
  import HeldFlaggedCard from './dashboard-scan-results-held-flagged-card.vue'
  import SubmissionsTable from './dashboard-scan-results-submissions-table.vue'

  /** The verdict an item received; pending while its analysis runs. */
  export type ScanResultsVerdict = 'clean' | 'suspicious' | 'flagged' | 'pending'
  /** Where an item came from. */
  export type ScanResultsSource = 'inline' | 'api' | 'upload' | 'scheduled'

  /** One row of the Submissions table. */
  export interface ScanResultsSubmission {
    /** Stable key. */
    id: string
    /** File name. */
    name: string
    /** The verdict it received. */
    verdict: ScanResultsVerdict
    /** What the analysis classified it as; a dash while pending. */
    category: string
    /** Risk score from 0 to 100; null while pending. */
    score: number | null
    /** File type in words. */
    type: string
    /** Size in bytes. */
    size: number
    /** Where it came from. */
    source: ScanResultsSource
    /** Who sent it first. */
    submitter: string
    /** When it was seen last, as an ISO 8601 date and time in UTC; the table formats it for the reader's locale. */
    lastSeen: string
  }

  /** The figures of the summary tiles and the Held and flagged card. */
  export interface ScanResultsSummary {
    /** Items sent for analysis in the period. */
    submitted: number
    /** Items waiting for a verdict now. */
    analyzing: number
    /** Items submitted in the last 24 hours. */
    last24h: number
    /** Items flagged as harmful. */
    flagged: number
    /** Deliveries held for a verdict now. */
    held: number
    /** Deliveries held in the last 24 hours. */
    heldLast24h: number
    /** Early delivery alerts nobody has reviewed. */
    alertsOpen: number
    /** Every early delivery alert in the period. */
    alertsTotal: number
  }

  /** Copy that replaces the English defaults, key by key. */
  export type ScanResultsDashboardLabels = Partial<ScanResultsCopy>

  export interface ScanResultsDashboardProps {
    /** The summary figures. Left out, the sample renders. */
    summary?: ScanResultsSummary
    /** One donut slice per verdict. Left out, the sample renders. */
    verdictSplit?: ChartSeries[]
    /** One bar per source. Left out, the sample renders. */
    sources?: BarListItem[]
    /** The Submissions rows, filtered in the browser; pass an empty list when none exists. Left out, the sample renders. */
    submissions?: ScanResultsSubmission[]
    /** The period is loading. */
    loading?: boolean
    /** Why the period could not load; one danger alert under the heading shows it with Try again and every card shows a quiet band. */
    error?: string
    /** The Submissions search the dashboard opens with. */
    defaultSearch?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: ScanResultsDashboardLabels
  }

  const props = withDefaults(defineProps<ScanResultsDashboardProps>(), {
    summary: undefined,
    verdictSplit: undefined,
    sources: undefined,
    submissions: undefined,
    loading: false,
    error: '',
    defaultSearch: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
    'view-held': [event: MouseEvent]
    'view-alerts': [event: MouseEvent]
  }>()

  const query = defineModel<PropertyFilterQuery>('query')
  if (!query.value) query.value = scanQuery(props.defaultSearch)

  const activeQuery = computed({
    get: () => query.value ?? scanQuery(''),
    set: (next) => {
      query.value = next
    }
  })

  const copy = computed<ScanResultsCopy>(() => ({ ...SCAN_RESULTS_COPY, ...props.labels }))
  const figures = computed(() => scanFigures(copy.value))

  const blocked = computed(() => props.loading || props.error !== '')
  const summary = computed<ScanResultsSummary | null>(
    () => props.summary ?? (blocked.value ? null : sampleSummary)
  )
  const verdictSplit = computed(
    () => props.verdictSplit ?? (blocked.value ? [] : sampleVerdictSplit)
  )
  const sourceItems = computed(() => props.sources ?? (blocked.value ? [] : sampleSources))
  const submissions = computed(() => props.submissions ?? (blocked.value ? [] : sampleSubmissions))

  const { formatNumber } = useLocale()

  const formatCount = (value: number) => formatNumber(value)

  const formatCompact = (value: number) =>
    formatNumber(value, { notation: 'compact', maximumFractionDigits: 1 })
</script>

<template>
  <div
    data-block="dashboard/dashboard-scan-results"
    class="@container/dashboard layout-boundary flex flex-1 flex-col"
  >
    <div class="layout-column flex min-h-full flex-1 flex-col gap-(--layout-group-gap)">
      <PageHeader
        :title="copy.title"
        :description="copy.description"
      >
        <template #actions>
          <IconButton
            icon="az az-refresh"
            variant="outline"
            size="medium"
            :aria-label="copy.refresh"
            @click="(event: MouseEvent) => emit('refresh', event)"
          />
        </template>
      </PageHeader>
      <Alert
        v-if="error"
        severity="danger"
        :label="copy.loadError(error)"
        :action-label="copy.retry"
        data-testid="dashboard-scan-results__error"
        @action="(event: MouseEvent) => emit('retry', event)"
      />

      <section :aria-label="copy.summary">
        <ul
          class="grid grid-cols-1 gap-(--spacing-md) @min-[40rem]/dashboard:grid-cols-2 @min-[64rem]/dashboard:grid-cols-3 @min-[80rem]/dashboard:grid-cols-6"
        >
          <li
            v-for="figure in figures"
            :key="figure.key"
            class="flex min-w-0 flex-col"
          >
            <StatTile
              :label="figure.label"
              :value="error ? null : (summary?.[figure.key] ?? null)"
              :format-value="formatCompact"
              :loading="loading"
              :error="error"
            >
              <template #aside>
                <Hint :content="figure.description" />
              </template>
            </StatTile>
          </li>
        </ul>
      </section>

      <div
        class="grid grid-cols-1 items-stretch gap-(--spacing-md) [--chart-grid-columns:1] @min-[64rem]/dashboard:grid-cols-12 @min-[64rem]/dashboard:[--chart-grid-columns:12]"
      >
        <ChartCard :span="4">
          <ChartCard.Header>
            <span class="inline-flex min-w-0 items-center gap-(--spacing-2xs)">
              <ChartCard.Title>{{ copy.verdicts }}</ChartCard.Title>
              <Hint :content="copy.verdictsHint" />
            </span>
          </ChartCard.Header>
          <ChartCard.Content>
            <div
              v-if="error"
              data-slot="unavailable-band"
              aria-hidden="true"
              class="h-12 w-full rounded-(--shape-control) bg-(--bg-placeholder)"
            />
            <DonutChart
              v-else
              :series="verdictSplit"
              :format-value="formatCompact"
              size="small"
              :total-label="copy.verdictsTotal"
              :empty-title="copy.verdictsEmptyTitle"
              :empty-description="copy.verdictsEmptyDescription"
              :loading="loading"
              :aria-label="copy.verdicts"
            />
          </ChartCard.Content>
        </ChartCard>

        <ChartCard :span="4">
          <ChartCard.Header>
            <span class="inline-flex min-w-0 items-center gap-(--spacing-2xs)">
              <ChartCard.Title>{{ copy.sources }}</ChartCard.Title>
              <Hint :content="copy.sourcesHint" />
            </span>
          </ChartCard.Header>
          <ChartCard.Content>
            <div
              v-if="error"
              data-slot="unavailable-band"
              aria-hidden="true"
              class="h-12 w-full rounded-(--shape-control) bg-(--bg-placeholder)"
            />
            <BarList
              v-else
              :items="sourceItems"
              :format-value="formatCompact"
              :empty-title="copy.sourcesEmptyTitle"
              :loading="loading"
              :aria-label="copy.sources"
            />
          </ChartCard.Content>
        </ChartCard>

        <HeldFlaggedCard
          :summary="summary"
          :loading="loading"
          :error="error"
          :format-count="formatCount"
          :labels="labels"
          @view-held="(event: MouseEvent) => emit('view-held', event)"
          @view-alerts="(event: MouseEvent) => emit('view-alerts', event)"
        />
      </div>

      <section
        id="submissions"
        tabindex="-1"
        :aria-label="copy.submissions"
        :data-empty="(!blocked && !submissions.length) || undefined"
        class="flex min-h-0 flex-col outline-none data-[empty]:flex-1"
      >
        <ChartCard
          :span="12"
          class="flex-1"
        >
          <ChartCard.Header>
            <span class="inline-flex min-w-0 items-center gap-(--spacing-2xs)">
              <ChartCard.Title>{{ copy.submissions }}</ChartCard.Title>
              <Hint :content="copy.submissionsHint" />
            </span>
          </ChartCard.Header>
          <ChartCard.Content>
            <div
              v-if="error"
              data-slot="unavailable-band"
              aria-hidden="true"
              class="h-12 w-full rounded-(--shape-control) bg-(--bg-placeholder)"
            />
            <SubmissionsTable
              v-else-if="loading || submissions.length"
              v-model:query="activeQuery"
              :submissions="submissions"
              :loading="loading"
              :labels="labels"
            />
            <EmptyState
              :heading-level="3"
              v-else
              size="small"
              class="flex-1"
              icon="az az-file"
              :title="copy.submissionsEmptyTitle"
              :description="copy.submissionsEmptyDescription"
            />
          </ChartCard.Content>
        </ChartCard>
      </section>
    </div>
  </div>
</template>
