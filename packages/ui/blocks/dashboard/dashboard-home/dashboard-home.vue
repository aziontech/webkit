<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import { computed } from 'vue'

  import { homeMetricDefinitions, MAX_HOME_TILES } from './home-metrics'
  import HomeFirstAccess from './parts/home-first-access.vue'
  import HomePanels from './parts/home-panels.vue'
  import HomeUsageBand from './parts/home-usage-band.vue'
  import {
    sampleDomains,
    sampleMetrics,
    sampleProjects,
    sampleRecents,
    sampleResources,
    sampleUserName
  } from './sample'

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
    /** Icon class of the project preset, shown before the name in Projects. */
    presetIcon?: string
    /** Name of the project preset, the icon's title. */
    presetLabel?: string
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
    /** Rows of the Projects panel. */
    projects?: HomeDashboardResource[]
    /** Rows of the Resources panel. */
    resources?: HomeDashboardResource[]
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
    projects: undefined,
    resources: undefined,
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

  const agentSetup = defineModel<boolean>('agentSetup', { default: true })

  type PanelKey = 'projects' | 'resources' | 'domains' | 'recents'

  const panelDefinitions: {
    key: PanelKey
    label: string
    path: string
    recent: boolean
    marked: boolean
  }[] = [
    { key: 'projects', label: 'Projects', path: '/projects', recent: false, marked: true },
    { key: 'resources', label: 'Resources', path: '/resources', recent: false, marked: false },
    { key: 'domains', label: 'Domains', path: '', recent: false, marked: false },
    { key: 'recents', label: 'Recents', path: '', recent: true, marked: false }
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
    projects: fallback(props.projects, sampleProjects, []),
    resources: fallback(props.resources, sampleResources, []),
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
      class="layout-section-start flex flex-col gap-(--layout-boundary-start) xl:min-h-0 xl:flex-1"
    >
      <HomeUsageBand
        v-model:agent-setup="agentSetup"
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
