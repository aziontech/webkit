<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import type { BarListItem } from '@aziontech/ui/bar-list'
  import Button from '@aziontech/ui/button'
  import Chart, { type ChartLabel, type ChartSeries } from '@aziontech/ui/chart'
  import ChartCard from '@aziontech/ui/chart-card'
  import Hint from '@aziontech/ui/hint'
  import IconButton from '@aziontech/ui/icon-button'
  import PageHeader from '@aziontech/ui/page-header'
  import PropertyFilter, { type PropertyFilterQuery } from '@aziontech/ui/property-filter'
  import Select from '@aziontech/ui/select'
  import StatTile from '@aziontech/ui/stat-tile'
  import StatTileGroup from '@aziontech/ui/stat-tile-group'
  import Tooltip from '@aziontech/ui/tooltip'
  import { matchesQuery } from '@aziontech/ui/use-collection'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, ref } from 'vue'

  import type { SecurityPeriod } from '../dashboard-security.vue'
  import {
    type ActorActivityRow,
    type ActorFigures,
    actorFigures,
    actorFilterProperties
  } from '../security-actors'
  import { SECURITY_COPY, type SecurityCopy } from '../security-copy'
  import ActorBarCard from './actor-bar-card.vue'
  import ActorRequestsCard from './actor-requests-card.vue'

  export interface ActorPageProps {
    /** The figure of each outcome tile. Left out, every tile reads as a dash. */
    figures?: ActorFigures
    /** One label per interval of Outcomes over time: a string, a number or a Date. */
    intervals?: ChartLabel[]
    /** The series of Outcomes over time, one per outcome id. Left out, the card shows its empty state. */
    outcomes?: ChartSeries[]
    /** Requests by actor, largest first; their names are the Actor options of the filter. */
    actors?: BarListItem[]
    /** Requests by category, largest first; their names are the Category options of the filter. */
    categories?: BarListItem[]
    /** Requests by destination host, largest first. */
    destinations?: BarListItem[]
    /** The Requests rows, newest first, filtered in the browser. Left out, the card shows its empty state. */
    rows?: ActorActivityRow[]
    /** The first load of the period; every card holds a skeleton. */
    loading?: boolean
    /** Why the period could not load, shown in an alert with Try again; the figures read as dashes. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<SecurityCopy>
  }

  const props = withDefaults(defineProps<ActorPageProps>(), {
    figures: () => ({}),
    intervals: () => [],
    outcomes: () => [],
    actors: () => [],
    categories: () => [],
    destinations: () => [],
    rows: () => [],
    loading: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    /** Try again was pressed in the error alert. */
    retry: [event: MouseEvent]
  }>()

  const period = defineModel<SecurityPeriod>('period', { default: '24h' })

  const copy = computed<SecurityCopy>(() => ({ ...SECURITY_COPY, ...props.labels }))
  const timeRanges = computed(() => [
    { value: '1h', label: copy.value.lastHour },
    { value: '24h', label: copy.value.last24Hours },
    { value: '7d', label: copy.value.last7Days },
    { value: '30d', label: copy.value.last30Days }
  ])
  const timeRangeLabel = (value: string) =>
    timeRanges.value.find((entry) => entry.value === value)?.label ?? value
  const emptyQuery = (): PropertyFilterQuery => ({ tokens: [], operation: 'and' })
  const query = ref<PropertyFilterQuery>(emptyQuery())
  const activeIndex = ref<number | null>(null)

  const { formatNumber } = useLocale()
  const formatCount = (value: number) =>
    formatNumber(value, { notation: 'compact', maximumFractionDigits: 1 })

  const searchFields = ['actor', 'outcome', 'category', 'destination']

  const filterProperties = computed(() =>
    actorFilterProperties(
      copy.value,
      props.actors.map((item) => item.name),
      props.categories.map((item) => item.name)
    )
  )

  const keeps = (key: string, value: string) => {
    const tokens = query.value.tokens.filter((token) => token.propertyKey === key)
    return (
      !tokens.length ||
      matchesQuery({ [key]: value }, { ...query.value, tokens }, filterProperties.value)
    )
  }

  const filtering = computed(() => query.value.tokens.length > 0)

  const filteredRows = computed(() =>
    props.rows.filter((row) => matchesQuery(row, query.value, filterProperties.value, searchFields))
  )

  const share = computed(() =>
    props.rows.length ? filteredRows.value.length / props.rows.length : 0
  )
  const outcomeIds: ReadonlySet<string> = new Set([
    'allowed',
    'blocked',
    'held',
    'approved',
    'denied'
  ])

  const tiles = computed(() =>
    actorFigures(copy.value).map((definition) => {
      const { value = null, delta = null } = props.figures[definition.id] ?? {}
      if (!filtering.value) return { ...definition, value, delta }
      if (value === null || !filteredRows.value.length)
        return { ...definition, value: null, delta: null }
      const excluded = outcomeIds.has(definition.id) && !keeps('outcome', definition.id)
      return {
        ...definition,
        value: excluded ? 0 : Math.round(value * share.value),
        delta: null
      }
    })
  )

  const scaled = (entry: ChartSeries): ChartSeries => ({
    ...entry,
    values: entry.values.map((value) => (value === null ? null : Math.round(value * share.value)))
  })

  const visibleOutcomes = computed<ChartSeries[]>(() => {
    if (!filtering.value) return props.outcomes
    if (!filteredRows.value.length) return []
    return props.outcomes.filter((entry) => keeps('outcome', entry.id)).map(scaled)
  })

  const narrow = (items: BarListItem[], keep: (item: BarListItem) => boolean) =>
    filtering.value ? (filteredRows.value.length ? items.filter(keep) : []) : items

  const visibleActors = computed(() =>
    narrow(props.actors, (item) => keeps('actor', String(item.id ?? item.name)))
  )
  const visibleCategories = computed(() =>
    narrow(props.categories, (item) => keeps('category', String(item.id ?? item.name)))
  )
  const visibleDestinations = computed(() =>
    narrow(props.destinations, (item) => keeps('destination', item.name))
  )

  const emptyTitle = computed(() =>
    filtering.value ? copy.value.noFilterMatchTitle : copy.value.noRequestsTitle
  )
  const emptyDescription = computed(() =>
    filtering.value ? copy.value.noFilterMatchDescription : copy.value.noRequestsDescription
  )

  const clearFilters = () => {
    query.value = emptyQuery()
  }
