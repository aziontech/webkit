<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import { computed } from 'vue'

  import { TICKET_INBOX_COPY, type TicketInboxCopy } from './view-ticket-inbox.ticket-inbox-copy'
  import type { TicketInboxTicket } from './view-ticket-inbox.vue'

  export interface TicketAssigneeCellProps {
    /** The ticket the row shows. */
    ticket: TicketInboxTicket
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<TicketInboxCopy>
  }

  const props = withDefaults(defineProps<TicketAssigneeCellProps>(), {
    labels: () => ({})
  })

  const copy = computed<TicketInboxCopy>(() => ({ ...TICKET_INBOX_COPY, ...props.labels }))
</script>

<template>
  <div
    v-if="ticket.assignee"
    class="flex min-w-0 items-center gap-(--spacing-xs)"
  >
    <Avatar
      :src="ticket.assigneeAvatar"
      :label="ticket.assignee"
      :alt="ticket.assignee"
      :presence="ticket.assigneePresence"
      size="small"
    />
    <span
      class="truncate"
      dir="auto"
      aria-hidden="true"
      >{{ ticket.assignee }}</span
    >
  </div>
  <span
    v-else
    class="text-(--text-muted)"
    >{{ copy.unassigned }}</span
  >
</template>
