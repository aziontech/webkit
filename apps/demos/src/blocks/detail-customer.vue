<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Avatar from '@aziontech/ui/avatar'
  import Button from '@aziontech/ui/button'
  import DropdownMenu, { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import PageHeader from '@aziontech/ui/page-header'
  import { type PriorityTagPriority } from '@aziontech/ui/priority-tag'
  import Skeleton from '@aziontech/ui/skeleton'
  import Tabs from '@aziontech/ui/tabs'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed } from 'vue'

  import { CUSTOMER_COPY, type CustomerCopy } from './detail-customer.customer-copy'
  import {
    sampleActivity,
    sampleCustomer,
    sampleNotes,
    sampleNow,
    sampleSatisfaction,
    sampleTickets
  } from './detail-customer.sample'
  import CustomerActivityTab from './detail-customer-customer-activity-tab.vue'
  import CustomerClock from './detail-customer-customer-clock.vue'
  import CustomerDetailsPanel from './detail-customer-customer-details-panel.vue'
  import CustomerNotesTab from './detail-customer-customer-notes-tab.vue'
  import CustomerTicketsTab from './detail-customer-customer-tickets-tab.vue'

  /** A tab of the customer page. */
  export type DetailCustomerTab = 'tickets' | 'activity' | 'notes'

  /** Where a ticket stands. */
  export type DetailCustomerTicketStatus = 'open' | 'pending' | 'solved' | 'closed'

  /** What happened in an activity event; picks its marker. */
  export type DetailCustomerEventType =
    | 'joined'
    | 'created'
    | 'replied'
    | 'rated'
    | 'merged'
    | 'solved'

  /** The person who contacts support. */
  export interface DetailCustomerCustomer {
    /** The customer ID, used in links. */
    id: string
    /** Full name, the page title. */
    name: string
    /** Email address, copyable. */
    email: string
    /** Phone number in international format, copyable; empty shows Not set. */
    phone: string
    /** IANA time zone the local time is shown in, such as America/New_York. */
    timeZone: string
    /** The language the customer reads, written out. */
    language: string
    /** The organization the customer belongs to, also the page description. */
    organization: string
    /** Link to the organization's page or its tickets; empty shows the name as text. */
    organizationHref: string
    /** Tags on the customer, shown read-only. */
    tags: string[]
    /** When the customer first contacted support. */
    customerSince: string | Date
    /** Photo URL; empty shows the initials. */
    avatarSrc: string
  }

  /** The satisfaction surveys the customer answered. */
  export interface DetailCustomerSatisfaction {
    /** The average score, from 0 to 5. */
    average: number
    /** How many surveys were answered; 0 shows No ratings yet. */
    surveys: number
  }

  /** One ticket the customer opened. */
  export interface DetailCustomerTicket {
    /** The ticket number, without the hash. */
    id: string
    /** The subject line. */
    subject: string
    /** Where the ticket stands. */
    status: DetailCustomerTicketStatus
    /** The ticket priority. */
    priority: PriorityTagPriority
    /** When the next reply is due, an ISO string; empty when no SLA runs. */
    dueAt: string
    /** When the ticket last changed, an ISO string. */
    updatedAt: string
  }

  /** One event on the customer's account. */
  export interface DetailCustomerEvent {
    /** A stable ID. */
    id: string
    /** What happened; picks the marker. */
    type: DetailCustomerEventType
    /** What happened, in plain words. */
    title: string
    /** One line of detail; empty shows none. */
    description: string
    /** Who did it. */
    actor: string
    /** When it happened, an ISO string. */
    at: string
  }

  /** One internal note on the customer. */
  export interface DetailCustomerNote {
    /** A stable ID. */
    id: string
    /** The agent who wrote it. */
    author: string
    /** When it was written, an ISO string. */
    at: string
    /** The note text. */
    body: string
  }

  export type DetailCustomerLabels = Partial<CustomerCopy>

  export interface DetailCustomerProps {
    /** The customer the page shows. Left out, the sample renders. */
    customer?: DetailCustomerCustomer
    /** Their satisfaction surveys. Left out, the sample renders. */
    satisfaction?: DetailCustomerSatisfaction
    /** Their tickets, open ones first; [] shows the empty state. Left out, the sample renders. */
    tickets?: DetailCustomerTicket[]
    /** Their account activity, newest first. Left out, the sample renders. */
    activity?: DetailCustomerEvent[]
    /** Internal notes, oldest first. Left out, the sample renders. */
    notes?: DetailCustomerNote[]
    /** A fixed reference time for the countdowns and relative times; left out, the real clock reads (the sample brings its own). */
    now?: string | number | Date
    /** The customer is loading; skeletons stand in for the data. */
    loading?: boolean
    /** Why the customer failed to load, shown with Try again; empty shows the page. */
    error?: string
    /** A note is being saved; Add note shows its loading state. */
    saving?: boolean
    /** Why editing the customer is unavailable; set, Edit stays focusable, disabled, with this text as its reason. */
    editDisabledReason?: string
    /** Why merging the customer is unavailable; set, Merge in the actions menu is disabled with this text as its reason. */
    mergeDisabledReason?: string
    /** Why deleting the customer is unavailable; set, Delete in the actions menu is disabled with this text as its reason. */
    deleteDisabledReason?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: DetailCustomerLabels
  }

  const props = withDefaults(defineProps<DetailCustomerProps>(), {
    customer: undefined,
    satisfaction: undefined,
    tickets: undefined,
    activity: undefined,
    notes: undefined,
    now: undefined,
    loading: false,
    error: '',
    saving: false,
    editDisabledReason: '',
    mergeDisabledReason: '',
    deleteDisabledReason: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    'open-ticket': [event: MouseEvent, ticket: DetailCustomerTicket]
    'new-ticket': [event: MouseEvent]
    edit: [event: MouseEvent]
    'customer-action': [
      event: globalThis.MouseEvent | globalThis.KeyboardEvent,
      value: DropdownMenuItemValue
    ]
    'add-note': [event: MouseEvent | KeyboardEvent, text: string]
    retry: [event: MouseEvent]
  }>()

  const tab = defineModel<DetailCustomerTab>('tab', { default: 'tickets' })
  const draft = defineModel<string>('draft', { default: '' })

  const copy = computed<CustomerCopy>(() => ({ ...CUSTOMER_COPY, ...props.labels }))

  const blocked = computed(() => props.loading || props.error !== '')
  const customer = computed(() => props.customer ?? (blocked.value ? undefined : sampleCustomer))
  const satisfaction = computed(
    () => props.satisfaction ?? (blocked.value ? undefined : sampleSatisfaction)
  )
  const tickets = computed(() => props.tickets ?? (blocked.value ? [] : sampleTickets))
  const activity = computed(() => props.activity ?? (blocked.value ? [] : sampleActivity))
  const notes = computed(() => props.notes ?? (blocked.value ? [] : sampleNotes))
  const clock = computed(
    () => props.now ?? (props.customer === undefined && !blocked.value ? sampleNow : undefined)
  )
  const name = computed(() => customer.value?.name ?? '')
</script>

<template>
  <CustomerClock
    data-block="detail/detail-customer"
    :now="clock"
  >
    <div class="@container/customer layout-column layout-boundary flex min-w-0 flex-1 flex-col">
      <PageHeader :title="customer?.name ?? copy.titleFallback">
        <template
          v-if="loading || customer"
          #icon
        >
          <Skeleton
            v-if="loading"
            width="2rem"
            height="2rem"
          />
          <Avatar
            v-else-if="customer"
            :label="customer.name"
            :src="customer.avatarSrc"
            variant="square"
          />
        </template>
        <template
          v-if="customer && !loading"
          #description
        >
          <bdi>{{ customer.organization }}</bdi>
        </template>
        <template
          v-if="!error"
          #actions
        >
          <div class="flex min-w-0 flex-wrap items-center gap-(--spacing-sm)">
            <Button
              :label="copy.edit"
              icon="az az-pencil"
              variant="outline"
              size="medium"
              :disabled="loading || Boolean(editDisabledReason)"
              :disabled-reason="loading ? '' : editDisabledReason"
              @click="(event: MouseEvent) => emit('edit', event)"
            />
            <DropdownMenu
              side="bottom"
              align="end"
              :disabled="loading"
              @select="(event, value) => emit('customer-action', event, value)"
            >
              <DropdownMenu.Trigger>
                <Tooltip :content="copy.moreActions">
                  <IconButton
                    icon="az az-ellipsis"
                    variant="outline"
                    size="medium"
                    :aria-label="copy.moreActions"
                    :disabled="loading"
                  />
                </Tooltip>
              </DropdownMenu.Trigger>
              <DropdownMenu.Group>
                <DropdownMenu.Item
                  value="merge"
                  :label="copy.mergeCustomer"
                  :disabled="Boolean(mergeDisabledReason)"
                  :disabled-reason="mergeDisabledReason"
                >
                  <template #leading>
                    <i
                      class="az az-git-merge"
                      aria-hidden="true"
                    />
                  </template>
                </DropdownMenu.Item>
                <DropdownMenu.Item
                  value="export"
                  :label="copy.exportData"
                >
                  <template #leading>
                    <i
                      class="az az-download"
                      aria-hidden="true"
                    />
                  </template>
                </DropdownMenu.Item>
                <DropdownMenu.Item
                  value="delete"
                  :label="copy.deleteCustomer"
                  :disabled="Boolean(deleteDisabledReason)"
                  :disabled-reason="deleteDisabledReason"
                  severity="danger"
                >
                  <template #leading>
                    <i
                      class="az az-trash"
                      aria-hidden="true"
                    />
                  </template>
                </DropdownMenu.Item>
              </DropdownMenu.Group>
            </DropdownMenu>
            <Button
              :label="copy.newTicket"
              icon="az az-plus"
              variant="primary"
              size="medium"
              :disabled="loading"
              @click="(event: MouseEvent) => emit('new-ticket', event)"
            />
          </div>
        </template>
      </PageHeader>

      <section
        class="layout-section-start flex min-w-0 flex-1 flex-col [&_[role=tabpanel][data-state=active]]:flex-1"
      >
        <Alert
          v-if="error"
          severity="danger"
          :title="copy.loadErrorTitle"
          :label="error"
          :action-label="copy.retry"
          @action="(event: MouseEvent) => emit('retry', event)"
        />
        <div
          v-else
          class="grid min-w-0 flex-1 grid-cols-1 grid-rows-[auto_1fr] items-start gap-(--layout-section-gap) @3xl/customer:grid-cols-[var(--container-xs)_minmax(0,1fr)] @3xl/customer:grid-rows-[1fr]"
        >
          <CustomerDetailsPanel
            :customer="customer"
            :satisfaction="satisfaction"
            :now="clock"
            :loading="loading"
            :labels="labels"
          />
          <Tabs
            v-model="tab"
            class="min-w-0 self-stretch"
          >
            <Tabs.List>
              <Tabs.Trigger
                value="tickets"
                :label="copy.tabTickets"
              />
              <Tabs.Trigger
                value="activity"
                :label="copy.tabActivity"
              />
              <Tabs.Trigger
                value="notes"
                :label="copy.tabNotes"
              />
            </Tabs.List>
            <Tabs.Content value="tickets">
              <CustomerTicketsTab
                :tickets="tickets"
                :name="name"
                :loading="loading"
                :labels="labels"
                @open-ticket="(event, ticket) => emit('open-ticket', event, ticket)"
                @new-ticket="(event) => emit('new-ticket', event)"
              />
            </Tabs.Content>
            <Tabs.Content value="activity">
              <CustomerActivityTab
                :activity="activity"
                :name="name"
                :loading="loading"
                :now="clock"
                :labels="labels"
              />
            </Tabs.Content>
            <Tabs.Content value="notes">
              <CustomerNotesTab
                v-model:draft="draft"
                :notes="notes"
                :name="name"
                :loading="loading"
                :saving="saving"
                :labels="labels"
                @add-note="(event, text) => emit('add-note', event, text)"
              />
            </Tabs.Content>
          </Tabs>
        </div>
      </section>
    </div>
  </CustomerClock>
</template>
