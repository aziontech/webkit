<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import type { AvatarPresence } from '@aziontech/ui/avatar'
  import ConfigProvider from '@aziontech/ui/config-provider'
  import Countdown from '@aziontech/ui/countdown'
  import EmptyState from '@aziontech/ui/empty-state'
  import type {
    MessageThreadChannel,
    MessageThreadFrom,
    MessageThreadItemType
  } from '@aziontech/ui/message-thread'
  import PageHeader from '@aziontech/ui/page-header'
  import PriorityTag, { type PriorityTagPriority } from '@aziontech/ui/priority-tag'
  import Skeleton from '@aziontech/ui/skeleton'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import type { TimelineItemSeverity } from '@aziontech/ui/timeline'
  import { computed } from 'vue'

  import { TICKET_COPY, type TicketCopy } from './detail-ticket.ticket-copy'
  import { slaPaused, statusSeverity, ticketStatusLabel } from './detail-ticket.ticket-fields'
  import TicketActivity from './detail-ticket-ticket-activity.vue'
  import TicketComposer from './detail-ticket-ticket-composer.vue'
  import TicketConversation from './detail-ticket-ticket-conversation.vue'
  import TicketHeaderActions from './detail-ticket-ticket-header-actions.vue'
  import TicketProperties from './detail-ticket-ticket-properties.vue'
  import TicketRequester from './detail-ticket-ticket-requester.vue'

  /** Where a ticket stands in its lifecycle. */
  export type DetailTicketStatus = 'New' | 'Open' | 'Pending' | 'On hold' | 'Solved'

  /** What kind of request the ticket is. */
  export type DetailTicketType = 'Question' | 'Incident' | 'Problem' | 'Task'

  /** Whether the composer writes to the customer or to the team. */
  export type DetailTicketReplyMode = 'reply' | 'note'

  /** A ticket property the side column edits. */
  export type DetailTicketField = 'status' | 'priority' | 'type' | 'group' | 'assignee' | 'tags'

  /** An action of the More menu. */
  export type DetailTicketAction = 'copy-link' | 'print' | 'spam' | 'delete'

  /** The ticket itself. */
  export interface DetailTicketTicket {
    /** Ticket number, the stable key. */
    id: string
    /** The request's subject line. */
    subject: string
    /** Where the ticket stands. */
    status: DetailTicketStatus
    /** How urgent it is. */
    priority: PriorityTagPriority
    /** What kind of request it is. */
    type: DetailTicketType
    /** The team that owns it. */
    group: string
    /** Name of the assigned agent; empty when unassigned. */
    assignee: string
    /** Labels set by agents or rules. */
    tags: string[]
    /** Name of the SLA target that runs next, such as Next reply. */
    slaLabel: string
    /** When the next SLA target is due; null when no target runs. */
    slaDueAt: Date | null
  }

  /** A file attached to a message. */
  export interface DetailTicketAttachment {
    /** File name with its extension. */
    name: string
    /** Size in bytes. */
    size: number
  }

  /** One item of the conversation. */
  export interface DetailTicketMessage {
    /** Stable key. */
    id: string
    /** A public reply, an internal note or a system event. */
    type: MessageThreadItemType
    /** Who wrote it; empty for an event. */
    author: string
    /** Whether the author is the customer or an agent. */
    from: MessageThreadFrom
    /** How a reply came in or went out; empty for a note or an event. */
    channel: MessageThreadChannel | ''
    /** When it was sent. */
    sentAt: Date
    /** Addresses the reply went to. */
    to: string[]
    /** Addresses copied on the reply. */
    cc: string[]
    /** The message text, or the event sentence. */
    body: string
    /** The earlier email the reply quotes; empty when none. */
    quoted: string
    /** Files attached to the message. */
    attachments: DetailTicketAttachment[]
  }

  /** The customer who asked. */
  export interface DetailTicketRequester {
    /** Full name. */
    name: string
    /** Email address. */
    email: string
    /** Organization the customer belongs to. */
    organization: string
    /** How many other tickets the customer opened. */
    otherTickets: number
    /** The person's photo URL; empty shows the initials. */
    avatar?: string
    /** The link of the customer's profile; View customer profile opens it. Empty makes it a button that only emits open-customer. */
    profileHref?: string
  }

  /** One entry of the ticket's activity. */
  export interface DetailTicketActivity {
    /** Stable key. */
    id: string
    /** The day header it is listed under, formatted by the app. */
    day: string
    /** What happened. */
    title: string
    /** Who did it. */
    actor: string
    /** When it happened. */
    time: Date
    /** What it means for the reader. */
    severity: TimelineItemSeverity
    /** Icon class drawn as the marker; empty draws the dot. */
    icon: string
  }

  /** A teammate: an assignee, a mention, a viewer. */
  export interface DetailTicketAgent {
    /** Full name. */
    name: string
    /** Handle inserted after the at sign. */
    handle: string
    /** Email address. */
    email: string
    /** Whether the agent is reachable now; empty when unknown. */
    presence: AvatarPresence | ''
    /** The person's photo URL; empty shows the initials. */
    avatar?: string
  }

  /** A saved reply the composer can insert. */
  export interface DetailTicketResponse {
    /** Stable key. */
    key: string
    /** Name shown in the menu. */
    label: string
    /** Markdown inserted into the draft. */
    body: string
  }

  /** What the composer holds. */
  export interface DetailTicketDraft {
    /** Reply to the customer or internal note. */
    mode: DetailTicketReplyMode
    /** Addresses copied on a reply. */
    cc: string[]
    /** Markdown text. */
    body: string
    /** Files attached to the draft. */
    files: File[]
  }

  /** What Send carries. */
  export interface DetailTicketSendPayload extends DetailTicketDraft {
    /** Status to set with the reply; empty keeps the current one. */
    status: '' | 'Pending' | 'Solved'
  }

  /** A property edited in the side column. */
  export interface DetailTicketPropertyChange {
    /** Which property. */
    field: DetailTicketField
    /** Its new value; a list for tags, empty for Unassigned. */
    value: string | string[]
  }

  export type DetailTicketLabels = Partial<TicketCopy>

  export interface DetailTicketProps {
    /** The ticket. Left out with no request in flight, the page says it was not found. */
    ticket?: DetailTicketTicket
    /** The conversation, oldest first; left out or empty, its empty state. */
    messages?: DetailTicketMessage[]
    /** The customer who asked; left out, the Requester card is gone. */
    requester?: DetailTicketRequester
    /** The ticket's activity, newest first; left out or empty, its empty state. */
    activity?: DetailTicketActivity[]
    /** Agents to assign, mention and copy. */
    agents?: DetailTicketAgent[]
    /** Other agents who have the ticket open now. */
    viewers?: DetailTicketAgent[]
    /** Saved replies Insert response offers. */
    responses?: DetailTicketResponse[]
    /** Groups the ticket can move to. */
    groups?: string[]
    /** Tags offered in the Tags field. */
    tagOptions?: string[]
    /** A fixed moment the SLA countdown and relative times read (a test, a server render). */
    now?: Date
    /** The ticket is loading. */
    loading?: boolean
    /** Why the ticket could not load; a danger alert with Try again replaces the page body. */
    error?: string
    /** The draft is being sent; the composer is busy. */
    sending?: boolean
    /** Why the last send failed; the composer keeps the draft and offers Try again. */
    sendError?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: DetailTicketLabels
  }

  const props = withDefaults(defineProps<DetailTicketProps>(), {
    ticket: undefined,
    messages: () => [],
    requester: undefined,
    activity: () => [],
    agents: () => [],
    viewers: () => [],
    responses: () => [],
    groups: () => [],
    tagOptions: () => [],
    now: undefined,
    loading: false,
    error: '',
    sending: false,
    sendError: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    send: [event: MouseEvent | KeyboardEvent, payload: DetailTicketSendPayload]
    'property-change': [change: DetailTicketPropertyChange]
    'open-customer': [event: MouseEvent, requester: DetailTicketRequester]
    merge: [event: MouseEvent, ticket: DetailTicketTicket]
    'ticket-action': [event: MouseEvent | KeyboardEvent, action: DetailTicketAction]
    reopen: [event: MouseEvent, ticket: DetailTicketTicket]
    retry: [event: MouseEvent]
  }>()

  const draft = defineModel<DetailTicketDraft>('draft', {
    default: () => ({ mode: 'reply', cc: [], body: '', files: [] })
  })

  const copy = computed<TicketCopy>(() => ({ ...TICKET_COPY, ...props.labels }))

  const missing = computed(() => !props.ticket && !props.loading && !props.error)
  const avatars = computed(() =>
    Object.fromEntries(
      [...props.agents, ...(props.requester ? [props.requester] : [])].flatMap(({ name, avatar }) =>
        avatar ? [[name, avatar]] : []
      )
    )
  )

  const withTicket =
    <E>(handler: (event: E, ticket: DetailTicketTicket) => void) =>
    (event: E) => {
      if (props.ticket) handler(event, props.ticket)
    }
  const onMerge = withTicket<MouseEvent>((event, ticket) => emit('merge', event, ticket))
  const onReopen = withTicket<MouseEvent>((event, ticket) => emit('reopen', event, ticket))
</script>

<template>
  <ConfigProvider
    data-block="detail/detail-ticket"
    :now="now"
    class="flex min-w-0 flex-1 flex-col"
  >
    <div class="layout-boundary flex min-w-0 flex-1 flex-col">
      <div class="layout-column flex min-w-0 flex-1 flex-col">
        <PageHeader
          :title="ticket?.subject ?? copy.titleFallback"
          size="small"
        >
          <template #meta>
            <div
              v-if="ticket"
              class="flex flex-wrap items-center gap-(--spacing-xs)"
            >
              <span
                class="text-body-sm text-(--text-muted)"
                dir="ltr"
                >#{{ ticket.id }}</span
              >
              <StatusIndicator
                :label="ticketStatusLabel(copy, ticket.status)"
                :severity="statusSeverity[ticket.status]"
              />
              <PriorityTag
                :priority="ticket.priority"
                size="small"
              />
              <Countdown
                v-if="ticket.status !== 'Solved'"
                :label="ticket.slaLabel"
                :deadline="ticket.slaDueAt ?? undefined"
                :paused="slaPaused(ticket)"
                size="small"
              />
            </div>
            <Skeleton
              v-else-if="loading"
              width="16rem"
              height="1.25rem"
            />
          </template>
          <template
            v-if="ticket"
            #actions
          >
            <TicketHeaderActions
              :viewers="viewers"
              :labels="labels"
              @merge="onMerge"
              @action="(event, action) => emit('ticket-action', event, action)"
            />
          </template>
        </PageHeader>

        <section class="layout-section-start @container/ticket flex min-w-0 flex-1 flex-col">
          <Alert
            v-if="error"
            severity="danger"
            :label="error"
            :action-label="copy.retry"
            @action="(event: MouseEvent) => emit('retry', event)"
          />
          <EmptyState
            v-else-if="missing"
            bordered
            icon="az az-ticket"
            :title="copy.notFoundTitle"
            :description="copy.notFoundDescription"
            class="flex-1"
            data-testid="detail-ticket__not-found"
          />
          <div
            v-else
            class="grid min-w-0 grid-cols-1 items-start gap-(--layout-section-gap) @2xl/ticket:grid-cols-[minmax(0,1fr)_var(--container-2xs)]"
          >
            <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
              <TicketConversation
                :messages="messages"
                :ticket-id="ticket?.id ?? ''"
                :avatars="avatars"
                :loading="loading"
                :labels="labels"
              />
              <TicketComposer
                v-model:draft="draft"
                :requester="requester"
                :agents="agents"
                :responses="responses"
                :solved="ticket?.status === 'Solved'"
                :disabled="loading"
                :sending="sending"
                :send-error="sendError"
                :labels="labels"
                @send="(event, payload) => emit('send', event, payload)"
                @reopen="onReopen"
              />
            </div>
            <aside
              class="flex min-w-0 flex-col gap-(--layout-group-gap)"
              :aria-label="copy.detailsLabel"
            >
              <TicketProperties
                :ticket="ticket"
                :agents="agents"
                :groups="groups"
                :tag-options="tagOptions"
                :loading="loading"
                :labels="labels"
                @change="(change) => emit('property-change', change)"
              />
              <TicketRequester
                v-if="requester || loading"
                :requester="requester"
                :loading="loading"
                :labels="labels"
                @open="(event, requester) => emit('open-customer', event, requester)"
              />
              <TicketActivity
                :activity="activity"
                :loading="loading"
                :labels="labels"
              />
            </aside>
          </div>
        </section>
      </div>
    </div>
  </ConfigProvider>
</template>
