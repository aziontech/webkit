<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import type { DropdownMenuItemValue } from '@aziontech/ui/data-table'
  import DropdownMenuItem from '@aziontech/ui/dropdown-menu-item'
  import DropdownMenuRoot from '@aziontech/ui/dropdown-menu-root'
  import DropdownMenuTrigger from '@aziontech/ui/dropdown-menu-trigger'
  import RadioGroup from '@aziontech/ui/radio-group'
  import { computed, ref, watch } from 'vue'

  import { statusLabel } from './view-ticket-inbox.ticket-fields'
  import { TICKET_INBOX_COPY, type TicketInboxCopy } from './view-ticket-inbox.ticket-inbox-copy'
  import type {
    TicketInboxAgent,
    TicketInboxBulkAction,
    TicketInboxStatus,
    TicketInboxTicket
  } from './view-ticket-inbox.vue'

  export interface TicketBulkActionsProps {
    /** How many tickets are selected. */
    selectedCount: number
    /** How many tickets match the filters. */
    totalCount: number
    /** The whole page is selected and more tickets match: offer Select all. */
    canSelectAll: boolean
    /** The agents Assign offers. */
    agents: TicketInboxAgent[]
    /** The statuses Change status offers. */
    statuses: TicketInboxStatus[]
    /** The selected tickets, which Merge lists to pick the one to keep. */
    tickets: TicketInboxTicket[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<TicketInboxCopy>
  }

  const props = withDefaults(defineProps<TicketBulkActionsProps>(), {
    labels: () => ({})
  })

  const emit = defineEmits<{
    'select-all': [event: MouseEvent]
    clear: [event: MouseEvent]
    action: [event: Event, action: TicketInboxBulkAction, value: string]
  }>()

  const copy = computed<TicketInboxCopy>(() => ({ ...TICKET_INBOX_COPY, ...props.labels }))

  const pick =
    (action: TicketInboxBulkAction) =>
    (event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue) =>
      emit('action', event, action, String(value))

  const mergeOpen = ref(false)
  const closeOpen = ref(false)
  const kept = ref('')

  watch(mergeOpen, (open) => {
    if (open) kept.value = props.tickets[0]?.id ?? ''
  })

  const confirmMerge = (event: MouseEvent) => {
    mergeOpen.value = false
    emit('action', event, 'merge', kept.value)
  }

  const confirmClose = (event: MouseEvent) => {
    closeOpen.value = false
    emit('action', event, 'close', '')
  }
</script>

<template>
  <div
    class="flex w-full flex-wrap items-center gap-(--spacing-xs) rounded-(--shape-control) bg-(--bg-surface-raised) px-(--spacing-sm) py-(--spacing-xs)"
    role="group"
    :aria-label="copy.bulkAriaLabel"
  >
    <span
      class="text-label-sm text-(--text-default)"
      role="status"
      >{{ copy.selectedCount(selectedCount) }}</span
    >
    <Button
      v-if="canSelectAll"
      :label="copy.selectAll(totalCount)"
      variant="ghost"
      size="small"
      @click="(event: MouseEvent) => emit('select-all', event)"
    />
    <Button
      :label="copy.clearSelection"
      variant="ghost"
      size="small"
      @click="(event: MouseEvent) => emit('clear', event)"
    />
    <div class="ms-auto flex flex-wrap items-center gap-(--spacing-xs)">
      <DropdownMenuRoot
        side="bottom"
        align="end"
        @select="pick('assign')"
      >
        <DropdownMenuTrigger>
          <Button
            :label="copy.assign(selectedCount)"
            icon="az az-chevron-down"
            icon-position="trailing"
            variant="outline"
            size="small"
          />
        </DropdownMenuTrigger>
        <DropdownMenuItem
          v-for="agent in agents"
          :key="agent.name"
          :value="agent.name"
          :label="agent.name"
        >
          <template #leading>
            <Avatar
              :label="agent.name"
              :alt="agent.name"
              :presence="agent.presence"
              size="small"
              aria-hidden="true"
            />
          </template>
        </DropdownMenuItem>
      </DropdownMenuRoot>
      <DropdownMenuRoot
        side="bottom"
        align="end"
        @select="pick('status')"
      >
        <DropdownMenuTrigger>
          <Button
            :label="copy.changeStatus(selectedCount)"
            icon="az az-chevron-down"
            icon-position="trailing"
            variant="outline"
            size="small"
          />
        </DropdownMenuTrigger>
        <DropdownMenuItem
          v-for="status in statuses"
          :key="status"
          :value="status"
          :label="statusLabel(copy, status)"
        />
      </DropdownMenuRoot>
      <ConfirmDialog
        v-model:open="mergeOpen"
        :title="copy.mergeTitle(selectedCount)"
        :description="copy.mergeDescription"
        :confirm-label="copy.mergeConfirm(selectedCount)"
        variant="primary"
        size="medium"
        :disabled="!kept"
        @confirm="confirmMerge"
      >
        <template #trigger>
          <Button
            :label="copy.merge(selectedCount)"
            icon="az az-git-merge"
            variant="outline"
            size="small"
            :disabled="selectedCount < 2"
            :disabled-reason="copy.mergeDisabledReason"
          />
        </template>
        <RadioGroup
          v-model="kept"
          name="ticket-to-keep"
          :aria-label="copy.ticketToKeep"
        >
          <RadioGroup.Item
            v-for="ticket in tickets"
            :key="ticket.id"
            :value="ticket.id"
          >
            <bdi dir="ltr">#{{ ticket.id }}</bdi> {{ ticket.subject }}
          </RadioGroup.Item>
        </RadioGroup>
      </ConfirmDialog>
      <ConfirmDialog
        v-model:open="closeOpen"
        :title="copy.closeTitle(selectedCount)"
        :description="copy.closeDescription"
        :confirm-label="copy.closeConfirm(selectedCount)"
        variant="primary"
        size="small"
        @confirm="confirmClose"
      >
        <template #trigger>
          <Button
            :label="copy.close(selectedCount)"
            icon="az az-circle-check"
            variant="outline"
            size="small"
          />
        </template>
      </ConfirmDialog>
    </div>
  </div>
</template>
