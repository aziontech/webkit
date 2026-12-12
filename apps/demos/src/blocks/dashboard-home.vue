<script setup lang="ts">
  import AgentSetupCard, {
    type AgentSetupCardAgentId,
    type AgentSetupCardConnection
  } from '@aziontech/ui/agent-setup-card'
  import Alert from '@aziontech/ui/alert'
  import { computed } from 'vue'

  import { HOME_COPY, type HomeCopy, metricCopy } from './dashboard-home.home-copy'
  import { homeMetricDefinitions } from './dashboard-home.home-metrics'
  import {
    sampleDomains,
    sampleMetrics,
    sampleProjects,
    sampleRecents,
    sampleResources,
    sampleUserName
  } from './dashboard-home.sample'
  import HomeFirstAccess from './dashboard-home-home-first-access.vue'
  import HomePanels from './dashboard-home-home-panels.vue'
  import HomeUsageBand from './dashboard-home-home-usage-band.vue'

  /** The four tiles of the usage band, in the order they render. */
  export type HomeDashboardMetricId =
    | 'data-transferred'
    | 'requests-per-second'
    | 'bandwidth-saving'
    | 'data-offload'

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

  /** Home's copy (greeting, tiles, panels, first access, the load error); any key replaces the English default. */
  export type HomeDashboardLabels = Partial<HomeCopy>

  export interface HomeDashboardProps {
    /** First name in the greeting. Left out, the sample name renders. */
    userName?: string
    /** Time-of-day greeting before the name. */
    greeting?: string
    /** The usage band figures. Left out, the sample renders. */
    metrics?: HomeDashboardMetrics
    /** What every usage delta compares against, read beside it. */
    comparison?: string
    /** Rows of the Projects panel; null hides the panel when the app has no source for it. */
    projects?: HomeDashboardResource[] | null
    /** Rows of the Resources panel; null hides the panel when the app has no source for it. */
    resources?: HomeDashboardResource[] | null
    /** Rows of the Domains panel; null hides the panel when the app has no source for it. */
    domains?: HomeDashboardResource[] | null
    /** Rows of the Recents panel, most recent first; null hides the panel when the app has no source for it. */
    recents?: HomeDashboardResource[] | null
    /** Answer to the last check-domain event; the first-access screen shows it once its name matches the field. */
    domainAvailability?: HomeDashboardDomainAvailability
    /** What the app knows about the coding agent's first call; unset hides the status row of the agent setup card. */
    agentConnection?: AgentSetupCardConnection
    /** Home's data is loading; the tiles and the panels hold a skeleton. */
    loading?: boolean
    /** Why Home's data could not load; one danger alert under the heading shows it with Retry and every panel shows a quiet band. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: HomeDashboardLabels
  }

  const props = withDefaults(defineProps<HomeDashboardProps>(), {
    userName: undefined,
    greeting: '',
    metrics: undefined,
    comparison: '',
    projects: undefined,
    resources: undefined,
    domains: undefined,
    recents: undefined,
    domainAvailability: undefined,
    agentConnection: undefined,
    loading: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    retry: [event: MouseEvent]
    'create-project': [event: MouseEvent]
    'check-domain': [name: string]
    'register-domain': [event: MouseEvent, name: string]
    'copy-command': [event: MouseEvent, agent: AgentSetupCardAgentId]
    'copy-prompt': [event: MouseEvent, agent: AgentSetupCardAgentId]
  }>()

  /** Whether the agent setup card shows (v-model:agent-setup); Dismiss sets it to false, so persist it (the `ui.onboarding` preference). */
  const agentSetup = defineModel<boolean>('agentSetup', { default: true })

  type PanelKey = 'projects' | 'resources' | 'domains' | 'recents'

  const panelDefinitions: { key: PanelKey; path: string; recent: boolean; marked: boolean }[] = [
    { key: 'projects', path: '/projects', recent: false, marked: true },
    { key: 'resources', path: '/resources', recent: false, marked: false },
    { key: 'domains', path: '', recent: false, marked: false },
    { key: 'recents', path: '', recent: true, marked: false }
  ]

  const copy = computed<HomeCopy>(() => ({ ...HOME_COPY, ...props.labels }))

  const failed = computed(() => props.error !== '')
  const blank = computed(() => props.loading || failed.value)
  const fallback = <T>(value: T | undefined, sample: T, empty: T): T =>
    value ?? (blank.value ? empty : sample)

  const name = computed(() => props.userName ?? sampleUserName)
  const greetingText = computed(() => props.greeting || copy.value.greeting)
  const comparisonText = computed(() => props.comparison || copy.value.comparison)
  const metricValues = computed(() => fallback(props.metrics, sampleMetrics, {}))
  const tiles = computed(() =>
    homeMetricDefinitions.map((definition) => ({
      ...definition,
      ...metricCopy(copy.value, definition.id),
      ...(metricValues.value[definition.id] ?? { value: null, delta: null })
    }))
  )

  const listOf = (
    value: HomeDashboardResource[] | null | undefined,
    sample: HomeDashboardResource[]
  ) => (value === undefined ? fallback(value, sample, []) : value)

  const lists = computed<Record<PanelKey, HomeDashboardResource[] | null>>(() => ({
    projects: listOf(props.projects, sampleProjects),
    resources: listOf(props.resources, sampleResources),
    domains: listOf(props.domains, sampleDomains),
    recents: listOf(props.recents, sampleRecents)
  }))
  const panels = computed(() =>
    panelDefinitions.flatMap((definition) => {
      const resources = lists.value[definition.key]
      const label = copy.value[definition.key]
      const noun = copy.value[`${definition.key}Noun`]
      return resources ? [{ ...definition, label, noun, resources }] : []
    })
  )
  const firstAccess = computed(
    () =>
      !blank.value &&
      panels.value.length > 0 &&
      panels.value.every((panel) => panel.resources.length === 0)
  )
</script>

<template>
  <div
    data-block="dashboard/dashboard-home"
    v-if="!firstAccess"
    data-layout-fill
    class="layout-column layout-boundary relative flex h-dvh flex-col justify-center-safe overflow-y-auto xl:justify-start"
  >
    <header class="flex items-center">
      <h1 class="text-title-md text-(--text-muted)">
        {{ greetingText }},
        <span class="text-(--text-default)">{{ name }}</span>
      </h1>
    </header>
    <Alert
      v-if="error"
      severity="danger"
      :label="copy.loadError(error)"
      :action-label="copy.retry"
      data-testid="dashboard-home__error"
      class="mt-(--layout-group-gap)"
      @action="(event: MouseEvent) => emit('retry', event)"
    />

    <div
      :data-agent-setup="agentSetup || null"
      class="layout-section-start flex flex-col gap-(--layout-boundary-start) xl:min-h-0 xl:flex-1 xl:data-[agent-setup]:min-h-auto xl:data-[agent-setup]:flex-none"
    >
      <AgentSetupCard
        v-model:open="agentSetup"
        :connection="agentConnection"
        class="shrink-0"
        @copy-command="(event, agent) => emit('copy-command', event, agent)"
        @copy-prompt="(event, agent) => emit('copy-prompt', event, agent)"
      />
      <HomeUsageBand
        :tiles="tiles"
        :comparison="comparisonText"
        :loading="loading"
        :error="error"
        :labels="labels"
      />
      <HomePanels
        :panels="panels"
        :loading="loading"
        :error="error"
        :labels="labels"
      />
    </div>
  </div>

  <HomeFirstAccess
    data-block="dashboard/dashboard-home"
    v-else
    :greeting="greetingText"
    :name="name"
    :labels="labels"
    v-model:agent-setup="agentSetup"
    :domain-availability="domainAvailability"
    :agent-connection="agentConnection"
    @create-project="(event) => emit('create-project', event)"
    @check-domain="(value) => emit('check-domain', value)"
    @register-domain="(event, value) => emit('register-domain', event, value)"
    @copy-command="(event, agent) => emit('copy-command', event, agent)"
    @copy-prompt="(event, agent) => emit('copy-prompt', event, agent)"
  />
</template>
