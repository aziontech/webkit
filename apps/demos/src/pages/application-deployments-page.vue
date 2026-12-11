<script setup lang="ts">
  import PageHeader from '@aziontech/ui/page-header'
  import { computed } from 'vue'

  import DeploymentsTable from '../components/deployments-table.vue'
  import { useApplicationPage } from '../lib/application-page'
  import {
    applicationDeploymentPath,
    applicationDeployments,
    applicationWorkload
  } from '../lib/applications'
  import type { WorkloadDeployment } from '../lib/workloads'

  const { application, deploying, openDeploy } = useApplicationPage()

  const deployments = computed(() => {
    const workload = applicationWorkload(application.value.name)?.name ?? ''
    return applicationDeployments(application.value.name).map((row) => ({ ...row, workload }))
  })

  const deploymentPath = (row: WorkloadDeployment) =>
    applicationDeploymentPath(application.value.name, row.id)
</script>

<template>
  <div
    class="layout-column layout-boundary flex min-w-0 flex-1 flex-col pb-(--layout-section-gap)"
  >
    <PageHeader
      title="Deployments"
      description="Each deployment puts a version of this application live in an environment. Open one to follow its build and rollout."
      size="small"
    />

    <section class="layout-section-start flex min-w-0 flex-1 flex-col">
      <DeploymentsTable
        :deployments="deployments"
        :deployment-path="deploymentPath"
        :name="application.name"
        storage-key="application-deployments-table"
        deployable
        :deploying="deploying"
        @deploy="openDeploy"
      />
    </section>
  </div>
</template>
