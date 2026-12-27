<script setup lang="ts">
  import { computed, nextTick, ref } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import { sampleTagOptions } from '../blocks/create-ticket.sample'
  import CreateTicket, {
    type CreateTicketCreated,
    type CreateTicketPayload,
    type CreateTicketValues
  } from '../blocks/create-ticket.vue'
  import { useSettledLeave } from '../lib/leave'
  import {
    contactsOf,
    createTicket,
    createTicketAgents,
    createTicketGroups,
    findCustomer
  } from '../lib/support'

  const route = useRoute()
  const router = useRouter()
  const { leave, leaveLater } = useSettledLeave()
  const submitting = ref(false)
  const created = ref<CreateTicketCreated>()
  const contacts = computed(contactsOf)

  const defaultValues = computed<Partial<CreateTicketValues>>(() => {
    const customer = findCustomer(route.query.requester)
    return customer
      ? { requester: { id: customer.id, name: customer.name, email: customer.email } }
      : {}
  })

  const back = () =>
    route.query.requester
      ? leave(`/console/support/customers/${String(route.query.requester)}`)
      : leave('/console/support')

  const onCreate = (_event: Event, payload: CreateTicketPayload) => {
    const leaveForm = leaveLater()
    submitting.value = true
    created.value = undefined
    setTimeout(async () => {
      const ticket = createTicket(payload)
      submitting.value = false
      created.value = { id: ticket.id, subject: ticket.subject }
      if (payload.addAnother) return
      await nextTick()
      leaveForm(`/console/support/tickets/${ticket.id}`)
    }, 600)
  }
</script>

<template>
  <CreateTicket
    class="max-h-(--demo-viewport-height)"
    home-href="/console/resources"
    tickets-href="/console/support"
    :contacts="contacts"
    :groups="createTicketGroups"
    :agents="createTicketAgents"
    :tag-options="sampleTagOptions"
    account-name="jane.doe@example.com"
    :default-values="defaultValues"
    :submitting="submitting"
    :created="created"
    @create="onCreate"
    @cancel="back"
    @account="router.push('/console/settings')"
    @open="(_event: MouseEvent, id: string) => router.push(`/console/support/tickets/${id}`)"
  />
</template>
