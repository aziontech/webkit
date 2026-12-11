<script setup lang="ts">
  import PageHeader from '@aziontech/ui/page-header'
  import { computed } from 'vue'

  import DeploymentsTable from '../components/deployments-table.vue'
  import { allDeployments, type DeploymentListRow } from '../lib/application-deployment'

  const deployments = computed(() => allDeployments())

  const deploymentPath = (row: { id: string }) =>
    (row as DeploymentListRow).path ?? `/app/deployments/${row.id}`
</script>

<template>
  <div class="layout-boundary flex flex-1 flex-col">
    <div class="layout-column flex min-h-full flex-1 flex-col">
      <PageHeader
        title="Deployments"
        description="Every deployment your workloads and applications have published, across the account."
      />
      <section
        class="layout-section-start flex min-w-0 flex-1 flex-col gap-(--layout-section-gap) pb-(--layout-section-gap)"
      >
        <DeploymentsTable
          :deployments="deployments"
          :deployment-path="deploymentPath"
          name="account"
          storage-key="deployments-table"
        />
      </section>
    </div>
  </div>
</template>
