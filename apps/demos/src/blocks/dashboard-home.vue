<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import { computed } from 'vue'

  import { homeMetricDefinitions, MAX_HOME_TILES } from './dashboard-home.home-metrics'
  import {
    sampleApplications,
    sampleDomains,
    sampleMetrics,
    sampleRecents,
    sampleUserName,
    sampleWorkloads
  } from './dashboard-home.sample'
  import HomeFirstAccess from './dashboard-home-home-first-access.vue'
  import HomePanels from './dashboard-home-home-panels.vue'
  import HomeUsageBand from './dashboard-home-home-usage-band.vue'

  /** A tile of the usage band: the four default ids, or the id of a tile passed in tiles. */
  export type HomeDashboardMetricId =
    'data-transferred' | 'requests-per-second' | 'bandwidth-saving' | 'data-offload' | (string & {})

  /** The fixed part of one usage tile: what it measures, not its figure. */
  export interface HomeDashboardTile {
    /** The key its figure goes under in metrics. */
    id: HomeDashboardMetricId
    /** The tile label, in sentence case. */
    label: string
    /** The unit after the figure. */
    unit: string
    /** One sentence that defines the figure, shown in the tile's Hint. */
    hint: string
  }

  /** The measured part of one usage tile. */
  export interface HomeDashboardMetric {
    /** The figure in the tile's unit; null reads as a dash. */
    value: number | null
    /** Change against the previous window, in percent; null hides the delta. */
    delta: number | null
  }

  /** The usage figures by tile; a tile left out reads as a dash. */
  export type HomeDashboardMetrics = Partial<Record<HomeDashboardMetricId, HomeDashboardMetric>>

  /** One row of a resource panel. */
  export interface HomeDashboardResource {
    /** Stable key. */
    id: string
    /** Display name. */
    name: string
    /** The resource page the whole row links to. */
    href: string
    /** The kind of resource, shown before the name in Recents. */
    typeLabel?: string
    /** Icon class of the resource's product, shown before the name. Left out, the panel's product icon renders. The Recents panel always shows its history icon. */
    icon?: string
  }

  /** The availability answer for a domain the reader typed. */
  export interface HomeDashboardDomainAvailability {
    /** The domain the answer is for. */
    name: string
    /** True when the domain is taken. */
    registered: boolean
  }

  export interface HomeDashboardProps {
    /** First name in the greeting. Left out, the sample name renders. */
    userName?: string
    /** Time-of-day greeting before the name. */
    greeting?: string
    /** The usage band tiles, in order: four or five. Left out, Data transferred, Requests per second, Bandwidth saving and Data offload; tiles past the fifth are not drawn. */
    tiles?: HomeDashboardTile[]
    /** The usage band figures. Left out, the sample renders. */
    metrics?: HomeDashboardMetrics
    /** What every usage delta compares against, read beside it. */
    comparison?: string
    /** Rows of the Workloads panel. */
    workloads?: HomeDashboardResource[]
    /** Rows of the Applications panel. */
    applications?: HomeDashboardResource[]
    /** Rows of the Domains panel. */
    domains?: HomeDashboardResource[]
    /** Rows of the Recents panel, most recent first. */
    recents?: HomeDashboardResource[]
    /** Answer to the last check-domain event; the first-access screen shows it once its name matches the field. */
    domainAvailability?: HomeDashboardDomainAvailability
    /** The domain check is in flight; the popover shows Checking until it ends with a matching answer. */
    checkingDomain?: boolean
    /** Home's data is loading; the tiles and the panels hold a skeleton. */
    loading?: boolean
    /** Why Home's data could not load; the usage band and every panel show it in a danger alert with Retry. */
    error?: string
  }

  const props = withDefaults(defineProps<HomeDashboardProps>(), {
    userName: undefined,
    greeting: 'Good morning',
    tiles: undefined,
    metrics: undefined,
    comparison: 'vs previous 24 hours',
    workloads: undefined,
    applications: undefined,
    domains: undefined,
    recents: undefined,
    domainAvailability: undefined,
    checkingDomain: false,
    loading: false,
    error: ''
  })

  const emit = defineEmits<{
    retry: [event: MouseEvent]
    'create-project': [event: MouseEvent]
    'check-domain': [event: Event, name: string]
    'register-domain': [event: MouseEvent, name: string]
    'copy-prompt': [event: MouseEvent]
  }>()

  defineSlots<{
    /** A page section under the resource panels, such as a traffic dashboard. Filled, Home scrolls as one page instead of fitting the viewport. */
    default(): unknown
  }>()

  type PanelKey = 'workloads' | 'applications' | 'domains' | 'recents'

  const panelDefinitions: {
    key: PanelKey
    label: string
    path: string
    recent: boolean
    icon: string
  }[] = [
    {
      key: 'workloads',
      label: 'Workloads',
      path: '/workloads',
      recent: false,
      icon: 'az az-workloads'
    },
    {
      key: 'applications',
      label: 'Applications',
      path: '/applications',
      recent: false,
      icon: 'az az-applications'
    },
    { key: 'domains', label: 'Domains', path: '', recent: false, icon: 'az az-domains' },
    { key: 'recents', label: 'Recents', path: '', recent: true, icon: 'az az-history' }
  ]

  const failed = computed(() => props.error !== '')
  const blank = computed(() => props.loading || failed.value)
  const fallback = <T,>(value: T | undefined, sample: T, empty: T): T =>
    value ?? (blank.value ? empty : sample)

  const name = computed(() => props.userName ?? sampleUserName)
  const metricValues = computed(() => fallback(props.metrics, sampleMetrics, {}))
  const tiles = computed(() =>
    (props.tiles ?? homeMetricDefinitions).slice(0, MAX_HOME_TILES).map((definition) => ({
      ...definition,
      ...(metricValues.value[definition.id] ?? { value: null, delta: null })
    }))
  )

  const lists = computed<Record<PanelKey, HomeDashboardResource[]>>(() => ({
    workloads: fallback(props.workloads, sampleWorkloads, []),
    applications: fallback(props.applications, sampleApplications, []),
    domains: fallback(props.domains, sampleDomains, []),
    recents: fallback(props.recents, sampleRecents, [])
  }))
  const panels = computed(() =>
    panelDefinitions.map((definition) => ({
      ...definition,
      resources: lists.value[definition.key]
    }))
  )
  const firstAccess = computed(
    () => !blank.value && Object.values(lists.value).every((list) => list.length === 0)
  )
