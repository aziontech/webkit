<script setup lang="ts">
  import type { DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import type { FlowDiagramNodeData } from '@aziontech/ui/flow-diagram-root'
  import { computed } from 'vue'

  import { RESOURCE_COPY, resourceTabsOf } from '../resource-copy'
  import { APPLICATION_EDGES, DEPLOYMENT_SEVERITY } from '../resource-defaults'
  import ApplicationDeploymentsTab, {
    type ApplicationDeploymentRow
  } from './application-deployments-tab.vue'
  import ApplicationOverview, {
    type ApplicationOverviewApplication
  } from './application-overview.vue'
  import ApplicationVersionsTab, {
    type ApplicationVersionRow
  } from './application-versions-tab.vue'
  import TabRouteEmpty from './tab-route-empty.vue'
  import TopologyPanel from './topology-panel.vue'

  export interface ApplicationTabPanelsProps {
    /** The application the panels show. */
    application: ApplicationOverviewApplication
    /** The versions of the Versions tab, newest first. */
    versions?: ApplicationVersionRow[]
    /** The deployments of the Deployments tab, newest first. */
    deployments?: ApplicationDeploymentRow[]
    /** What the topology shows and what can change in it. */
    topologyDescription: string
    /** The nodes of the topology diagram. */
    nodes: FlowDiagramNodeData[]
    /** How many changes wait for the next deploy. */
    stagedCount: number
    /** The last thing that was staged. */
    stagedNote: string
    /** The remove request is in flight, for an app that removes at once: the dialog stays open and Remove spins; when it ends with no `removeError`, the dialog closes. */
    removing?: boolean
    /** Why the remove was refused, shown in the dialog, which stays open for another try. */
    removeError?: string
    /** Address of the Events page filtered to this application; left out, View in Events is hidden. */
    eventsHref?: string
  }

  const props = withDefaults(defineProps<ApplicationTabPanelsProps>(), {
    versions: () => [],
    deployments: () => [],
    removing: false,
    removeError: '',
    eventsHref: undefined
  })

  const activeTab = defineModel<string>({ required: true })
  const openKeys = defineModel<string[]>('openKeys', { required: true })

  const emit = defineEmits<{
    bind: [key: string, value: string]
    /** The remove was confirmed in its dialog, or a pick that was only staged was dropped. */
    remove: [key: string]
    create: [key: string]
    /** An item of the application actions menu was picked, `copy-url` or `settings`. */
    'application-action': [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
    /** New version was pressed on the Versions tab. */
    'add-version': [event: MouseEvent]
  }>()

  const routeTab = computed(() =>
    resourceTabsOf(RESOURCE_COPY).find(
      (tab) => tab.value === activeTab.value && (tab.value === 'build' || tab.value === 'settings')
    )
  )
</script>

<template>
  <section class="min-h-0 flex-1">
    <TabRouteEmpty
      v-if="routeTab"
      :label="routeTab.label"
      :href="`/applications/${props.application.name}/${routeTab.value}`"
    />
    <div
      v-else
      class="layout-column layout-boundary flex min-w-0 flex-col"
    >
      <template v-if="activeTab === 'overview'">
        <ApplicationOverview
          :application="application"
          :events-href="eventsHref"
          @open-version="activeTab = 'versions'"
          @application-action="(event, value) => emit('application-action', event, value)"
        />
        <TopologyPanel
          v-model:open-keys="openKeys"
          class="flex min-w-0 flex-col gap-(--layout-group-gap) pb-(--layout-section-gap)"
          :description="topologyDescription"
          :nodes="nodes"
          :edges="APPLICATION_EDGES"
          :staged-count="stagedCount"
          :staged-note="stagedNote"
          :removing="removing"
          :remove-error="removeError"
          @bind="(key: string, value: string) => emit('bind', key, value)"
          @remove="(key: string) => emit('remove', key)"
          @create="(key: string) => emit('create', key)"
        />
      </template>
      <ApplicationVersionsTab
        v-else-if="activeTab === 'versions'"
        :versions="versions"
        :latest="application.version"
        @add-version="(event) => emit('add-version', event)"
      />
      <ApplicationDeploymentsTab
        v-else-if="activeTab === 'deployments'"
        :deployments="deployments"
        :severity="DEPLOYMENT_SEVERITY"
      />
    </div>
  </section>
</template>
