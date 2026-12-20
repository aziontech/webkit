<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import type { TableColumn } from '@aziontech/ui/data-table'
  import DataTable from '@aziontech/ui/data-table'
  import DataTableEmpty from '@aziontech/ui/data-table-empty'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import StatusIndicator, { type StatusIndicatorSeverity } from '@aziontech/ui/status-indicator'
  import Subheader from '@aziontech/ui/subheader'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './detail-resource.resource-copy'

  /** One deployment row of the Deployments tab. */
  export interface ApplicationDeploymentRow {
    /** The deployment id. */
    id: string
    /** The version it deployed. */
    version: string
    /** The environment it went to. */
    environment: string
    /** The status label, a key of the severity map. */
    status: string
    /** When it ran, as ISO 8601. */
    createdAt: string
  }

  export interface ApplicationDeploymentsTabProps {
    /** The deployments of the application. */
    deployments: ApplicationDeploymentRow[]
    /** The status color, by status label. */
    severity: Record<string, StatusIndicatorSeverity>
    /** The link of a deployment's page; left out, the id is text. */
    deploymentHref?: (deployment: ApplicationDeploymentRow) => string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ApplicationDeploymentsTabProps>(), {
    deploymentHref: undefined,
    labels: () => ({})
  })

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))
  const empty = computed<boolean>(() => props.deployments.length === 0)

  const deploymentColumns = computed<TableColumn[]>(() => [
    { accessorKey: 'id', header: copy.value.deployment, principal: true, hideable: false },
    { accessorKey: 'version', header: copy.value.version, minWidth: 96 },
    { accessorKey: 'environment', header: copy.value.environment, minWidth: 104 },
    { accessorKey: 'status', header: copy.value.status, minWidth: 104 },
    { accessorKey: 'createdAt', header: copy.value.created, minWidth: 96 }
  ])
</script>

<template>
  <section
    :data-empty="empty || undefined"
    class="layout-section-start flex min-w-0 flex-col gap-(--layout-group-gap) pb-(--layout-section-gap) data-[empty]:flex-1"
  >
    <Subheader
      :title="copy.deployments"
      size="small"
    />
    <Card
      :padded="false"
      class="flex-1"
    >
      <template #default>
        <DataTable
          :data="deployments"
          :columns="deploymentColumns"
          row-key="id"
          :bordered="false"
          :aria-label="copy.deployments"
        >
          <template #cell-id="{ value, row }">
            <TableCellLink
              :label="value"
              :href="deploymentHref?.(row)"
            />
          </template>
          <template #cell-createdAt="{ value }">
            <TableCellTime :value="value" />
          </template>
          <template #cell-status="{ value }">
            <StatusIndicator
              :severity="severity[value]"
              :label="value"
            />
          </template>
          <template #empty>
            <DataTableEmpty
              :empty-title="copy.noDeploymentsTitle"
              :empty-description="copy.noDeploymentsDescription"
            />
          </template>
          <template #pagination>
            <DataTablePagination :page-size="10" />
          </template>
        </DataTable>
      </template>
    </Card>
  </section>
</template>