</script>

<template>
  <div
    data-block="dashboard/dashboard-security"
    class="@container/dashboard layout-boundary"
  >
    <div class="layout-column flex flex-col gap-(--layout-group-gap)">
      <PageHeader
        :title="copy.activityTitle"
        :description="copy.activityDescription"
      >
        <template #actions>
          <div class="shrink-0">
            <Select
              :options="timeRanges"
              variant="ghost"
              v-model="period"
              size="medium"
              :display-value="timeRangeLabel"
            >
              <Select.Trigger :aria-label="copy.timeRange" />
              <Select.Content />
            </Select>
          </div>
          <Tooltip
            :content="copy.refresh"
            class="shrink-0"
          >
            <IconButton
              icon="az az-refresh"
              variant="outline"
              size="medium"
              :aria-label="copy.refresh"
              @click="(event: MouseEvent) => emit('refresh', event)"
            />
          </Tooltip>
        </template>
      </PageHeader>
      <Alert
        v-if="error"
        severity="danger"
        :label="copy.loadError(error)"
        :action-label="copy.retry"
        data-testid="actor-page__error"
        @action="(event: MouseEvent) => emit('retry', event)"
      />

      <section
        :aria-label="copy.filters"
        class="flex min-w-0 items-start gap-(--layout-group-gap)"
      >
        <div class="flex min-w-0 grow">
          <PropertyFilter
            v-model:query="query"
            :properties="filterProperties"
            :total-count="filteredRows.length"
            :show-clear="filteredRows.length > 0"
            :placeholder="copy.filterRequests"
            :aria-label="copy.filterRequests"
          />
        </div>
      </section>

      <StatTileGroup :aria-label="copy.outcomes">
        <StatTile
          v-for="figure in tiles"
          :key="figure.id"
          :label="figure.label"
          :value="figure.value"
          :format-value="formatCount"
          :delta="figure.delta"
          :delta-label="copy.activityComparison"
          :inverse="figure.inverse"
          :loading="loading"
          :error="error"
        >
          <template #aside>
            <Hint :content="figure.description" />
          </template>
        </StatTile>
      </StatTileGroup>

      <div
        class="grid grid-cols-1 gap-(--spacing-md) [--chart-grid-columns:1] @min-[64rem]/dashboard:grid-cols-12 @min-[64rem]/dashboard:[--chart-grid-columns:12]"
      >
        <ChartCard :span="12">
          <ChartCard.Header>
            <span class="inline-flex min-w-0 flex-1 items-center gap-(--spacing-2xs)">
              <ChartCard.Title class="grow-0">{{ copy.outcomesOverTime }}</ChartCard.Title>
              <Hint :content="copy.outcomesOverTimeHint" />
            </span>
          </ChartCard.Header>
          <ChartCard.Content>
            <div
              v-if="error"
              data-slot="unavailable-band"
              aria-hidden="true"
              class="h-12 w-full rounded-(--shape-control) bg-(--bg-placeholder)"
            />
            <Chart
              v-else
              v-model:active-index="activeIndex"
              :series="visibleOutcomes"
              :labels="intervals"
              :loading="loading"
              :format-value="formatCount"
              :empty-title="emptyTitle"
              :empty-description="emptyDescription"
            >
              <template
                v-if="filtering"
                #empty-actions
              >
                <Button
                  :label="copy.clearFilters"
                  variant="outline"
                  size="small"
                  @click="clearFilters"
                />
              </template>
              <Chart.Grid />
              <Chart.Axis type="y" />
              <Chart.Axis type="x" />
              <Chart.Bar stacked />
              <Chart.Crosshair />
              <Chart.Tooltip />
              <Chart.Legend total />
            </Chart>
          </ChartCard.Content>
        </ChartCard>

        <ActorBarCard
          :title="copy.actors"
          :hint="copy.actorsHint"
          :items="visibleActors"
          :format-value="formatCount"
          :empty-title="emptyTitle"
          :list-label="copy.actorsList"
          :loading="loading"
          :error="error"
        />
        <ActorBarCard
          :title="copy.categories"
          :hint="copy.categoriesHint"
          :items="visibleCategories"
          :format-value="formatCount"
          :color="2"
          :empty-title="emptyTitle"
          :list-label="copy.categoriesList"
          :loading="loading"
          :error="error"
        />
        <ActorBarCard
          :title="copy.destinations"
          :hint="copy.destinationsHint"
          :items="visibleDestinations"
          :format-value="formatCount"
          :color="3"
          :empty-title="emptyTitle"
          :list-label="copy.destinationsList"
          :loading="loading"
          :error="error"
        />

        <ActorRequestsCard
          :rows="filteredRows"
          :filtering="filtering"
          :loading="loading"
          :error="error"
          :labels="labels"
          @clear="clearFilters"
        />
      </div>
    </div>
  </div>
</template>
