<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import DataTable, { type TableColumn } from '@aziontech/ui/data-table'
  import EmptyState from '@aziontech/ui/empty-state'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import Subheader from '@aziontech/ui/subheader'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import Tag from '@aziontech/ui/tag'

  import type {
    EnvironmentDeployment,
    EnvironmentDeploymentStatus
  } from '../detail-environment.vue'
  import { DEPLOYMENT_STATUS } from '../lib/environment-vocabulary'

  export interface EnvironmentDeploymentsProps {
    /** The latest runs to this environment, newest first. */
    deployments: EnvironmentDeployment[]
    /** The environment name, in the copy. */
    environmentName: string
    /** The environment ID, which the View all link filters by. */
    environmentId?: string
    /** The runs are loading. */
    loading?: boolean
  }

  withDefaults(defineProps<EnvironmentDeploymentsProps>(), { environmentId: '', loading: false })

  const emit = defineEmits<{
    deploy: [event: MouseEvent]
    'row-click': [event: MouseEvent | KeyboardEvent, deployment: EnvironmentDeployment]
  }>()

  const columns: TableColumn[] = [
    { accessorKey: 'version', header: 'Version', principal: true },
    { accessorKey: 'status', header: 'Status', minWidth: 128 },
    { accessorKey: 'deployedAt', header: 'Deployed', minWidth: 160, narrow: false }
  ]
</script>

<template>
  <section class="flex min-w-0 flex-col gap-(--layout-group-gap)">
    <Subheader
      title="Deployments"
      :description="`The latest runs to ${environmentName}.`"
    >
      <template #actions>
        <Button
          label="View all"
          variant="outline"
          size="medium"
          :href="`/deployments?environment=${encodeURIComponent(environmentId)}`"
        />
      </template>
    </Subheader>
    <Card
      v-if="!loading && !deployments.length"
      key="deployments-empty"
      :padded="false"
    >
      <template #default>
        <EmptyState
          size="medium"
          icon="az az-git-branch"
          :heading-level="3"
          :title="`Nothing deployed to ${environmentName} yet`"
          description="Deploy a version, or push to the tracked branch, and it serves here."
        >
          <template #actions>
            <Button
              label="Deploy"
              variant="primary"
              size="medium"
              @click="(event: MouseEvent) => emit('deploy', event)"
            />
          </template>
        </EmptyState>
      </template>
    </Card>
    <Card
      v-else
      key="deployments-table"
      :padded="false"
    >
      <template #default>
        <DataTable
          :data="deployments"
          :columns="columns"
          row-key="id"
          :loading="loading"
          :bordered="false"
          aria-label="Deployments"
          @row-click="(event, row) => emit('row-click', event, row)"
        >
          <template #cell-version="{ row }">
            <span class="flex min-w-0 flex-wrap items-center gap-(--spacing-xs)">
              <TableCellLink
                :label="row.version"
                :to="`/deployments/${row.id}`"
                destination="Deployments"
              />
              <Tag
                v-if="row.current"
                label="Current"
                severity="info"
                size="small"
              />
            </span>
          </template>
          <template #cell-status="{ row }">
            <span class="flex min-w-0 items-center gap-(--spacing-xs)">
              <StatusIndicator
                :severity="DEPLOYMENT_STATUS[row.status as EnvironmentDeploymentStatus].severity"
                :loading="DEPLOYMENT_STATUS[row.status as EnvironmentDeploymentStatus].loading"
                :label="row.status"
              />
              <span
                v-if="row.duration"
                class="text-body-sm text-(--text-muted) tabular-nums"
                >{{ row.duration }}</span
              >
            </span>
          </template>
          <template #cell-deployedAt="{ row }">
            <TableCellTime
              :value="row.deployedAt"
              :author="row.author"
            />
          </template>
        </DataTable>
      </template>
    </Card>
  </section>
</template>
