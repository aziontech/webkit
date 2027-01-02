<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import DataTable, { type TableColumn } from '@aziontech/ui/data-table'
  import Link from '@aziontech/ui/link'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import Tag, { type TagSeverity } from '@aziontech/ui/tag'
  import { computed, useId } from 'vue'

  import { HOME_COPY, type HomeCopy } from '../home-copy'
  import type { SummaryActivity, SummaryOperation } from '../summary-types'

  export interface SummaryActivityProps {
    /** The last operations on the account, newest first. */
    activity: SummaryActivity[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<HomeCopy>
  }

  const props = withDefaults(defineProps<SummaryActivityProps>(), {
    labels: () => ({})
  })

  const copy = computed<HomeCopy>(() => ({ ...HOME_COPY, ...props.labels }))

  const headingId = useId()

  const activityColumns = computed<TableColumn[]>(() => [
    {
      id: 'date',
      accessorKey: 'date',
      header: copy.value.activityDate,
      principal: true,
      grow: 1,
      hideable: false
    },
    {
      id: 'operation',
      accessorKey: 'operation',
      header: copy.value.activityOperation,
      minWidth: 120
    },
    { id: 'type', accessorKey: 'type', header: copy.value.activityType, minWidth: 96 },
    { id: 'resource', accessorKey: 'resource', header: copy.value.activityResource },
    { id: 'email', accessorKey: 'email', header: copy.value.activityEmail }
  ])

  const operationSeverity: Record<SummaryOperation, TagSeverity> = {
    created: 'success',
    deleted: 'danger',
    edited: 'neutral'
  }

  const operationLabel = computed<Record<SummaryOperation, string>>(() => ({
    created: copy.value.operationCreated,
    deleted: copy.value.operationDeleted,
    edited: copy.value.operationEdited
  }))
</script>

<template>
  <section
    :aria-labelledby="headingId"
    class="flex min-w-0 flex-col gap-(--layout-group-gap)"
  >
    <h2
      :id="headingId"
      class="text-title-sm text-(--text-default)"
    >
      {{ copy.recentActivity }}
    </h2>

    <Card :padded="false">
      <template #default>
        <DataTable
          :data="activity"
          :columns="activityColumns"
          row-key="id"
          density="compact"
          stackable
          :bordered="false"
        >
          <template #cell-date="{ value }">
            <TableCellTime :value="value" />
          </template>
          <template #cell-operation="{ row }">
            <Tag
              :label="operationLabel[row.operation as SummaryOperation]"
              :severity="operationSeverity[row.operation as SummaryOperation]"
              size="small"
            />
          </template>
          <template #cell-resource="{ value }">
            <span class="min-w-0 truncate">{{ value }}</span>
          </template>
          <template #cell-email="{ value }">
            <span
              class="min-w-0 truncate"
              dir="ltr"
              >{{ value }}</span
            >
          </template>
        </DataTable>
      </template>
      <template #footer>
        <Link
          :label="copy.viewAllActivity"
          size="medium"
          href="/activity"
        />
      </template>
    </Card>
  </section>
</template>
