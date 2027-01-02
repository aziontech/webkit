<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ChartCard from '@aziontech/ui/chart-card'
  import DataTable, { type TableColumn } from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import Hint from '@aziontech/ui/hint'
  import ListState from '@aziontech/ui/list-state'
  import SeverityTag from '@aziontech/ui/severity-tag'
  import Tag, { type TagSeverity } from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import type { ActorActivityRow, ActorOutcome } from '../security-actors'
  import { SECURITY_COPY, type SecurityCopy } from '../security-copy'

  export interface ActorRequestsCardProps {
    /** The rows left by the filters. */
    rows: ActorActivityRow[]
    /** A filter or the destination search is set. */
    filtering: boolean
    /** The period is loading. */
    loading?: boolean
    /** Why the period could not load; the card shows a quiet band in place of its content, and the page alert carries the message. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<SecurityCopy>
  }

  const props = withDefaults(defineProps<ActorRequestsCardProps>(), {
    loading: false,
    error: '',
    labels: () => ({})
  })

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
        <ChartCard.Title class="grow-0">{{ copy.requests }}</ChartCard.Title>
        <Hint :content="copy.requestsHint" />
      </span>
      <ChartCard.Action>
        <Tag
          v-if="rows.length && !loading && !error"
          :label="copy.requestsCount(rows.length)"
          severity="neutral"
          size="small"
        />
      </ChartCard.Action>
    </ChartCard.Header>
    <ChartCard.Content>
      <div
        v-if="error"
        data-slot="unavailable-band"
        aria-hidden="true"
        class="h-12 w-full rounded-(--shape-control) bg-(--bg-placeholder)"
      />
      <DataTable
        v-else-if="loading || rows.length"
        :data="rows"
        :columns="columns"
        row-key="id"
        sortable
        density="compact"
        bordered
        :loading="loading"
      >
        <template #cell-outcome="{ row }">
          <Tag
            :label="outcomeTag(row.outcome).label"
            :severity="outcomeTag(row.outcome).severity"
            size="medium"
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
      <ListState
        v-else
        size="medium"
        :count="rows.length"
        :filtered="filtering"
        empty-icon="az az-list"
        :empty-title="copy.noRequestsTitle"
        :empty-description="copy.noRequestsDescription"
        :no-match="copy.noFilterMatchTitle"
        :no-match-description="copy.noFilterMatchDescription"
      >
        <template #no-match-actions>
          <Button
            :label="copy.clearFilters"
            variant="secondary"
            size="small"
            @click="(event: MouseEvent) => emit('clear', event)"
          />
        </template>
      </ListState>
    </ChartCard.Content>
  </ChartCard>
</template>
