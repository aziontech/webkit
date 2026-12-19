<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import type { PropertyFilterQuery } from '@aziontech/ui/use-collection'
  import { computed, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import ViewTicketInbox, {
    type TicketInboxBulkPayload,
    type TicketInboxTicket
  } from '../blocks/view-ticket-inbox.vue'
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
  const { loading, run: refreshRun } = useMockRequest(700)
  const viewTickets = computed(() => ticketsOf(viewKey.value))
  const refresh = () => refreshRun()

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
    :views="views"
    :agents="agents"
    :now="SUPPORT_NOW"
    :loading="loading"
    :default-query="organizationQuery"
    @create="router.push('/console/support/tickets/new')"
    @open="onOpen"
    @bulk-action="onBulk"
    @refresh="refresh"
    @retry="refresh"
  />
</template>
