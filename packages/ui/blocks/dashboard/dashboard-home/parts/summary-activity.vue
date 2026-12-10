<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import DataTable, { type TableColumn } from '@aziontech/ui/data-table'
  import Link from '@aziontech/ui/link'
  import Tag, { type TagSeverity } from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import { HOME_COPY, type HomeCopy } from '../home-copy'
  import { sampleSummaryActivity, type SummaryOperation } from '../sample'

  export interface SummaryActivityProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<HomeCopy>
  }

  const props = withDefaults(defineProps<SummaryActivityProps>(), {
    labels: () => ({})
  })

  const copy = computed<HomeCopy>(() => ({ ...HOME_COPY, ...props.labels }))

  const activity = sampleSummaryActivity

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
    { id: 'type', accessorKey: 'type', header: copy.value.activityType },
    { id: 'resource', accessorKey: 'resource', header: copy.value.activityResource },
    { id: 'email', accessorKey: 'email', header: copy.value.activityEmail }
  ])

  const operationSeverity: Record<SummaryOperation, TagSeverity> = {
    Created: 'success',
    Deleted: 'danger',
    Edited: 'neutral'
  }
</script>

<template>
  <section
    aria-labelledby="summary-activity"
    class="flex min-w-0 flex-col gap-(--layout-group-gap)"
  >
    <h2
      id="summary-activity"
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
            <span class="min-w-0 truncate tabular-nums">{{ value }}</span>
          </template>
          <template #cell-operation="{ row }">
            <Tag
              :label="row.operation"
              :severity="operationSeverity[row.operation]"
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
