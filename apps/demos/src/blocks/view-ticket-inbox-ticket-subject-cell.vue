<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Countdown from '@aziontech/ui/countdown'
  import PriorityTag from '@aziontech/ui/priority-tag'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import TableCellStatus from '@aziontech/ui/table-cell-status'
  import { computed } from 'vue'

  import { slaPaused, statusLabel, statusSeverity } from './view-ticket-inbox.ticket-fields'
  import { TICKET_INBOX_COPY, type TicketInboxCopy } from './view-ticket-inbox.ticket-inbox-copy'
  import type { TicketInboxTicket } from './view-ticket-inbox.vue'

  export interface TicketSubjectCellProps {
    /** The ticket the row shows. */
    ticket: TicketInboxTicket
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<TicketInboxCopy>
  }

  const props = withDefaults(defineProps<TicketSubjectCellProps>(), {
    labels: () => ({})
  })

  const copy = computed<TicketInboxCopy>(() => ({ ...TICKET_INBOX_COPY, ...props.labels }))
</script>

<template>
  <div class="flex min-w-0 items-start gap-(--spacing-xs) @sm/table:max-w-(--container-xs)">
    <span
      class="mt-(--spacing-xs) size-2 shrink-0 rounded-full data-[unread]:bg-(--info-mark)"
      :data-unread="ticket.unread || null"
      aria-hidden="true"
    />
    <div class="flex min-w-0 flex-1 flex-col gap-(--spacing-2xs)">
      <div class="flex min-w-0 items-center">
        <span
          v-if="ticket.unread"
          class="sr-only"
          >{{ copy.unread }}</span
        >
        <TableCellLink
          :label="ticket.subject"
          :to="`/tickets/${ticket.id}`"
          :destination="copy.ticketDestination"
          wrap-lines
        />
      </div>
      <div class="flex min-w-0 items-center gap-(--spacing-xs) text-body-xs text-(--text-muted)">
        <Avatar
          :src="ticket.requesterAvatar"
          :alt="ticket.requester"
          :label="ticket.requester"
          size="small"
          aria-hidden="true"
        />
        <span
          class="truncate"
          dir="auto"
          >{{ ticket.requester }}</span
        >
        <span
          class="shrink-0 tabular-nums"
          dir="ltr"
          >#{{ ticket.id }}</span
        >
      </div>
      <div
        data-testid="ticket-triage"
        class="flex min-w-0 flex-wrap items-center gap-(--spacing-xs) @sm/table:hidden"
      >
        <TableCellStatus
          :label="statusLabel(copy, ticket.status)"
          :severity="statusSeverity[ticket.status]"
        />
        <PriorityTag
          v-if="ticket.priority !== 'none'"
          :priority="ticket.priority"
          size="small"
        />
        <Countdown
          v-if="ticket.slaDueAt && !slaPaused(ticket)"
          :deadline="ticket.slaDueAt"
          size="small"
        />
      </div>
    </div>
  </div>
</template>
