<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import type { TableColumn } from '@aziontech/ui/data-table'
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import EmptyState from '@aziontech/ui/empty-state'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import Subheader from '@aziontech/ui/subheader'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import type { TagSeverity } from '@aziontech/ui/tag'
  import Tag from '@aziontech/ui/tag'
  import { computed } from 'vue'

  /** One version row of the Versions tab. */
  export interface ApplicationVersionRow {
    /** Stable key. */
    id: string
    /** The version name. */
    name: string
    /** What the version changed. */
    description: string
    /** Active, Ready or Draft. */
    state: string
    /** When it was created, as ISO 8601. */
    createdAt: string
  }

  export interface ApplicationVersionsTabProps {
    /** The versions of the application. */
    versions: ApplicationVersionRow[]
    /** The name of the newest version, marked Latest. */
    latest: string
  }

  const props = defineProps<ApplicationVersionsTabProps>()

  const empty = computed<boolean>(() => props.versions.length === 0)

  const versionColumns: TableColumn[] = [
    { accessorKey: 'name', header: 'Version', principal: true, hideable: false },
    { accessorKey: 'description', header: 'Description', grow: 2 },
    { accessorKey: 'state', header: 'Status', minWidth: 104 },
    { accessorKey: 'createdAt', header: 'Created', minWidth: 96 }
  ]
  const versionSeverity: Record<string, TagSeverity> = {
    Active: 'success',
    Ready: 'neutral',
    Draft: 'warning'
  }
</script>

<template>
  <section
    :data-empty="empty || undefined"
    class="layout-section-start flex min-w-0 flex-col gap-(--layout-group-gap) pb-(--layout-section-gap) data-[empty]:flex-1"
  >
    <Subheader
      title="Versions"
      size="small"
    >
      <template #actions>
        <Button
          label="New version"
          variant="outline"
          size="medium"
          icon="az az-plus"
        />
      </template>
    </Subheader>
    <Card
      :padded="false"
      class="flex-1"
    >
      <template #default>
        <DataTable
          :data="versions"
          :columns="versionColumns"
          row-key="id"
          :bordered="false"
          aria-label="Versions"
        >
          <template #cell-createdAt="{ value }">
            <TableCellTime :value="value" />
          </template>
          <template #cell-name="{ value }">
            <span class="flex min-w-0 items-center gap-(--spacing-xs)">
              <span class="truncate text-body-code-sm">{{ value }}</span>
              <Tag
                v-if="value === latest"
                label="Latest"
                severity="info"
                size="small"
                icon="az az-circle-arrow-up"
                class="shrink-0"
              />
            </span>
          </template>
          <template #cell-state="{ value }">
            <StatusIndicator
              :label="value"
              :severity="versionSeverity[value]"
            />
          </template>
          <template #empty>
            <EmptyState
              size="medium"
              icon="az az-history"
              title="No versions yet"
              description="Every deploy creates a version of this application."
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
