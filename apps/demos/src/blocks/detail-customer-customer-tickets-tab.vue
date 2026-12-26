<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Countdown from '@aziontech/ui/countdown'
  import DataTable, { type TableColumn } from '@aziontech/ui/data-table'
  import EmptyState from '@aziontech/ui/empty-state'
  import PriorityTag from '@aziontech/ui/priority-tag'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import TableCellStatus from '@aziontech/ui/table-cell-status'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import type { TagSeverity } from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import { CUSTOMER_COPY, type CustomerCopy } from './detail-customer.customer-copy'
  import type { DetailCustomerTicket, DetailCustomerTicketStatus } from './detail-customer.vue'

  export interface CustomerTicketsTabProps {
    /** The customer's tickets, open ones first. */
    tickets: DetailCustomerTicket[]
    /** The customer's name, for the caption and the empty state. */
    name?: string
    /** Skeleton rows stand in for the tickets. */
    loading?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<CustomerCopy>
  }

  const props = withDefaults(defineProps<CustomerTicketsTabProps>(), {
    name: '',
    loading: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    'open-ticket': [event: MouseEvent, ticket: DetailCustomerTicket]
    'new-ticket': [event: MouseEvent]
  }>()

  const copy = computed<CustomerCopy>(() => ({ ...CUSTOMER_COPY, ...props.labels }))

  const columns = computed<TableColumn[]>(() => [
    { id: 'subject', accessorKey: 'subject', header: copy.value.columnSubject, principal: true },
    { id: 'status', accessorKey: 'status', header: copy.value.columnStatus, minWidth: 96 },
    { id: 'priority', accessorKey: 'priority', header: copy.value.columnPriority, minWidth: 120 },
    { id: 'sla', accessorKey: 'dueAt', header: copy.value.columnNextReply, minWidth: 144 },
    { id: 'updated', accessorKey: 'updatedAt', header: copy.value.columnUpdated, minWidth: 120 }
  ])

  const statuses = computed<
    Record<DetailCustomerTicketStatus, { label: string; severity: TagSeverity }>
  >(() => ({
    open: { label: copy.value.statusOpen, severity: 'info' },
    pending: { label: copy.value.statusPending, severity: 'warning' },
    solved: { label: copy.value.statusSolved, severity: 'success' },
    closed: { label: copy.value.statusClosed, severity: 'neutral' }
  }))

  const onSubjectClick = (event: MouseEvent, ticket: DetailCustomerTicket) => {
    if (event.target instanceof Element && event.target.closest('a'))
      emit('open-ticket', event, ticket)
  }

  const running = (ticket: DetailCustomerTicket) =>
    ticket.dueAt !== '' && (ticket.status === 'open' || ticket.status === 'pending')
</script>

<template>
  <DataTable
    :data="tickets"
    :columns="columns"
    row-key="id"
    bordered
    stackable
    :loading="loading"
    :aria-label="copy.ticketsOf(name)"
  >
    <template #cell-subject="{ row }">
      <span class="flex w-full min-w-0 items-center gap-(--spacing-xs)">
        <span class="shrink-0 text-body-sm text-(--text-muted)"><bdi>#{{ row.id }}</bdi></span>
        <TableCellLink
          class="min-w-0 flex-1"
          :label="row.subject"
          :href="`/tickets/${row.id}`"
          :destination="copy.ticketDestination"
          @click.capture="(event: MouseEvent) => onSubjectClick(event, row)"
        />
      </span>
    </template>
    <template #cell-status="{ row }">
      <TableCellStatus
        :label="statuses[row.status as DetailCustomerTicketStatus].label"
        :severity="statuses[row.status as DetailCustomerTicketStatus].severity"
      />
    </template>
    <template #cell-priority="{ row }">
      <PriorityTag
        :priority="row.priority"
        size="small"
      />
    </template>
    <template #cell-sla="{ row }">
      <Countdown
        v-if="running(row)"
        :deadline="row.dueAt"
        :paused="row.status === 'pending'"
        size="small"
      />
      <template v-else>
        <span
          class="text-(--text-muted)"
          aria-hidden="true"
          >—</span
        >
        <span class="sr-only">{{ copy.noSla }}</span>
      </template>
    </template>
    <template #cell-updated="{ row }">
      <TableCellTime :value="row.updatedAt" />
    </template>
    <template #empty>
      <EmptyState
        :heading-level="3"
        size="small"
        icon="az az-ticket"
        :title="copy.ticketsEmptyTitle"
        :description="copy.ticketsEmptyDescription(name)"
      >
        <template #actions>
          <Button
            :label="copy.newTicket"
            icon="az az-plus"
            variant="secondary"
            size="small"
            @click="(event: MouseEvent) => emit('new-ticket', event)"
          />
        </template>
      </EmptyState>
    </template>
  </DataTable>
</template>
