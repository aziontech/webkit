<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Combobox from '@aziontech/ui/combobox'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import ConsoleLayout from '@aziontech/ui/console-layout'
  import Field from '@aziontech/ui/field'
  import { toast } from '@aziontech/ui/toast'
  import { copyText } from '@aziontech/ui/utils/clipboard'
  import { computed, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import {
    sampleAgents,
    sampleGroups,
    sampleTagOptions,
    sampleViewers
  } from '../blocks/detail-ticket.sample'
  import DetailTicket, {
    type DetailTicketAction,
    type DetailTicketDraft,
    type DetailTicketPropertyChange,
    type DetailTicketSendPayload
  } from '../blocks/detail-ticket.vue'
  import StateErrorPage from '../blocks/state-error-page.vue'
  import { useDemoState } from '../lib/demo-state'
  import { useMockRequest } from '../lib/mock-request'
  import {
    customerOf,
    deleteTickets,
    detailTicketOf,
    findTicket,
    markRead,
    mergeTargetsOf,
    mergeTickets,
    requesterOf,
    responsesFor,
    sendMessage,
    setProperty,
    setStatus,
    SUPPORT_NOW
  } from '../lib/support'

  const route = useRoute()
  const router = useRouter()
  const record = computed(() => findTicket(route.params.id))
  const ticket = computed(() => (record.value ? detailTicketOf(record.value) : undefined))
  const requester = computed(() => (record.value ? requesterOf(record.value) : undefined))
  const responses = computed(() => (record.value ? responsesFor(record.value) : []))
  const blankDraft = (): DetailTicketDraft => ({ mode: 'reply', cc: [], body: '', files: [] })
  const draft = ref<DetailTicketDraft>(blankDraft())
  const sending = ref(false)
  const { state, clear } = useDemoState()
  const { loading: refreshing, run: refresh } = useMockRequest(700)
  const loading = computed(() => state.value === 'loading' || refreshing.value)
  const error = computed(() =>
    state.value === 'error' && !refreshing.value ? 'The server did not answer.' : ''
  )
  const blank = computed(() => state.value === 'loading' || state.value === 'error')

  watch(
    () => String(route.params.id),
    (id) => {
      markRead(id)
      draft.value = blankDraft()
    },
    { immediate: true }
  )

  const breadcrumb = computed(() => [
    { label: 'Tickets', href: '/console/support' },
    { label: record.value ? `#${record.value.id}` : 'Not found' }
  ])

  const onSend = (_event: Event, payload: DetailTicketSendPayload) => {
    if (!record.value || sending.value) return
    const id = record.value.id
    sending.value = true
    setTimeout(() => {
      sendMessage(id, payload)
      sending.value = false
      draft.value = blankDraft()
      toast.success(payload.mode === 'note' ? 'Note added.' : 'Reply sent.', { closable: true })
    }, 500)
  }

  const onPropertyChange = (change: DetailTicketPropertyChange) => {
    if (record.value) setProperty(record.value.id, change.field, change.value)
  }

  const onOpenCustomer = (event: MouseEvent) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return
    const customer = record.value && customerOf(record.value)
    if (!customer) return
    event.preventDefault()
    router.push(`/console/support/customers/${customer.id}`)
  }

  const onAction = async (_event: Event, action: DetailTicketAction) => {
    if (!record.value) return
    const { id } = record.value
    if (action === 'copy-link') {
      if (
        await copyText(
          new URL(router.resolve(`/console/support/tickets/${id}`).href, globalThis.location.origin)
            .href
        )
      )
        toast.success('Link copied.', { closable: true })
      else toast.error('The link could not be copied.', { closable: true })
    }
    if (action === 'print') globalThis.print()
    if (action === 'spam' || action === 'delete') {
      pendingAction.value = action
      confirmOpen.value = true
    }
  }

  const pendingAction = ref<'spam' | 'delete'>('delete')
  const confirmOpen = ref(false)
  const confirmCopy = computed(() => {
    const id = record.value?.id ?? ''
    return pendingAction.value === 'spam'
      ? {
          title: `Mark ticket #${id} as spam?`,
          description: 'The ticket leaves the inbox and is filed as spam.',
          confirmLabel: 'Mark as spam'
        }
      : {
          title: `Delete ticket #${id}?`,
          description: 'The ticket, its messages and its notes are removed. This cannot be undone.',
          confirmLabel: 'Delete ticket'
        }
  })

  const onConfirmAction = () => {
    const action = pendingAction.value
    if (!record.value) return
    const { id } = record.value
    confirmOpen.value = false
    deleteTickets([id])
    toast.success(
      action === 'spam' ? `Ticket #${id} was marked as spam.` : `Ticket #${id} deleted.`,
      { closable: true }
    )
    router.push('/console/support')
  }

  const mergeOpen = ref(false)
  const mergeTarget = ref('')
  const mergeOptions = computed(() =>
    record.value
      ? mergeTargetsOf(record.value).map((entry) => ({
          value: entry.id,
          label: `#${entry.id} ${entry.subject}`,
          description: entry.requester
        }))
      : []
  )

  const onMerge = () => {
    mergeTarget.value = ''
    mergeOpen.value = true
  }

  const onConfirmMerge = async () => {
    if (!record.value || !mergeTarget.value) return
    const { id } = record.value
    const target = mergeTarget.value
    mergeOpen.value = false
    mergeTickets(target, [id])
    await router.push(`/console/support/tickets/${target}`)
    toast.success(`Ticket #${id} merged into #${target}.`, { closable: true })
  }
