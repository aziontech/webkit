<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import type { PropertyFilterQuery } from '@aziontech/ui/use-collection'
  import { computed, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import ViewTicketInbox, {
    type TicketInboxBulkPayload,
    type TicketInboxTicket
  } from '../blocks/view-ticket-inbox.vue'
  import { useDemoState } from '../lib/demo-state'
  import { useMockRequest } from '../lib/mock-request'
  import { agents, applyBulk, SUPPORT_NOW, ticketsOf, views } from '../lib/support'

  const route = useRoute()
  const router = useRouter()
  const organization = computed(() =>
    typeof route.query.organization === 'string' ? route.query.organization : ''
  )
  const organizationQuery = computed<PropertyFilterQuery | undefined>(() =>
    organization.value
      ? {
          tokens: [{ propertyKey: 'organization', operator: '=', value: organization.value }],
          operation: 'and'
        }
      : undefined
  )
  const viewKey = ref(organization.value ? 'all-open' : 'my-open')
  watch(organization, (value) => {
    if (value) viewKey.value = 'all-open'
  })
  const { state, clear } = useDemoState()
  const { loading: refreshing, run: refreshRun } = useMockRequest(700)
  const loading = computed(() => state.value === 'loading' || refreshing.value)
  const error = computed(() =>
    state.value === 'error' && !refreshing.value ? 'The server did not answer.' : ''
  )
  const blank = computed(() => ['loading', 'empty', 'error'].includes(state.value))
  const viewTickets = computed(() => (blank.value ? [] : ticketsOf(viewKey.value)))
  const viewList = computed(() =>
    state.value === 'empty' ? views.value.map((view) => ({ ...view, count: 0 })) : views.value
  )
  const refresh = () => refreshRun(clear)

  const onOpen = (_event: Event, ticket: TicketInboxTicket) =>
    router.push(`/console/support/tickets/${ticket.id}`)

  const onBulk = (_event: Event, payload: TicketInboxBulkPayload) =>
    toast.success(applyBulk(payload), { closable: true })
</script>

<template>
  <ViewTicketInbox
    :key="organization"
    v-model:view-key="viewKey"
    :tickets="viewTickets"
    :views="viewList"
    :agents="agents"
    :now="SUPPORT_NOW"
    :loading="loading"
    :error="error"
    :default-query="organizationQuery"
    @create="router.push('/console/support/tickets/new')"
    @open="onOpen"
    @bulk-action="onBulk"
    @refresh="refresh"
    @retry="refresh"
  />
</template>
