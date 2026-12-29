<script setup lang="ts">
  import type { AlertSeverity } from '@aziontech/ui/alert'
  import type { StatusIndicatorSeverity } from '@aziontech/ui/status-indicator'
  import { toast } from '@aziontech/ui/toast'
  import { computed } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import {
    sampleDeploymentTarget,
    sampleStorageVersion
  } from '../blocks/detail-deployment-logs.sample'
  import DeploymentPage from '../blocks/detail-deployment-logs-deployment-page.vue'
  import type { Deployment } from '../blocks/view-table.deployments'
  import { eventsOf } from '../lib/observe'
  import {
    deploymentSteps,
    findApplication,
    findDeployment,
    redeployDeployment
  } from '../lib/products'
  import { serviceOfResource } from '../lib/services'
  import { findResource } from '../lib/store'
  import NotFoundPage from './not-found-page.vue'

  const route = useRoute()
  const router = useRouter()
  const deployment = computed(() => findDeployment(route.params.id))

  const onRedeploy = () => {
    const row = deployment.value
    if (!row) return
    const queued = redeployDeployment(row)
    toast.success(`${row.version} queued for redeploy.`, { description: row.project })
    router.push(`/console/deployments/${queued.id}`)
  }

  const onSelect = (_event: Event, value: unknown) => {
    if (value === 'redeploy') onRedeploy()
  }

  const ENVIRONMENT_NOUN: Record<string, string> = {
    Production: 'production',
    Preview: 'preview',
    Staging: 'staging'
  }

  const environmentNoun = (row: Deployment) => ENVIRONMENT_NOUN[row.environment] ?? row.environment

  const BANNER: Record<
    Deployment['status'],
    {
      severity: AlertSeverity
      status: StatusIndicatorSeverity
      message: (row: Deployment) => string
    }
  > = {
    Ready: {
      severity: 'success',
      status: 'success',
      message: (row) =>
        `Published ${row.version} to the ${environmentNoun(row)} environment of ${row.project} in ${row.duration}.`
    },
    Failed: {
      severity: 'danger',
      status: 'danger',
      message: (row) =>
        `The ${row.version} deployment of ${row.project} failed. Nothing was published, and the ${environmentNoun(row)} environment keeps serving its previous deployment.`
    },
    Building: {
      severity: 'info',
      status: 'info',
      message: (row) =>
        `Building ${row.version} for the ${environmentNoun(row)} environment of ${row.project}.`
    },
    Queued: {
      severity: 'info',
      status: 'warning',
      message: (row) =>
        `Queued for the ${environmentNoun(row)} environment of ${row.project}. The deployment starts as soon as a runner is free.`
    },
    Canceled: {
      severity: 'warning',
      status: 'neutral',
      message: (row) =>
        `The ${row.version} deployment of ${row.project} was canceled before it ran.`
    }
  }

  const page = computed(() => {
    const row = deployment.value
    if (!row) return undefined
    const banner = BANNER[row.status]
    const application = findApplication(row.projectId)
    const resource = application
      ? undefined
      : (findResource(row.projectId) ?? findResource(row.project))
    const service = serviceOfResource(row.projectId)
    return {
      severity: banner.severity,
      message: banner.message(row),
      redeployable: row.status === 'Failed',
      live: row.status === 'Ready',
      author: row.author,
      createdOn: row.deployedAt.toISOString(),
      status: { severity: banner.status, label: row.status },
      duration: row.duration,
      environment: row.environment,
      trigger: { label: 'CLI', icon: 'az az-code', command: 'azion deploy --auto' },
      storageVersion: sampleStorageVersion(
        row.deployedAt.toISOString().replace(/\D/g, '').slice(0, 14)
      ),
      target: {
        ...sampleDeploymentTarget,
        ...(service && {
          service: { label: service.name, to: `/console/services/${service.id}` }
        }),
        domain: application?.domain ?? resource?.domain ?? `${row.project}.example.com`,
        resource: {
          label: application?.name ?? resource?.name ?? row.project,
          to: application
            ? `/console/applications/${application.id}`
            : resource
              ? `/console/resources/${resource.id}`
              : row.projectId
                ? `/console/projects/${row.projectId}`
                : '/console/resources'
        }
      },
      steps: deploymentSteps(row),
      queued: row.status === 'Queued'
    }
  })
</script>

<template>
  <DeploymentPage
    v-if="page"
    v-bind="page"
    :events-href="eventsOf('deployment', deployment?.id ?? '')"
    @redeploy="onRedeploy"
    @select="onSelect"
  />
  <NotFoundPage v-else />
</template>
