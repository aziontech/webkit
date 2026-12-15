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
  import Tag, { type TagSeverity } from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './detail-resource.resource-copy'

  /** Where a version stands. */
  export type ApplicationVersionState = 'active' | 'ready' | 'draft'

  /** One version row of the Versions tab. */
  export interface ApplicationVersionRow {
    /** Stable key. */
    id: string
    /** The version name. */
    name: string
    /** What the version changed. */
    description: string
    /** Where the version stands: active serves Production, ready can be deployed, draft is still being edited. */
    state: ApplicationVersionState
    /** When it was created, as ISO 8601. */
    createdAt: string
  }

  export interface ApplicationVersionsTabProps {
    /** The versions of the application. */
    versions: ApplicationVersionRow[]
    /** The name of the newest version, marked Latest. */
    latest: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ApplicationVersionsTabProps>(), { labels: () => ({}) })

  const emit = defineEmits<{
    /** New version was pressed. */
    'add-version': [event: MouseEvent]
  }>()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))
  const empty = computed<boolean>(() => props.versions.length === 0)

  const versionColumns = computed<TableColumn[]>(() => [
    { accessorKey: 'name', header: copy.value.version, principal: true, hideable: false },
    { accessorKey: 'description', header: copy.value.description, grow: 2 },
    { accessorKey: 'state', header: copy.value.status, minWidth: 104 },
    { accessorKey: 'createdAt', header: copy.value.created, minWidth: 96 }
  ])
  const versionSeverity: Record<ApplicationVersionState, TagSeverity> = {
    active: 'success',
    ready: 'neutral',
    draft: 'warning'
  }
  const versionLabel = (state: ApplicationVersionState): string =>
    ({ active: copy.value.active, ready: copy.value.ready, draft: copy.value.draft })[state]
</script>

<template>
  <section
    :data-empty="empty || undefined"
    class="layout-section-start flex min-w-0 flex-col gap-(--layout-group-gap) pb-(--layout-section-gap) data-[empty]:flex-1"
  >
    <Subheader
      :title="copy.versions"
      size="small"
    >
      <template #actions>
        <Button
          :label="copy.newVersion"
          variant="outline"
          size="medium"
          icon="az az-plus"
          @click="(event: MouseEvent) => emit('add-version', event)"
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
          :aria-label="copy.versions"
        >
          <template #cell-createdAt="{ value }">
            <TableCellTime :value="value" />
          </template>
          <template #cell-name="{ value }">
            <span class="flex min-w-0 items-center gap-(--spacing-xs)">
              <span class="truncate text-body-code-sm">{{ value }}</span>
              <Tag
                v-if="value === latest"
                :label="copy.latest"
                severity="info"
                size="small"
                icon="az az-circle-arrow-up"
                class="shrink-0"
              />
            </span>
          </template>
          <template #cell-state="{ value }">
            <StatusIndicator
              :label="versionLabel(value as ApplicationVersionState)"
              :severity="versionSeverity[value as ApplicationVersionState]"
            />
          </template>
          <template #empty>
            <EmptyState
              size="medium"
              icon="az az-history"
              :title="copy.noVersionsTitle"
              :description="copy.noVersionsDescription"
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
