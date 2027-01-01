<script setup lang="ts">
  import type { FlowDiagramNodeData } from '@aziontech/ui/flow-diagram-root'
  import { toast } from '@aziontech/ui/toast'
  import { leaveWithoutAsking } from '@aziontech/ui/use-leave-guard'
  import { computed, nextTick, onMounted, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import { RESOURCE_COPY, resourceMenu } from '../blocks/detail-resource.resource-copy'
  import {
    productionSteps,
    serviceEnvironments,
    serviceTargets,
    serviceTopology
  } from '../blocks/detail-resource.sample'
  import {
    type TopologyStagedChange,
    useTopologyStaging
  } from '../blocks/detail-resource.use-topology-staging'
  import ApplicationDeploymentsTab from '../blocks/detail-resource-application-deployments-tab.vue'
  import DeployAction from '../blocks/detail-resource-deploy-action.vue'
  import DeployDrawer from '../blocks/detail-resource-deploy-drawer.vue'
  import ResourceTabBar from '../blocks/detail-resource-resource-tab-bar.vue'
  import ServiceEnvironmentSwitch from '../blocks/detail-resource-service-environment-switch.vue'
  import ServiceOverviewTab from '../blocks/detail-resource-service-overview-tab.vue'
  import TopologyChanges from '../blocks/detail-resource-topology-changes.vue'
  import { RESOURCE_COPY as SETTINGS_COPY } from '../blocks/edit-resource.resource-copy'
  import {
    sampleDeployableRevocationLists,
    sampleDeployableTrustedCas,
    sampleLinkedEnvironments
  } from '../blocks/edit-resource.sample'
  import type { DeployableResourceRecord } from '../blocks/edit-resource.use-deployable-settings'
  import DeployableAddDomainDrawer from '../blocks/edit-resource-deployable-add-domain-drawer.vue'
  import DeployableSettingsPage from '../blocks/edit-resource-deployable-settings-page.vue'
  import { useMockRequest } from '../lib/mock-request'
  import { eventsOf, metricsOf } from '../lib/observe'
  import { copyResourceUrl } from '../lib/resource-actions'
  import { deploymentRows, deploymentSeverity } from '../lib/resource-tabs'
  import {
    addServiceDomain,
    deployService,
    domainNames,
    removeService,
    saveServiceSettings,
    type ServiceRecord,
    serviceResource,
    serviceSummary
  } from '../lib/services'
  import { useTabRoute } from '../lib/tab-routes'

  export interface ServiceTabsPageProps {
    /** The service the page shows. */
    service: ServiceRecord
  }

  const props = defineProps<ServiceTabsPageProps>()

  const TABS = ['overview', 'deployments', 'settings'] as const
  const TAB_ITEMS = [
    { value: 'overview', label: 'Overview' },
    { value: 'deployments', label: 'Deployments' },
    { value: 'settings', label: 'Settings' }
  ]
  const ENVIRONMENTS = '/console/settings/environments'
  const TRAIL_LABELS = { breadcrumbServices: 'Resources' }
  const SETTINGS_LABELS = Object.fromEntries(
    Object.entries(SETTINGS_COPY).flatMap(([key, text]) =>
      typeof text === 'string' ? [[key, text.replace(/\bresource(s?)\b/g, 'service$1')]] : []
    )
  )
  const DOMAIN_LABELS = {
    addDomainDescription: 'The service answers on it in Production, with a free certificate.',
    domainTaken: SETTINGS_LABELS.domainTaken
  }
  const CREATE_PATHS: Record<string, string> = {
    policy: '/console/firewall',
    errorPage: '/console/custom-pages/new',
    origin: '/console/connectors/new'
  }

  const route = useRoute()
  const router = useRouter()
  const tab = useTabRoute('service', TABS)
  const tabModel = computed({
    get: () => tab.value,
    set: (value: string) => {
      const next = TABS.find((item) => item === value)
      if (next) tab.value = next
    }
  })

  const path = computed(() => `/console/services/${props.service.id}`)
  const environment = ref('Production')
  const resource = computed(() => serviceResource(props.service))
  const summary = computed(() => serviceSummary(props.service))
  const generated = computed(() => domainNames(props.service, true))
  const menu = computed(() =>
    resourceMenu(RESOURCE_COPY, {
      addressed: generated.value.length > 0,
      items: [{ value: 'manage-domains', label: RESOURCE_COPY.manageDomains, icon: 'az az-globe' }]
    })
  )
  const custom = computed(() => domainNames(props.service, false))

  const nodes = computed<Partial<Record<keyof typeof serviceTopology, FlowDiagramNodeData>>>(() => {
    const [host = ''] = generated.value
    const link = { value: host, copyable: true, href: `https://${host}` }
    const record = resource.value
    return {
      ...serviceTopology,
      domains: {
        ...serviceTopology.domains,
        title: custom.value[0] ?? host,
        status: `${props.service.domains.length} hostnames`,
        fields: [
          { label: 'Generated domain', ...link },
          { label: 'Generated hostnames', value: String(generated.value.length) },
          { label: 'Custom domains', value: custom.value.join(', ') || RESOURCE_COPY.none }
        ]
      },
      service: {
        ...serviceTopology.service,
        title: props.service.name,
        status: props.service.active ? RESOURCE_COPY.live : RESOURCE_COPY.inactive,
        severity: props.service.active ? 'success' : 'neutral',
        href: `${path.value}/settings`,
        fields: [
          { label: 'ID', value: props.service.id },
          { label: 'Domain', ...link },
          { label: 'Environment', value: environment.value }
        ]
      },
      ...(record && {
        resource: {
          ...serviceTopology.resource,
          title: record.name,
          href: `/console/projects/${record.id}`,
          fields: [
            { label: 'ID', value: record.id },
            { label: 'Repository', value: `acme/${record.name}` },
            { label: 'Branch', value: 'main' }
          ]
        }
      })
    }
  })

  const steps = computed(() => {
    const { policy, errorPage } = props.service.bindings
    const notes: Record<string, string> = {
      domain: custom.value[0] ? `Serving ${custom.value[0]}.` : '',
      policy: policy ? `Protected by ${policy}.` : '',
      errorPage: errorPage ? `Serving ${errorPage}.` : ''
    }
    return productionSteps.map((step) => ({
      ...step,
      done: Boolean(notes[step.id]),
      doneNote: notes[step.id]
    }))
  })

  const overviewEl = ref<InstanceType<typeof ServiceOverviewTab> | null>(null)
  const deployOpen = ref(false)

  const publish = (changes: TopologyStagedChange[]) =>
    new Promise<void>((resolve) => {
      setTimeout(() => {
        deployService(
          props.service.id,
          Object.fromEntries(
            changes.map(({ key, to }) => [key, to === RESOURCE_COPY.removed ? '' : to])
          )
        )
        resolve()
      }, 1500)
    })

  const staging = {
    ...useTopologyStaging({
      targets: serviceTargets,
      bound: props.service.bindings,
      get name() {
        return props.service.name
      },
      toastId: `service-deploy-${props.service.id}`,
      onEdit: async () => {
        await router.push(path.value)
        overviewEl.value?.reveal()
      },
      request: publish
    }),
    createTarget: (key: string) => {
      const target = CREATE_PATHS[key]
      if (target) void router.push(target)
    }
  }
  const { stagedCount, stagedChanges, deploying } = staging

  const runDeploy = () => {
    deployOpen.value = false
    void staging.deploy()
  }

  const showAnchor = async () => {
    if (!route.hash) return
    await nextTick()
    globalThis.requestAnimationFrame(() =>
      document.getElementById(route.hash.slice(1))?.scrollIntoView()
    )
  }
  onMounted(showAnchor)
  watch(() => route.fullPath, showAnchor)

  const onServiceAction = (_event: Event, value: unknown) => {
    if (value === 'manage-domains') void router.push(`${path.value}/settings#domains`)
    if (value === 'copy-url')
      void copyResourceUrl(generated.value[0] ?? '').then(({ kind, text }) =>
        toast[kind](text, { closable: true })
      )
  }

  const domainOpen = ref(false)

  const onAddDomain = (_event: Event, domain: string) => {
    addServiceDomain(props.service.id, domain)
    toast.success(`${domain} added.`, { closable: true })
  }

  const deployments = computed(() => (resource.value ? deploymentRows(resource.value) : []))

  const { loading: saving, run: runSave } = useMockRequest(700)
  const { loading: deleting, run: runDelete } = useMockRequest(700)

  const onSave = (_event: Event, values: DeployableResourceRecord) =>
    runSave(() => {
      saveServiceSettings(props.service.id, values)
      toast.success(`${values.name.trim()} saved.`, { closable: true })
    })

  const onDelete = () =>
    runDelete(async () => {
      const { id, name } = props.service
      await leaveWithoutAsking(() => router.push('/console/resources'))
      removeService(id)
      toast.success(`${name} deleted.`, { closable: true })
    })
</script>

<template>
  <div class="flex min-h-0 flex-1 flex-col">
    <ServiceEnvironmentSwitch
      v-model:environment="environment"
      :service="service.name"
      :environments="serviceEnvironments"
      list-href="/console/resources"
      :service-href="path"
      :labels="TRAIL_LABELS"
      @add-environment="router.push(ENVIRONMENTS)"
    />
    <ResourceTabBar
      v-model="tabModel"
      :heading="service.name"
      :tabs="TAB_ITEMS"
      :menu="menu"
      :logs-href="eventsOf('serviceName', service.name)"
      :metrics-href="metricsOf('serviceName', service.name)"
      :menu-label="RESOURCE_COPY.serviceActions"
      @menu-select="onServiceAction"
    >
      <template #actions>
        <DeployAction
          :staged-count="stagedCount"
          :loading="deploying"
          @deploy="deployOpen = true"
        />
      </template>
    </ResourceTabBar>

    <section
      v-if="tab === 'overview'"
      class="min-h-0 flex-1"
    >
      <ServiceOverviewTab
        ref="overviewEl"
        v-model:environment="environment"
        :staging="staging"
        :service="summary"
        :nodes="nodes"
        :steps="steps"
        @add-domain="domainOpen = true"
        @add-environment="router.push(ENVIRONMENTS)"
      />
    </section>
    <div
      v-else-if="tab === 'deployments'"
      class="layout-column layout-boundary flex min-w-0 flex-col"
    >
      <ApplicationDeploymentsTab
        :deployments="deployments"
        :severity="deploymentSeverity"
        :deployment-href="(row) => `/console/deployments/${row.id}`"
      />
    </div>
    <DeployableSettingsPage
      v-else
      :record="service"
      :page-tabs="false"
      :show-breadcrumb="false"
      :loading="saving"
      :deleting="deleting"
      :linked-environments="sampleLinkedEnvironments"
      :trusted-cas="sampleDeployableTrustedCas"
      :revocation-lists="sampleDeployableRevocationLists"
      :labels="SETTINGS_LABELS"
      @manage-deployment-settings="router.push(ENVIRONMENTS)"
      @submit="onSave"
      @delete="onDelete"
    />

    <DeployDrawer
      v-model:open="deployOpen"
      :title="`Deploy ${service.name}`"
      @deploy="runDeploy"
    >
      <template #description>
        The service goes to Production with the changes below. The deployment that is live keeps
        serving until the new one is ready.
      </template>
      <TopologyChanges
        heading-id="service-deploy-changes"
        :changes="stagedChanges"
        empty-text="No topology change is staged. The deploy publishes the service as it is."
      />
    </DeployDrawer>
    <DeployableAddDomainDrawer
      v-model:open="domainOpen"
      :taken="service.domains.map((row) => row.domain)"
      :labels="DOMAIN_LABELS"
      @add="onAddDomain"
    />
  </div>
</template>
