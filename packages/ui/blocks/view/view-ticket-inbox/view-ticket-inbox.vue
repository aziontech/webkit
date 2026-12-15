<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import type { AvatarPresence } from '@aziontech/ui/avatar'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ConfigProvider from '@aziontech/ui/config-provider'
  import Countdown from '@aziontech/ui/countdown'
  import DataTable, { type TableColumn } from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import EmptyState from '@aziontech/ui/empty-state'
  import PageHeader from '@aziontech/ui/page-header'
  import PriorityTag, { type PriorityTagPriority } from '@aziontech/ui/priority-tag'
  import TableCellStatus from '@aziontech/ui/table-cell-status'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import {
    type FilteringProperty,
    type PropertyFilterQuery,
    useCollection
  } from '@aziontech/ui/use-collection'
  import { computed, nextTick, ref, watch } from 'vue'

  import {
    optionsOf,
    priorityOptionsOf,
    slaPaused,
    statusLabel,
    statusOptionsOf,
    statusSeverity,
    TICKET_STATUSES,
    ticketComparators,
    ticketDefaultSort,
    ticketHiddenColumns
  } from './lib/ticket-fields'
  import { TICKET_INBOX_COPY, type TicketInboxCopy } from './lib/ticket-inbox-copy'
  import InboxControls from './parts/inbox-controls.vue'
  import TicketAssigneeCell from './parts/ticket-assignee-cell.vue'
  import TicketBulkActions from './parts/ticket-bulk-actions.vue'
  import TicketSubjectCell from './parts/ticket-subject-cell.vue'
  import { sampleAgents, sampleNow, sampleTicketsOf, sampleViews } from './sample'

  /** Where a ticket stands in its lifecycle. */
  export type TicketInboxStatus = 'New' | 'Open' | 'Pending' | 'On hold' | 'Solved'

  /** How the request reached the team. */
  export type TicketInboxChannel = 'Email' | 'Chat' | 'Web form' | 'Phone'

  /** What a bulk action does to the selected tickets. */
  export type TicketInboxBulkAction = 'assign' | 'status' | 'merge' | 'close'

  /** One row of the inbox. */
  export interface TicketInboxTicket {
    /** Ticket number, the stable key. */
    id: string
    /** The request's subject line. */
    subject: string
    /** Name of the customer who asked. */
    requester: string
    /** Email of the customer who asked. */
    requesterEmail: string
    /** The requester's photo URL; empty shows the initials. */
    requesterAvatar?: string
    /** The organization the customer belongs to; empty for a person on their own. */
    organization: string
    /** The agent has not read the latest reply. */
    unread: boolean
    /** Where the ticket stands. */
    status: TicketInboxStatus
    /** How urgent it is. */
    priority: PriorityTagPriority
    /** Name of the assigned agent; empty when unassigned. */
    assignee: string
    /** Whether the assigned agent is reachable now; empty when unknown. */
    assigneePresence: AvatarPresence | ''
    /** The assigned agent's photo URL; empty shows the initials. */
    assigneeAvatar?: string
    /** The team that owns it. */
    group: string
    /** How the request arrived. */
    channel: TicketInboxChannel
    /** Labels set by agents or rules. */
    tags: string[]
    /** When the next SLA target is due; null when no target runs. */
    slaDueAt: Date | null
    /** When it changed last. */
    updatedAt: Date
  }

  /** A saved view of the inbox. */
  export interface TicketInboxView {
    /** Stable key, the value of `v-model:viewKey`. */
    key: string
    /** Name shown in the views list. */
    label: string
    /** How many tickets the view holds. */
    count: number
    /** The count needs action now (an overdue view): drawn in danger above zero. */
    urgent?: boolean
  }

  /** An agent tickets can be assigned to. */
  export interface TicketInboxAgent {
    /** Full name. */
    name: string
    /** Whether the agent is reachable now; empty when unknown. */
    presence: AvatarPresence | ''
    /** The person's photo URL; empty shows the initials. */
    avatar?: string
  }

  /** What a bulk action carries. */
  export interface TicketInboxBulkPayload {
    /** The action. */
    action: TicketInboxBulkAction
    /** The agent name for assign, the status for status, the number of the ticket kept for merge; empty for close. */
    value: string
    /** The selected tickets. */
    tickets: TicketInboxTicket[]
  }

  /** The page's copy; any key replaces the English default. */
  export type TicketInboxLabels = Partial<TicketInboxCopy>

  export interface TicketInboxProps {
    /** The tickets of the active view; filtered, sorted and paged in the browser. Left out, the sample renders. */
    tickets?: TicketInboxTicket[]
    /** The saved views with their counts. Left out, the sample views render. */
    views?: TicketInboxView[]
    /** The agents Assign offers. Left out, the sample agents render. */
    agents?: TicketInboxAgent[]
    /** A fixed moment the SLA countdowns and relative times read (a test, a server render). Left out, the real clock; the sample uses its own. */
    now?: Date
    /** A request is in flight: with no tickets it is the first load, with tickets a refresh. */
    loading?: boolean
    /** Why the tickets could not load; a danger alert with Retry replaces the table. */
    error?: string
    /** Filter tokens applied on mount, for a link that opens the inbox already filtered. */
    defaultQuery?: PropertyFilterQuery
    /** Ticket numbers selected on mount. */
    defaultSelectedKeys?: string[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: TicketInboxLabels
  }

  const props = withDefaults(defineProps<TicketInboxProps>(), {
    tickets: undefined,
    views: undefined,
    agents: undefined,
    now: undefined,
    loading: false,
    error: '',
    defaultQuery: undefined,
    defaultSelectedKeys: () => [],
    labels: () => ({})
  })

  const emit = defineEmits<{
    create: [event: MouseEvent]
    open: [event: MouseEvent | KeyboardEvent, ticket: TicketInboxTicket]
    'bulk-action': [event: Event, payload: TicketInboxBulkPayload]
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
  }>()

  const viewKey = defineModel<string>('viewKey', { default: 'my-open' })

  const copy = computed<TicketInboxCopy>(() => ({ ...TICKET_INBOX_COPY, ...props.labels }))

  const fallback = <T>(sample: T[]): T[] => (props.loading || props.error ? [] : sample)
  const items = computed<TicketInboxTicket[]>(
    () => props.tickets ?? fallback(sampleTicketsOf(viewKey.value))
  )
  const viewList = computed<TicketInboxView[]>(
    () => props.views ?? (props.loading ? [] : sampleViews)
  )
  const clock = computed(
    () => props.now ?? (props.tickets || props.loading || props.error ? undefined : sampleNow)
  )
  const agentList = computed<TicketInboxAgent[]>(() => props.agents ?? fallback(sampleAgents))
  const activeView = computed(() => viewList.value.find((view) => view.key === viewKey.value))
  const offerAllOpen = computed(
    () => viewKey.value !== 'all-open' && viewList.value.some((view) => view.key === 'all-open')
  )

  const firstLoad = computed(() => props.loading && items.value.length === 0)
  const blocked = computed(() => firstLoad.value || props.error !== '')
  const empty = computed<boolean>(
    () => !props.loading && (status.value === 'empty' || status.value === 'no-match')
  )

  const properties = computed<FilteringProperty[]>(() => [
    {
      key: 'status',
      label: copy.value.propertyStatus,
      options: statusOptionsOf(copy.value)
    },
    { key: 'priority', label: copy.value.propertyPriority, options: priorityOptionsOf(copy.value) },
    {
      key: 'assignee',
      label: copy.value.propertyAssignee,
      options: optionsOf(agentList.value.map((a) => a.name))
    },
    {
      key: 'group',
      label: copy.value.propertyGroup,
      options: optionsOf(items.value.map((t) => t.group))
    },
    {
      key: 'organization',
      label: copy.value.propertyOrganization,
      options: optionsOf(items.value.map((t) => t.organization))
    },
    {
      key: 'channel',
      label: copy.value.propertyChannel,
      options: optionsOf(items.value.map((t) => t.channel))
    },
    {
      key: 'tags',
      label: copy.value.propertyTag,
      options: optionsOf(items.value.flatMap((t) => t.tags))
    }
  ])

  const columns = computed<TableColumn[]>(() => [
    {
      accessorKey: 'subject',
      header: copy.value.columnSubject,
      principal: true,
      hideable: false,
      grow: 3
    },
    {
      accessorKey: 'status',
      header: copy.value.columnStatus,
      sortable: true,
      minWidth: 112,
      narrow: false
    },
    {
      accessorKey: 'priority',
      header: copy.value.columnPriority,
      sortable: true,
      minWidth: 120,
      narrow: false
    },
    {
      accessorKey: 'assignee',
      header: copy.value.columnAssignee,
      sortable: true,
      minWidth: 168,
      narrow: false
    },
    {
      accessorKey: 'slaDueAt',
      header: copy.value.columnNextSla,
      sortable: true,
      minWidth: 152,
      narrow: false
    },
    { accessorKey: 'updatedAt', header: copy.value.columnUpdated, sortable: true, minWidth: 120 },
    { accessorKey: 'group', header: copy.value.columnGroup, minWidth: 120 },
    { accessorKey: 'channel', header: copy.value.columnChannel, minWidth: 112 }
  ])

  const {
    paginationProps,
    tableProps,
    propertyFilterProps,
    preferencesProps,
    status,
    selectedItems,
    selectedCount,
    pageSelected,
    allMatchingSelected,
    totalCount,
    selectAllMatching,
    clearSelection,
    clearFilters
  } = useCollection({
    items,
    columns,
    filtering: { fields: ['subject', 'requester', 'requesterEmail', 'organization', 'id'] },
    propertyFiltering: { properties, defaultQuery: props.defaultQuery },
    sorting: {
      defaultState: ticketDefaultSort,
      comparators: ticketComparators
    },
    selection: { defaultSelectedKeys: props.defaultSelectedKeys },
    pagination: { pageSize: 25, pageSizeOptions: [25, 50, 100] },
    preferences: {
      storageKey: 'ticket-inbox',
      defaults: { columns: ticketHiddenColumns }
    }
  })

  watch(viewKey, () => clearSelection())

  const canSelectAll = computed(
    () => pageSelected.value && !allMatchingSelected.value && selectedCount.value < totalCount.value
  )

  const onRowClick = (event: MouseEvent | KeyboardEvent, ticket: TicketInboxTicket) => {
    const target = event.target instanceof Element ? event.target : null
    if (target?.closest('a, button, input, label, [role="checkbox"]')) return
    emit('open', event, ticket)
  }

  const listSectionEl = ref<HTMLElement | null>(null)

  const focusList = async () => {
    await nextTick()
    listSectionEl.value?.querySelector<HTMLElement>('table input[type="checkbox"]')?.focus()
  }

  const onClear = () => {
    clearSelection()
    focusList()
  }

  const onBulk = (event: Event, action: TicketInboxBulkAction, value: string) => {
    emit('bulk-action', event, { action, value, tickets: [...selectedItems.value] })
    clearSelection()
    focusList()
  }
</script>

<template>
  <ConfigProvider
    data-block="view/view-ticket-inbox"
    :now="clock"
    class="flex flex-1 flex-col"
  >
    <div class="layout-boundary flex flex-1 flex-col">
      <div class="layout-column flex min-h-full flex-1 flex-col">
        <PageHeader
          :title="copy.title"
          :description="copy.description"
        >
          <template #actions>
            <Button
              :label="copy.createTicket"
              icon="az az-plus"
              variant="primary"
              size="medium"
              @click="(event: MouseEvent) => emit('create', event)"
            />
          </template>
        </PageHeader>

        <section
          ref="listSectionEl"
          class="layout-section-start flex min-w-0 flex-1 flex-col gap-(--layout-group-gap)"
        >
          <header class="@container/controls flex min-w-0 flex-col gap-(--spacing-xs)">
            <InboxControls
              v-model:view-key="viewKey"
              :views="viewList"
              :property-filter-props="propertyFilterProps"
              :preferences-props="preferencesProps"
              :loading="loading"
              :disabled="blocked"
              :labels="labels"
              @refresh="(event: MouseEvent) => emit('refresh', event)"
            />
          </header>

          <Alert
            v-if="error"
            severity="danger"
            :label="error"
            :action-label="copy.retry"
            @action="(event: MouseEvent) => emit('retry', event)"
          />

          <div
            v-else
            :data-empty="empty || undefined"
            class="flex min-h-0 flex-col data-[empty]:flex-1"
          >
            <Card
              key="card-empty"
              v-if="status === 'empty' && !loading"
              :padded="false"
              class="flex-1"
            >
              <template #default>
                <EmptyState
                  size="medium"
                  class="flex-1"
                  icon="az az-inbox"
                  :title="copy.emptyTitle"
                  :description="copy.emptyDescription(activeView?.label ?? copy.emptyThisView)"
                >
                  <template
                    v-if="offerAllOpen"
                    #actions
                  >
                    <Button
                      :label="copy.showAllOpen"
                      variant="secondary"
                      size="small"
                      @click="viewKey = 'all-open'"
                    />
                  </template>
                </EmptyState>
              </template>
            </Card>

            <Card
              key="card-table"
              v-else
              :padded="false"
              class="flex-1"
            >
              <template #default>
                <DataTable
                  v-bind="tableProps"
                  :loading="loading"
                  sortable
                  :bordered="false"
                  :aria-label="activeView?.label ?? copy.tableAriaLabel"
                  @row-click="onRowClick"
                >
                  <template #cell-subject="{ row }">
                    <TicketSubjectCell
                      :ticket="row"
                      :labels="labels"
                    />
                  </template>
                  <template #cell-status="{ row }">
                    <TableCellStatus
                      :label="statusLabel(copy, row.status)"
                      :severity="statusSeverity[row.status]"
                    />
                  </template>
                  <template #cell-priority="{ row }">
                    <PriorityTag
                      :priority="row.priority"
                      size="small"
                    />
                  </template>
                  <template #cell-assignee="{ row }">
                    <TicketAssigneeCell
                      :ticket="row"
                      :labels="labels"
                    />
                  </template>
                  <template #cell-slaDueAt="{ row }">
                    <Countdown
                      :deadline="row.slaDueAt ?? undefined"
                      :paused="slaPaused(row)"
                      size="small"
                    />
                  </template>
                  <template #cell-updatedAt="{ row }">
                    <TableCellTime :value="row.updatedAt" />
                  </template>
                  <template #empty>
                    <EmptyState
                      size="medium"
                      icon="az az-filter-off"
                      :title="copy.noMatchTitle"
                      :description="copy.noMatchDescription"
                    >
                      <template #actions>
                        <Button
                          :label="copy.clearFilters"
                          variant="outline"
                          size="small"
                          @click="clearFilters"
                        />
                      </template>
                    </EmptyState>
                  </template>
                  <template #pagination>
                    <DataTablePagination
                      v-bind="paginationProps"
                      manual
                    />
                  </template>
                </DataTable>
              </template>
            </Card>
          </div>
          <TicketBulkActions
            v-if="selectedCount"
            :selected-count="selectedCount"
            :total-count="totalCount"
            :can-select-all="canSelectAll"
            :agents="agentList"
            :statuses="TICKET_STATUSES"
            :tickets="selectedItems"
            :labels="labels"
            @select-all="selectAllMatching"
            @clear="onClear"
            @action="onBulk"
          />
        </section>
      </div>
    </div>
  </ConfigProvider>
</template>