</script>

<template>
  <ConsoleLayout.Breadcrumb :items="breadcrumb" />
  <DetailTicket
    v-if="record && ticket && requester"
    v-model:draft="draft"
    :ticket="blank ? undefined : ticket"
    :messages="blank ? undefined : record.messages"
    :requester="blank ? undefined : requester"
    :activity="blank ? undefined : record.activity"
    :agents="sampleAgents"
    :viewers="sampleViewers"
    :responses="responses"
    :groups="sampleGroups"
    :tag-options="sampleTagOptions"
    :now="SUPPORT_NOW"
    :loading="loading"
    :error="error"
    :sending="sending"
    @send="onSend"
    @retry="refresh(clear)"
    @property-change="onPropertyChange"
    @open-customer="onOpenCustomer"
    @merge="onMerge"
    @ticket-action="onAction"
    @reopen="setStatus(record.id, 'Open')"
  />
  <StateErrorPage
    v-else
    :code="404"
    error-code="TICKET_NOT_FOUND"
    :labels="{ heading: () => 'Ticket not found' }"
    :title="`No ticket matches ${String(route.params.id)}`"
    description="It may have been deleted or merged, or the link may be out of date."
  >
    <template #actions>
      <Button
        label="Back to tickets"
        variant="secondary"
        size="medium"
        icon="az az-arrow-left"
        href="/console/support"
      />
    </template>
  </StateErrorPage>
  <ConfirmDialog
    v-model:open="confirmOpen"
    variant="danger"
    :title="confirmCopy.title"
    :description="confirmCopy.description"
    :confirm-label="confirmCopy.confirmLabel"
    @confirm="onConfirmAction"
  />
  <ConfirmDialog
    v-model:open="mergeOpen"
    variant="primary"
    size="medium"
    :title="`Merge ticket #${record?.id ?? ''}`"
    :description="`Its messages move into the ticket you keep, and #${record?.id ?? ''} leaves the inbox. This cannot be undone.`"
    confirm-label="Merge"
    :disabled="!mergeTarget"
    @confirm="onConfirmMerge"
  >
    <Field>
      <Field.Label>Ticket to keep</Field.Label>
      <Combobox
        v-model="mergeTarget"
        :options="mergeOptions"
        :allow-custom="false"
        size="large"
        placeholder="Search by number or subject"
        data-autofocus
      />
    </Field>
  </ConfirmDialog>
</template>