</script>

<template>
  <div
    v-if="!firstAccess"
    data-layout-fill
    class="layout-column layout-boundary relative flex h-dvh flex-col justify-center-safe overflow-y-auto xl:justify-start"
  >
    <header class="flex items-center">
      <h1 class="text-title-md text-(--text-muted)">
        {{ greeting }},
        <span class="text-(--text-default)">{{ name }}</span>
      </h1>
    </header>
    <Alert
      v-if="error"
      severity="danger"
      :label="`Couldn't load your usage and resources. ${error}`"
      action-label="Retry"
      data-testid="dashboard-home__error"
      class="mt-(--layout-group-gap)"
      @action="(event: MouseEvent) => emit('retry', event)"
    />

    <div
      :data-fit="$slots['default'] ? null : ''"
      class="layout-section-start flex flex-col gap-(--layout-boundary-start) xl:data-[fit]:min-h-0 xl:data-[fit]:flex-1"
    >
      <HomeUsageBand
        :tiles="tiles"
        :comparison="comparison"
        :loading="loading"
        :error="error"
      />
      <HomePanels
        :panels="panels"
        :loading="loading"
        :error="error"
      />
    </div>
    <div
      v-if="$slots['default']"
      data-testid="dashboard-home__section"
      class="layout-section-start min-w-0 shrink-0"
    >
      <slot />
    </div>
  </div>

  <HomeFirstAccess
    v-else
    :greeting="greeting"
    :name="name"
    :domain-availability="domainAvailability"
    :checking-domain="checkingDomain"
    @create-project="(event) => emit('create-project', event)"
    @check-domain="(event, value) => emit('check-domain', event, value)"
    @register-domain="(event, value) => emit('register-domain', event, value)"
    @copy-prompt="(event) => emit('copy-prompt', event)"
  />
</template>
