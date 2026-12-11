<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import type { DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import EmptyState from '@aziontech/ui/empty-state'
  import { toast } from '@aziontech/ui/toast'
  import { computed } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import DeploymentPage from '../blocks/detail-deployment-logs-deployment-page.vue'
  import { applicationDeploymentPage } from '../lib/application-deployment'
  import { applicationPath, findApplication, findApplicationDeployment } from '../lib/applications'

  const route = useRoute()
  const router = useRouter()

  const application = computed(() => findApplication(route.params.name))
  const deployment = computed(() => findApplicationDeployment(route.params.name, route.params.id))
  const page = computed(() =>
    application.value && deployment.value
      ? applicationDeploymentPage(application.value, deployment.value)
      : null
  )

  const deploymentsPath = computed(() =>
    application.value
      ? `${applicationPath(application.value.name)}/deployments`
      : '/app/applications'
  )

  const redeploy = () => {
    if (!deployment.value) return
    toast.info(`Redeploy started for version ${deployment.value.version}.`, {
      description: 'A redeploy runs the same pipeline again, from the same version.',
      closable: true
    })
  }

  const onSelect = (_event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue) => {
    if (value === 'logs')
      toast.info('Logs open in Real-Time Events.', {
        description: 'Request logs stream there. This page shows the deployment logs.',
        closable: true
      })
    else if (value === 'requests')
      toast.info('Requests open in Real-Time Metrics.', {
        description: 'Request metrics for each deployment live there.',
        closable: true
      })
    else if (value === 'redeploy') redeploy()
  }
</script>

<template>
  <DeploymentPage
    v-if="page"
    :key="deployment?.id"
    v-bind="page"
    @redeploy="redeploy"
    @select="onSelect"
  />
  <div
    v-else
    class="layout-boundary layout-section-start flex w-full flex-col"
  >
    <EmptyState
      icon="az az-search"
      title="Deployment not found"
      :description="`No deployment matches ${String(route.params.id)}. It may have been removed, or the link may be stale.`"
    >
      <template #actions>
        <Button
          label="Back to deployments"
          variant="primary"
          size="medium"
          @click="router.push(deploymentsPath)"
        />
      </template>
    </EmptyState>
  </div>
</template>
