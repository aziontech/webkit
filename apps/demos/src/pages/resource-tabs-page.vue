<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { copyText } from '@aziontech/ui/utils/clipboard'
  import { computed, watch } from 'vue'
  import { useRouter } from 'vue-router'

  import {
    buildRepository,
    buildToken,
    type ResourceVersionRow,
    sampleResource
  } from '../blocks/detail-resource.sample'
  import ResourceDetail, {
    type ResourceDetailResource,
    type ResourceDetailTab
  } from '../blocks/detail-resource.vue'
  import ApplicationDeploymentsTab from '../blocks/detail-resource-application-deployments-tab.vue'
  import ResourceBuildTab, {
    type ResourceBuildSettings
  } from '../blocks/detail-resource-resource-build-tab.vue'
  import ResourceVersionsTab from '../blocks/detail-resource-resource-versions-tab.vue'
  import { rememberOpened } from '../lib/home'
  import { useMockRequest, useMockSave } from '../lib/mock-request'
  import { eventsOf, type EventSubject } from '../lib/observe'
  import { avatarOf } from '../lib/people'
  import {
    addVersion,
    buildOf,
    deploymentRows,
    deploymentSeverity,
    deployVersion,
    servingDeployment,
    updateBuild,
    versionsOf
  } from '../lib/resource-tabs'
  import { ensureResource, type Resource } from '../lib/store'

  export interface ResourceTabsPageProps {
    /** The record the page shows. */
    record: Resource
    /** The address of the record, without a trailing slash; each tab is a path under it. */
    path: string
  }

  const props = defineProps<ResourceTabsPageProps>()

  const tab = defineModel<ResourceDetailTab>('tab', { required: true })

  const router = useRouter()

  watch(
    () => props.record.id,
    (id) => rememberOpened(id),
    { immediate: true }
  )

  const resource = computed<ResourceDetailResource>(() => {
    const { record } = props
    const serving = record.deployed ? servingDeployment(record) : undefined
    return {
      ...sampleResource,
      name: record.name,
      domain: record.domain,
      status: record.status,
      statusSeverity: record.status === 'Live' ? 'success' : 'neutral',
      createdAt: record.createdAt,
      createdBy: record.owner,
      createdByAvatar: avatarOf(record.owner),
      deploymentId: serving?.id ?? '',
      deploymentHref: serving ? `/console/deployments/${serving.id}` : '',
      environment: serving?.environment ?? '',
      ...(record.deployed ? {} : { framework: '', frameworkIcon: '' })
    }
  })

  const EVENT_SUBJECTS: Record<string, EventSubject> = {
    workloads: 'workload',
    projects: 'project'
  }

  const eventsHref = computed(() =>
    eventsOf(EVENT_SUBJECTS[props.path.split('/')[2] ?? ''] ?? 'resource', props.record.name)
  )

  const openSettings = () => {
    ensureResource(props.record)
    void router.push(`${props.path}/settings`)
  }

  const activeTab = computed<ResourceDetailTab>({
    get: () => tab.value,
    set: (value) => {
      if (value === 'settings') openSettings()
      else tab.value = value
    }
  })

  const onResourceAction = async (_event: Event, value: unknown) => {
    if (value === 'settings') openSettings()
    if (value !== 'copy-url') return
    if (await copyText(`https://${resource.value.domain}`))
      toast.success('URL copied.', { closable: true })
    else toast.error('The URL could not be copied.', { closable: true })
  }

  const openDeploy = () => {
    const { id } = ensureResource(props.record)
    void router.push(`/console/resources/${id}/deploy`)
  }

  const { loading: refreshing, run: refresh } = useMockRequest(700)

  const onAddVersion = () => {
    const version = addVersion(props.record)
    toast.success(`Version ${version.name} created.`, { closable: true })
  }

  const onDeployVersion = (_event: Event, version: ResourceVersionRow) => {
    deployVersion(props.record, version)
    toast.success(`Production serves version ${version.name}.`, { closable: true })
  }

  const build = computed(() => buildOf(props.record))
  const { loading: saving, run: runSave } = useMockRequest(700)
  const { loading: disconnecting, run: runDisconnect } = useMockSave()

  const onSaveBuild = (_event: Event, settings: ResourceBuildSettings) =>
    runSave(() => {
      updateBuild(props.record, { settings })
      toast.success('Build settings saved.', { closable: true })
    })

  const onConnect = () => {
    updateBuild(props.record, { connected: true })
    toast.success('Repository connected.', { closable: true })
  }

  const onDisconnect = () =>
    runDisconnect(() => {
      updateBuild(props.record, { connected: false })
      toast.success('Repository disconnected.', { closable: true })
    })
</script>

<template>
  <ResourceDetail
    v-model:tab="activeTab"
    :resource="resource"
    :events-href="eventsHref"
    :tab-href="(value) => `${path}/${value}`"
    @resource-action="onResourceAction"
    @connect-repository="activeTab = 'build'"
  >
    <template #versions>
      <ResourceVersionsTab
        :versions="versionsOf(record)"
        :loading="refreshing"
        :export-name="`${record.name}-versions.csv`"
        @add-version="onAddVersion"
        @refresh="refresh()"
        @deploy="onDeployVersion"
      />
    </template>
    <template #build>
      <ResourceBuildTab
        :connected="build.connected"
        :settings="build.settings"
        :repository="buildRepository"
        :token="buildToken"
        framework="Next.js"
        :saving="saving"
        :disconnecting="disconnecting"
        @connect="onConnect"
        @disconnect="onDisconnect"
        @deploy="openDeploy"
        @save="onSaveBuild"
      />
    </template>
    <template #deployments>
      <div class="layout-column layout-boundary flex min-w-0 flex-1 flex-col">
        <ApplicationDeploymentsTab
          :deployments="deploymentRows(record)"
          :severity="deploymentSeverity"
          :deployment-href="(deployment) => `/console/deployments/${deployment.id}`"
        />
      </div>
    </template>
  </ResourceDetail>
</template>
