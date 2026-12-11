<script setup lang="ts">
  import { computed, nextTick, ref } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import CreateTicket, {
    type CreateTicketCreated,
    type CreateTicketPayload,
    type CreateTicketValues
  } from '../blocks/create-ticket.vue'
  import {
    contactsOf,
    createTicket,
    createTicketAgents,
    createTicketGroups,
    findCustomer
  } from '../lib/support'

  const route = useRoute()
  const router = useRouter()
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
      ? router.push(`/app/support/customers/${String(route.query.requester)}`)
      : router.push('/app/support')

  const onCreate = (_event: Event, payload: CreateTicketPayload) => {
    submitting.value = true
    created.value = undefined
    setTimeout(async () => {
      const ticket = createTicket(payload)
      submitting.value = false
      created.value = { id: ticket.id, subject: ticket.subject }
      if (payload.addAnother) return
      await nextTick()
      router.push(`/app/support/tickets/${ticket.id}`)
    }, 600)
  }
</script>

<template>
  <CreateTicket
    class="max-h-(--demo-viewport-height)"
    home-href="/app/resources"
    tickets-href="/app/support"
    :contacts="contacts"
    :groups="createTicketGroups"
    :agents="createTicketAgents"
    :default-values="defaultValues"
    :submitting="submitting"
    :created="created"
    @create="onCreate"
    @cancel="back"
    @account="router.push('/app/settings')"
    @open="(_event: MouseEvent, id: string) => router.push(`/app/support/tickets/${id}`)"
  />
</template>
