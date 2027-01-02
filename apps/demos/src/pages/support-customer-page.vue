<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ConsoleLayout from '@aziontech/ui/console-layout'
  import { toast } from '@aziontech/ui/toast'
  import { computed, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import DetailCustomer, {
    type DetailCustomerTab,
    type DetailCustomerTicket
  } from '../blocks/detail-customer.vue'
  import StateErrorPage from '../blocks/state-error-page.vue'
  import { downloadFile } from '../lib/download'
  import {
    addCustomerNote,
    customerActivityOf,
    customerTicketsOf,
    findCustomer,
    satisfactionOf,
    SUPPORT_NOW
  } from '../lib/support'
  import { useTabRoute } from '../lib/tab-routes'

  const route = useRoute()
  const router = useRouter()
  const record = computed(() => findCustomer(route.params.id))
  const customer = computed(() => {
    if (!record.value) return undefined
    const { notes: _notes, ...rest } = record.value
    return rest
  })
  const tab = useTabRoute<DetailCustomerTab>('support-customer', ['tickets', 'activity', 'notes'])
  const draft = ref('')
  const saving = ref(false)

  watch(
    () => String(route.params.id),
    () => {
      draft.value = ''
    }
  )

  const breadcrumb = computed(() => [
    { label: 'Tickets', href: '/console/support' },
    { label: record.value?.name ?? 'Not found' }
  ])

  const onOpenTicket = (event: MouseEvent, ticket: DetailCustomerTicket) => {
    event.preventDefault()
    router.push(`/console/support/tickets/${ticket.id}`)
  }

  const onAddNote = (_event: Event, text: string) => {
    if (!record.value || !text.trim()) return
    const { id } = record.value
    saving.value = true
    setTimeout(() => {
      addCustomerNote(id, text.trim())
      saving.value = false
      draft.value = ''
      toast.success('Note added.', { closable: true })
    }, 400)
  }

  const onCustomerAction = (_event: Event, value: unknown) => {
    if (value !== 'export' || !record.value) return
    const filename = `${record.value.id}.json`
    downloadFile(filename, JSON.stringify(record.value, null, 2), 'application/json')
    toast.success(`${filename} downloaded.`, { closable: true })
  }
</script>

<template>
  <ConsoleLayout.Breadcrumb :items="breadcrumb" />
  <DetailCustomer
    v-if="record && customer"
    v-model:tab="tab"
    v-model:draft="draft"
    :customer="customer"
    :satisfaction="satisfactionOf(record)"
    :tickets="customerTicketsOf(record)"
    :activity="customerActivityOf(record)"
    :notes="record.notes"
    :now="SUPPORT_NOW"
    :saving="saving"
    @open-ticket="onOpenTicket"
    @new-ticket="
      router.push({ path: '/console/support/tickets/new', query: { requester: record.id } })
    "
    edit-disabled-reason="Editing customers is coming soon."
    merge-disabled-reason="Merging customers is coming soon."
    delete-disabled-reason="Deleting customers is coming soon."
    @customer-action="onCustomerAction"
    @add-note="onAddNote"
  />
  <StateErrorPage
    v-else
    :code="404"
    error-code="CUSTOMER_NOT_FOUND"
    :labels="{ heading: () => 'Customer not found' }"
    :title="`No customer matches ${String(route.params.id)}`"
    description="It may have been deleted or merged, or the link may be out of date."
  >
    <template #actions>
      <Button
        label="Back to support"
        variant="secondary"
        size="medium"
        icon="az az-arrow-left"
        href="/console/support"
      />
    </template>
  </StateErrorPage>
</template>
