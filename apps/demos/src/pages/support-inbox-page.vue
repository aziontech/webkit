<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import type { PropertyFilterQuery } from '@aziontech/ui/use-collection'
  import { computed, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import ViewTicketInbox, {
    type TicketInboxBulkPayload,
    type TicketInboxTicket
  } from '../blocks/view-ticket-inbox.vue'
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
  const loading = ref(false)
  const viewTickets = computed(() => ticketsOf(viewKey.value))
  let refreshTimer: ReturnType<typeof setTimeout> | undefined

  const refresh = () => {
    if (loading.value) return
    loading.value = true
    clearTimeout(refreshTimer)
    refreshTimer = setTimeout(() => {
      loading.value = false
    }, 700)
  }

  const onOpen = (_event: Event, ticket: TicketInboxTicket) =>
    router.push(`/app/support/tickets/${ticket.id}`)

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
    @create="router.push('/app/support/tickets/new')"
    @open="onOpen"
    @bulk-action="onBulk"
    @refresh="refresh"
    @retry="refresh"
  />
</template>
