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
  import { computed } from 'vue'

  import { ENVIRONMENT_COPY, type EnvironmentCopy } from './detail-environment.environment-copy'
  import { DEPLOYMENT_STATUS, deploymentStatusLabel } from './detail-environment.environment-vocabulary'
  import type {
    EnvironmentDeployment,
    EnvironmentDeploymentStatus
  } from './detail-environment.vue'

  export interface EnvironmentDeploymentsProps {
    /** The latest runs to this environment, newest first. */
    deployments: EnvironmentDeployment[]
    /** The environment name, in the copy. */
    environmentName: string
    /** The environment ID, which the View all link filters by. */
    environmentId?: string
    /** The runs are loading. */
    loading?: boolean
    /** Replaces any string of the copy catalog, key by key. */
    labels?: Partial<EnvironmentCopy>
  }

  const props = withDefaults(defineProps<EnvironmentDeploymentsProps>(), {
    environmentId: '',
    loading: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    deploy: [event: MouseEvent]
    'row-click': [event: MouseEvent | KeyboardEvent, deployment: EnvironmentDeployment]
  }>()

  const copy = computed<EnvironmentCopy>(() => ({ ...ENVIRONMENT_COPY, ...props.labels }))
  const columns = computed<TableColumn[]>(() => [
    { accessorKey: 'version', header: copy.value.columnVersion, principal: true },
    { accessorKey: 'status', header: copy.value.columnStatus, minWidth: 128 },
    { accessorKey: 'deployedAt', header: copy.value.columnDeployed, minWidth: 160, narrow: false }
  ])
  const loadingDeployments: EnvironmentDeployment[] = Array.from({ length: 5 }, (_, index) => ({
    id: `loading-${index}`,
    version: '',
    status: 'pending',
    current: false,
    duration: '',
    author: '',
    deployedAt: new Date(0)
  }))
</script>

<template>
  <section class="flex min-w-0 flex-col gap-(--layout-group-gap)">
    <Subheader
      :title="copy.deployments"
      :description="copy.deploymentsDescription(environmentName)"
    >
      <template
        v-if="loading || deployments.length"
        #actions
      >
        <Button
          :label="copy.viewAll"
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
          :title="copy.deploymentsEmptyTitle(environmentName)"
          :description="copy.deploymentsEmptyDescription"
        >
          <template #actions>
            <Button
              :label="copy.deploy"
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
          :data="loading ? loadingDeployments : deployments"
          :columns="columns"
          row-key="id"
          :loading="loading"
          :bordered="false"
          :aria-label="copy.deployments"
          @row-click="(event, row) => emit('row-click', event, row)"
        >
          <template #cell-version="{ row }">
            <span class="flex min-w-0 flex-wrap items-center gap-(--spacing-xs)">
              <TableCellLink
                :label="row.version"
                :to="`/deployments/${row.id}`"
                :destination="copy.deployments"
              />
              <Tag
                v-if="row.current"
                :label="copy.current"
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
                :label="deploymentStatusLabel(copy, row.status as EnvironmentDeploymentStatus)"
              />
              <bdi
                v-if="row.duration"
                class="text-body-sm text-(--text-muted) tabular-nums"
                >{{ row.duration }}</bdi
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
