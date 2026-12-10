<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ChartCard from '@aziontech/ui/chart-card'
  import DataTable, { type TableColumn } from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import EmptyState from '@aziontech/ui/empty-state'
  import Hint from '@aziontech/ui/hint'
  import SeverityTag from '@aziontech/ui/severity-tag'
  import TableCellStatus from '@aziontech/ui/table-cell-status'
  import Tag, { type TagSeverity } from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import type { ActorActivityRow, ActorOutcome } from '../sample'
  import { SECURITY_COPY, type SecurityCopy } from '../security-copy'

  export interface ActorRequestsCardProps {
    /** The rows left by the filters. */
    rows: ActorActivityRow[]
    /** A filter or the destination search is set. */
    filtering: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<SecurityCopy>
  }

  const props = withDefaults(defineProps<ActorRequestsCardProps>(), { labels: () => ({}) })

  const emit = defineEmits<{ clear: [event: MouseEvent] }>()

  const column = (id: string, header: string, sortable: boolean): TableColumn => ({
    id,
    accessorKey: id,
    header,
    align: 'start',
    sortable,
    principal: id === 'time'
  })

  const copy = computed<SecurityCopy>(() => ({ ...SECURITY_COPY, ...props.labels }))

  const columns = computed<TableColumn[]>(() => [
    column('time', copy.value.columnTime, true),
    column('actor', copy.value.columnActor, true),
    column('outcome', copy.value.columnOutcome, false),
    column('category', copy.value.columnCategory, false),
    column('severity', copy.value.columnSeverity, false),
    column('destination', copy.value.columnDestination, true),
    column('method', copy.value.columnMethod, false),
    column('rule', copy.value.columnRule, false)
  ])

  const outcomeTags = computed<Record<ActorOutcome, { label: string; severity: TagSeverity }>>(
    () => ({
      allowed: { label: copy.value.outcomeAllowed, severity: 'success' },
      blocked: { label: copy.value.outcomeBlocked, severity: 'danger' },
      held: { label: copy.value.outcomeHeld, severity: 'warning' },
      approved: { label: copy.value.outcomeApproved, severity: 'neutral' },
      denied: { label: copy.value.outcomeDenied, severity: 'neutral' }
    })
  )

  const outcomeTag = (outcome: ActorOutcome) => outcomeTags.value[outcome]
</script>

<template>
  <ChartCard :span="12">
    <ChartCard.Header>
      <span class="inline-flex min-w-0 flex-1 items-center gap-(--spacing-2xs)">
        <ChartCard.Title>{{ copy.requests }}</ChartCard.Title>
        <Hint :content="copy.requestsHint" />
      </span>
      <ChartCard.Action>
        <Tag
          v-if="rows.length"
          :label="copy.requestsCount(rows.length)"
          severity="neutral"
          size="small"
        />
      </ChartCard.Action>
    </ChartCard.Header>
    <ChartCard.Content>
      <DataTable
        v-if="rows.length"
        :data="rows"
        :columns="columns"
        row-key="id"
        sortable
        density="compact"
        bordered
      >
        <template #cell-outcome="{ row }">
          <TableCellStatus
            :label="outcomeTag(row.outcome).label"
            :severity="outcomeTag(row.outcome).severity"
          />
        </template>
        <template #cell-severity="{ row }">
          <SeverityTag
            :severity="row.severity"
            size="small"
          />
        </template>
        <template #cell-method="{ row }">
          <span class="font-mono text-body-sm">{{ row.method }}</span>
        </template>
        <template #pagination>
          <DataTablePagination
            :page-size="10"
            :page-size-options="[10, 25, 50]"
          />
        </template>
      </DataTable>
      <EmptyState
        key="empty-state-1"
        v-else-if="filtering"
        size="small"
        icon="az az-filter-off"
        :title="copy.noFilterMatchTitle"
        :description="copy.noFilterMatchDescription"
      >
        <template #actions>
          <Button
            :label="copy.clearFilters"
            variant="outline"
            size="small"
            @click="(event: MouseEvent) => emit('clear', event)"
          />
        </template>
      </EmptyState>
      <EmptyState
        key="empty-state-2"
        v-else
        size="small"
        icon="az az-list"
        :title="copy.noRequestsTitle"
        :description="copy.noRequestsDescription"
      />
    </ChartCard.Content>
  </ChartCard>
</template>
