<script setup lang="ts">
  import MessageThread from '@aziontech/ui/message-thread'
  import Subheader from '@aziontech/ui/subheader'
  import { computed } from 'vue'

  import { TICKET_COPY, type TicketCopy } from './detail-ticket.ticket-copy'
  import type { DetailTicketMessage } from './detail-ticket.vue'
  import TicketMessage from './detail-ticket-ticket-message.vue'

  export interface TicketConversationProps {
    /** The conversation, oldest first. */
    messages: DetailTicketMessage[]
    /** Ticket number, read in the list's name. */
    ticketId: string
    /** Photo URL of each author, by name; a name left out shows the initials. */
    avatars?: Record<string, string>
    /** The conversation is loading. */
    loading?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<TicketCopy>
  }

  const props = withDefaults(defineProps<TicketConversationProps>(), {
    avatars: () => ({}),
    loading: false,
    labels: () => ({})
  })

  const copy = computed<TicketCopy>(() => ({ ...TICKET_COPY, ...props.labels }))

  const COLLAPSE_AFTER = 8
  const KEEP_FIRST = 2
  const KEEP_LAST = 3

  const collapsed = computed(() => props.messages.length > COLLAPSE_AFTER)
  const head = computed(() =>
    collapsed.value ? props.messages.slice(0, KEEP_FIRST) : props.messages
  )
  const earlier = computed(() =>
    collapsed.value ? props.messages.slice(KEEP_FIRST, -KEEP_LAST) : []
  )
  const latest = computed(() => (collapsed.value ? props.messages.slice(-KEEP_LAST) : []))
  const label = computed(() => copy.value.conversationOf(props.ticketId))
</script>

<template>
  <section class="flex min-w-0 flex-col gap-(--layout-group-gap)">
    <Subheader :title="copy.conversationTitle" />
    <MessageThread
      :aria-label="label"
      timestamp-format="relative"
      :loading="loading"
    >
      <TicketMessage
        v-for="message in head"
        :key="message.id"
        :message="message"
        :avatar-src="avatars[message.author]"
      />
      <MessageThread.Group
        v-if="earlier.length"
        :count="earlier.length"
      >
        <TicketMessage
          v-for="message in earlier"
          :key="message.id"
          :message="message"
          :avatar-src="avatars[message.author]"
        />
      </MessageThread.Group>
      <TicketMessage
        v-for="message in latest"
        :key="message.id"
        :message="message"
        :avatar-src="avatars[message.author]"
      />
    </MessageThread>
  </section>
</template>
